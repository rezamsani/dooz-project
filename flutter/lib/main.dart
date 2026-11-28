import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

import 'board_widgets.dart';
import 'game.dart';
import 'i18n.dart';
import 'lan_session.dart';
import 'lan_transport.dart';
import 'learning.dart';
import 'pages.dart';
import 'room.dart';
import 'sound.dart';
import 'storage.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const DoozApp());
}

String variantName(Variant variant) => switch (variant) {
  Variant.classic => 'دوز ۳ تایی کلاسیک',
  Variant.infinite => 'دوز ۳ تایی بی‌نهایت',
  Variant.nine => 'دوز ۹ تایی',
  Variant.twelve => 'دوز ۱۲ تایی',
};

class DoozApp extends StatefulWidget {
  const DoozApp({super.key, this.store});

  final DoozStore? store;

  @override
  State<DoozApp> createState() => _DoozAppState();
}

class _DoozAppState extends State<DoozApp> {
  late final DoozStore _store = widget.store ?? DoozStore();
  final _sound = DoozSound();
  late final LanSessionController _lan;
  final _lanNameCtrl = TextEditingController();
  final _lanInviteCtrl = TextEditingController();

  GameModeId _mode = GameModeId.ai;
  int _tab = 0; // 0: play, 1: daily, 2: style, 3: profile, 4: history
  bool _roomyBoard = false;

  Position? _game;
  Side _roundStarter = Side.x;
  Timer? _robotTimer;
  Timer? _turnClockTimer;
  Timer? _replayTimer;
  int _remainingSec = 0;

  int? _selected;
  int? _hint;
  final List<Position> _history = [];
  final List<Position> _replayFrames = [];
  bool _replayActive = false;
  int _replayStep = 0;
  bool _assistedRound = false;
  String _matchId = '';

  final List<RoundSummaryItem> _recentRounds = [];
  ({int x, int o, int draws}) _sessionScores = (x: 0, o: 0, draws: 0);
  int _earnedCoinsThisRound = 0;
  List<String> _freshBadgesThisRound = [];
  ThreeLesson? _threeLesson;
  MorrisLesson? _morrisLesson;

  String? _lanError;
  String? _emoteBanner;
  bool _inLanMatch = false;

  @override
  void initState() {
    super.initState();
    _store.addListener(_onStoreChanged);
    _lan = LanSessionController(
      onState: _onLanRoomState,
      onError: (err) {
        if (!mounted) return;
        setState(() => _lanError = err);
      },
      onEmote: (_, sender, emoteId) {
        final label = quickEmotes
            .where((e) => e.id == emoteId)
            .map((e) => e.label)
            .firstOrNull;
        if (!mounted || label == null) return;
        setState(() => _emoteBanner = '$sender: $label');
      },
      onStatusChanged: () {
        if (mounted) setState(() {});
      },
    );
    unawaited(_store.load().then((_) {
      if (mounted) _lanNameCtrl.text = _store.playerName;
    }));
  }

  void _onStoreChanged() {
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    _store.removeListener(_onStoreChanged);
    _robotTimer?.cancel();
    _turnClockTimer?.cancel();
    _replayTimer?.cancel();
    _lanNameCtrl.dispose();
    _lanInviteCtrl.dispose();
    unawaited(_lan.close());
    super.dispose();
  }

  Side get _aiSide => _store.humanSide.other;

  bool get _isPlayingActive => _inLanMatch || _game != null;

  Position? get _activePosition =>
      _inLanMatch ? _lan.latestRoom?.position : _game;

  bool get _robotTurn =>
      !_inLanMatch &&
      _mode == GameModeId.ai &&
      _game != null &&
      !_game!.ended &&
      _game!.turn == _aiSide;

  void _onLanRoomState(RoomSnapshot snapshot, Side role) {
    if (!mounted) return;
    setState(() {
      _inLanMatch = true;
      _lanError = null;
      _selected = null;
      _hint = null;
    });
    if (snapshot.status == 'FINISHED') {
      _store.recordCompletedRound(
        matchId: 'lan:${snapshot.code}:${snapshot.roundId}',
        mode: GameModeId.lan,
        roundVariant: snapshot.variant,
        winner: snapshot.position.winner,
        draw: snapshot.position.draw,
      );
    }
  }

  Side _resolveStarter({required bool nextRound}) {
    if (_mode == GameModeId.local2p) {
      return nextRound ? _roundStarter.other : Side.x;
    }
    if (_mode == GameModeId.ai) {
      return switch (_store.aiStarterMode) {
        AiStarterMode.human => _store.humanSide,
        AiStarterMode.ai => _aiSide,
        AiStarterMode.alternate =>
          nextRound ? _roundStarter.other : _store.humanSide,
      };
    }
    return Side.x;
  }

  void _start({required bool nextRound}) {
    if (_store.variant == Variant.twelve) return;
    if (_mode == GameModeId.lan) {
      unawaited(_hostLanRoom());
      return;
    }
    if (_mode == GameModeId.online) return;

    _sound.playClick(_store);
    _robotTimer?.cancel();
    _replayTimer?.cancel();
    final starter = _resolveStarter(nextRound: nextRound);
    final initial = Position.start(
      _store.variant,
      starter: starter,
      flying: _store.flying,
    );
    setState(() {
      _inLanMatch = false;
      _roundStarter = starter;
      _game = initial;
      _history.clear();
      _replayFrames
        ..clear()
        ..add(initial);
      _replayActive = false;
      _replayStep = 0;
      _selected = null;
      _hint = null;
      _assistedRound = false;
      _earnedCoinsThisRound = 0;
      _freshBadgesThisRound = [];
      _threeLesson = null;
      _morrisLesson = null;
      _matchId =
          'offline:${DateTime.now().millisecondsSinceEpoch}:${_recentRounds.length}';
    });
    _resetTurnTimer();
    _scheduleRobot();
  }

  void _restartCurrentRound() {
    if (_inLanMatch) {
      _lan.sendAction({'type': 'room:rematch'});
      return;
    }
    if (_store.variant == Variant.twelve) return;
    _sound.playClick(_store);
    _robotTimer?.cancel();
    _replayTimer?.cancel();
    final initial = Position.start(
      _store.variant,
      starter: _roundStarter,
      flying: _store.flying,
    );
    setState(() {
      _game = initial;
      _history.clear();
      _replayFrames
        ..clear()
        ..add(initial);
      _replayActive = false;
      _replayStep = 0;
      _selected = null;
      _hint = null;
      _assistedRound = false;
      _earnedCoinsThisRound = 0;
      _freshBadgesThisRound = [];
      _threeLesson = null;
      _morrisLesson = null;
    });
    _resetTurnTimer();
    _scheduleRobot();
  }

  void _resetTurnTimer() {
    _turnClockTimer?.cancel();
    final limit = _store.turnTimeLimit;
    final pos = _activePosition;
    if (limit <= 0 || pos == null || pos.ended) {
      if (_remainingSec != 0) setState(() => _remainingSec = 0);
      return;
    }
    setState(() => _remainingSec = limit);
    _turnClockTimer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      final active = _activePosition;
      if (active == null || active.ended) {
        _turnClockTimer?.cancel();
        return;
      }
      if (_remainingSec <= 1) {
        _turnClockTimer?.cancel();
        if (_inLanMatch) {
          _lan.sendAction({'type': 'room:timeout'});
        } else if (_game != null && !_game!.ended) {
          final timedOut = _game!.withTimeoutWinner(_game!.turn.other);
          _completeOfflineGame(timedOut);
        }
      } else {
        setState(() => _remainingSec--);
      }
    });
  }

  void _scheduleRobot() {
    _robotTimer?.cancel();
    if (!_robotTurn) return;
    _robotTimer = Timer(const Duration(milliseconds: 440), () {
      final current = _game;
      if (!mounted || current == null || !_robotTurn) return;
      final move = chooseMove(current, bots[_store.selectedBot]);
      if (move != null) _playOffline(move);
    });
  }

  void _playOffline(Move move) {
    final current = _game!;
    final next = current.play(move);
    if (next == null) return;
    _sound.playMove(_store);
    setState(() {
      _history.add(current);
      _replayFrames.add(next);
      _game = next;
      _selected = null;
      _hint = null;
    });
    if (next.ended) {
      _completeOfflineGame(next);
    } else {
      _resetTurnTimer();
      _scheduleRobot();
    }
  }

  void _completeOfflineGame(Position endedPosition) {
    _turnClockTimer?.cancel();
    _robotTimer?.cancel();
    _sound.playWin(_store);

    final winner = endedPosition.winner;
    final bot = _mode == GameModeId.ai ? bots[_store.selectedBot] : null;
    final outcome = _store.recordCompletedRound(
      matchId: _matchId,
      mode: _mode,
      roundVariant: endedPosition.variant,
      winner: winner,
      draw: endedPosition.draw,
      botId: bot?.id,
      assisted: _assistedRound,
    );

    ThreeLesson? three;
    MorrisLesson? morris;
    if (_mode == GameModeId.ai && !endedPosition.draw && winner != _store.humanSide) {
      if (endedPosition.variant.isMorris) {
        morris = reviewMorris(_replayFrames, _store.humanSide);
      } else {
        three = reviewThree(_replayFrames, _store.humanSide);
      }
    }

    setState(() {
      _game = endedPosition;
      _remainingSec = 0;
      _earnedCoinsThisRound = outcome.coinAwarded ? 1 : 0;
      _freshBadgesThisRound = outcome.newBadges;
      _threeLesson = three;
      _morrisLesson = morris;
      _sessionScores = (
        x: _sessionScores.x + (winner == Side.x ? 1 : 0),
        o: _sessionScores.o + (winner == Side.o ? 1 : 0),
        draws: _sessionScores.draws + (endedPosition.draw ? 1 : 0),
      );
      _recentRounds.insert(
        0,
        RoundSummaryItem(
          variant: endedPosition.variant,
          winner: winner,
          moves: endedPosition.moveCount,
          mode: _mode,
        ),
      );
      if (_recentRounds.length > 10) _recentRounds.removeLast();
    });
  }

  void _selectCell(int index) {
    if (_inLanMatch) {
      _selectLanCell(index);
      return;
    }
    final game = _game;
    if (game == null || _robotTurn || game.ended) return;
    if (game.phase == Phase.move && game.board[index] == game.turn) {
      _sound.playClick(_store);
      setState(() {
        _selected = _selected == index ? null : index;
        _hint = null;
      });
      return;
    }
    _playOffline((to: index, from: game.phase == Phase.move ? _selected : null));
  }

  void _selectLanCell(int index) {
    final snap = _lan.latestRoom;
    final role = _lan.yourRole;
    if (snap == null || role == null || snap.status != 'PLAYING') return;
    final pos = snap.position;
    if (pos.turn != role) return;
    if (!pos.variant.isMorris) {
      _lan.sendAction({'type': 'room:move_three', 'index': index});
      return;
    }
    if (pos.phase == Phase.place) {
      _lan.sendAction({'type': 'room:morris_place', 'nodeId': index});
    } else if (pos.phase == Phase.remove) {
      _lan.sendAction({'type': 'room:morris_remove', 'target': index});
    } else if (_selected == null || pos.board[index] == pos.turn) {
      setState(() => _selected = _selected == index ? null : index);
    } else {
      _lan.sendAction({'type': 'room:morris_move', 'from': _selected, 'to': index});
      setState(() => _selected = null);
    }
  }

  Future<void> _hostLanRoom() async {
    final name = _lanNameCtrl.text.trim().isEmpty
        ? (_store.playerName.isEmpty ? 'بازیکن ۱' : _store.playerName)
        : _lanNameCtrl.text.trim();
    await _lan.host(
      playerName: name,
      avatar: _store.avatar,
      variant: _store.variant,
      flying: _store.flying,
      turnTimeLimit: _store.turnTimeLimit,
    );
  }

  Future<void> _joinLanRoom() async {
    final invite = parseLanInvite(_lanInviteCtrl.text);
    if (invite == null) {
      setState(() => _lanError = 'دعوت‌نامهٔ وای‌فای معتبر نیست.');
      return;
    }
    final name = _lanNameCtrl.text.trim().isEmpty
        ? (_store.playerName.isEmpty ? 'بازیکن ۲' : _store.playerName)
        : _lanNameCtrl.text.trim();
    await _lan.join(
      invite: invite,
      playerName: name,
      avatar: _store.avatar,
      allowTwelve: false,
    );
  }

  Future<void> _pasteAndJoinLan() async {
    final data = await Clipboard.getData('text/plain');
    final invite = parseLanInvite(data?.text ?? '');
    if (!mounted) return;
    if (invite == null) {
      setState(() => _lanError = 'دعوت‌نامهٔ وای‌فای معتبری در کلیپ‌بورد نیست.');
      return;
    }
    _lanInviteCtrl.text = '${invite.address}:${invite.port}/${invite.code}';
    await _joinLanRoom();
  }

  void _undo() {
    if (_inLanMatch || _history.isEmpty || _game == null || _game!.ended) return;
    _robotTimer?.cancel();
    _sound.playClick(_store);
    setState(() {
      _game = _history.removeLast();
      while (_robotTurn && _history.isNotEmpty) {
        _game = _history.removeLast();
      }
      _assistedRound = true;
      _selected = null;
      _hint = null;
    });
    _resetTurnTimer();
    _scheduleRobot();
  }

  void _backToMenu() {
    _robotTimer?.cancel();
    _turnClockTimer?.cancel();
    _replayTimer?.cancel();
    if (_inLanMatch) unawaited(_lan.close());
    setState(() {
      _inLanMatch = false;
      _game = null;
      _tab = 0;
      _roomyBoard = false;
      _replayActive = false;
    });
  }

  void _toggleReplayAuto() {
    if (_replayTimer != null) {
      _replayTimer!.cancel();
      setState(() => _replayTimer = null);
      return;
    }
    _replayTimer = Timer.periodic(const Duration(milliseconds: 700), (_) {
      if (!mounted) return;
      if (_replayStep >= _replayFrames.length - 1) {
        _replayTimer?.cancel();
        setState(() => _replayTimer = null);
      } else {
        setState(() => _replayStep++);
      }
    });
    setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final lang = _store.lang;
    final p = DoozPalette.of(_store.dark);
    final envGradient = _store.environment.gradient;

    return MaterialApp(
      title: tr(lang, 'دوز'),
      locale: Locale(lang.name),
      supportedLocales: const [Locale('fa'), Locale('en'), Locale('ar')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        fontFamilyFallback: const ['Vazirmatn', 'Segoe UI', 'Tahoma', 'sans-serif'],
        colorScheme: ColorScheme.fromSeed(
          seedColor: p.accent,
          brightness: _store.dark ? Brightness.dark : Brightness.light,
          surface: p.surface,
          primary: p.accent,
          onPrimary: p.dark ? p.canvas : Colors.white,
          onSurface: p.ink,
          outline: p.line,
          outlineVariant: p.line,
        ),
        scaffoldBackgroundColor: p.canvas,
        cardTheme: CardThemeData(
          color: p.surface,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
            side: BorderSide(color: p.line),
          ),
        ),
        textTheme: ThemeData(
          brightness: _store.dark ? Brightness.dark : Brightness.light,
        ).textTheme.apply(
          bodyColor: p.ink,
          displayColor: p.ink,
          fontFamilyFallback: const ['Vazirmatn', 'Segoe UI', 'Tahoma', 'sans-serif'],
        ).copyWith(
          bodyLarge: const TextStyle(letterSpacing: 0),
          bodyMedium: const TextStyle(letterSpacing: 0),
          bodySmall: const TextStyle(letterSpacing: 0),
          titleMedium: const TextStyle(letterSpacing: 0),
          titleSmall: const TextStyle(letterSpacing: 0),
          labelLarge: const TextStyle(letterSpacing: 0),
          labelMedium: const TextStyle(letterSpacing: 0),
        ),
      ),
      home: Builder(
        builder: (homeContext) => Directionality(
          textDirection: lang.isRtl ? TextDirection.rtl : TextDirection.ltr,
          child: Scaffold(
            body: Container(
              decoration: _store.dark && _store.environment != EnvironmentId.simple
                  ? BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topRight,
                        end: Alignment.bottomLeft,
                        colors: envGradient,
                      ),
                    )
                  : null,
              child: SafeArea(
                child: !_store.ready
                    ? const Center(child: CircularProgressIndicator())
                    : ListView(
                        padding: EdgeInsets.symmetric(
                          vertical: 14,
                          horizontal: _roomyBoard ? 10 : 18,
                        ),
                        children: [
                          Center(
                            child: ConstrainedBox(
                              constraints: BoxConstraints(
                                maxWidth: _roomyBoard ? 780 : 540,
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.stretch,
                                children: [
                                  _header(homeContext, p),
                                  if (_store.storageError)
                                    Padding(
                                      padding: const EdgeInsets.only(top: 6),
                                      child: Text(
                                        'ذخیرهٔ پیشرفت در دسترس نیست.',
                                        textAlign: TextAlign.center,
                                        style: TextStyle(color: p.gold, fontSize: 12),
                                      ),
                                    ),
                                  if (_isPlayingActive)
                                    _matchView(p)
                                  else ...[
                                    const SizedBox(height: 12),
                                    if (_tab != 4) _navBar(p, lang),
                                    const SizedBox(height: 16),
                                    switch (_tab) {
                                      1 => DailyChallengeView(
                                        store: _store,
                                        onBack: () => setState(() => _tab = 0),
                                      ),
                                      2 => AppearanceView(store: _store),
                                      3 => ProfileView(store: _store),
                                      4 => HistoryOfDoozView(
                                        store: _store,
                                        onBack: () => setState(() => _tab = 0),
                                        onQuickPlay: (v) {
                                          _store.update(() => _store.variant = v);
                                          setState(() {
                                            _tab = 0;
                                            _mode = GameModeId.ai;
                                          });
                                          _start(nextRound: false);
                                        },
                                      ),
                                      _ => _setupView(p),
                                    },
                                  ],
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _navBar(DoozPalette p, AppLang lang) {
    final items = [
      (0, Icons.play_arrow_outlined, tr(lang, 'بازی')),
      (1, Icons.extension_outlined, tr(lang, 'معمای روز')),
      (2, Icons.palette_outlined, tr(lang, 'ظاهر')),
      (3, Icons.person_outline, tr(lang, 'پروفایل')),
    ];
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: p.surface,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: p.line),
      ),
      child: Row(
        children: [
          for (final (value, icon, label) in items)
            Expanded(
              child: InkWell(
                onTap: () => setState(() => _tab = value),
                borderRadius: BorderRadius.circular(14),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 160),
                  padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 4),
                  decoration: BoxDecoration(
                    color: _tab == value ? p.soft : Colors.transparent,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(
                      color: _tab == value ? p.accent.withAlpha(110) : Colors.transparent,
                    ),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        icon,
                        size: 16,
                        color: _tab == value ? p.accent : p.muted,
                      ),
                      const SizedBox(width: 5),
                      Flexible(
                        child: Text(
                          label,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 12.5,
                            fontWeight: _tab == value ? FontWeight.w800 : FontWeight.w600,
                            color: _tab == value ? p.accent : p.muted,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _header(BuildContext ctx, DoozPalette p) {
    final lang = _store.lang;
    return Row(
      children: [
        if (_isPlayingActive)
          IconButton(
            onPressed: _backToMenu,
            tooltip: 'برگشت به منو',
            icon: Icon(Icons.arrow_back, color: p.ink),
          ),
        Text(
          tr(lang, 'دوز'),
          style: TextStyle(fontSize: 25, fontWeight: FontWeight.w900, color: p.ink),
        ),
        const Spacer(),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
          decoration: BoxDecoration(
            color: p.soft,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: p.line),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.monetization_on_outlined, color: p.gold, size: 17),
              const SizedBox(width: 5),
              Text(
                '${localizeDigits(lang, _store.coins)} سکه',
                style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: p.ink),
              ),
            ],
          ),
        ),
        const SizedBox(width: 4),
        IconButton(
          onPressed: () => setState(() => _tab = _tab == 4 ? 0 : 4),
          tooltip: 'تاریخچهٔ دوز',
          icon: Icon(Icons.auto_stories_outlined, color: _tab == 4 ? p.accent : p.muted),
        ),
        PopupMenuButton<AppLang>(
          tooltip: tr(lang, 'زبان'),
          icon: Icon(Icons.translate, color: p.muted),
          onSelected: (value) => _store.update(() => _store.lang = value),
          itemBuilder: (_) => [
            for (final item in AppLang.values)
              PopupMenuItem(value: item, child: Text(item.label)),
          ],
        ),
        IconButton(
          onPressed: () => showDoozHelpDialog(ctx, lang),
          tooltip: tr(lang, 'راهنمای بازی دوز'),
          icon: Icon(Icons.help_outline, color: p.muted),
        ),
        IconButton(
          onPressed: () => _store.update(() => _store.dark = !_store.dark),
          tooltip: 'تغییر روشنایی',
          icon: Icon(
            _store.dark ? Icons.light_mode_outlined : Icons.dark_mode_outlined,
            color: p.gold,
          ),
        ),
      ],
    );
  }

  Widget _setupView(DoozPalette p) {
    final lang = _store.lang;
    final modes = [
      (GameModeId.ai, Icons.smart_toy_outlined, tr(lang, 'با ربات'), 'تمرین هوشمند', p.accent),
      (GameModeId.local2p, Icons.people_outline, tr(lang, 'کنار هم'), 'روی یک صفحه', p.gold),
      (GameModeId.lan, Icons.wifi, tr(lang, 'با وای‌فای'), 'بدون اینترنت', p.accent),
      (GameModeId.online, Icons.public, tr(lang, 'از راه دور'), 'اتاق آنلاین', p.muted),
    ];
    final variants = [
      (Variant.classic, 'دوز ۳ تایی کلاسیک', 'ساده و سریع'),
      (Variant.infinite, 'دوز ۳ تایی بی‌نهایت', 'حذف خودکار مهره چهارم'),
      (Variant.nine, 'دوز ۹ تایی', 'چینش، دوز و حرکت'),
      (Variant.twelve, 'دوز ۱۲ تایی', 'خطوط مورب و ۹ مهره'),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _hero(p),
        const SizedBox(height: 12),
        InkWell(
          onTap: () => setState(() => _tab = 1),
          borderRadius: BorderRadius.circular(18),
          child: DoozCard(
            palette: p,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
            child: Row(
              children: [
                Container(
                  width: 42,
                  height: 42,
                  decoration: BoxDecoration(
                    color: p.soft,
                    borderRadius: BorderRadius.circular(13),
                  ),
                  child: Icon(Icons.extension_outlined, color: p.gold, size: 22),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        tr(lang, 'معمای امروز؛ برد در دو حرکت'),
                        style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: p.ink),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${challengeCode(tehranDay())} · ${localizeDigits(lang, _store.dailyStreak)} روز پیاپی',
                        style: TextStyle(fontSize: 11.5, color: p.muted),
                      ),
                    ],
                  ),
                ),
                Icon(Icons.chevron_right, color: p.accent),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        DoozSectionTitle(palette: p, title: tr(lang, 'با کی بازی می‌کنی؟')),
        const SizedBox(height: 8),
        LayoutBuilder(
          builder: (context, box) {
            final cols = box.maxWidth >= 460 ? 4 : 2;
            final tileWidth = (box.maxWidth - (cols - 1) * 8) / cols;
            return Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final (id, icon, label, sub, iconColor) in modes)
                  SizedBox(
                    width: tileWidth,
                    child: InkWell(
                      onTap: () {
                        setState(() => _mode = id);
                        if (id == GameModeId.lan) unawaited(_lan.refreshNetwork());
                      },
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
                        decoration: BoxDecoration(
                          color: _mode == id ? p.soft : p.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: _mode == id ? p.accent : p.line,
                            width: _mode == id ? 1.5 : 1,
                          ),
                        ),
                        child: Column(
                          children: [
                            Container(
                              width: 38,
                              height: 38,
                              decoration: BoxDecoration(
                                color: _mode == id ? p.surface : p.soft,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Icon(icon, size: 20, color: iconColor),
                            ),
                            const SizedBox(height: 7),
                            Text(
                              label,
                              textAlign: TextAlign.center,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.w800,
                                color: _mode == id ? p.accent : p.ink,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              sub,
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
            );
          },
        ),
        if (_mode == GameModeId.ai) ...[
          const SizedBox(height: 16),
          DoozSectionTitle(palette: p, title: tr(lang, 'حریف رباتی‌ات را انتخاب کن')),
          const SizedBox(height: 8),
          LayoutBuilder(
            builder: (context, box) {
              final cols = box.maxWidth >= 420 ? 3 : 2;
              final tileWidth = (box.maxWidth - (cols - 1) * 8) / cols;
              return Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final (index, bot) in bots.indexed)
                    _BotTile(
                      width: tileWidth,
                      palette: p,
                      bot: bot,
                      index: index,
                      locked: bot.coins > _store.coins,
                      selected: index == _store.selectedBot,
                      lang: lang,
                      onTap: bot.coins > _store.coins
                          ? null
                          : () => _store.update(() => _store.selectedBot = index),
                    ),
                ],
              );
            },
          ),
        ],
        if (_mode == GameModeId.lan) _lanLobbyCard(p),
        if (_mode == GameModeId.online)
          DoozCard(
            palette: p,
            margin: const EdgeInsets.only(top: 12),
            child: Text(
              'بازی آنلاین نیازمند اتصال به سرور WebSocket پروژه است. برای بازی بدون اینترنت بین دو گوشی روی شبکهٔ محلی، از «با وای‌فای» استفاده کنید.',
              style: TextStyle(fontSize: 12.5, color: p.muted, height: 1.7),
            ),
          ),
        const SizedBox(height: 16),
        DoozSectionTitle(palette: p, title: tr(lang, 'کدوم دوز؟')),
        const SizedBox(height: 8),
        LayoutBuilder(
          builder: (context, box) {
            final cols = box.maxWidth >= 380 ? 2 : 1;
            final tileWidth = (box.maxWidth - (cols - 1) * 8) / cols;
            return Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final (choice, title, sub) in variants)
                  SizedBox(
                    width: tileWidth,
                    child: InkWell(
                      onTap: () => _store.update(() => _store.variant = choice),
                      borderRadius: BorderRadius.circular(15),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 11),
                        decoration: BoxDecoration(
                          color: _store.variant == choice ? p.soft : p.surface,
                          borderRadius: BorderRadius.circular(15),
                          border: Border.all(
                            color: _store.variant == choice ? p.accent : p.line,
                            width: _store.variant == choice ? 1.5 : 1,
                          ),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    title,
                                    style: TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w800,
                                      color: _store.variant == choice ? p.accent : p.ink,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    sub,
                                    style: TextStyle(fontSize: 11, color: p.muted),
                                  ),
                                ],
                              ),
                            ),
                            if (choice == Variant.twelve)
                              Icon(Icons.lock_outline, size: 17, color: p.gold)
                            else if (_store.variant == choice)
                              Icon(Icons.check_circle, size: 18, color: p.accent),
                          ],
                        ),
                      ),
                    ),
                  ),
              ],
            );
          },
        ),
        if (_store.variant == Variant.twelve)
          Padding(
            padding: const EdgeInsets.only(top: 10),
            child: Text(
              'در نسخهٔ فعلی Flutter، بازی ۱۲ تایی با اتصال فروشگاه در نسخهٔ Android باز می‌شود.',
              style: TextStyle(fontSize: 12, color: p.gold),
            ),
          ),
        const SizedBox(height: 12),
        DoozCard(
          palette: p,
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
          child: Theme(
            data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
            child: ExpansionTile(
              tilePadding: EdgeInsets.zero,
              childrenPadding: const EdgeInsets.only(bottom: 12),
              title: Text(
                tr(lang, 'تنظیمات بیشتر بازی'),
                style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5, color: p.ink),
              ),
              children: [
                if (_store.variant.isMorris)
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: Text(tr(lang, 'پرش آزاد با سه مهره')),
                    value: _store.flying,
                    onChanged: (v) => _store.update(() => _store.flying = v),
                  ),
                _SettingSegmentRow<int>(
                  palette: p,
                  label: tr(lang, 'زمان هر نوبت'),
                  value: _store.turnTimeLimit,
                  options: [
                    (0, tr(lang, 'آزاد')),
                    (15, '${localizeDigits(lang, 15)} ث'),
                    (30, '${localizeDigits(lang, 30)} ث'),
                    (60, '${localizeDigits(lang, 60)} ث'),
                  ],
                  onChanged: (v) => _store.update(() => _store.turnTimeLimit = v),
                ),
                if (_mode == GameModeId.ai) ...[
                  const SizedBox(height: 10),
                  _SettingSegmentRow<Side>(
                    palette: p,
                    label: tr(lang, 'مهره شما'),
                    value: _store.humanSide,
                    options: const [
                      (Side.x, 'X'),
                      (Side.o, 'O'),
                    ],
                    onChanged: (v) => _store.update(() => _store.humanSide = v),
                  ),
                  const SizedBox(height: 10),
                  _SettingSegmentRow<AiStarterMode>(
                    palette: p,
                    label: tr(lang, 'شروع‌کنندهٔ بازی'),
                    value: _store.aiStarterMode,
                    options: [
                      (AiStarterMode.human, tr(lang, 'من')),
                      (AiStarterMode.ai, tr(lang, 'ربات')),
                      (AiStarterMode.alternate, tr(lang, 'نوبتی')),
                    ],
                    onChanged: (v) => _store.update(() => _store.aiStarterMode = v),
                  ),
                ],
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        FilledButton.icon(
          onPressed: (_store.variant == Variant.twelve ||
                  _mode == GameModeId.online ||
                  (_mode == GameModeId.lan && !_lan.supported))
              ? null
              : () => _start(nextRound: false),
          icon: const Icon(Icons.play_arrow),
          label: Text(
            switch (_mode) {
              GameModeId.ai => 'بازی با ${bots[_store.selectedBot].name}',
              GameModeId.local2p => 'شروع بازی دونفره',
              GameModeId.lan => 'میزبانی با وای‌فای',
              GameModeId.online => 'ساخت اتاق آنلاین',
            },
            style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
          ),
          style: FilledButton.styleFrom(
            minimumSize: const Size(0, 54),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          ),
        ),
      ],
    );
  }

  Widget _lanLobbyCard(DoozPalette p) {
    final net = _lan.networkState;
    return DoozCard(
      palette: p,
      margin: const EdgeInsets.only(top: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'هر دو دستگاه را به یک وای‌فای یا هات‌اسپات وصل کنید (بدون اینترنت).',
            style: TextStyle(fontSize: 12.5, color: p.muted),
          ),
          const SizedBox(height: 10),
          if (!_lan.supported)
            Text(
              'حالت وای‌فای در نسخهٔ Android و دسکتاپ در دسترس است.',
              style: TextStyle(fontSize: 12.5, color: p.gold, fontWeight: FontWeight.w700),
            )
          else ...[
            if (net != null)
              Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                decoration: BoxDecoration(
                  color: p.soft,
                  borderRadius: BorderRadius.circular(11),
                  border: Border.all(color: p.line),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        net.vpnActive
                            ? 'VPN روشن است؛ برای اتصال وای‌فای خاموشش کنید.'
                            : net.ready
                            ? 'شبکه محلی آماده است (${net.address ?? ''})'
                            : 'وای‌فای یا هات‌اسپات متصل نیست.',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: net.vpnActive || !net.ready ? p.gold : p.accent,
                        ),
                      ),
                    ),
                    TextButton(
                      onPressed: () => unawaited(_lan.refreshNetwork()),
                      child: const Text('بررسی مجدد'),
                    ),
                  ],
                ),
              ),
            TextField(
              controller: _lanNameCtrl,
              maxLength: 18,
              decoration: const InputDecoration(
                labelText: 'نام نمایشی شما',
                isDense: true,
                border: OutlineInputBorder(),
                counterText: '',
              ),
            ),
            const SizedBox(height: 8),
            TextField(
              controller: _lanInviteCtrl,
              textDirection: TextDirection.ltr,
              decoration: const InputDecoration(
                labelText: 'دعوت‌نامهٔ میزبان',
                hintText: '192.168.43.1:45678/ABCDE',
                isDense: true,
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: FilledButton.tonal(
                    onPressed: _lan.connecting ? null : () => unawaited(_joinLanRoom()),
                    child: const Text('پیوستن با دعوت‌نامه'),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: FilledButton.tonal(
                    onPressed: _lan.connecting ? null : () => unawaited(_pasteAndJoinLan()),
                    child: const Text('جای‌گذاری و پیوستن'),
                  ),
                ),
              ],
            ),
          ],
          if (_lanError != null) ...[
            const SizedBox(height: 8),
            Text(_lanError!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
          ],
          const ExpansionTile(
            tilePadding: EdgeInsets.zero,
            title: Text('راهنمای گام‌به‌گام بازی با وای‌فای', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
            children: [
              ListTile(dense: true, title: Text('۱. یک گوشی هات‌اسپات بسازد و دومی وصل شود، یا هر دو به یک وای‌فای مشترک وصل شوند.')),
              ListTile(dense: true, title: Text('۲. روی هر دو گوشی VPN را ببندید و در پیام نبود اینترنت اندروید، ماندن روی شبکه را بزنید.')),
              ListTile(dense: true, title: Text('۳. میزبان «میزبانی با وای‌فای» را بزند تا دعوت‌نامهٔ IP:PORT/CODE ساخته شود.')),
              ListTile(dense: true, title: Text('۴. مهمان دعوت‌نامه را وارد کرده و «پیوستن» یا «جای‌گذاری و پیوستن» را بزند.')),
            ],
          ),
        ],
      ),
    );
  }

  Widget _hero(DoozPalette p) => Container(
    height: 186,
    decoration: BoxDecoration(
      borderRadius: BorderRadius.circular(22),
      border: Border.all(color: const Color(0xff355647)),
    ),
    child: ClipRRect(
      borderRadius: BorderRadius.circular(21),
      child: Stack(
        fit: StackFit.expand,
        children: [
          Transform.flip(
            flipX: true,
            child: Image.asset('assets/dooz-table.jpg', fit: BoxFit.cover),
          ),
          const DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.centerRight,
                end: Alignment.centerLeft,
                colors: [Color(0xff0b261e), Color(0xe8102a22), Color(0x28102a22)],
                stops: [0, .38, .88],
              ),
            ),
          ),
          Align(
            alignment: AlignmentDirectional.centerStart,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: SizedBox(
                width: 260,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      tr(_store.lang, 'نوبتِ یک\nفکر تازه‌ست.'),
                      style: const TextStyle(
                        color: Color(0xfffff5df),
                        fontSize: 25,
                        height: 1.35,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'دوز سه‌تایی تا دوازده‌تایی؛ با هوش مصنوعی یا دوستان',
                      style: TextStyle(color: Color(0xffdeebdc), fontSize: 12, height: 1.6),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    ),
  );

  Widget _matchView(DoozPalette p) {
    final lang = _store.lang;
    final room = _inLanMatch ? _lan.latestRoom : null;
    final baseGame = _replayActive ? _replayFrames[_replayStep] : _activePosition!;
    final statusText = room != null && room.status == 'WAITING'
        ? 'در انتظار پیوستن حریف به اتاق…'
        : baseGame.winner != null
        ? 'بازیکن ${baseGame.winner!.symbol} برنده شد!'
        : baseGame.draw
        ? 'بازی مساوی شد'
        : _robotTurn
        ? 'ربات فکر می‌کند…'
        : switch (baseGame.phase) {
            Phase.place => 'نوبت ${baseGame.turn.symbol}',
            Phase.move => 'مهرهٔ ${baseGame.turn.symbol} را حرکت بده',
            Phase.remove => 'دوز شد! یک مهرهٔ حریف را بردار',
          };

    final scores = room != null ? room.scores : _sessionScores;
    final xColor = _store.customXColor ?? const Color(0xfff07167);
    final oColor = _store.customOColor ?? const Color(0xff52b788);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const SizedBox(height: 10),
        DoozCard(
          palette: p,
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
          child: Row(
            children: [
              Expanded(
                child: Text(
                  variantName(baseGame.variant),
                  style: TextStyle(fontWeight: FontWeight.w800, color: p.ink),
                ),
              ),
              if (_remainingSec > 0 && !baseGame.ended)
                Container(
                  margin: const EdgeInsetsDirectional.only(end: 6),
                  padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                  decoration: BoxDecoration(
                    color: p.soft,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.timer_outlined, size: 15, color: p.gold),
                      const SizedBox(width: 4),
                      Text(
                        '${localizeDigits(lang, _remainingSec)} ث',
                        style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: p.ink),
                      ),
                    ],
                  ),
                ),
              IconButton(
                tooltip: _store.view3D ? tr(lang, 'نمای دوبعدی') : tr(lang, 'نمای سه‌بعدی'),
                onPressed: () => _store.update(() => _store.view3D = !_store.view3D),
                icon: Icon(_store.view3D ? Icons.grid_view : Icons.view_in_ar_outlined, color: p.accent),
              ),
              IconButton(
                tooltip: _store.soundMuted ? 'روشن کردن صدا' : 'بی‌صدا',
                onPressed: () => _store.update(() => _store.soundMuted = !_store.soundMuted),
                icon: Icon(_store.soundMuted ? Icons.volume_off_outlined : Icons.volume_up_outlined, color: p.muted),
              ),
              IconButton(
                tooltip: _roomyBoard ? tr(lang, 'نمای معمولی') : tr(lang, 'نمای بزرگ'),
                onPressed: () => setState(() => _roomyBoard = !_roomyBoard),
                icon: Icon(_roomyBoard ? Icons.fullscreen_exit : Icons.fullscreen, color: p.muted),
              ),
            ],
          ),
        ),
        if (_inLanMatch && room != null && room.status == 'WAITING' && _lan.inviteString != null)
          DoozCard(
            palette: p,
            margin: const EdgeInsets.only(top: 10),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text('دعوت‌نامهٔ وای‌فای آماده است:', style: TextStyle(fontWeight: FontWeight.bold, color: p.ink)),
                const SizedBox(height: 6),
                SelectableText(
                  _lan.inviteString!,
                  textDirection: TextDirection.ltr,
                  style: TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.bold, color: p.accent),
                ),
                const SizedBox(height: 8),
                FilledButton.tonalIcon(
                  onPressed: () async {
                    await Clipboard.setData(ClipboardData(text: _lan.inviteString!));
                  },
                  icon: const Icon(Icons.copy),
                  label: const Text('کپی دعوت‌نامهٔ وای‌فای'),
                ),
              ],
            ),
          ),
        if (_lanError != null && _inLanMatch)
          Card(
            color: Theme.of(context).colorScheme.errorContainer,
            margin: const EdgeInsets.only(top: 10),
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                children: [
                  Text(_lanError!),
                  if (_lan.yourRole == Side.o)
                    TextButton(
                      onPressed: () => unawaited(_joinLanRoom()),
                      child: const Text('اتصال دوباره به میزبان'),
                    ),
                ],
              ),
            ),
          ),
        if (_emoteBanner != null)
          Padding(
            padding: const EdgeInsets.only(top: 8),
            child: Center(child: Chip(label: Text(_emoteBanner!))),
          ),
        const SizedBox(height: 10),
        DoozCard(
          palette: p,
          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 14),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              Text(
                'X: ${localizeDigits(lang, scores.x)}',
                style: TextStyle(fontWeight: FontWeight.w900, fontSize: 15, color: xColor),
              ),
              Text(
                'مساوی: ${localizeDigits(lang, scores.draws)}',
                style: TextStyle(fontWeight: FontWeight.w600, color: p.muted),
              ),
              Text(
                'O: ${localizeDigits(lang, scores.o)}',
                style: TextStyle(fontWeight: FontWeight.w900, fontSize: 15, color: oColor),
              ),
            ],
          ),
        ),
        const SizedBox(height: 10),
        Center(
          child: Semantics(
            liveRegion: true,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 7),
              decoration: BoxDecoration(
                color: p.soft,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: baseGame.winner != null ? p.gold : p.line),
              ),
              child: Text(
                statusText,
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: p.ink),
              ),
            ),
          ),
        ),
        if (baseGame.expiringIndex != null)
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(
              'مهرهٔ قدیمی‌تر کم‌رنگ‌شده با حرکت بعدی حذف می‌شود.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 11, color: p.muted),
            ),
          ),
        if (baseGame.variant.isMorris) ...[
          const SizedBox(height: 10),
          PieceTray(
            xInHand: baseGame.inHand[0],
            oInHand: baseGame.inHand[1],
            xOnBoard: baseGame.count(Side.x),
            oOnBoard: baseGame.count(Side.o),
            lang: lang,
          ),
        ],
        const SizedBox(height: 12),
        Center(
          child: ConstrainedBox(
            constraints: BoxConstraints(maxWidth: _roomyBoard ? 560 : 400),
            child: DoozBoard(
              game: baseGame,
              selected: _selected,
              hint: _hint,
              onCell: _selectCell,
              enabled: !_replayActive &&
                  !_robotTurn &&
                  !baseGame.ended &&
                  (!_inLanMatch || (room?.status == 'PLAYING' && baseGame.turn == _lan.yourRole)),
              boardTheme: _store.boardTheme,
              pieceStyle: _store.pieceStyle,
              customBoardColor: _store.customBoardColor,
              customXColor: _store.customXColor,
              customOColor: _store.customOColor,
              view3D: _store.view3D,
              lang: lang,
            ),
          ),
        ),
        const SizedBox(height: 14),
        if (baseGame.ended && !_inLanMatch) ...[
          if (_earnedCoinsThisRound > 0)
            Center(
              child: Chip(
                avatar: Icon(Icons.monetization_on_outlined, color: p.gold, size: 18),
                label: Text('${localizeDigits(lang, _earnedCoinsThisRound)} سکه گرفتی'),
              ),
            ),
          for (final id in _freshBadgesThisRound)
            Center(
              child: Text(
                'نشان تازه: ${allBadges.firstWhere((b) => b.id == id).name}',
                style: TextStyle(fontWeight: FontWeight.bold, color: p.accent),
              ),
            ),
          const SizedBox(height: 8),
          FilledButton.icon(
            onPressed: () => _start(nextRound: true),
            icon: const Icon(Icons.replay),
            label: const Text('دست بعدی'),
            style: FilledButton.styleFrom(minimumSize: const Size(0, 48)),
          ),
          if (_replayFrames.length > 1) ...[
            const SizedBox(height: 8),
            if (!_replayActive)
              OutlinedButton.icon(
                onPressed: () => setState(() {
                  _replayActive = true;
                  _replayStep = 0;
                }),
                icon: const Icon(Icons.history),
                label: Text(tr(lang, 'بازپخش بازی')),
              )
            else
              DoozCard(
                palette: p,
                padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 10),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    IconButton(
                      onPressed: () => setState(() => _replayStep = 0),
                      icon: const Icon(Icons.first_page),
                    ),
                    IconButton(
                      onPressed: _replayStep > 0 ? () => setState(() => _replayStep--) : null,
                      icon: const Icon(Icons.chevron_left),
                    ),
                    IconButton(
                      onPressed: _toggleReplayAuto,
                      icon: Icon(_replayTimer == null ? Icons.play_arrow : Icons.pause),
                    ),
                    IconButton(
                      onPressed: _replayStep < _replayFrames.length - 1
                          ? () => setState(() => _replayStep++)
                          : null,
                      icon: const Icon(Icons.chevron_right),
                    ),
                    IconButton(
                      onPressed: () =>
                          setState(() => _replayStep = _replayFrames.length - 1),
                      icon: const Icon(Icons.last_page),
                    ),
                    TextButton(
                      onPressed: () {
                        _replayTimer?.cancel();
                        setState(() {
                          _replayTimer = null;
                          _replayActive = false;
                        });
                      },
                      child: const Text('خروج'),
                    ),
                  ],
                ),
              ),
          ],
          if (_mode == GameModeId.ai && !baseGame.draw && baseGame.winner != _store.humanSide)
            CoachReviewCard(
              threeLesson: _threeLesson,
              morrisLesson: _morrisLesson,
              store: _store,
            ),
        ] else if (baseGame.ended && _inLanMatch) ...[
          FilledButton.icon(
            onPressed: () => _lan.sendAction({'type': 'room:rematch'}),
            icon: const Icon(Icons.replay),
            label: Text(
              room?.rematchVotes.contains(_lan.yourRole) == true
                  ? 'در انتظار تایید حریف…'
                  : 'درخواست بازی مجدد',
            ),
          ),
        ] else
          Wrap(
            alignment: WrapAlignment.center,
            spacing: 8,
            runSpacing: 8,
            children: [
              if (!_inLanMatch) ...[
                OutlinedButton.icon(
                  onPressed: _history.isEmpty ? null : _undo,
                  icon: const Icon(Icons.undo, size: 18),
                  label: Text(tr(lang, 'برگشت حرکت')),
                ),
                OutlinedButton.icon(
                  onPressed: _robotTurn
                      ? null
                      : () {
                          final move = chooseMove(baseGame, bots.last);
                          if (move != null) {
                            setState(() {
                              _assistedRound = true;
                              _selected = move.from;
                              _hint = move.to;
                            });
                          }
                        },
                  icon: const Icon(Icons.lightbulb_outline, size: 18),
                  label: Text(tr(lang, 'پیشنهاد حرکت')),
                ),
                OutlinedButton.icon(
                  onPressed: _restartCurrentRound,
                  icon: const Icon(Icons.refresh, size: 18),
                  label: const Text('شروع مجدد'),
                ),
              ] else ...[
                for (final emote in quickEmotes)
                  ActionChip(
                    label: Text(emote.label),
                    onPressed: () =>
                        _lan.sendAction({'type': 'room:emote', 'emoteId': emote.id}),
                  ),
                TextButton(
                  onPressed: () => _lan.sendAction({'type': 'room:resign'}),
                  child: const Text('تسلیم شدن'),
                ),
              ],
            ],
          ),
        if (_recentRounds.isNotEmpty) ...[
          const SizedBox(height: 16),
          DoozCard(
            palette: p,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text('نتایج دست‌های اخیر', style: TextStyle(fontWeight: FontWeight.w800, color: p.ink)),
                const SizedBox(height: 8),
                for (final item in _recentRounds.take(5))
                  ListTile(
                    dense: true,
                    contentPadding: EdgeInsets.zero,
                    title: Text(variantName(item.variant)),
                    subtitle: Text('${localizeDigits(lang, item.moves)} حرکت'),
                    trailing: Text(
                      item.winner == null ? 'مساوی' : 'برد ${item.winner!.symbol}',
                      style: TextStyle(fontWeight: FontWeight.bold, color: p.accent),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ],
    );
  }
}

class _BotTile extends StatelessWidget {
  const _BotTile({
    required this.width,
    required this.palette,
    required this.bot,
    required this.index,
    required this.locked,
    required this.selected,
    required this.lang,
    required this.onTap,
  });

  final double width;
  final DoozPalette palette;
  final Bot bot;
  final int index;
  final bool locked;
  final bool selected;
  final AppLang lang;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: width,
    child: InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(15),
      child: Opacity(
        opacity: locked ? 0.65 : 1,
        child: Container(
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(
            color: selected ? palette.soft : palette.surface,
            borderRadius: BorderRadius.circular(15),
            border: Border.all(
              color: selected ? palette.accent : palette.line,
              width: selected ? 1.5 : 1,
            ),
          ),
          child: Row(
            children: [
              CircleAvatar(
                radius: 17,
                backgroundImage: AssetImage('assets/avatars/${bot.avatarAsset}'),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      bot.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w800,
                        color: selected ? palette.accent : palette.ink,
                      ),
                    ),
                    Text(
                      locked
                          ? '${localizeDigits(lang, bot.coins)} سکه'
                          : bot.style,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 10.5,
                        color: locked ? palette.gold : palette.muted,
                      ),
                    ),
                  ],
                ),
              ),
              if (locked)
                Icon(Icons.lock_outline, size: 15, color: palette.gold)
              else if (selected)
                Icon(Icons.check_circle, size: 16, color: palette.accent),
            ],
          ),
        ),
      ),
    ),
  );
}

class _SettingSegmentRow<T> extends StatelessWidget {
  const _SettingSegmentRow({
    required this.palette,
    required this.label,
    required this.value,
    required this.options,
    required this.onChanged,
  });

  final DoozPalette palette;
  final String label;
  final T value;
  final List<(T, String)> options;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      Text(
        label,
        style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: palette.muted),
      ),
      const SizedBox(height: 6),
      Row(
        children: [
          for (final (i, item) in options.indexed) ...[
            if (i > 0) const SizedBox(width: 6),
            Expanded(
              child: InkWell(
                onTap: () => onChanged(item.$1),
                borderRadius: BorderRadius.circular(10),
                child: Container(
                  padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
                  decoration: BoxDecoration(
                    color: value == item.$1 ? palette.soft : Colors.transparent,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(
                      color: value == item.$1 ? palette.accent : palette.line,
                    ),
                  ),
                  child: Text(
                    item.$2,
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: value == item.$1 ? palette.accent : palette.ink,
                    ),
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    ],
  );
}

extension _FirstOrNullIter<T> on Iterable<T> {
  T? get firstOrNull => isEmpty ? null : first;
}
