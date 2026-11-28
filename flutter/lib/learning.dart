import 'dart:math';

import 'game.dart';

final _solved = <String, int>{};

int classicValue(List<Side?> board, Side turn) {
  if (findWinnerLine(board, classicLines, Side.x) != null) {
    return turn == Side.x ? 1 : -1;
  }
  if (findWinnerLine(board, classicLines, Side.o) != null) {
    return turn == Side.o ? 1 : -1;
  }
  final available = [
    for (var i = 0; i < 9; i++)
      if (board[i] == null) i,
  ];
  if (available.isEmpty) return 0;
  final key = '${board.map((c) => c == null ? '-' : c.symbol).join()}${turn.symbol}';
  final cached = _solved[key];
  if (cached != null) return cached;

  var best = -2;
  for (final index in available) {
    final next = [...board]..[index] = turn;
    final val = -classicValue(next, turn.other);
    if (val > best) best = val;
  }
  _solved[key] = best;
  return best;
}

List<int> bestClassicMoves(List<Side?> board, Side turn) {
  if (findWinnerLine(board, classicLines, Side.x) != null ||
      findWinnerLine(board, classicLines, Side.o) != null) {
    return const [];
  }
  final scored = <({int index, int value})>[];
  var best = -2;
  for (var i = 0; i < 9; i++) {
    if (board[i] != null) continue;
    final next = [...board]..[i] = turn;
    final val = -classicValue(next, turn.other);
    scored.add((index: i, value: val));
    if (val > best) best = val;
  }
  return [
    for (final entry in scored)
      if (entry.value == best) entry.index,
  ];
}

bool canForceWin(List<Side?> board, Side turn, Side hero, int movesLeft) {
  if (findWinnerLine(board, classicLines, Side.x) != null) return hero == Side.x;
  if (findWinnerLine(board, classicLines, Side.o) != null) return hero == Side.o;
  final available = [
    for (var i = 0; i < 9; i++)
      if (board[i] == null) i,
  ];
  if (available.isEmpty || movesLeft <= 0) return false;
  if (turn == hero) {
    for (final index in available) {
      final next = [...board]..[index] = turn;
      if (canForceWin(next, turn.other, hero, movesLeft - 1)) return true;
    }
    return false;
  }
  for (final index in available) {
    final next = [...board]..[index] = turn;
    if (!canForceWin(next, turn.other, hero, movesLeft)) return false;
  }
  return true;
}

List<int> immediateWins(List<Side?> board, Side player) => [
  for (var i = 0; i < 9; i++)
    if (board[i] == null &&
        findWinnerLine([...board]..[i] = player, classicLines, player) != null)
      i,
];

int _imul32(int a, int b) {
  final ah = (a >> 16) & 0xffff;
  final al = a & 0xffff;
  final bh = (b >> 16) & 0xffff;
  final bl = b & 0xffff;
  return ((al * bl) + (((ah * bl + al * bh) & 0xffff) << 16)) & 0xffffffff;
}

List<List<Side?>>? _dailyPuzzles;

List<Side?> dailyPuzzle(String date) {
  final parsed = DateTime.tryParse('${date}T12:00:00Z');
  if (!RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(date) ||
      parsed == null ||
      parsed.toUtc().toIso8601String().substring(0, 10) != date) {
    throw ArgumentError('Invalid puzzle date: $date');
  }
  if (_dailyPuzzles == null) {
    final generated = <List<Side?>>[];
    for (var a = 0; a < 9; a++) {
      for (var b = a + 1; b < 9; b++) {
        for (var c = 0; c < 9; c++) {
          for (var d = c + 1; d < 9; d++) {
            if ({a, b, c, d}.length != 4) continue;
            final board = List<Side?>.filled(9, null);
            board[a] = Side.x;
            board[b] = Side.x;
            board[c] = Side.o;
            board[d] = Side.o;
            if (findWinnerLine(board, classicLines, Side.x) == null &&
                findWinnerLine(board, classicLines, Side.o) == null &&
                immediateWins(board, Side.x).isEmpty &&
                canForceWin(board, Side.x, Side.x, 2)) {
              generated.add(board);
            }
          }
        }
      }
    }
    _dailyPuzzles = generated;
  }
  var hash = 2166136261;
  for (final code in 'dooz-daily-v1:$date'.codeUnits) {
    hash = _imul32((hash ^ code) & 0xffffffff, 16777619);
  }
  return List<Side?>.from(_dailyPuzzles![hash % _dailyPuzzles!.length]);
}

String tehranDay([DateTime? now]) {
  final tehran = (now ?? DateTime.now()).toUtc().add(
    const Duration(hours: 3, minutes: 30),
  );
  String pad(int n) => n.toString().padLeft(2, '0');
  return '${tehran.year.toString().padLeft(4, '0')}-${pad(tehran.month)}-${pad(tehran.day)}';
}

String challengeCode(String date) => 'DOOZ-${date.replaceAll('-', '')}';

class ThreeLesson {
  const ThreeLesson({
    required this.position,
    required this.played,
    required this.better,
    required this.message,
    required this.exact,
  });

  final Position position;
  final int played;
  final int better;
  final String message;
  final bool exact;
}

class MorrisLesson {
  const MorrisLesson({
    required this.position,
    required this.decision,
    required this.message,
  });

  final Position position;
  final Move decision;
  final String message;
}

ThreeLesson? reviewThree(List<Position> frames, Side hero) {
  for (var i = 0; i < frames.length - 1; i++) {
    final before = frames[i];
    final after = frames[i + 1];
    final played = after.lastMove?.to;
    if (before.turn != hero || played == null || before.ended) continue;

    int? better;
    if (before.variant == Variant.classic) {
      final choices = bestClassicMoves(before.board, hero);
      final actual = -classicValue(after.board, hero.other);
      final potential = classicValue(before.board, hero);
      if (potential <= actual || choices.isEmpty) continue;
      better = choices.first;
    } else {
      final wins = <int>[
        for (final move in before.legal)
          if (before.play(move)?.winner == hero) move.to,
      ];
      if (wins.isNotEmpty && !wins.contains(played)) {
        better = wins.first;
      } else {
        final danger = after.legal.any((m) => after.play(m)?.winner == hero.other);
        if (danger) {
          for (final move in before.legal) {
            final candidate = before.play(move);
            if (candidate != null &&
                !candidate.legal.any(
                  (reply) => candidate.play(reply)?.winner == hero.other,
                )) {
              better = move.to;
              break;
            }
          }
        }
      }
    }

    if (better == null || better == played) continue;
    final message = immediateWins(before.board, hero).contains(better)
        ? 'اینجا یک برد آماده داشتی. دوباره امتحان کن.'
        : immediateWins(after.board, hero.other).isNotEmpty
        ? 'این حرکت راه دوز حریف را باز گذاشت. راه امن‌تر را پیدا کن.'
        : 'اینجا فرصت نتیجهٔ بهتری وجود داشت. حرکت بهتر را پیدا کن.';
    return ThreeLesson(
      position: before,
      played: played,
      better: better,
      message: message,
      exact: before.variant == Variant.classic,
    );
  }
  return null;
}

MorrisLesson? reviewMorris(List<Position> frames, Side hero) {
  final mentor = bots.last;
  for (var i = 0; i < frames.length - 1; i++) {
    final state = frames[i];
    if (state.turn != hero || state.ended) continue;
    final decision = chooseMove(state, mentor, random: Random(0));
    if (decision == null) continue;
    final next = state.play(decision);
    if (next == null) continue;
    if (evaluateMorrisPosition(next, hero) -
            evaluateMorrisPosition(frames[i + 1], hero) >=
        45) {
      return MorrisLesson(
        position: state,
        decision: decision,
        message:
            'اینجا یک گزینهٔ تاکتیکی قوی‌تر برای بررسی وجود داشت. این پیشنهاد تحلیلی است، نه تضمین برد.',
      );
    }
  }
  return null;
}
