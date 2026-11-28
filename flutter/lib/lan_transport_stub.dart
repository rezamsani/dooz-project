import 'lan_transport_base.dart';

class _WebLanTransportStub implements LanTransport {
  @override
  bool get supported => false;

  @override
  Future<LanNetworkState> checkStatus() async => const LanNetworkState(ready: false);

  @override
  Future<({String address, int port})> host({
    required void Function(String message) onPacket,
    required void Function() onDisconnected,
  }) => throw UnsupportedError('Wi-Fi LAN is available on Android and Desktop');

  @override
  Future<void> join({
    required String address,
    required int port,
    required void Function(String message) onPacket,
    required void Function() onDisconnected,
  }) => throw UnsupportedError('Wi-Fi LAN is available on Android and Desktop');

  @override
  Future<void> send(String message) async {}

  @override
  Future<void> stop() async {}
}

LanTransport createPlatformLanTransport() => _WebLanTransportStub();
