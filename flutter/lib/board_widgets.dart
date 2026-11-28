import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'game.dart';
import 'i18n.dart';
import 'storage.dart';

class DoozBoard extends StatelessWidget {
  const DoozBoard({
    super.key,
    required this.game,
    required this.selected,
    required this.hint,
    required this.onCell,
    required this.enabled,
    this.boardTheme = BoardThemeId.navy,
    this.pieceStyle = PieceStyleId.gemstone,
    this.customBoardColor,
    this.customXColor,
    this.customOColor,
    this.view3D = false,
    this.lang = AppLang.fa,
  });

  final Position game;
  final int? selected;
  final int? hint;
  final ValueChanged<int> onCell;
  final bool enabled;
  final BoardThemeId boardTheme;
  final PieceStyleId pieceStyle;
  final Color? customBoardColor;
  final Color? customXColor;
  final Color? customOColor;
  final bool view3D;
  final AppLang lang;

  @override
  Widget build(BuildContext context) {
    final surface = customBoardColor ?? boardTheme.surface;
    final cellBg = Color.lerp(surface, Colors.white, 0.08) ?? boardTheme.cell;
    final lineColor = boardTheme.line;
    final xColor = customXColor ?? const Color(0xfff07167);
    final oColor = customOColor ?? const Color(0xff52b788);

    Widget board = AspectRatio(
      aspectRatio: 1,
      child: LayoutBuilder(
        builder: (context, box) {
          final points = game.variant.isMorris
              ? [
                  for (final inset in [0.09, 0.24, 0.39]) ...[
                    Offset(inset, inset),
                    Offset(0.5, inset),
                    Offset(1 - inset, inset),
                    Offset(1 - inset, 0.5),
                    Offset(1 - inset, 1 - inset),
                    Offset(0.5, 1 - inset),
                    Offset(inset, 1 - inset),
                    Offset(inset, 0.5),
                  ],
                ]
              : [
                  for (var i = 0; i < 9; i++)
                    Offset((i % 3 + 0.5) / 3, (i ~/ 3 + 0.5) / 3),
                ];

          final side = box.maxWidth;
          final hit = game.variant.isMorris ? side * 0.108 : side / 3 - 12;
          final legal = enabled
              ? game.legal
                    .where((move) => move.from == selected)
                    .map((move) => move.to)
                    .toSet()
              : <int>{};
          final expiring = game.expiringIndex;
          final lastTo = game.lastMove?.to;
          final winLine = game.line ?? const <int>[];

          return DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [
                  surface,
                  Color.lerp(surface, Colors.black, 0.22) ?? surface,
                ],
              ),
              borderRadius: BorderRadius.circular(24),
              border: Border.all(
                color: lineColor.withAlpha(115),
                width: 1.5,
              ),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withAlpha(view3D ? 115 : 56),
                  blurRadius: view3D ? 28 : 14,
                  offset: Offset(0, view3D ? 18 : 6),
                ),
              ],
            ),
            child: Stack(
              children: [
                Positioned.fill(
                  child: CustomPaint(
                    painter: _BoardLinesPainter(
                      game: game,
                      points: points,
                      lineColor: lineColor,
                      winLine: winLine,
                    ),
                  ),
                ),
                for (final (index, point) in points.indexed)
                  Positioned(
                    left: point.dx * side - hit / 2,
                    top: point.dy * side - hit / 2,
                    width: hit,
                    height: hit,
                    child: _BoardNode(
                      index: index,
                      occupant: game.board[index],
                      isSelected: selected == index,
                      isHint: hint == index,
                      isLegal: legal.contains(index),
                      isExpiring: expiring == index,
                      isLastMove: lastTo == index,
                      isWinCell: winLine.contains(index),
                      isCaptureTarget:
                          enabled &&
                          game.phase == Phase.remove &&
                          legal.contains(index),
                      isMorris: game.variant.isMorris,
                      canTap:
                          enabled &&
                          (legal.contains(index) ||
                              (game.phase == Phase.move &&
                                  game.board[index] == game.turn)),
                      cellBg: cellBg,
                      lineColor: lineColor,
                      xColor: xColor,
                      oColor: oColor,
                      pieceStyle: pieceStyle,
                      hit: hit,
                      lang: lang,
                      onTap: () => onCell(index),
                    ),
                  ),
              ],
            ),
          );
        },
      ),
    );

    if (view3D) {
      board = Padding(
        padding: const EdgeInsets.symmetric(vertical: 10),
        child: Transform(
          alignment: Alignment.center,
          transform: Matrix4.identity()
            ..setEntry(3, 2, 0.0014)
            ..rotateX(-0.42),
          child: board,
        ),
      );
    }

    return board;
  }
}

class _BoardNode extends StatelessWidget {
  const _BoardNode({
    required this.index,
    required this.occupant,
    required this.isSelected,
    required this.isHint,
    required this.isLegal,
    required this.isExpiring,
    required this.isLastMove,
    required this.isWinCell,
    required this.isCaptureTarget,
    required this.isMorris,
    required this.canTap,
    required this.cellBg,
    required this.lineColor,
    required this.xColor,
    required this.oColor,
    required this.pieceStyle,
    required this.hit,
    required this.lang,
    required this.onTap,
  });

  final int index;
  final Side? occupant;
  final bool isSelected;
  final bool isHint;
  final bool isLegal;
  final bool isExpiring;
  final bool isLastMove;
  final bool isWinCell;
  final bool isCaptureTarget;
  final bool isMorris;
  final bool canTap;
  final Color cellBg;
  final Color lineColor;
  final Color xColor;
  final Color oColor;
  final PieceStyleId pieceStyle;
  final double hit;
  final AppLang lang;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final bgColor = isSelected || isHint
        ? const Color(0xff937247)
        : isWinCell
        ? const Color(0xff2f6d52)
        : cellBg;

    final border = isCaptureTarget
        ? Border.all(color: const Color(0xffe9c46a), width: 2.2)
        : isLastMove && occupant != null
        ? Border.all(color: Colors.white.withAlpha(166), width: 1.5)
        : isHint
        ? Border.all(color: const Color(0xfff4d35e), width: 2)
        : null;

    return Semantics(
      label:
          '${localizeDigits(lang, index + 1)}${occupant == null ? '' : ' ${occupant!.symbol}'}',
      button: canTap,
      child: Material(
        color: bgColor,
        shape: isMorris
            ? const CircleBorder()
            : RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        child: InkWell(
          onTap: canTap ? onTap : null,
          customBorder: isMorris
              ? const CircleBorder()
              : RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          child: Container(
            decoration: BoxDecoration(
              shape: isMorris ? BoxShape.circle : BoxShape.rectangle,
              borderRadius: isMorris ? null : BorderRadius.circular(14),
              border: border,
            ),
            child: Center(
              child: occupant == null
                  ? (isLegal
                        ? Container(
                            width: isMorris ? 8 : 10,
                            height: isMorris ? 8 : 10,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              color: isHint
                                  ? const Color(0xfff4d35e)
                                  : lineColor.withAlpha(184),
                            ),
                          )
                        : null)
                  : Opacity(
                      opacity: isExpiring ? 0.55 : 1,
                      child: PieceGlyph(
                        side: occupant!,
                        style: pieceStyle,
                        color: occupant == Side.x ? xColor : oColor,
                        size: hit * 0.72,
                        expiring: isExpiring,
                      ),
                    ),
            ),
          ),
        ),
      ),
    );
  }
}

class PieceGlyph extends StatelessWidget {
  const PieceGlyph({
    super.key,
    required this.side,
    required this.style,
    required this.color,
    required this.size,
    this.expiring = false,
  });

  final Side side;
  final PieceStyleId style;
  final Color color;
  final double size;
  final bool expiring;

  @override
  Widget build(BuildContext context) {
    if (style == PieceStyleId.classic) {
      return Icon(
        side == Side.x ? Icons.close_rounded : Icons.circle_outlined,
        color: color,
        size: size,
      );
    }

    final innerColor = Color.lerp(color, Colors.white, 0.35) ?? color;
    final darkColor = Color.lerp(color, Colors.black, 0.32) ?? color;
    final iconData = switch (style) {
      PieceStyleId.crown => side == Side.x ? Icons.workspace_premium : Icons.shield_outlined,
      PieceStyleId.nature => side == Side.x ? Icons.local_florist : Icons.eco_outlined,
      PieceStyleId.neon => side == Side.x ? Icons.diamond_outlined : Icons.hexagon_outlined,
      _ => side == Side.x ? Icons.close_rounded : Icons.circle_outlined,
    };

    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        gradient: RadialGradient(
          center: const Alignment(-0.3, -0.35),
          colors: [innerColor, color, darkColor],
        ),
        border: Border.all(
          color: expiring
              ? const Color(0xfff4a261)
              : Colors.white.withAlpha(style == PieceStyleId.neon ? 217 : 115),
          width: style == PieceStyleId.brass ? 2.2 : 1.4,
        ),
        boxShadow: [
          BoxShadow(
            color: (style == PieceStyleId.neon ? color : Colors.black)
                .withAlpha(style == PieceStyleId.neon ? 140 : 90),
            blurRadius: style == PieceStyleId.neon ? 10 : 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Center(
        child: Icon(
          iconData,
          color: Colors.white.withAlpha(235),
          size: size * 0.56,
        ),
      ),
    );
  }
}

class _BoardLinesPainter extends CustomPainter {
  _BoardLinesPainter({
    required this.game,
    required this.points,
    required this.lineColor,
    required this.winLine,
  });

  final Position game;
  final List<Offset> points;
  final Color lineColor;
  final List<int> winLine;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = lineColor.withAlpha(199)
      ..strokeWidth = game.variant.isMorris ? 2.2 : 2.6
      ..strokeCap = StrokeCap.round;
    Offset pos(int i) =>
        Offset(points[i].dx * size.width, points[i].dy * size.height);

    if (game.variant.isMorris) {
      for (final (from, to) in edgesFor(game.variant)) {
        canvas.drawLine(pos(from), pos(to), paint);
      }
    } else {
      final third = size.width / 3;
      for (final k in [1, 2]) {
        canvas.drawLine(Offset(third * k, 12), Offset(third * k, size.height - 12), paint);
        canvas.drawLine(Offset(12, third * k), Offset(size.width - 12, third * k), paint);
      }
    }

    if (winLine.length == 3) {
      final winPaint = Paint()
        ..color = const Color(0xfff4d35e)
        ..strokeWidth = 5
        ..strokeCap = StrokeCap.round;
      canvas.drawLine(pos(winLine.first), pos(winLine.last), winPaint);
    }
  }

  @override
  bool shouldRepaint(_BoardLinesPainter oldDelegate) =>
      oldDelegate.game.variant != game.variant ||
      oldDelegate.lineColor != lineColor ||
      oldDelegate.winLine.length != winLine.length;
}

class PieceTray extends StatelessWidget {
  const PieceTray({
    super.key,
    required this.xInHand,
    required this.oInHand,
    required this.xOnBoard,
    required this.oOnBoard,
    required this.lang,
  });

  final int xInHand;
  final int oInHand;
  final int xOnBoard;
  final int oOnBoard;
  final AppLang lang;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Card(
      margin: EdgeInsets.zero,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            _SideReserve(
              label: 'X',
              inHand: xInHand,
              onBoard: xOnBoard,
              color: const Color(0xfff07167),
              lang: lang,
            ),
            Container(width: 1, height: 24, color: scheme.outlineVariant),
            _SideReserve(
              label: 'O',
              inHand: oInHand,
              onBoard: oOnBoard,
              color: const Color(0xff52b788),
              lang: lang,
            ),
          ],
        ),
      ),
    );
  }
}

class _SideReserve extends StatelessWidget {
  const _SideReserve({
    required this.label,
    required this.inHand,
    required this.onBoard,
    required this.color,
    required this.lang,
  });

  final String label;
  final int inHand;
  final int onBoard;
  final Color color;
  final AppLang lang;

  @override
  Widget build(BuildContext context) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      CircleAvatar(
        radius: 10,
        backgroundColor: color.withAlpha(51),
        child: Text(
          label,
          style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: color),
        ),
      ),
      const SizedBox(width: 8),
      Text(
        'در دست ${localizeDigits(lang, math.max(0, inHand))} · روی صفحه ${localizeDigits(lang, onBoard)}',
        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
      ),
    ],
  );
}
