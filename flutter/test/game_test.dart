import 'package:dooz_flutter/game.dart';
import 'package:dooz_flutter/i18n.dart';
import 'package:dooz_flutter/lan_transport.dart';
import 'package:dooz_flutter/learning.dart';
import 'package:dooz_flutter/room.dart';
import 'package:dooz_flutter/storage.dart';
import 'package:flutter_test/flutter_test.dart';

Position place(Position initial, List<int> cells) => cells.fold(
  initial,
  (state, cell) => state.play((to: cell, from: null))!,
);

class _FakePeer implements RoomPeer {
  final sent = <Map<String, dynamic>>[];

  @override
  void send(Map<String, dynamic> payload) => sent.add(payload);

  Map<String, dynamic> get latestState =>
      sent.lastWhere((m) => m['type'] == 'room:state')['room']
          as Map<String, dynamic>;
}

void main() {
  test('classic X wins and a finished board rejects additional moves', () {
    final won = place(Position.start(Variant.classic), [0, 3, 1, 4, 2]);
    expect(won.winner, Side.x);
    expect(won.line, [0, 1, 2]);
    expect(won.play((to: 8, from: null)), isNull);
  });

  test('classic full board ends in a draw', () {
    expect(
      place(Position.start(Variant.classic), [0, 1, 2, 4, 3, 5, 7, 6, 8]).draw,
      isTrue,
    );
  });

  test('infinite mode removes the oldest piece when placing a fourth', () {
    final state = place(Position.start(Variant.infinite), [0, 3, 1, 4, 6, 8, 2]);
    expect(state.board[0], isNull);
    expect(state.board[2], Side.x);
    expect(state.queues[Side.x.index], [1, 6, 2]);
    expect(state.winner, isNull);
    expect(state.expiringIndex, 3);
  });

  test('a Morris mill keeps the turn for a capture', () {
    final formed = place(Position.start(Variant.nine), [0, 3, 1, 5, 2]);
    expect(formed.phase, Phase.remove);
    expect(formed.turn, Side.x);
    expect(formed.play((to: 0, from: null)), isNull);
    final captured = formed.play((to: 3, from: null))!;
    expect(captured.board[3], isNull);
    expect(captured.turn, Side.o);
  });

  test('the twelve-piece rules include diagonal mills', () {
    final formed = place(Position.start(Variant.twelve), [0, 3, 8, 5, 16]);
    expect(formed.phase, Phase.remove);
    expect(formed.line, [0, 8, 16]);
  });

  test('the highest bot blocks an immediate win', () {
    final state = place(Position.start(Variant.classic), [0, 3, 1]);
    expect(chooseMove(state, bots.last), (to: 2, from: null));
  });

  test('daily puzzle generates valid two-move forced win and matching challenge code', () {
    const date = '2026-11-28';
    final board = dailyPuzzle(date);
    expect(board, hasLength(9));
    expect(immediateWins(board, Side.x), isEmpty);
    expect(canForceWin(board, Side.x, Side.x, 2), isTrue);
    expect(challengeCode(date), 'DOOZ-20261128');
  });

  test('reviewThree detects a missed immediate win after losing', () {
    final start = Position.start(Variant.classic);
    final afterMoves = place(start, [0, 3, 1, 4, 8]); // X missed win at 2
    final lesson = reviewThree([
      start,
      place(start, [0]),
      place(start, [0, 3]),
      place(start, [0, 3, 1]),
      place(start, [0, 3, 1, 4]),
      afterMoves,
    ], Side.x);
    expect(lesson, isNotNull);
    expect(lesson!.better, 2);
  });

  test('parseLanInvite normalizes Persian digits and rejects public IPs', () {
    expect(
      parseLanInvite(' ۱۹۲.۱۶۸.۴۳.۱:۴۵۰۰۰/abcde '),
      (address: '192.168.43.1', port: 45000, code: 'ABCDE'),
    );
    expect(parseLanInvite('8.8.8.8:45000/ABCDE'), isNull);
    expect(parseLanInvite('192.168.1.1:70000/ABCDE'), isNull);
    expect(parseLanInvite('172.32.0.1:45000/ABCDE'), isNull);
  });

  test('RoomCoordinator validates a full match and alternates starter on rematch', () {
    final coordinator = RoomCoordinator();
    final host = _FakePeer();
    final guest = _FakePeer();
    coordinator.connect(host);
    coordinator.connect(guest);

    coordinator.receive(
      host,
      '{"type":"room:create","playerName":"Host","variant":"THREE","boardRule":"CLASSIC","allowFlying":true,"turnTimeLimit":0}',
    );
    final code = host.latestState['code'] as String;
    coordinator.receive(
      guest,
      '{"type":"room:join","code":"$code","playerName":"Guest"}',
    );
    expect(guest.latestState['status'], 'PLAYING');

    for (final (peer, idx) in [
      (host, 0),
      (guest, 3),
      (host, 1),
      (guest, 4),
      (host, 2),
    ]) {
      coordinator.receive(peer, '{"type":"room:move_three","index":$idx}');
    }
    expect(host.latestState['status'], 'FINISHED');
    expect(host.latestState['winner'], 'X');

    coordinator.receive(host, '{"type":"room:rematch"}');
    coordinator.receive(guest, '{"type":"room:rematch"}');
    expect(guest.latestState['status'], 'PLAYING');
    expect(guest.latestState['threeTurn'], 'O');
  });

  test('DoozStore tracks coins without duplicates and unlocks bots', () {
    final store = DoozStore(persist: false);
    final first = store.recordCompletedRound(
      matchId: 'm1',
      mode: GameModeId.ai,
      roundVariant: Variant.classic,
      winner: Side.x,
      botId: 'baran',
      assisted: false,
    );
    expect(first.coinAwarded, isTrue);
    expect(first.newBadges, containsAll(['first_win', 'clean_win']));
    expect(store.coins, 1);
    expect(store.isBotUnlocked(1), isTrue);

    final dup = store.recordCompletedRound(
      matchId: 'm1',
      mode: GameModeId.ai,
      roundVariant: Variant.classic,
      winner: Side.x,
      botId: 'baran',
    );
    expect(dup.coinAwarded, isFalse);
    expect(store.coins, 1);
  });

  test('localizeDigits converts Western digits for Persian and Arabic', () {
    expect(localizeDigits(AppLang.fa, 123), '۱۲۳');
    expect(localizeDigits(AppLang.ar, 123), '١٢٣');
    expect(localizeDigits(AppLang.en, 123), '123');
  });
}
