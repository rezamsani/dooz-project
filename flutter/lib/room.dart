import 'dart:convert';
import 'dart:math';

import 'game.dart';

const quickEmotes = <({String id, String label})>[
  (id: 'salam', label: 'سلام!'),
  (id: 'nice', label: 'آفرین!'),
  (id: 'wow', label: 'عجب حرکتی!'),
  (id: 'gg', label: 'بازی خوبی بود'),
  (id: 'hurry', label: 'نوبت شماست!'),
];

class RoomPlayerInfo {
  const RoomPlayerInfo({
    required this.name,
    required this.connected,
    this.avatar = 'mint',
  });

  final String name;
  final bool connected;
  final String avatar;

  Map<String, dynamic> toJson() => {
    'name': name,
    'connected': connected,
    'avatar': {'cartoon': avatar, 'gravatarHash': null},
  };

  factory RoomPlayerInfo.fromJson(Map<String, dynamic> json) {
    final avatarObj = json['avatar'];
    final cartoon = avatarObj is Map && avatarObj['cartoon'] is String
        ? avatarObj['cartoon'] as String
        : 'mint';
    return RoomPlayerInfo(
      name: json['name'] is String ? json['name'] as String : 'بازیکن',
      connected: json['connected'] == true,
      avatar: cartoon,
    );
  }
}

class RoomSnapshot {
  const RoomSnapshot({
    required this.code,
    required this.roundId,
    required this.variant,
    required this.flying,
    required this.turnTimeLimit,
    required this.status,
    required this.playerX,
    required this.playerO,
    required this.scores,
    required this.rematchVotes,
    required this.drawOfferFrom,
    required this.position,
    this.targetWins = 0,
    this.seriesWinner,
    this.endReason,
  });

  final String code;
  final String roundId;
  final Variant variant;
  final bool flying;
  final int turnTimeLimit;
  final String status; // WAITING | PLAYING | FINISHED
  final RoomPlayerInfo? playerX;
  final RoomPlayerInfo? playerO;
  final ({int x, int o, int draws}) scores;
  final List<Side> rematchVotes;
  final Side? drawOfferFrom;
  final Position position;
  final int targetWins;
  final Side? seriesWinner;
  final String? endReason;

  Map<String, dynamic> toJson() {
    String? sideName(Side? s) => s?.symbol;
    return {
      'code': code,
      'roundId': roundId,
      'series': {'targetWins': targetWins, 'winner': sideName(seriesWinner)},
      'variant': switch (variant) {
        Variant.nine => 'NINE',
        Variant.twelve => 'TWELVE',
        _ => 'THREE',
      },
      'boardRule': variant == Variant.infinite ? 'INFINITE' : 'CLASSIC',
      'allowFlying': flying,
      'turnTimeLimit': turnTimeLimit,
      'status': status,
      'players': {'X': playerX?.toJson(), 'O': playerO?.toJson()},
      'scores': {'X': scores.x, 'O': scores.o, 'draws': scores.draws},
      'rematchVotes': [for (final s in rematchVotes) s.symbol],
      'drawOfferFrom': sideName(drawOfferFrom),
      'threeBoard': [for (final c in position.board) sideName(c)],
      'threeXQueue': position.queues[0],
      'threeOQueue': position.queues[1],
      'threeTurn': position.turn.symbol,
      'threeMoveCount': position.moveCount,
      'threeLastMove': position.lastMove?.to,
      'threeWin': position.winner != null && position.line != null && !variant.isMorris
          ? {'winner': position.winner!.symbol, 'cells': position.line}
          : null,
      'threeDraw': !variant.isMorris && position.draw,
      'morrisState': variant.isMorris
          ? {
              'variant': variant == Variant.twelve ? 'TWELVE' : 'NINE',
              'board': [for (final c in position.board) sideName(c)],
              'inHand': {'X': position.inHand[0], 'O': position.inHand[1]},
              'captured': {'X': 0, 'O': 0},
              'currentTurn': position.turn.symbol,
              'action': switch (position.phase) {
                Phase.place => 'PLACE',
                Phase.move => 'MOVE',
                Phase.remove => 'REMOVE',
              },
              'selectedNode': null,
              'lastMill': position.line,
              'lastMovedNode': position.lastMove?.to,
              'winner': sideName(position.winner),
              'isDraw': position.draw,
              'moveCount': position.moveCount,
              'allowFlying': flying,
            }
          : null,
      'winner': sideName(position.winner),
      'isDraw': position.draw,
      'endReason': endReason,
    };
  }
}

abstract interface class RoomPeer {
  void send(Map<String, dynamic> payload);
}

class _PeerSlot {
  _PeerSlot({
    required this.peer,
    required this.name,
    required this.avatar,
    required this.token,
  });

  RoomPeer? peer;
  final String name;
  final String avatar;
  final String token;
}

class RoomCoordinator {
  RoomCoordinator({Random? random}) : _random = random ?? Random();

  static const _alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  final Random _random;

  String? _code;
  String _roundId = '';
  int _targetWins = 0;
  Side? _seriesWinner;
  Variant _variant = Variant.classic;
  bool _flying = true;
  int _turnTimeLimit = 0;
  String _status = 'WAITING';
  _PeerSlot? _slotX;
  _PeerSlot? _slotO;
  int _scoreX = 0;
  int _scoreO = 0;
  int _draws = 0;
  Side _starter = Side.x;
  final Set<Side> _rematchVotes = {};
  Side? _drawOfferFrom;
  Position _position = Position.start(Variant.classic);
  String? _endReason;

  final Map<RoomPeer, Side> _peerRoles = {};
  final Map<RoomPeer, String> _peerTokens = {};

  String? get roomCode => _code;

  void connect(RoomPeer peer) {
    _peerTokens[peer] = _randomHex(16);
  }

  void disconnect(RoomPeer peer) {
    final role = _peerRoles[peer];
    if (role != null) {
      final slot = role == Side.x ? _slotX : _slotO;
      if (slot != null && slot.peer == peer) {
        slot.peer = null;
        _broadcastState();
      }
    }
    _peerRoles.remove(peer);
    _peerTokens.remove(peer);
  }

  void receive(RoomPeer peer, String rawJson) {
    if (rawJson.length > 4096) return;
    dynamic decoded;
    try {
      decoded = _decodeMap(rawJson);
    } catch (_) {
      return;
    }
    if (decoded == null) return;
    final type = decoded['type'];
    if (type is! String) return;

    switch (type) {
      case 'session:hello':
        final incoming = decoded['token'];
        final token = incoming is String && incoming.length >= 16
            ? incoming
            : _randomHex(16);
        _peerTokens[peer] = token;
        peer.send({'type': 'session:welcome', 'token': token, 'playerId': token});
        return;
      case 'room:create':
        _createRoom(peer, decoded);
        return;
      case 'room:join':
        _joinRoom(peer, decoded);
        return;
      case 'room:move_three':
        final idx = decoded['index'];
        if (idx is int && !_variant.isMorris) _applyMove(peer, (to: idx, from: null));
        return;
      case 'room:morris_place':
        final nodeId = decoded['nodeId'];
        if (nodeId is int && _variant.isMorris && _position.phase == Phase.place) {
          _applyMove(peer, (to: nodeId, from: null));
        }
        return;
      case 'room:morris_move':
        final from = decoded['from'];
        final to = decoded['to'];
        if (from is int && to is int && _variant.isMorris && _position.phase == Phase.move) {
          _applyMove(peer, (to: to, from: from));
        }
        return;
      case 'room:morris_remove':
        final target = decoded['target'];
        if (target is int && _variant.isMorris && _position.phase == Phase.remove) {
          _applyMove(peer, (to: target, from: null));
        }
        return;
      case 'room:resign':
        _resign(peer);
        return;
      case 'room:timeout':
        _timeout(peer);
        return;
      case 'room:draw_offer':
        _offerDraw(peer);
        return;
      case 'room:draw_respond':
        _respondDraw(peer, decoded['accept'] == true);
        return;
      case 'room:rematch':
        _voteRematch(peer);
        return;
      case 'room:emote':
        _sendEmote(peer, decoded['emoteId']);
        return;
      case 'room:leave':
        disconnect(peer);
        return;
    }
  }

  void _createRoom(RoomPeer peer, Map<String, dynamic> msg) {
    final name = _cleanName(msg['playerName'], 'بازیکن ۱');
    final avatar = _cleanAvatar(msg['avatar']);
    final vRaw = msg['variant'];
    final rRaw = msg['boardRule'];
    _variant = switch (vRaw) {
      'NINE' => Variant.nine,
      'TWELVE' => Variant.twelve,
      _ => rRaw == 'INFINITE' ? Variant.infinite : Variant.classic,
    };
    _flying = msg['allowFlying'] != false;
    final limit = msg['turnTimeLimit'];
    _turnTimeLimit = (limit == 15 || limit == 30 || limit == 60) ? limit as int : 0;
    _targetWins = msg['targetWins'] == 3 ? 3 : 0;
    _seriesWinner = null;
    _code = List.generate(5, (_) => _alphabet[_random.nextInt(_alphabet.length)]).join();
    _roundId = _randomHex(8);
    _status = 'WAITING';
    _scoreX = 0;
    _scoreO = 0;
    _draws = 0;
    _starter = Side.x;
    _rematchVotes.clear();
    _drawOfferFrom = null;
    _endReason = null;
    _position = Position.start(_variant, starter: _starter, flying: _flying);

    final token = _peerTokens[peer] ?? _randomHex(16);
    _slotX = _PeerSlot(peer: peer, name: name, avatar: avatar, token: token);
    _slotO = null;
    _peerRoles.clear();
    _peerRoles[peer] = Side.x;
    _broadcastState();
  }

  void _joinRoom(RoomPeer peer, Map<String, dynamic> msg) {
    final code = msg['code'];
    if (_code == null || code is! String || code.trim().toUpperCase() != _code) {
      peer.send({'type': 'room:error', 'message': 'اتاقی با این کد پیدا نشد یا منقضی شده است.'});
      return;
    }
    if (_variant == Variant.twelve && msg['allowTwelve'] == false) {
      peer.send({'type': 'room:error', 'message': 'برای بازی دوز ۱۲ تایی با این دعوت، این بازی باید در برنامهٔ مهمان باز شده باشد.'});
      return;
    }
    final token = _peerTokens[peer] ?? _randomHex(16);
    if (_slotO != null) {
      if (_slotO!.token == token && _slotO!.peer == null) {
        _slotO!.peer = peer;
        _peerRoles[peer] = Side.o;
        _broadcastState();
        return;
      }
      peer.send({'type': 'room:error', 'message': 'این اتاق تکمیل شده است (۲ بازیکن حاضرند).'});
      return;
    }

    final name = _cleanName(msg['playerName'], 'بازیکن ۲');
    final avatar = _cleanAvatar(msg['avatar']);
    _slotO = _PeerSlot(peer: peer, name: name, avatar: avatar, token: token);
    _peerRoles[peer] = Side.o;
    _status = 'PLAYING';
    _broadcastState();
  }

  void _applyMove(RoomPeer peer, Move move) {
    final role = _peerRoles[peer];
    if (role == null || _status != 'PLAYING' || _position.turn != role) return;
    final next = _position.play(move);
    if (next == null) return;
    _position = next;
    _drawOfferFrom = null;
    if (next.ended) {
      _finishRound(next.winner, 'NORMAL');
    }
    _broadcastState();
  }

  void _resign(RoomPeer peer) {
    final role = _peerRoles[peer];
    if (role == null || _status != 'PLAYING') return;
    _position = _position.withTimeoutWinner(role.other);
    _finishRound(role.other, 'RESIGN');
    _broadcastState();
  }

  void _timeout(RoomPeer peer) {
    final role = _peerRoles[peer];
    if (role == null || _status != 'PLAYING' || _turnTimeLimit == 0) return;
    final winner = _position.turn.other;
    _position = _position.withTimeoutWinner(winner);
    _finishRound(winner, 'TIMEOUT');
    _broadcastState();
  }

  void _offerDraw(RoomPeer peer) {
    final role = _peerRoles[peer];
    if (role == null || _status != 'PLAYING' || _drawOfferFrom != null) return;
    _drawOfferFrom = role;
    _broadcastState();
  }

  void _respondDraw(RoomPeer peer, bool accept) {
    final role = _peerRoles[peer];
    if (role == null || _status != 'PLAYING' || _drawOfferFrom == null || _drawOfferFrom == role) {
      return;
    }
    _drawOfferFrom = null;
    if (accept) {
      _finishRound(null, 'DRAW_AGREED');
    }
    _broadcastState();
  }

  void _voteRematch(RoomPeer peer) {
    final role = _peerRoles[peer];
    if (role == null || _status != 'FINISHED' || _seriesWinner != null) return;
    _rematchVotes.add(role);
    if (_rematchVotes.length == 2) {
      _rematchVotes.clear();
      _drawOfferFrom = null;
      _endReason = null;
      _starter = _starter.other;
      _roundId = _randomHex(8);
      _status = 'PLAYING';
      _position = Position.start(_variant, starter: _starter, flying: _flying);
    }
    _broadcastState();
  }

  void _sendEmote(RoomPeer peer, dynamic emoteId) {
    final role = _peerRoles[peer];
    if (role == null || emoteId is! String || !quickEmotes.any((e) => e.id == emoteId)) {
      return;
    }
    final slot = role == Side.x ? _slotX : _slotO;
    final payload = {
      'type': 'room:emote',
      'from': role.symbol,
      'senderName': slot?.name ?? 'بازیکن',
      'emoteId': emoteId,
      'timestamp': DateTime.now().millisecondsSinceEpoch,
    };
    _slotX?.peer?.send(payload);
    _slotO?.peer?.send(payload);
  }

  void _finishRound(Side? winner, String reason) {
    _status = 'FINISHED';
    _endReason = reason;
    if (winner == Side.x) {
      _scoreX++;
      if (_targetWins > 0 && _scoreX >= _targetWins) _seriesWinner = Side.x;
    } else if (winner == Side.o) {
      _scoreO++;
      if (_targetWins > 0 && _scoreO >= _targetWins) _seriesWinner = Side.o;
    } else {
      _draws++;
    }
  }

  void _broadcastState() {
    if (_code == null) return;
    final snap = RoomSnapshot(
      code: _code!,
      roundId: _roundId,
      variant: _variant,
      flying: _flying,
      turnTimeLimit: _turnTimeLimit,
      status: _status,
      playerX: _slotX == null
          ? null
          : RoomPlayerInfo(name: _slotX!.name, connected: _slotX!.peer != null, avatar: _slotX!.avatar),
      playerO: _slotO == null
          ? null
          : RoomPlayerInfo(name: _slotO!.name, connected: _slotO!.peer != null, avatar: _slotO!.avatar),
      scores: (x: _scoreX, o: _scoreO, draws: _draws),
      rematchVotes: _rematchVotes.toList(),
      drawOfferFrom: _drawOfferFrom,
      position: _position,
      targetWins: _targetWins,
      seriesWinner: _seriesWinner,
      endReason: _endReason,
    ).toJson();
    _slotX?.peer?.send({'type': 'room:state', 'room': snap, 'yourRole': 'X'});
    _slotO?.peer?.send({'type': 'room:state', 'room': snap, 'yourRole': 'O'});
  }

  String _cleanName(dynamic raw, String fallback) {
    if (raw is! String) return fallback;
    final trimmed = raw.trim().replaceAll(RegExp(r'\s+'), ' ');
    if (trimmed.isEmpty) return fallback;
    return trimmed.length > 18 ? trimmed.substring(0, 18) : trimmed;
  }

  String _cleanAvatar(dynamic raw) {
    if (raw is Map && raw['cartoon'] is String) return raw['cartoon'] as String;
    if (raw is String && raw.isNotEmpty) return raw;
    return 'mint';
  }

  String _randomHex(int bytes) =>
      List.generate(bytes, (_) => _random.nextInt(256).toRadixString(16).padLeft(2, '0')).join();

  Map<String, dynamic>? _decodeMap(String text) {
    final decoded = jsonDecode(text);
    return decoded is Map<String, dynamic> ? decoded : null;
  }
}
