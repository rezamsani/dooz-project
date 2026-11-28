import 'dart:convert';
import 'dart:ui';

import 'game.dart';
import 'lan_transport.dart';
import 'room.dart';

class _LanHostPeer implements RoomPeer {
  _LanHostPeer(this._sendFn);
  final void Function(Map<String, dynamic> payload) _sendFn;

  @override
  void send(Map<String, dynamic> payload) => _sendFn(payload);
}

class LanSessionController {
  LanSessionController({
    required this.onState,
    required this.onError,
    required this.onEmote,
    required this.onStatusChanged,
    LanTransport? transport,
  }) : _transport = transport ?? createLanTransport();

  final void Function(RoomSnapshot snapshot, Side role) onState;
  final void Function(String message) onError;
  final void Function(Side from, String senderName, String emoteId) onEmote;
  final VoidCallback onStatusChanged;
  final LanTransport _transport;

  RoomCoordinator? _coordinator;
  _LanHostPeer? _hostPeer;
  _LanHostPeer? _guestPeer;
  String? _endpoint;
  String? _roomCode;
  String? _guestToken;
  LanNetworkState? networkState;
  bool connecting = false;
  bool connected = false;
  Side? yourRole;
  RoomSnapshot? latestRoom;

  bool get supported => _transport.supported;
  String? get inviteString =>
      _endpoint != null && _roomCode != null ? '$_endpoint/$_roomCode' : null;

  Future<void> refreshNetwork() async {
    if (!supported) return;
    networkState = await _transport.checkStatus();
    onStatusChanged();
  }

  Future<void> host({
    required String playerName,
    required String avatar,
    required Variant variant,
    required bool flying,
    required int turnTimeLimit,
    int targetWins = 0,
  }) async {
    await close();
    connecting = true;
    onStatusChanged();
    try {
      final coordinator = RoomCoordinator();
      _coordinator = coordinator;
      final endpoint = await _transport.host(
        onPacket: (raw) => _onHostPacket(raw),
        onDisconnected: () {
          final guest = _guestPeer;
          if (guest != null) {
            _coordinator?.disconnect(guest);
            _guestPeer = null;
          }
          connected = false;
          onError('ارتباط با گوشی دوم قطع شد.');
          onStatusChanged();
        },
      );
      _endpoint = '${endpoint.address}:${endpoint.port}';
      final hostPeer = _LanHostPeer(_handleLocalMessage);
      _hostPeer = hostPeer;
      coordinator.connect(hostPeer);
      coordinator.receive(
        hostPeer,
        jsonEncode({
          'type': 'room:create',
          'playerName': playerName,
          'avatar': avatar,
          'targetWins': targetWins,
          'variant': switch (variant) {
            Variant.nine => 'NINE',
            Variant.twelve => 'TWELVE',
            _ => 'THREE',
          },
          'boardRule': variant == Variant.infinite ? 'INFINITE' : 'CLASSIC',
          'allowFlying': flying,
          'turnTimeLimit': turnTimeLimit,
        }),
      );
      connecting = false;
      connected = true;
      onStatusChanged();
    } catch (_) {
      await close();
      onError('میزبانی وای‌فای ممکن نشد. اتصال شبکه یا هات‌اسپات را بررسی کن.');
    }
  }

  Future<void> join({
    required LanInvite invite,
    required String playerName,
    required String avatar,
    bool allowTwelve = false,
  }) async {
    await close();
    connecting = true;
    onStatusChanged();
    try {
      await _transport.join(
        address: invite.address,
        port: invite.port,
        onPacket: (raw) {
          final decoded = jsonDecode(raw);
          if (decoded is Map<String, dynamic>) {
            _handleLocalMessage(decoded);
          }
        },
        onDisconnected: () {
          connected = false;
          connecting = false;
          onError('ارتباط با میزبان وای‌فای قطع شد.');
          onStatusChanged();
        },
      );
      _endpoint = '${invite.address}:${invite.port}';
      _roomCode = invite.code;
      await _transport.send(jsonEncode({'type': 'session:hello', 'token': _guestToken}));
      await _transport.send(
        jsonEncode({
          'type': 'room:join',
          'code': invite.code,
          'playerName': playerName,
          'avatar': avatar,
          'allowTwelve': allowTwelve,
        }),
      );
      connecting = false;
      connected = true;
      onStatusChanged();
    } catch (_) {
      await close();
      onError('اتصال وای‌فای برقرار نشد. هر دو گوشی باید روی یک شبکه باشند.');
    }
  }

  void sendAction(Map<String, dynamic> message) {
    final text = jsonEncode(message);
    final coordinator = _coordinator;
    final hostPeer = _hostPeer;
    if (coordinator != null && hostPeer != null) {
      coordinator.receive(hostPeer, text);
    } else if (connected) {
      _transport.send(text);
    }
  }

  Future<void> close() async {
    _coordinator = null;
    _hostPeer = null;
    _guestPeer = null;
    _endpoint = null;
    _roomCode = null;
    connecting = false;
    connected = false;
    yourRole = null;
    latestRoom = null;
    await _transport.stop();
    onStatusChanged();
  }

  void _onHostPacket(String raw) {
    final coordinator = _coordinator;
    if (coordinator == null) return;
    try {
      final parsed = jsonDecode(raw);
      if (parsed is! Map<String, dynamic> || parsed['type'] is! String) return;
      final type = parsed['type'] as String;
      if (type == 'room:create' ||
          (!type.startsWith('room:') && type != 'session:hello')) {
        return;
      }
      _guestPeer ??= _LanHostPeer((payload) {
        _transport.send(jsonEncode(payload));
      })..also((peer) => coordinator.connect(peer));
      coordinator.receive(_guestPeer!, raw);
    } catch (_) {}
  }

  void _handleLocalMessage(Map<String, dynamic> msg) {
    switch (msg['type']) {
      case 'session:welcome':
        if (msg['token'] is String) _guestToken = msg['token'] as String;
        return;
      case 'room:error':
        if (msg['message'] is String) onError(msg['message'] as String);
        return;
      case 'room:emote':
        final from = msg['from'] == 'O' ? Side.o : Side.x;
        final name = msg['senderName'] is String ? msg['senderName'] as String : 'بازیکن';
        final emoteId = msg['emoteId'] is String ? msg['emoteId'] as String : 'salam';
        onEmote(from, name, emoteId);
        return;
      case 'room:state':
        final rawRoom = msg['room'];
        final roleStr = msg['yourRole'];
        if (rawRoom is! Map<String, dynamic>) return;
        final role = roleStr == 'O' ? Side.o : Side.x;
        yourRole = role;
        final snap = _parseSnapshot(rawRoom);
        _roomCode = snap.code;
        latestRoom = snap;
        onState(snap, role);
        onStatusChanged();
        return;
    }
  }

  RoomSnapshot _parseSnapshot(Map<String, dynamic> raw) {
    final vStr = raw['variant'];
    final ruleStr = raw['boardRule'];
    final variant = switch (vStr) {
      'NINE' => Variant.nine,
      'TWELVE' => Variant.twelve,
      _ => ruleStr == 'INFINITE' ? Variant.infinite : Variant.classic,
    };
    final flying = raw['allowFlying'] != false;
    final players = raw['players'] is Map ? raw['players'] as Map : const {};
    final pX = players['X'] is Map<String, dynamic>
        ? RoomPlayerInfo.fromJson(players['X'] as Map<String, dynamic>)
        : null;
    final pO = players['O'] is Map<String, dynamic>
        ? RoomPlayerInfo.fromJson(players['O'] as Map<String, dynamic>)
        : null;
    final scoresMap = raw['scores'] is Map ? raw['scores'] as Map : const {};
    final scores = (
      x: scoresMap['X'] is int ? scoresMap['X'] as int : 0,
      o: scoresMap['O'] is int ? scoresMap['O'] as int : 0,
      draws: scoresMap['draws'] is int ? scoresMap['draws'] as int : 0,
    );
    final votes = [
      if (raw['rematchVotes'] is List)
        for (final v in raw['rematchVotes'] as List)
          if (v == 'X') Side.x else if (v == 'O') Side.o,
    ];
    final drawOffer = switch (raw['drawOfferFrom']) {
      'X' => Side.x,
      'O' => Side.o,
      _ => null,
    };
    final series = raw['series'] is Map ? raw['series'] as Map : const {};
    final targetWins = series['targetWins'] is int ? series['targetWins'] as int : 0;
    final seriesWinner = switch (series['winner']) {
      'X' => Side.x,
      'O' => Side.o,
      _ => null,
    };

    final pos = _parsePosition(raw, variant, flying);
    return RoomSnapshot(
      code: raw['code'] is String ? raw['code'] as String : '',
      roundId: raw['roundId'] is String ? raw['roundId'] as String : '',
      variant: variant,
      flying: flying,
      turnTimeLimit: raw['turnTimeLimit'] is int ? raw['turnTimeLimit'] as int : 0,
      status: raw['status'] is String ? raw['status'] as String : 'WAITING',
      playerX: pX,
      playerO: pO,
      scores: scores,
      rematchVotes: votes,
      drawOfferFrom: drawOffer,
      position: pos,
      targetWins: targetWins,
      seriesWinner: seriesWinner,
      endReason: raw['endReason'] is String ? raw['endReason'] as String : null,
    );
  }

  Position _parsePosition(Map<String, dynamic> raw, Variant variant, bool flying) {
    Side? parseSide(dynamic val) => switch (val) {
      'X' => Side.x,
      'O' => Side.o,
      _ => null,
    };
    List<int> intList(dynamic list) => [
      if (list is List)
        for (final item in list)
          if (item is int) item,
    ];
    final winner = parseSide(raw['winner']);
    final isDraw = raw['isDraw'] == true;

    if (!variant.isMorris) {
      final rawBoard = raw['threeBoard'] is List ? raw['threeBoard'] as List : const [];
      final board = List<Side?>.generate(
        9,
        (i) => i < rawBoard.length ? parseSide(rawBoard[i]) : null,
      );
      final winObj = raw['threeWin'] is Map ? raw['threeWin'] as Map : null;
      final winCells = winObj != null ? intList(winObj['cells']) : null;
      final lastIdx = raw['threeLastMove'] is int ? raw['threeLastMove'] as int : null;
      return Position.restore(
        variant: variant,
        board: board,
        turn: parseSide(raw['threeTurn']) ?? Side.x,
        phase: Phase.place,
        inHand: const [0, 0],
        queues: [intList(raw['threeXQueue']), intList(raw['threeOQueue'])],
        flying: false,
        winner: winner,
        draw: isDraw,
        line: winCells != null && winCells.isNotEmpty ? winCells : null,
        lastMove: lastIdx == null ? null : (to: lastIdx, from: null),
        moveCount: raw['threeMoveCount'] is int ? raw['threeMoveCount'] as int : 0,
      );
    }

    final m = raw['morrisState'] is Map ? raw['morrisState'] as Map : const {};
    final rawBoard = m['board'] is List ? m['board'] as List : const [];
    final board = List<Side?>.generate(
      24,
      (i) => i < rawBoard.length ? parseSide(rawBoard[i]) : null,
    );
    final handMap = m['inHand'] is Map ? m['inHand'] as Map : const {};
    final handX = handMap['X'] is int ? handMap['X'] as int : 0;
    final handO = handMap['O'] is int ? handMap['O'] as int : 0;
    final phase = switch (m['action']) {
      'MOVE' => Phase.move,
      'REMOVE' => Phase.remove,
      _ => Phase.place,
    };
    final mill = intList(m['lastMill']);
    final lastNode = m['lastMovedNode'] is int ? m['lastMovedNode'] as int : null;
    return Position.restore(
      variant: variant,
      board: board,
      turn: parseSide(m['currentTurn']) ?? Side.x,
      phase: phase,
      inHand: [handX, handO],
      queues: const [[], []],
      flying: m['allowFlying'] != false && flying,
      winner: parseSide(m['winner']) ?? winner,
      draw: m['isDraw'] == true || isDraw,
      line: mill.isNotEmpty ? mill : null,
      lastMove: lastNode == null ? null : (to: lastNode, from: null),
      moveCount: m['moveCount'] is int ? m['moveCount'] as int : 0,
    );
  }
}

extension _Also<T> on T {
  T also(void Function(T self) fn) {
    fn(this);
    return this;
  }
}
