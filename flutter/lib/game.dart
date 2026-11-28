import 'dart:math';

enum Side {
  x,
  o;

  Side get other => this == x ? o : x;
  String get symbol => name.toUpperCase();
}

enum Variant {
  classic(0),
  infinite(0),
  nine(9),
  twelve(12);

  const Variant(this.reserve);
  final int reserve;
  bool get isMorris => reserve > 0;
}

enum Phase { place, move, remove }

typedef Move = ({int to, int? from});
typedef Edge = (int, int);

const classicLines = <List<int>>[
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

List<List<int>> _morrisLines(bool diagonal) => [
  for (var ring = 0; ring < 24; ring += 8)
    for (var corner = 0; corner < 8; corner += 2)
      [ring + corner, ring + corner + 1, ring + (corner + 2) % 8],
  for (var node = diagonal ? 0 : 1; node < 8; node += diagonal ? 1 : 2)
    [node, node + 8, node + 16],
];

List<Edge> _morrisEdges(bool diagonal) => [
  for (var ring = 0; ring < 24; ring += 8)
    for (var node = 0; node < 8; node++) (ring + node, ring + (node + 1) % 8),
  for (var node = diagonal ? 0 : 1; node < 8; node += diagonal ? 1 : 2)
    for (var ring = 0; ring < 16; ring += 8) (ring + node, ring + node + 8),
];

final _nineLines = _morrisLines(false);
final _twelveLines = _morrisLines(true);
final _nineEdges = _morrisEdges(false);
final _twelveEdges = _morrisEdges(true);

List<Edge> edgesFor(Variant variant) =>
    variant == Variant.twelve ? _twelveEdges : _nineEdges;

List<int>? findWinnerLine(List<Side?> board, List<List<int>> lines, Side side) {
  for (final line in lines) {
    if (line.every((cell) => board[cell] == side)) return line;
  }
  return null;
}

class Position {
  Position._(
    this.variant,
    this.board,
    this.turn,
    this.phase,
    this.inHand,
    this.queues,
    this.flying, {
    this.winner,
    this.draw = false,
    this.line,
    this.lastMove,
    this.moveCount = 0,
  });

  factory Position.start(
    Variant variant, {
    Side starter = Side.x,
    bool flying = true,
  }) => Position._(
    variant,
    List.filled(variant.isMorris ? 24 : 9, null),
    starter,
    Phase.place,
    [variant.reserve, variant.reserve],
    [const [], const []],
    flying,
  );

  factory Position.fromClassicBoard(
    List<Side?> board, {
    Side turn = Side.x,
    Variant variant = Variant.classic,
    List<List<int>>? queues,
    int moveCount = 0,
  }) => Position._(
    variant,
    List<Side?>.from(board),
    turn,
    Phase.place,
    const [0, 0],
    queues ?? const [[], []],
    false,
    moveCount: moveCount,
  );

  factory Position.restore({
    required Variant variant,
    required List<Side?> board,
    required Side turn,
    required Phase phase,
    required List<int> inHand,
    required List<List<int>> queues,
    required bool flying,
    Side? winner,
    bool draw = false,
    List<int>? line,
    Move? lastMove,
    int moveCount = 0,
  }) => Position._(
    variant,
    List<Side?>.from(board),
    turn,
    phase,
    List<int>.from(inHand),
    [for (final q in queues) List<int>.from(q)],
    flying,
    winner: winner,
    draw: draw,
    line: line == null ? null : List<int>.from(line),
    lastMove: lastMove,
    moveCount: moveCount,
  );

  final Variant variant;
  final List<Side?> board;
  final Side turn;
  final Phase phase;
  final List<int> inHand;
  final List<List<int>> queues;
  final bool flying;
  final Side? winner;
  final bool draw;
  final List<int>? line;
  final Move? lastMove;
  final int moveCount;

  bool get ended => winner != null || draw;
  int count(Side side) => board.where((cell) => cell == side).length;

  int? get expiringIndex {
    if (variant != Variant.infinite || ended) return null;
    final queue = queues[turn.index];
    return queue.length >= 3 ? queue.first : null;
  }

  List<List<int>> get lines => switch (variant) {
    Variant.nine => _nineLines,
    Variant.twelve => _twelveLines,
    _ => classicLines,
  };

  Iterable<int> get empty =>
      Iterable<int>.generate(board.length).where((node) => board[node] == null);

  Iterable<Move> get legal sync* {
    if (ended) return;
    if (phase == Phase.place) {
      for (final node in empty) {
        yield (to: node, from: null);
      }
    } else if (phase == Phase.remove) {
      final opponents = Iterable<int>.generate(
        board.length,
      ).where((node) => board[node] == turn.other);
      final exposed = opponents.where(
        (node) => !lines.any(
          (line) =>
              line.contains(node) &&
              line.every((cell) => board[cell] == turn.other),
        ),
      );
      for (final node in exposed.isEmpty ? opponents : exposed) {
        yield (to: node, from: null);
      }
    } else {
      final canFly = flying && inHand[turn.index] == 0 && count(turn) == 3;
      for (var from = 0; from < board.length; from++) {
        if (board[from] != turn) continue;
        final adjacent = edgesFor(variant)
            .where((edge) => edge.$1 == from || edge.$2 == from)
            .map((edge) => edge.$1 == from ? edge.$2 : edge.$1)
            .where((node) => board[node] == null);
        for (final to in canFly ? empty : adjacent) {
          yield (to: to, from: from);
        }
      }
    }
  }

  Position? play(Move move) => legal.contains(move) ? _apply(move) : null;

  Position withTimeoutWinner(Side timeoutWinner) => Position._(
    variant,
    board,
    turn,
    phase,
    inHand,
    queues,
    flying,
    winner: timeoutWinner,
    line: line,
    lastMove: lastMove,
    moveCount: moveCount,
  );

  Position _apply(Move move) {
    final next = [...board];
    final hand = [...inHand];
    final nextQueues = queues.map((queue) => [...queue]).toList();
    final nextCount = moveCount + 1;
    if (phase == Phase.remove) {
      next[move.to] = null;
    } else {
      if (move.from case final int from) next[from] = null;
      if (variant == Variant.infinite) {
        final queue = nextQueues[turn.index];
        if (queue.length == 3) next[queue.removeAt(0)] = null;
        queue.add(move.to);
      }
      next[move.to] = turn;
      if (variant.isMorris && phase == Phase.place) hand[turn.index]--;
      final mill = lines
          .where(
            (line) =>
                line.contains(move.to) &&
                line.every((cell) => next[cell] == turn),
          )
          .isEmpty
          ? null
          : lines.firstWhere(
              (line) =>
                  line.contains(move.to) &&
                  line.every((cell) => next[cell] == turn),
            );
      if (!variant.isMorris) {
        return Position._(
          variant,
          next,
          turn.other,
          Phase.place,
          hand,
          nextQueues,
          flying,
          winner: mill == null ? null : turn,
          draw: mill == null && !next.contains(null),
          line: mill,
          lastMove: move,
          moveCount: nextCount,
        );
      }
      if (mill != null && next.contains(turn.other)) {
        return Position._(
          variant,
          next,
          turn,
          Phase.remove,
          hand,
          nextQueues,
          flying,
          line: mill,
          lastMove: move,
          moveCount: nextCount,
        );
      }
    }

    final opponent = turn.other;
    final finishedPlacing = hand.every((reserve) => reserve == 0);
    if (finishedPlacing && !next.contains(null)) {
      return Position._(
        variant,
        next,
        turn,
        phase,
        hand,
        nextQueues,
        flying,
        draw: true,
        lastMove: move,
        moveCount: nextCount,
      );
    }
    final nextPhase = hand[opponent.index] > 0 ? Phase.place : Phase.move;
    final updated = Position._(
      variant,
      next,
      opponent,
      nextPhase,
      hand,
      nextQueues,
      flying,
      lastMove: move,
      moveCount: nextCount,
    );
    if ((nextPhase == Phase.move && updated.count(opponent) < 3) ||
        updated.legal.isEmpty) {
      return Position._(
        variant,
        next,
        opponent,
        nextPhase,
        hand,
        nextQueues,
        flying,
        winner: turn,
        lastMove: move,
        moveCount: nextCount,
      );
    }
    return updated;
  }
}

class Bot {
  const Bot(
    this.id,
    this.name,
    this.style,
    this.coins,
    this.classicDepth,
    this.infiniteDepth,
    this.morrisDepth,
    this.avatarAsset,
  );
  final String id;
  final String name;
  final String style;
  final int coins;
  final int classicDepth;
  final int infiniteDepth;
  final int morrisDepth;
  final String avatarAsset;
}

const bots = [
  Bot('baran', 'بارانِ برق‌پا', 'بازیگوش و حمله‌ور', 0, 1, 1, 1, 'robot-easy.jpg'),
  Bot('simin', 'سیمینِ سپردار', 'دفاع و بستن مسیر', 1, 2, 3, 1, 'robot-medium.jpg'),
  Bot('rostam', 'رستمِ دام‌گذار', 'تله و ضدحمله', 2, 3, 5, 2, 'robot-medium.jpg'),
  Bot('azar', 'آذرِ دودام', 'چند تهدید هم‌زمان', 5, 5, 7, 3, 'robot-hard.jpg'),
  Bot('zal', 'زالِ هفت‌خوان', 'برنامه‌ریزی چند نوبت جلوتر', 9, 7, 8, 4, 'robot-hard.jpg'),
  Bot('simorgh', 'سیمرغِ دوربین', 'بازی بی‌نقص در دوز کلاسیک', 15, 9, 10, 5, 'robot-hard.jpg'),
];

int evaluateMorrisPosition(Position state, Side side) {
  var score = state.variant.isMorris
      ? 65 *
            (state.count(side) +
                state.inHand[side.index] -
                state.count(side.other) -
                state.inHand[side.other.index])
      : 0;
  for (final line in state.lines) {
    final own = line.where((node) => state.board[node] == side).length;
    final opposing = line
        .where((node) => state.board[node] == side.other)
        .length;
    if (opposing == 0) score += [0, 2, 14, 28][own];
    if (own == 0) score -= [0, 2, 16, 28][opposing];
  }
  if (state.phase == Phase.remove) score += state.turn == side ? 65 : -65;
  return score;
}

Move? chooseMove(Position position, Bot bot, {Random? random}) {
  final moves = position.legal.toList();
  if (moves.isEmpty) return null;
  final rng = random ?? Random();
  final side = position.turn;

  if (!position.variant.isMorris && bot.id == 'baran') {
    if (rng.nextDouble() < 0.55) {
      for (final move in moves) {
        if (position._apply(move).winner == side) return move;
      }
    }
    if (rng.nextDouble() < 0.65) return moves[rng.nextInt(moves.length)];
  }
  if (position.variant.isMorris && bot.id == 'baran' && rng.nextDouble() < 0.65) {
    return moves[rng.nextInt(moves.length)];
  }

  if (!position.variant.isMorris && bot.id == 'simin') {
    for (final move in moves) {
      if (position._apply(move).winner == side) return move;
    }
    final opponentThreat = Position.fromClassicBoard(
      position.board,
      turn: side.other,
      variant: position.variant,
      queues: position.queues,
    );
    for (final oppMove in opponentThreat.legal) {
      if (opponentThreat._apply(oppMove).winner == side.other &&
          moves.any((m) => m.to == oppMove.to)) {
        return (to: oppMove.to, from: null);
      }
    }
  }

  if (position.variant.isMorris && bot.id == 'simin') {
    Move? bestSimin;
    var bestScore = -100000;
    for (final move in moves) {
      final next = position._apply(move);
      var threats = 0;
      for (final line in next.lines) {
        final opp = line.where((i) => next.board[i] == side.other).length;
        final empty = line.where((i) => next.board[i] == null).length;
        if (opp == 2 && empty == 1) threats++;
      }
      final score = evaluateMorrisPosition(next, side) - threats * 35;
      if (score > bestScore) {
        bestScore = score;
        bestSimin = move;
      }
    }
    if (bestSimin != null) return bestSimin;
  }

  final depth = position.variant.isMorris
      ? bot.morrisDepth
      : position.variant == Variant.infinite
      ? bot.infiniteDepth
      : bot.classicDepth;
  var budget = switch (bot.morrisDepth) {
    1 => 800,
    2 => 2400,
    3 => 4500,
    4 => 8500,
    _ => 14000,
  };

  int? search(Position state, int left, int alpha, int beta) {
    if (state.winner != null) {
      return state.winner == side ? 10000 + left : -10000 - left;
    }
    if (state.draw) return 0;
    if (left <= 0) return evaluateMorrisPosition(state, side);
    if (state.variant.isMorris && --budget < 0) return null;
    final maximizing = state.turn == side;
    var best = maximizing ? -20000 : 20000;
    for (final move in state.legal) {
      final next = state._apply(move);
      final value = search(
        next,
        left - (state.turn == next.turn ? 0 : 1),
        alpha,
        beta,
      );
      if (value == null) return null;
      if (maximizing) {
        best = max(best, value);
        alpha = max(alpha, best);
      } else {
        best = min(best, value);
        beta = min(beta, best);
      }
      if (alpha >= beta) break;
    }
    return best;
  }

  Move best = moves.first;
  for (var level = position.variant.isMorris ? 1 : depth; level <= depth; level++) {
    var bestScore = -20000;
    var candidate = best;
    for (final move in moves) {
      final next = position._apply(move);
      final score = search(
        next,
        level - (next.turn == side ? 0 : 1),
        bestScore,
        20000,
      );
      if (score == null) return best;
      if (score > bestScore) {
        bestScore = score;
        candidate = move;
      }
    }
    best = candidate;
  }
  return best;
}
