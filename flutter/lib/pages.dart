import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'board_widgets.dart';
import 'game.dart';
import 'i18n.dart';
import 'learning.dart';
import 'storage.dart';

class DoozPalette {
  const DoozPalette({
    required this.dark,
    required this.canvas,
    required this.surface,
    required this.ink,
    required this.muted,
    required this.line,
    required this.soft,
    required this.accent,
    required this.gold,
  });

  final bool dark;
  final Color canvas;
  final Color surface;
  final Color ink;
  final Color muted;
  final Color line;
  final Color soft;
  final Color accent;
  final Color gold;

  static const _darkPalette = DoozPalette(
    dark: true,
    canvas: Color(0xff101d18),
    surface: Color(0xff192a22),
    ink: Color(0xfff7f3e7),
    muted: Color(0xffaec2b6),
    line: Color(0xff33483d),
    soft: Color(0xff253e32),
    accent: Color(0xffa6ddba),
    gold: Color(0xfff0c188),
  );

  static const _lightPalette = DoozPalette(
    dark: false,
    canvas: Color(0xfff5f1e8),
    surface: Color(0xfffffdf7),
    ink: Color(0xff1a332a),
    muted: Color(0xff576d62),
    line: Color(0xffd9dfd2),
    soft: Color(0xffe6efe4),
    accent: Color(0xff216b54),
    gold: Color(0xff8c5a23),
  );

  static DoozPalette of(bool dark) => dark ? _darkPalette : _lightPalette;
}

class DoozCard extends StatelessWidget {
  const DoozCard({
    super.key,
    required this.palette,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.margin = EdgeInsets.zero,
    this.highlighted = false,
  });

  final DoozPalette palette;
  final Widget child;
  final EdgeInsetsGeometry padding;
  final EdgeInsetsGeometry margin;
  final bool highlighted;

  @override
  Widget build(BuildContext context) => Container(
    margin: margin,
    padding: padding,
    decoration: BoxDecoration(
      color: highlighted ? palette.soft : palette.surface,
      borderRadius: BorderRadius.circular(18),
      border: Border.all(
        color: highlighted ? palette.accent : palette.line,
        width: highlighted ? 1.4 : 1,
      ),
    ),
    child: child,
  );
}

class DoozSectionTitle extends StatelessWidget {
  const DoozSectionTitle({
    super.key,
    required this.title,
    this.subtitle,
    this.trailing,
    required this.palette,
  });

  final String title;
  final String? subtitle;
  final Widget? trailing;
  final DoozPalette palette;

  @override
  Widget build(BuildContext context) => Row(
    crossAxisAlignment: CrossAxisAlignment.center,
    children: [
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              title,
              style: TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w800,
                color: palette.ink,
              ),
            ),
            if (subtitle != null)
              Padding(
                padding: const EdgeInsets.only(top: 2),
                child: Text(
                  subtitle!,
                  style: TextStyle(fontSize: 12, color: palette.muted),
                ),
              ),
          ],
        ),
      ),
      if (trailing != null) trailing!,
    ],
  );
}

class DailyChallengeView extends StatefulWidget {
  const DailyChallengeView({
    super.key,
    required this.store,
    required this.onBack,
  });

  final DoozStore store;
  final VoidCallback onBack;

  @override
  State<DailyChallengeView> createState() => _DailyChallengeViewState();
}

class _DailyChallengeViewState extends State<DailyChallengeView> {
  final _codeCtrl = TextEditingController();
  late String _today;
  late String _date;
  late List<Side?> _board;
  String _status = 'PLAYING'; // PLAYING | SOLVED | FAILED
  int _moves = 0;
  bool _started = false;
  String _message = 'یک موقعیت کوچک؛ یک برد هوشمندانه.';

  @override
  void initState() {
    super.initState();
    _today = tehranDay();
    _date = _today;
    _board = dailyPuzzle(_date);
    _restoreSolved();
  }

  @override
  void dispose() {
    _codeCtrl.dispose();
    super.dispose();
  }

  void _restoreSolved() {
    final matched = widget.store.dailySolved.where((r) => r.date == _date);
    final record = matched.isEmpty ? null : matched.first;
    if (record != null) {
      _status = 'SOLVED';
      _moves = record.moves;
      _message = 'این معما را قبلاً حل کرده‌ای؛ نتیجهٔ تو ثبت شده است.';
    }
  }

  void _reset() {
    setState(() {
      _board = dailyPuzzle(_date);
      _status = 'PLAYING';
      _moves = 0;
      _started = false;
      _message = 'یک فرصت تازه؛ قبل از لمس، هر دو حرکت را ببین.';
    });
  }

  void _openCode() {
    final match = RegExp(
      r'^(?:DOOZ-)?(\d{4})-?(\d{2})-?(\d{2})$',
      caseSensitive: false,
    ).firstMatch(_codeCtrl.text.trim());
    if (match == null) {
      setState(() => _message = 'کد چالش معتبر نیست.');
      return;
    }
    final candidate = '${match.group(1)}-${match.group(2)}-${match.group(3)}';
    if (candidate.compareTo(_today) > 0) {
      setState(() => _message = 'روز این چالش هنوز نرسیده است.');
      return;
    }
    try {
      final loaded = dailyPuzzle(candidate);
      setState(() {
        _date = candidate;
        _board = loaded;
        _status = 'PLAYING';
        _moves = 0;
        _started = false;
        _message = 'یک موقعیت کوچک؛ یک برد هوشمندانه.';
        _restoreSolved();
      });
    } catch (_) {
      setState(() => _message = 'کد چالش معتبر نیست.');
    }
  }

  void _play(int index) {
    if (_status != 'PLAYING' || _board[index] != null) return;
    if (!_started) {
      widget.store.startDailyAttempt(_date);
      _started = true;
    }
    final next = [..._board]..[index] = Side.x;
    _moves++;
    if (findWinnerLine(next, classicLines, Side.x) != null) {
      widget.store.solveDaily(_date, _moves);
      setState(() {
        _board = next;
        _status = 'SOLVED';
        _message = 'آفرین! بهترین دفاع هم جلوی فکرت را نگرفت.';
      });
      return;
    }

    final replies = bestClassicMoves(next, Side.o);
    final blocking = replies.where((cell) {
      final after = [...next]..[cell] = Side.o;
      return !canForceWin(after, Side.x, Side.x, 2 - _moves);
    });
    final chosen = blocking.isNotEmpty
        ? blocking.first
        : (replies.isNotEmpty ? replies.first : null);
    if (chosen != null) next[chosen] = Side.o;

    final ended =
        _moves >= 2 ||
        findWinnerLine(next, classicLines, Side.o) != null ||
        !next.contains(null);
    setState(() {
      _board = next;
      if (ended) {
        _status = 'FAILED';
        _message = 'این مسیر به برد دوحرکتی نرسید. از موقعیت اول دوباره فکر کن.';
      } else {
        _message = 'حریف پاسخ داد؛ حرکت برنده را پیدا کن.';
      }
    });
  }

  Future<void> _copyShareSummary() async {
    final code = challengeCode(_date);
    final lang = widget.store.lang;
    final text =
        'معمای دوز $code را در ${localizeDigits(lang, _moves)} حرکت حل کردم!';
    await Clipboard.setData(ClipboardData(text: text));
    if (!mounted) return;
    setState(() => _message = 'نتیجه در کلیپ‌بورد کپی شد تا برای دوستت بفرستی.');
  }

  @override
  Widget build(BuildContext context) {
    final lang = widget.store.lang;
    final p = DoozPalette.of(widget.store.dark);
    final win = findWinnerLine(_board, classicLines, Side.x);
    final pos = Position.restore(
      variant: Variant.classic,
      board: _board,
      turn: Side.x,
      phase: Phase.place,
      inHand: const [0, 0],
      queues: const [[], []],
      flying: false,
      winner: win != null ? Side.x : null,
      line: win,
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        DoozCard(
          palette: p,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      _date == _today ? 'معمای امروز' : 'معمای دوستت',
                      style: TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.w900,
                        color: p.ink,
                      ),
                    ),
                  ),
                  TextButton.icon(
                    onPressed: widget.onBack,
                    icon: const Icon(Icons.arrow_back, size: 18),
                    label: const Text('برگشت'),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                'تو X هستی. حتی با بهترین دفاع حریف، با حداکثر دو حرکت خودت ببر.',
                style: TextStyle(fontSize: 13, color: p.muted, height: 1.6),
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  _BadgePill(
                    palette: p,
                    icon: Icons.tag,
                    label: challengeCode(_date),
                    color: p.accent,
                  ),
                  _BadgePill(
                    palette: p,
                    icon: Icons.local_fire_department_outlined,
                    label: '${localizeDigits(lang, widget.store.dailyStreak)} روز پیاپی',
                    color: p.gold,
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 380),
            child: DoozBoard(
              game: pos,
              selected: null,
              hint: null,
              enabled: _status == 'PLAYING',
              boardTheme: widget.store.boardTheme,
              pieceStyle: widget.store.pieceStyle,
              customBoardColor: widget.store.customBoardColor,
              customXColor: widget.store.customXColor,
              customOColor: widget.store.customOColor,
              lang: lang,
              onCell: _play,
            ),
          ),
        ),
        const SizedBox(height: 12),
        DoozCard(
          palette: p,
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          highlighted: _status == 'SOLVED',
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                _message,
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontWeight: FontWeight.w700,
                  color: _status == 'SOLVED' ? p.accent : p.ink,
                ),
              ),
              if (_status == 'SOLVED' || _status == 'FAILED') ...[
                const SizedBox(height: 10),
                if (_status == 'SOLVED')
                  FilledButton.icon(
                    onPressed: _copyShareSummary,
                    icon: const Icon(Icons.copy, size: 18),
                    label: const Text('کپی نتیجه و کد چالش'),
                  )
                else
                  FilledButton.icon(
                    onPressed: _reset,
                    icon: const Icon(Icons.refresh, size: 18),
                    label: const Text('یک بار دیگه امتحان کن'),
                  ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 12),
        DoozCard(
          palette: p,
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _codeCtrl,
                  textDirection: TextDirection.ltr,
                  decoration: const InputDecoration(
                    labelText: 'کد چالش دوستت را داری؟',
                    hintText: 'DOOZ-20261126',
                    isDense: true,
                    border: OutlineInputBorder(),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              FilledButton.tonal(
                onPressed: _openCode,
                style: FilledButton.styleFrom(minimumSize: const Size(0, 46)),
                child: const Text('باز کردن'),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _BadgePill extends StatelessWidget {
  const _BadgePill({
    required this.palette,
    required this.icon,
    required this.label,
    required this.color,
  });

  final DoozPalette palette;
  final IconData icon;
  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
    decoration: BoxDecoration(
      color: palette.soft,
      borderRadius: BorderRadius.circular(10),
      border: Border.all(color: palette.line),
    ),
    child: Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 15, color: color),
        const SizedBox(width: 6),
        Text(
          label,
          style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: palette.ink),
        ),
      ],
    ),
  );
}

class HistoryOfDoozView extends StatelessWidget {
  const HistoryOfDoozView({
    super.key,
    required this.store,
    required this.onBack,
    required this.onQuickPlay,
  });

  final DoozStore store;
  final VoidCallback onBack;
  final ValueChanged<Variant> onQuickPlay;

  static const _eras = [
    (
      era: 'حدود ۱۴۰۰ پیش از میلاد',
      title: 'سنگ‌نگاره‌های کهن در مصر و ایران',
      summary:
          'کهن‌ترین نقشه‌های سه‌خطی دوز روی سنگ‌های معبد قُرنه در مصر باستان و تخته‌سنگ‌های تاریخی در فلات ایران و بین‌النهرین کشف شده‌اند.',
      icon: Icons.temple_hindu_outlined,
    ),
    (
      era: 'دوران روم و جاده ابریشم',
      title: 'رواج از کاروانسراها تا اروپا',
      summary:
          'رومیان آن را «مِرِلوس» می‌نامیدند؛ بازرگانان در امتداد جاده ابریشم شکل ۹ تایی و ۱۲ تایی آن را در ایران، خاورمیانه و اروپا گسترش دادند.',
      icon: Icons.public_outlined,
    ),
    (
      era: 'فرهنگ و زبان فارسی',
      title: 'چرا به آن «دوز» می‌گوییم؟',
      summary:
          'واژه «دوز» در فارسی به معنی ردیف و جفت‌وجور کردن است؛ هرگاه سه مهره هم‌ردیف شوند «دوز» شکل می‌گیرد.',
      icon: Icons.auto_stories_outlined,
    ),
    (
      era: '۱۹۹۳ میلادی',
      title: 'حل کامل ریاضی دوز ۹ تایی',
      summary:
          'رالف گَسر با محاسبات رایانه‌ای حدود ۱۰ میلیارد وضعیت قانونی دوز ۹ تایی را بررسی کرد و نشان داد بازی بی‌نقصِ دو طرف همیشه مساوی می‌شود.',
      icon: Icons.calculate_outlined,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final p = DoozPalette.of(store.dark);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        DoozCard(
          palette: p,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      'تاریخچهٔ دوز',
                      style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: p.ink),
                    ),
                  ),
                  TextButton.icon(
                    onPressed: onBack,
                    icon: const Icon(Icons.arrow_back, size: 18),
                    label: const Text('برگشت به بازی'),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                'داستان یکی از کهن‌ترین بازی‌های فکری جهان که بیش از سه هزار سال زنده مانده است.',
                style: TextStyle(fontSize: 13, color: p.muted, height: 1.65),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        for (final item in _eras)
          DoozCard(
            palette: p,
            margin: const EdgeInsets.only(bottom: 10),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    color: p.soft,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(item.icon, color: p.accent, size: 20),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item.era,
                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: p.gold),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        item.title,
                        style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: p.ink),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        item.summary,
                        style: TextStyle(fontSize: 12.5, color: p.muted, height: 1.65),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        DoozCard(
          palette: p,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                'انتخاب و شروع سریع',
                style: TextStyle(fontWeight: FontWeight.w800, color: p.ink),
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: FilledButton.tonal(
                      onPressed: () => onQuickPlay(Variant.classic),
                      child: const Text('دوز ۳ تایی'),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: FilledButton.tonal(
                      onPressed: () => onQuickPlay(Variant.nine),
                      child: const Text('دوز ۹ تایی'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class ProfileView extends StatefulWidget {
  const ProfileView({super.key, required this.store});
  final DoozStore store;

  @override
  State<ProfileView> createState() => _ProfileViewState();
}

class _ProfileViewState extends State<ProfileView> {
  late final TextEditingController _nameCtrl;

  @override
  void initState() {
    super.initState();
    _nameCtrl = TextEditingController(text: widget.store.playerName);
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.store;
    final lang = s.lang;
    final p = DoozPalette.of(s.dark);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        DoozCard(
          palette: p,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(2.5),
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: p.accent, width: 2),
                    ),
                    child: CircleAvatar(
                      radius: 28,
                      backgroundImage: AssetImage('assets/avatars/${s.avatar}.jpg'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: TextField(
                      controller: _nameCtrl,
                      maxLength: 18,
                      decoration: const InputDecoration(
                        labelText: 'نام نمایشی شما',
                        isDense: true,
                        border: OutlineInputBorder(),
                        counterText: '',
                      ),
                      onChanged: (v) => s.update(() => s.playerName = v.trim()),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              Text(
                'انتخاب آواتار',
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: p.muted),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 10,
                runSpacing: 10,
                children: [
                  for (final id in avatarIds)
                    GestureDetector(
                      onTap: () => s.update(() => s.avatar = id),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 160),
                        padding: const EdgeInsets.all(2.5),
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          border: Border.all(
                            color: s.avatar == id ? p.accent : p.line,
                            width: s.avatar == id ? 2.5 : 1,
                          ),
                        ),
                        child: CircleAvatar(
                          radius: 21,
                          backgroundImage: AssetImage('assets/avatars/$id.jpg'),
                        ),
                      ),
                    ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        DoozCard(
          palette: p,
          child: Column(
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.monetization_on_outlined, color: p.gold, size: 28),
                  const SizedBox(width: 8),
                  Text(
                    '${localizeDigits(lang, s.coins)} سکه',
                    style: TextStyle(
                      fontSize: 26,
                      fontWeight: FontWeight.w900,
                      color: p.ink,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                'نرخ برد: ${localizeDigits(lang, s.winRate)}٪ · بهترین زنجیره: ${localizeDigits(lang, s.bestStreak)}',
                style: TextStyle(fontSize: 12.5, color: p.muted),
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  Expanded(
                    child: _StatTile(
                      palette: p,
                      label: 'برد',
                      value: localizeDigits(lang, s.wins),
                      color: p.accent,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: _StatTile(
                      palette: p,
                      label: 'مساوی',
                      value: localizeDigits(lang, s.draws),
                      color: p.gold,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: _StatTile(
                      palette: p,
                      label: 'باخت',
                      value: localizeDigits(lang, s.losses),
                      color: const Color(0xfff07167),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        DoozCard(
          palette: p,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              DoozSectionTitle(
                palette: p,
                title: 'نشان‌های دستاورد',
                subtitle: '${localizeDigits(lang, s.badges.length)} از ${localizeDigits(lang, allBadges.length)} نشان باز شده',
              ),
              const SizedBox(height: 12),
              for (final badge in allBadges) ...[
                _BadgeRow(
                  palette: p,
                  badge: badge,
                  unlocked: s.badges.containsKey(badge.id),
                ),
                if (badge != allBadges.last) const SizedBox(height: 8),
              ],
            ],
          ),
        ),
        const SizedBox(height: 12),
        OutlinedButton.icon(
          onPressed: () => s.resetStats(),
          icon: const Icon(Icons.delete_outline),
          label: const Text('پاک کردن آمار محلی'),
          style: OutlinedButton.styleFrom(
            minimumSize: const Size(0, 46),
            side: BorderSide(color: p.line),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          ),
        ),
      ],
    );
  }
}

class _StatTile extends StatelessWidget {
  const _StatTile({
    required this.palette,
    required this.label,
    required this.value,
    required this.color,
  });

  final DoozPalette palette;
  final String label;
  final String value;
  final Color color;

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
    decoration: BoxDecoration(
      color: palette.soft,
      borderRadius: BorderRadius.circular(12),
      border: Border.all(color: palette.line),
    ),
    child: Column(
      children: [
        Text(
          value,
          style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: color),
        ),
        const SizedBox(height: 2),
        Text(label, style: TextStyle(fontSize: 12, color: palette.muted)),
      ],
    ),
  );
}

class _BadgeRow extends StatelessWidget {
  const _BadgeRow({
    required this.palette,
    required this.badge,
    required this.unlocked,
  });

  final DoozPalette palette;
  final BadgeDef badge;
  final bool unlocked;

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.all(10),
    decoration: BoxDecoration(
      color: unlocked ? palette.soft : Colors.transparent,
      borderRadius: BorderRadius.circular(13),
      border: Border.all(color: unlocked ? palette.accent : palette.line),
    ),
    child: Row(
      children: [
        Container(
          width: 36,
          height: 36,
          decoration: BoxDecoration(
            color: unlocked ? palette.surface : palette.soft,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Icon(
            badge.icon,
            size: 19,
            color: unlocked ? palette.accent : palette.muted,
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                badge.name,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w800,
                  color: palette.ink,
                ),
              ),
              Text(
                badge.detail,
                style: TextStyle(fontSize: 11.5, color: palette.muted),
              ),
            ],
          ),
        ),
        Icon(
          unlocked ? Icons.verified : Icons.lock_outline,
          size: 18,
          color: unlocked ? palette.accent : palette.muted,
        ),
      ],
    ),
  );
}

class AppearanceView extends StatelessWidget {
  const AppearanceView({super.key, required this.store});
  final DoozStore store;

  static const _swatches = <Color>[
    Color(0xfff07167),
    Color(0xff52b788),
    Color(0xff4ea8de),
    Color(0xffe9c46a),
    Color(0xffb56576),
    Color(0xff193429),
    Color(0xff3e2618),
  ];

  @override
  Widget build(BuildContext context) {
    final p = DoozPalette.of(store.dark);
    final xColor = store.customXColor ?? const Color(0xfff07167);
    final oColor = store.customOColor ?? const Color(0xff52b788);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        DoozCard(
          palette: p,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          child: Row(
            children: [
              Container(
                width: 38,
                height: 38,
                decoration: BoxDecoration(
                  color: p.soft,
                  borderRadius: BorderRadius.circular(11),
                ),
                child: Icon(
                  store.dark ? Icons.dark_mode_outlined : Icons.light_mode_outlined,
                  color: p.accent,
                  size: 20,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      tr(store.lang, 'پوستهٔ تیره'),
                      style: TextStyle(fontWeight: FontWeight.w800, color: p.ink),
                    ),
                    Text(
                      store.dark ? 'نمای شب فعال است' : 'نمای روز روشن فعال است',
                      style: TextStyle(fontSize: 11.5, color: p.muted),
                    ),
                  ],
                ),
              ),
              Switch(
                value: store.dark,
                onChanged: (v) => store.update(() => store.dark = v),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        DoozCard(
          palette: p,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              DoozSectionTitle(
                palette: p,
                title: 'فضای میز بازی',
                subtitle: 'پس‌زمینه و حال‌وهوای صفحه',
              ),
              const SizedBox(height: 12),
              LayoutBuilder(
                builder: (context, box) {
                  final cols = box.maxWidth >= 420 ? 3 : 2;
                  final tileWidth = (box.maxWidth - (cols - 1) * 10) / cols;
                  return Wrap(
                    spacing: 10,
                    runSpacing: 10,
                    children: [
                      for (final env in EnvironmentId.values)
                        _EnvironmentTile(
                          width: tileWidth,
                          palette: p,
                          env: env,
                          selected: store.environment == env,
                          onTap: () => store.update(() => store.environment = env),
                        ),
                    ],
                  );
                },
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        DoozCard(
          palette: p,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              DoozSectionTitle(
                palette: p,
                title: 'جنس صفحه',
                subtitle: 'رنگ پایه و بافت تختهٔ بازی',
              ),
              const SizedBox(height: 12),
              LayoutBuilder(
                builder: (context, box) {
                  final cols = box.maxWidth >= 420 ? 3 : 2;
                  final tileWidth = (box.maxWidth - (cols - 1) * 10) / cols;
                  return Wrap(
                    spacing: 10,
                    runSpacing: 10,
                    children: [
                      for (final theme in BoardThemeId.values)
                        _BoardThemeTile(
                          width: tileWidth,
                          palette: p,
                          theme: theme,
                          selected: store.boardTheme == theme,
                          onTap: () => store.update(() {
                            store.boardTheme = theme;
                            store.customBoardColor = null;
                          }),
                        ),
                    ],
                  );
                },
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        DoozCard(
          palette: p,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              DoozSectionTitle(
                palette: p,
                title: 'طرح مهره‌ها',
                subtitle: 'شکل و پرداخت مهره‌های X و O',
              ),
              const SizedBox(height: 12),
              LayoutBuilder(
                builder: (context, box) {
                  final cols = box.maxWidth >= 380 ? 2 : 1;
                  final tileWidth = (box.maxWidth - (cols - 1) * 10) / cols;
                  return Wrap(
                    spacing: 10,
                    runSpacing: 10,
                    children: [
                      for (final style in PieceStyleId.values)
                        _PieceStyleTile(
                          width: tileWidth,
                          palette: p,
                          style: style,
                          xColor: xColor,
                          oColor: oColor,
                          selected: store.pieceStyle == style,
                          onTap: () => store.update(() => store.pieceStyle = style),
                        ),
                    ],
                  );
                },
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        DoozCard(
          palette: p,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              DoozSectionTitle(
                palette: p,
                title: 'صدای بازی',
                trailing: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      store.soundMuted ? 'بی‌صدا' : 'روشن',
                      style: TextStyle(fontSize: 12, color: p.muted),
                    ),
                    const SizedBox(width: 6),
                    Switch(
                      value: !store.soundMuted,
                      onChanged: (v) => store.update(() => store.soundMuted = !v),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  for (final (i, sStyle) in SoundStyleId.values.indexed) ...[
                    if (i > 0) const SizedBox(width: 8),
                    Expanded(
                      child: InkWell(
                        onTap: () => store.update(() => store.soundStyle = sStyle),
                        borderRadius: BorderRadius.circular(12),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
                          decoration: BoxDecoration(
                            color: store.soundStyle == sStyle ? p.soft : Colors.transparent,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: store.soundStyle == sStyle ? p.accent : p.line,
                            ),
                          ),
                          child: Column(
                            children: [
                              Text(
                                sStyle.label,
                                style: TextStyle(
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.w800,
                                  color: store.soundStyle == sStyle ? p.accent : p.ink,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                sStyle.subtitle,
                                textAlign: TextAlign.center,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(fontSize: 10.5, color: p.muted),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        DoozCard(
          palette: p,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              DoozSectionTitle(
                palette: p,
                title: 'رنگ سفارشی صفحه و مهره‌ها',
                trailing: TextButton(
                  onPressed: () => store.update(() {
                    store.customXColor = null;
                    store.customOColor = null;
                    store.customBoardColor = null;
                  }),
                  child: const Text('بازنشانی'),
                ),
              ),
              const SizedBox(height: 8),
              _ColorRow(
                palette: p,
                label: 'مهره X',
                colors: _swatches,
                selected: store.customXColor,
                onPick: (c) => store.update(() => store.customXColor = c),
              ),
              _ColorRow(
                palette: p,
                label: 'مهره O',
                colors: _swatches,
                selected: store.customOColor,
                onPick: (c) => store.update(() => store.customOColor = c),
              ),
              _ColorRow(
                palette: p,
                label: 'رنگ صفحه',
                colors: _swatches,
                selected: store.customBoardColor,
                onPick: (c) => store.update(() => store.customBoardColor = c),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _EnvironmentTile extends StatelessWidget {
  const _EnvironmentTile({
    required this.width,
    required this.palette,
    required this.env,
    required this.selected,
    required this.onTap,
  });

  final double width;
  final DoozPalette palette;
  final EnvironmentId env;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: width,
    child: InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 160),
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: selected ? palette.soft : Colors.transparent,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: selected ? palette.accent : palette.line,
            width: selected ? 1.6 : 1,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Container(
              height: 48,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(10),
                gradient: LinearGradient(
                  begin: Alignment.topRight,
                  end: Alignment.bottomLeft,
                  colors: env.gradient,
                ),
                border: Border.all(color: Colors.white.withAlpha(38)),
              ),
              alignment: AlignmentDirectional.topEnd,
              padding: const EdgeInsets.all(5),
              child: selected
                  ? CircleAvatar(
                      radius: 9,
                      backgroundColor: palette.accent,
                      child: Icon(Icons.check, size: 12, color: palette.canvas),
                    )
                  : null,
            ),
            const SizedBox(height: 8),
            Text(
              env.label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w800,
                color: selected ? palette.accent : palette.ink,
              ),
            ),
            Text(
              env.subtitle,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(fontSize: 10.5, color: palette.muted),
            ),
          ],
        ),
      ),
    ),
  );
}

class _BoardThemeTile extends StatelessWidget {
  const _BoardThemeTile({
    required this.width,
    required this.palette,
    required this.theme,
    required this.selected,
    required this.onTap,
  });

  final double width;
  final DoozPalette palette;
  final BoardThemeId theme;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: width,
    child: InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: Container(
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: selected ? palette.soft : Colors.transparent,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: selected ? palette.accent : palette.line,
            width: selected ? 1.6 : 1,
          ),
        ),
        child: Row(
          children: [
            Container(
              width: 34,
              height: 34,
              padding: const EdgeInsets.all(5),
              decoration: BoxDecoration(
                color: theme.surface,
                borderRadius: BorderRadius.circular(9),
                border: Border.all(color: theme.line.withAlpha(170)),
              ),
              child: Container(
                decoration: BoxDecoration(
                  color: theme.cell,
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: theme.line, width: 1),
                ),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                theme.label,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: selected ? palette.accent : palette.ink,
                ),
              ),
            ),
          ],
        ),
      ),
    ),
  );
}

class _PieceStyleTile extends StatelessWidget {
  const _PieceStyleTile({
    required this.width,
    required this.palette,
    required this.style,
    required this.xColor,
    required this.oColor,
    required this.selected,
    required this.onTap,
  });

  final double width;
  final DoozPalette palette;
  final PieceStyleId style;
  final Color xColor;
  final Color oColor;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: width,
    child: InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
        decoration: BoxDecoration(
          color: selected ? palette.soft : Colors.transparent,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: selected ? palette.accent : palette.line,
            width: selected ? 1.6 : 1,
          ),
        ),
        child: Row(
          children: [
            PieceGlyph(side: Side.x, style: style, color: xColor, size: 22),
            const SizedBox(width: 4),
            PieceGlyph(side: Side.o, style: style, color: oColor, size: 22),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    style.label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w800,
                      color: selected ? palette.accent : palette.ink,
                    ),
                  ),
                  Text(
                    style.subtitle,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 10.5, color: palette.muted),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    ),
  );
}

class _ColorRow extends StatelessWidget {
  const _ColorRow({
    required this.palette,
    required this.label,
    required this.colors,
    required this.selected,
    required this.onPick,
  });

  final DoozPalette palette;
  final String label;
  final List<Color> colors;
  final Color? selected;
  final ValueChanged<Color> onPick;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 7),
    child: Row(
      children: [
        SizedBox(
          width: 78,
          child: Text(
            label,
            style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: palette.ink),
          ),
        ),
        Expanded(
          child: Wrap(
            spacing: 10,
            runSpacing: 8,
            children: [
              for (final color in colors)
                GestureDetector(
                  onTap: () => onPick(color),
                  child: Container(
                    width: 28,
                    height: 28,
                    decoration: BoxDecoration(
                      color: color,
                      shape: BoxShape.circle,
                      border: Border.all(
                        // ignore: deprecated_member_use
                        color: selected?.value == color.value
                            ? palette.ink
                            : Colors.white.withAlpha(45),
                        // ignore: deprecated_member_use
                        width: selected?.value == color.value ? 2.5 : 1,
                      ),
                    ),
                    // ignore: deprecated_member_use
                    child: selected?.value == color.value
                        ? const Icon(Icons.check, size: 15, color: Colors.white)
                        : null,
                  ),
                ),
            ],
          ),
        ),
      ],
    ),
  );
}

class CoachReviewCard extends StatefulWidget {
  const CoachReviewCard({
    super.key,
    required this.threeLesson,
    required this.morrisLesson,
    required this.store,
  });

  final ThreeLesson? threeLesson;
  final MorrisLesson? morrisLesson;
  final DoozStore store;

  @override
  State<CoachReviewCard> createState() => _CoachReviewCardState();
}

class _CoachReviewCardState extends State<CoachReviewCard> {
  Position? _practice;
  int? _selectedNode;
  bool _revealed = false;
  bool _done = false;
  String _feedback = 'یک حرکت دیگر را در همین موقعیت امتحان کن.';

  void _reset() => setState(() {
    _practice = null;
    _selectedNode = null;
    _revealed = false;
    _done = false;
    _feedback = 'یک حرکت دیگر را امتحان کن.';
  });

  void _tapCell(int index) {
    if (_done) return;
    final three = widget.threeLesson;
    if (three != null) {
      final board = (_practice ?? three.position).board;
      if (board[index] != null) return;
      final accepted = three.position.variant == Variant.classic
          ? bestClassicMoves(board, three.position.turn).contains(index)
          : index == three.better;
      if (!accepted) {
        setState(() => _feedback = 'این مسیر پیشنهاد مربی نیست؛ یک انتخاب دیگر را بررسی کن.');
        return;
      }
      setState(() {
        _practice = three.position.play((to: index, from: null));
        _done = true;
        _feedback = 'آفرین؛ این انتخاب فرصت بهتری می‌سازد.';
      });
      return;
    }

    final morris = widget.morrisLesson;
    if (morris == null) return;
    final current = _practice ?? morris.position;
    if (current.phase == Phase.move &&
        (_selectedNode == null || current.board[index] == current.turn)) {
      setState(() => _selectedNode = index);
      return;
    }
    final Move candidate = (
      to: index,
      from: current.phase == Phase.move ? _selectedNode : null,
    );
    final next = current.play(candidate);
    if (next == null) return;
    if (candidate != morris.decision) {
      setState(() {
        _feedback = 'این حرکت قانونی است؛ پیشنهاد مربی را هم با دکمهٔ زیر بررسی کن.';
        _practice = null;
        _selectedNode = null;
      });
      return;
    }
    setState(() {
      _practice = next;
      _done = true;
      _feedback = 'این همان موقعیت پیشنهادی برای بررسی بود.';
    });
  }

  @override
  Widget build(BuildContext context) {
    final lessonPos = widget.threeLesson?.position ?? widget.morrisLesson?.position;
    final message = widget.threeLesson?.message ?? widget.morrisLesson?.message;
    final hintIndex = _revealed
        ? (widget.threeLesson?.better ?? widget.morrisLesson?.decision.to)
        : null;

    return Card(
      margin: const EdgeInsets.only(top: 12),
      child: ExpansionTile(
        title: const Text('کجا می‌تونستم بهتر بازی کنم؟', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        childrenPadding: const EdgeInsets.all(14),
        children: [
          if (lessonPos == null)
            const Text('در این بازی اشتباه روشنی برای تمرین پیدا نشد. از بازپخش حرکت‌ها می‌تونی مسیر بازی را بررسی کنی.')
          else ...[
            Text(message ?? ''),
            const SizedBox(height: 10),
            Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 340),
                child: DoozBoard(
                  game: _practice ?? lessonPos,
                  selected: _selectedNode,
                  hint: hintIndex,
                  enabled: !_done,
                  boardTheme: widget.store.boardTheme,
                  pieceStyle: widget.store.pieceStyle,
                  lang: widget.store.lang,
                  onCell: _tapCell,
                ),
              ),
            ),
            const SizedBox(height: 8),
            Text(_feedback, style: const TextStyle(fontSize: 12)),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              children: [
                TextButton(
                  onPressed: () => setState(() {
                    _revealed = true;
                    _feedback = 'حرکت پیشنهادی روی صفحه مشخص شد.';
                  }),
                  child: const Text('نشان دادن پیشنهاد'),
                ),
                TextButton(onPressed: _reset, child: const Text('تمرین دوباره')),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

void showDoozHelpDialog(BuildContext context, AppLang lang) {
  showDialog<void>(
    context: context,
    builder: (ctx) => AlertDialog(
      title: Text(tr(lang, 'راهنمای بازی دوز')),
      content: const SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('۰۱. فضاها و مهره‌ها', style: TextStyle(fontWeight: FontWeight.bold)),
            Text('در بخش ظاهر می‌توانید فضای میز، تم تیره/روشن، جنس صفحه، طرح مهره‌ها و رنگ دلخواه را تغییر دهید.\n'),
            Text('۰۲. دوز ۳، ۹ و ۱۲ تایی', style: TextStyle(fontWeight: FontWeight.bold)),
            Text('در دوز ۹ و ۱۲ تایی ابتدا مهره‌ها را می‌چینید و با هر دوز یک مهرهٔ آزاد حریف را برمی‌دارید؛ سپس به خانه‌های مجاور حرکت می‌کنید.\n'),
            Text('۰۳. شروع‌کننده مقابل ربات', style: TextStyle(fontWeight: FontWeight.bold)),
            Text('در تنظیمات بازی می‌توانید مشخص کنید حرکت اول با شما باشد، با ربات باشد یا بعد از هر دست نوبتی جابه‌جا شود.\n'),
            Text('۰۴. بازی با وای‌فای (بدون اینترنت)', style: TextStyle(fontWeight: FontWeight.bold)),
            Text('در نسخهٔ Android/دسکتاپ دو دستگاه را به یک وای‌فای یا هات‌اسپات وصل کنید (VPN خاموش)، یکی میزبانی کند و دومی دعوت‌نامهٔ IP:PORT/CODE را وارد کند.'),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(ctx).pop(),
          child: Text(tr(lang, 'متوجه شدم')),
        ),
      ],
    ),
  );
}
