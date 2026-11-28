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
    final envGradient = _store.environment.gradient;

    return MaterialApp(
      title: tr(lang, 'دوز'),
      locale: Locale(lang.name),
      supportedLocales: const [Locale('fa'), Locale('en'), Locale('ar')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xff7cc8a7),
          brightness: _store.dark ? Brightness.dark : Brightness.light,
        ),
        scaffoldBackgroundColor: _store.dark
            ? envGradient.first
            : const Color(0xfff4f6ef),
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
                          vertical: 12,
                          horizontal: _roomyBoard ? 8 : 20,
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
                                  _header(homeContext),
                                  if (_store.storageError)
                                    const Padding(
                                      padding: EdgeInsets.only(top: 6),
                                      child: Text(
                                        'ذخیرهٔ پیشرفت در دسترس نیست.',
                                        textAlign: TextAlign.center,
                                      ),
                                    ),
                                  if (_isPlayingActive)
                                    _matchView()
                                  else ...[
                                    const SizedBox(height: 12),
                                    if (_tab != 4)
                                      SegmentedButton<int>(
                                        segments: [
                                          ButtonSegment(
                                            value: 0,
                                            icon: const Icon(Icons.play_arrow_outlined),
                                            label: Text(tr(lang, 'بازی')),
                                          ),
                                          ButtonSegment(
                                            value: 1,
                                            icon: const Icon(Icons.extension_outlined),
                                            label: Text(tr(lang, 'معمای روز')),
                                          ),
                                          ButtonSegment(
                                            value: 2,
                                            icon: const Icon(Icons.palette_outlined),
                                            label: Text(tr(lang, 'ظاهر')),
                                          ),
                                          ButtonSegment(
                                            value: 3,
                                            icon: const Icon(Icons.person_outline),
                                            label: Text(tr(lang, 'پروفایل')),
                                          ),
                                        ],
                                        selected: {_tab},
                                        showSelectedIcon: false,
                                        onSelectionChanged: (values) =>
                                            setState(() => _tab = values.first),
                                      ),
                                    const SizedBox(height: 18),
                                    switch (_tab) {
                                      1 => DailyChallengeView(
                                        store: _store,
                                        onBack: () => setState(() => _tab = 0),
                                      ),
                                      2 => AppearanceView(store: _store),
                                      3 => ProfileView(store: _store),
                                      4 => HistoryOfDoozView(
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
                                      _ => _setupView(),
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

  Widget _header(BuildContext ctx) {
    final lang = _store.lang;
    return Row(
      children: [
        if (_isPlayingActive)
          IconButton(
            onPressed: _backToMenu,
            tooltip: 'برگشت به منو',
            icon: const Icon(Icons.arrow_back),
          ),
        Text(
          tr(lang, 'دوز'),
          style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w900),
        ),
        const Spacer(),
        const Icon(Icons.monetization_on_outlined, color: Color(0xffd4aa6b), size: 20),
        const SizedBox(width: 4),
        Text('${localizeDigits(lang, _store.coins)} سکه'),
        IconButton(
          onPressed: () => setState(() => _tab = _tab == 4 ? 0 : 4),
          tooltip: 'تاریخچهٔ دوز',
          icon: const Icon(Icons.auto_stories_outlined),
        ),
        PopupMenuButton<AppLang>(
          tooltip: tr(lang, 'زبان'),
          icon: const Icon(Icons.translate),
          onSelected: (value) => _store.update(() => _store.lang = value),
          itemBuilder: (_) => [
            for (final item in AppLang.values)
              PopupMenuItem(value: item, child: Text(item.label)),
          ],
        ),
        IconButton(
          onPressed: () => showDoozHelpDialog(ctx, lang),
          tooltip: tr(lang, 'راهنمای بازی دوز'),
          icon: const Icon(Icons.help_outline),
        ),
        IconButton(
          onPressed: () => _store.update(() => _store.dark = !_store.dark),
          tooltip: 'تغییر روشنایی',
          icon: Icon(_store.dark ? Icons.light_mode_outlined : Icons.dark_mode_outlined),
        ),
      ],
    );
  }

  Widget _setupView() {
    final lang = _store.lang;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _hero(),
        const SizedBox(height: 12),
        Card(
          margin: EdgeInsets.zero,
          child: ListTile(
            leading: const Icon(Icons.extension_outlined, color: Color(0xff7cc8a7)),
            title: Text(tr(lang, 'معمای امروز؛ برد در دو حرکت'), style: const TextStyle(fontWeight: FontWeight.bold)),
            subtitle: Text('${challengeCode(tehranDay())} · ${localizeDigits(lang, _store.dailyStreak)} روز پیاپی'),
            trailing: const Icon(Icons.chevron_right),
            onTap: () => setState(() => _tab = 1),
          ),
        ),
        const SizedBox(height: 18),
        Text(
          tr(lang, 'با کی بازی می‌کنی؟'),
          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            ChoiceChip(
              avatar: const Icon(Icons.smart_toy_outlined, size: 17),
              label: Text(tr(lang, 'با ربات')),
              selected: _mode == GameModeId.ai,
              onSelected: (_) => setState(() => _mode = GameModeId.ai),
            ),
            ChoiceChip(
              avatar: const Icon(Icons.people_outline, size: 17),
              label: Text(tr(lang, 'کنار هم')),
              selected: _mode == GameModeId.local2p,
              onSelected: (_) => setState(() => _mode = GameModeId.local2p),
            ),
            ChoiceChip(
              avatar: const Icon(Icons.wifi, size: 17),
              label: Text(tr(lang, 'با وای‌فای')),
              selected: _mode == GameModeId.lan,
              onSelected: (_) {
                setState(() => _mode = GameModeId.lan);
                unawaited(_lan.refreshNetwork());
              },
            ),
            ChoiceChip(
              avatar: const Icon(Icons.public, size: 17),
              label: Text(tr(lang, 'از راه دور')),
              selected: _mode == GameModeId.online,
              onSelected: (_) => setState(() => _mode = GameModeId.online),
            ),
          ],
        ),
        if (_mode == GameModeId.ai) ...[
          const SizedBox(height: 16),
          Text(
            tr(lang, 'حریف رباتی‌ات را انتخاب کن'),
            style: const TextStyle(fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 4,
            children: [
              for (final (index, bot) in bots.indexed)
                ChoiceChip(
                  label: Text(
                    bot.coins <= _store.coins
                        ? bot.name
                        : '${bot.name} · ${localizeDigits(lang, bot.coins)} سکه',
                  ),
                  avatar: Icon(
                    bot.coins > _store.coins ? Icons.lock_outline : Icons.smart_toy_outlined,
                    size: 16,
                  ),
                  tooltip: '${bot.style} · سختی ${localizeDigits(lang, index + 1)} از ۶',
                  selected: index == _store.selectedBot,
                  onSelected: bot.coins > _store.coins
                      ? null
                      : (_) => _store.update(() => _store.selectedBot = index),
                ),
            ],
          ),
        ],
        if (_mode == GameModeId.lan) _lanLobbyCard(),
        if (_mode == GameModeId.online)
          const Card(
            margin: EdgeInsets.only(top: 12),
            child: Padding(
              padding: EdgeInsets.all(14),
              child: Text(
                'بازی آنلاین نیازمند اتصال به سرور WebSocket پروژه است. برای بازی بدون اینترنت بین دو گوشی روی شبکهٔ محلی، از «با وای‌فای» استفاده کنید.',
              ),
            ),
          ),
        const SizedBox(height: 18),
        Text(
          tr(lang, 'کدوم دوز؟'),
          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 4,
          children: [
            for (final choice in Variant.values)
              ChoiceChip(
                label: Text(variantName(choice)),
                avatar: choice == Variant.twelve
                    ? const Icon(Icons.lock_outline, size: 16)
                    : null,
                selected: _store.variant == choice,
                onSelected: (_) => _store.update(() => _store.variant = choice),
              ),
          ],
        ),
        if (_store.variant == Variant.twelve)
          const Padding(
            padding: EdgeInsets.only(top: 10),
            child: Text('در نسخهٔ فعلی Flutter، بازی ۱۲ تایی با اتصال فروشگاه در نسخهٔ Android باز می‌شود.'),
          ),
        const SizedBox(height: 12),
        ExpansionTile(
          tilePadding: EdgeInsets.zero,
          title: Text(
            tr(lang, 'تنظیمات بیشتر بازی'),
            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
          ),
          children: [
            if (_store.variant.isMorris)
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: Text(tr(lang, 'پرش آزاد با سه مهره')),
                value: _store.flying,
                onChanged: (v) => _store.update(() => _store.flying = v),
              ),
            ListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(tr(lang, 'زمان هر نوبت')),
              trailing: SegmentedButton<int>(
                showSelectedIcon: false,
                segments: [
                  ButtonSegment(value: 0, label: Text(tr(lang, 'آزاد'))),
                  ButtonSegment(value: 15, label: Text(localizeDigits(lang, 15))),
                  ButtonSegment(value: 30, label: Text(localizeDigits(lang, 30))),
                  ButtonSegment(value: 60, label: Text(localizeDigits(lang, 60))),
                ],
                selected: {_store.turnTimeLimit},
                onSelectionChanged: (v) =>
                    _store.update(() => _store.turnTimeLimit = v.first),
              ),
            ),
            if (_mode == GameModeId.ai) ...[
              ListTile(
                contentPadding: EdgeInsets.zero,
                title: Text(tr(lang, 'مهره شما')),
                trailing: SegmentedButton<Side>(
                  showSelectedIcon: false,
                  segments: const [
                    ButtonSegment(value: Side.x, label: Text('X')),
                    ButtonSegment(value: Side.o, label: Text('O')),
                  ],
                  selected: {_store.humanSide},
                  onSelectionChanged: (v) =>
                      _store.update(() => _store.humanSide = v.first),
                ),
              ),
              ListTile(
                contentPadding: EdgeInsets.zero,
                title: Text(tr(lang, 'شروع‌کنندهٔ بازی')),
                trailing: SegmentedButton<AiStarterMode>(
                  showSelectedIcon: false,
                  segments: [
                    ButtonSegment(
                      value: AiStarterMode.human,
                      label: Text(tr(lang, 'من')),
                    ),
                    ButtonSegment(
                      value: AiStarterMode.ai,
                      label: Text(tr(lang, 'ربات')),
                    ),
                    ButtonSegment(
                      value: AiStarterMode.alternate,
                      label: Text(tr(lang, 'نوبتی')),
                    ),
                  ],
                  selected: {_store.aiStarterMode},
                  onSelectionChanged: (v) =>
                      _store.update(() => _store.aiStarterMode = v.first),
                ),
              ),
            ],
          ],
        ),
        const SizedBox(height: 16),
        FilledButton.icon(
          onPressed: (_store.variant == Variant.twelve ||
                  _mode == GameModeId.online ||
                  (_mode == GameModeId.lan && !_lan.supported))
              ? null
              : () => _start(nextRound: false),
          icon: const Icon(Icons.play_arrow),
          label: Text(switch (_mode) {
            GameModeId.ai => 'بازی با ${bots[_store.selectedBot].name}',
            GameModeId.local2p => 'شروع بازی دونفره',
            GameModeId.lan => 'میزبانی با وای‌فای',
            GameModeId.online => 'ساخت اتاق آنلاین',
          }),
          style: FilledButton.styleFrom(minimumSize: const Size(0, 54)),
        ),
      ],
    );
  }

  Widget _lanLobbyCard() {
    final net = _lan.networkState;
    return Card(
      margin: const EdgeInsets.only(top: 12),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text('هر دو دستگاه را به یک وای‌فای یا هات‌اسپات وصل کنید (بدون اینترنت).'),
            const SizedBox(height: 8),
            if (!_lan.supported)
              const Text('حالت وای‌فای در نسخهٔ Android و دسکتاپ در دسترس است.')
            else ...[
              if (net != null)
                Row(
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
                          fontWeight: FontWeight.w600,
                          color: net.vpnActive || !net.ready
                              ? Colors.amber
                              : Colors.tealAccent,
                        ),
                      ),
                    ),
                    TextButton(
                      onPressed: () => unawaited(_lan.refreshNetwork()),
                      child: const Text('بررسی مجدد'),
                    ),
                  ],
                ),
              TextField(
                controller: _lanNameCtrl,
                maxLength: 18,
                decoration: const InputDecoration(
                  labelText: 'نام نمایشی شما',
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
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                children: [
                  FilledButton.tonal(
                    onPressed: _lan.connecting ? null : () => unawaited(_joinLanRoom()),
                    child: const Text('پیوستن با دعوت‌نامه'),
                  ),
                  FilledButton.tonal(
                    onPressed: _lan.connecting ? null : () => unawaited(_pasteAndJoinLan()),
                    child: const Text('جای‌گذاری و پیوستن'),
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
      ),
    );
  }

  Widget _hero() => ClipRRect(
    borderRadius: BorderRadius.circular(22),
    child: SizedBox(
      height: 170,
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
                colors: [Color(0xff102d22), Color(0xe3102d22), Color(0x00102d22)],
                stops: [0, .30, .83],
              ),
            ),
          ),
          Align(
            alignment: AlignmentDirectional.centerStart,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Text(
                tr(_store.lang, 'نوبتِ یک\nفکر تازه‌ست.'),
                style: const TextStyle(
                  color: Color(0xfffff5df),
                  fontSize: 26,
                  height: 1.4,
                  fontWeight: FontWeight.w900,
                ),
              ),
            ),
          ),
        ],
      ),
    ),
  );

  Widget _matchView() {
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

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 6,
          crossAxisAlignment: WrapCrossAlignment.center,
          alignment: WrapAlignment.spaceBetween,
          children: [
            Text(
              variantName(baseGame.variant),
              style: const TextStyle(fontWeight: FontWeight.w700),
            ),
            Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (_remainingSec > 0 && !baseGame.ended)
                  Padding(
                    padding: const EdgeInsetsDirectional.only(end: 6),
                    child: Chip(
                      avatar: const Icon(Icons.timer_outlined, size: 16),
                      label: Text('${localizeDigits(lang, _remainingSec)} ث'),
                    ),
                  ),
                IconButton(
                  tooltip: _store.view3D ? tr(lang, 'نمای دوبعدی') : tr(lang, 'نمای سه‌بعدی'),
                  onPressed: () => _store.update(() => _store.view3D = !_store.view3D),
                  icon: Icon(_store.view3D ? Icons.grid_view : Icons.view_in_ar_outlined),
                ),
                IconButton(
                  tooltip: _store.soundMuted ? 'روشن کردن صدا' : 'بی‌صدا',
                  onPressed: () => _store.update(() => _store.soundMuted = !_store.soundMuted),
                  icon: Icon(_store.soundMuted ? Icons.volume_off_outlined : Icons.volume_up_outlined),
                ),
                IconButton(
                  tooltip: _roomyBoard ? tr(lang, 'نمای معمولی') : tr(lang, 'نمای بزرگ'),
                  onPressed: () => setState(() => _roomyBoard = !_roomyBoard),
                  icon: Icon(_roomyBoard ? Icons.fullscreen_exit : Icons.fullscreen),
                ),
              ],
            ),
          ],
        ),
        if (_inLanMatch && room != null && room.status == 'WAITING' && _lan.inviteString != null)
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text('دعوت‌نامهٔ وای‌فای آماده است:', style: TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(height: 6),
                  SelectableText(
                    _lan.inviteString!,
                    textDirection: TextDirection.ltr,
                    style: const TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.bold),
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
          ),
        if (_lanError != null && _inLanMatch)
          Card(
            color: Theme.of(context).colorScheme.errorContainer,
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
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Chip(label: Text(_emoteBanner!)),
          ),
        Card(
          margin: const EdgeInsets.symmetric(vertical: 8),
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 14),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                Text('X: ${localizeDigits(lang, scores.x)}', style: const TextStyle(fontWeight: FontWeight.bold)),
                Text('مساوی: ${localizeDigits(lang, scores.draws)}'),
                Text('O: ${localizeDigits(lang, scores.o)}', style: const TextStyle(fontWeight: FontWeight.bold)),
              ],
            ),
          ),
        ),
        Semantics(
          liveRegion: true,
          child: Text(
            statusText,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
          ),
        ),
        if (baseGame.expiringIndex != null)
          const Padding(
            padding: EdgeInsets.only(top: 4),
            child: Text(
              'مهرهٔ قدیمی‌تر کم‌رنگ‌شده با حرکت بعدی حذف می‌شود.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 11),
            ),
          ),
        if (baseGame.variant.isMorris) ...[
          const SizedBox(height: 8),
          PieceTray(
            xInHand: baseGame.inHand[0],
            oInHand: baseGame.inHand[1],
            xOnBoard: baseGame.count(Side.x),
            oOnBoard: baseGame.count(Side.o),
            lang: lang,
          ),
        ],
        const SizedBox(height: 10),
        DoozBoard(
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
        const SizedBox(height: 12),
        if (baseGame.ended && !_inLanMatch) ...[
          if (_earnedCoinsThisRound > 0)
            Center(
              child: Chip(
                avatar: const Icon(Icons.monetization_on_outlined, color: Color(0xffd4aa6b), size: 18),
                label: Text('${localizeDigits(lang, _earnedCoinsThisRound)} سکه گرفتی'),
              ),
            ),
          for (final id in _freshBadgesThisRound)
            Center(
              child: Text(
                'نشان تازه: ${allBadges.firstWhere((b) => b.id == id).name}',
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
          const SizedBox(height: 8),
          FilledButton.icon(
            onPressed: () => _start(nextRound: true),
            icon: const Icon(Icons.replay),
            label: const Text('دست بعدی'),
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
              Card(
                child: Padding(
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
            children: [
              if (!_inLanMatch) ...[
                TextButton.icon(
                  onPressed: _history.isEmpty ? null : _undo,
                  icon: const Icon(Icons.undo),
                  label: Text(tr(lang, 'برگشت حرکت')),
                ),
                TextButton.icon(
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
                  icon: const Icon(Icons.lightbulb_outline),
                  label: Text(tr(lang, 'پیشنهاد حرکت')),
                ),
                TextButton.icon(
                  onPressed: _restartCurrentRound,
                  icon: const Icon(Icons.refresh),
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
          const Text('نتایج دست‌های اخیر', style: TextStyle(fontWeight: FontWeight.bold)),
          const SizedBox(height: 6),
          for (final item in _recentRounds.take(5))
            ListTile(
              dense: true,
              title: Text(variantName(item.variant)),
              subtitle: Text('${localizeDigits(lang, item.moves)} حرکت'),
              trailing: Text(
                item.winner == null ? 'مساوی' : 'برد ${item.winner!.symbol}',
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
        ],
      ],
    );
  }
}

extension _FirstOrNullIter<T> on Iterable<T> {
  T? get firstOrNull => isEmpty ? null : first;
}
