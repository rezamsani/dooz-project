import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'lan_transport_base.dart';

class _IoLanTransport implements LanTransport {
  static const _maxBytes = 128 * 1024;
  static const _heartbeat = 'DOOZ-PING';

  ServerSocket? _server;
  Socket? _socket;
  Timer? _heartbeatTimer;
  void Function(String message)? _onPacket;
  void Function()? _onDisconnected;
  final _buffer = BytesBuilder(copy: false);
  bool _stopping = false;

  @override
  bool get supported => true;

  @override
  Future<LanNetworkState> checkStatus() async {
    final link = await _findWifiAddress();
    final vpn = await _hasVpnInterface();
    return LanNetworkState(
      ready: link != null && !vpn,
      address: link?.address,
      hotspot: link?.hotspot ?? false,
      vpnActive: vpn,
    );
  }

  @override
  Future<({String address, int port})> host({
    required void Function(String message) onPacket,
    required void Function() onDisconnected,
  }) async {
    await stop();
    _stopping = false;
    _onPacket = onPacket;
    _onDisconnected = onDisconnected;
    final link = await _findWifiAddress();
    if (link == null) {
      throw const SocketException('No Wi-Fi or hotspot IPv4 address found');
    }
    final server = await ServerSocket.bind(InternetAddress(link.address), 0);
    _server = server;
    server.listen((client) {
      if (_socket != null || !_isPrivateIpv4(client.remoteAddress)) {
        client.destroy();
        return;
      }
      _attach(client);
    });
    return (address: link.address, port: server.port);
  }

  @override
  Future<void> join({
    required String address,
    required int port,
    required void Function(String message) onPacket,
    required void Function() onDisconnected,
  }) async {
    await stop();
    _stopping = false;
    _onPacket = onPacket;
    _onDisconnected = onDisconnected;
    final parsed = InternetAddress.tryParse(address);
    if (parsed == null || !_isPrivateIpv4(parsed)) {
      throw const SocketException('Local IPv4 address required');
    }
    final socket = await Socket.connect(
      parsed,
      port,
      timeout: const Duration(milliseconds: 4500),
    );
    _attach(socket);
  }

  @override
  Future<void> send(String message) async {
    final socket = _socket;
    if (socket == null) return;
    _writeFrame(socket, message);
    await socket.flush();
  }

  @override
  Future<void> stop() async {
    _stopping = true;
    _heartbeatTimer?.cancel();
    _heartbeatTimer = null;
    _buffer.clear();
    final socket = _socket;
    _socket = null;
    final server = _server;
    _server = null;
    try {
      await socket?.close();
    } catch (_) {}
    try {
      await server?.close();
    } catch (_) {}
  }

  void _attach(Socket socket) {
    _socket = socket;
    socket.setOption(SocketOption.tcpNoDelay, true);
    _heartbeatTimer?.cancel();
    _heartbeatTimer = Timer.periodic(const Duration(seconds: 5), (_) {
      final active = _socket;
      if (active == null) return;
      try {
        _writeFrame(active, _heartbeat);
      } catch (_) {
        _handleDrop();
      }
    });
    socket.listen(
      (chunk) {
        _buffer.add(chunk);
        _drainFrames();
      },
      onError: (_) => _handleDrop(),
      onDone: _handleDrop,
      cancelOnError: true,
    );
  }

  void _drainFrames() {
    var bytes = _buffer.toBytes();
    var offset = 0;
    while (bytes.length - offset >= 4) {
      final length = ByteData.sublistView(bytes, offset, offset + 4).getInt32(0);
      if (length <= 0 || length > _maxBytes) {
        _handleDrop();
        return;
      }
      if (bytes.length - offset - 4 < length) break;
      final payload = utf8.decode(bytes.sublist(offset + 4, offset + 4 + length));
      offset += 4 + length;
      if (payload != _heartbeat) {
        _onPacket?.call(payload);
      }
    }
    if (offset > 0) {
      _buffer.clear();
      if (offset < bytes.length) {
        _buffer.add(bytes.sublist(offset));
      }
    }
  }

  void _writeFrame(Socket socket, String message) {
    final payload = utf8.encode(message);
    if (payload.isEmpty || payload.length > _maxBytes) return;
    final header = ByteData(4)..setInt32(0, payload.length);
    socket.add(header.buffer.asUint8List());
    socket.add(payload);
  }

  void _handleDrop() {
    if (_stopping) return;
    _heartbeatTimer?.cancel();
    _heartbeatTimer = null;
    _socket = null;
    _buffer.clear();
    _onDisconnected?.call();
  }

  Future<bool> _hasVpnInterface() async {
    try {
      final interfaces = await NetworkInterface.list(type: InternetAddressType.IPv4);
      return interfaces.any((nic) {
        final name = nic.name.toLowerCase();
        return name.startsWith('tun') || name.startsWith('tap') || name.startsWith('ppp') || name.contains('vpn');
      });
    } catch (_) {
      return false;
    }
  }

  Future<({String address, bool hotspot})?> _findWifiAddress() async {
    try {
      final interfaces = await NetworkInterface.list(type: InternetAddressType.IPv4);
      ({String address, int priority})? best;
      for (final nic in interfaces) {
        final priority = _wifiPriority(nic.name);
        if (priority < 0) continue;
        for (final addr in nic.addresses) {
          if (!_isPrivateIpv4(addr)) continue;
          if (best == null || priority > best.priority) {
            best = (address: addr.address, priority: priority);
          }
        }
      }
      if (best == null) return null;
      return (address: best.address, hotspot: best.priority == 3);
    } catch (_) {
      return null;
    }
  }

  static int _wifiPriority(String interfaceName) {
    final name = interfaceName.toLowerCase();
    if (name.startsWith('ap') ||
        name.contains('softap') ||
        name.startsWith('swlan') ||
        RegExp(r'^wlan[1-9][0-9]*$').hasMatch(name)) {
      return 3;
    }
    if (name.startsWith('wlan') || name.startsWith('wifi') || name.startsWith('wi-fi')) {
      return 2;
    }
    return -1;
  }

  static bool _isPrivateIpv4(InternetAddress address) {
    if (address.type != InternetAddressType.IPv4) return false;
    final raw = address.rawAddress;
    if (raw.length != 4) return false;
    final a = raw[0], b = raw[1];
    return a == 10 || (a == 172 && b >= 16 && b <= 31) || (a == 192 && b == 168);
  }
}

LanTransport createPlatformLanTransport() => _IoLanTransport();
