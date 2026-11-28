import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'game.dart';
import 'i18n.dart';
import 'learning.dart';

enum GameModeId { ai, local2p, online, lan }

enum AiStarterMode { human, ai, alternate }

enum BoardThemeId {
  navy('سرمه‌ای', Color(0xff193429), Color(0xff243f35), Color(0xffb6a47b)),
  walnut('گردویی', Color(0xff3e2618), Color(0xff523423), Color(0xffd7b98a)),
  felt('سبز مخملی', Color(0xff18442f), Color(0xff23573d), Color(0xffcbe0b8)),
  tile('کاشی فیروزه', Color(0xff124452), Color(0xff1c5a6b), Color(0xff8ed6d4)),
  glass('شیشه تیره', Color(0xff18202c), Color(0xff243040), Color(0xff9bb4d4));

  const BoardThemeId(this.label, this.surface, this.cell, this.line);
  final String label;
  final Color surface;
  final Color cell;
  final Color line;
}

enum EnvironmentId {
  simple('ساده و مدرن', 'مینیمال و خلوت', [Color(0xff0e0e0e), Color(0xff1d2420)]),
  courtyard('حیاط فیروزه', 'کاشی و آرامش', [Color(0xff103a48), Color(0xff2d6b6d)]),
  khatam('میز خاتم', 'گرمای چوب و نقش', [Color(0xff3f291c), Color(0xff7f5a34)]),
  carpet('روی فرش ایرانی', 'حیاط سنتی و سماور', [Color(0xff5f2131), Color(0xff2d1624)]),
  meadow('روی چمن باغ', 'طبیعت سرسبز بهاری', [Color(0xff203e30), Color(0xff4f693e)]),
  waterfall('کنار آبشار', 'سنگ خزه‌ای و آب زلال', [Color(0xff163340), Color(0xff3f6b77)]),
  lounge('مبل و میز چوبی', 'نشیمن گرم و دنج', [Color(0xff2a2024), Color(0xff6b4733)]);

  const EnvironmentId(this.label, this.subtitle, this.gradient);
  final String label;
  final String subtitle;
  final List<Color> gradient;
}

enum PieceStyleId {
  gemstone('یاقوت و فیروزه', 'جواهر سنتی'),
  crown('تاج شاهی', 'ایستاده شطرنجی'),
  wood('خاتم و عاج', 'چوب منبت‌کاری'),
  marble('مرمر و ابسیدین', 'سنگ صیقلی'),
  brass('برنز و نقره', 'قلم‌زنی اصیل'),
  nature('گل و سنگ یشم', 'طبیعی و شاداب'),
  neon('کریستال نئون', 'منشور درخشان'),
  classic('کلاسیک مدرن', 'ساده و خطی');

  const PieceStyleId(this.label, this.subtitle);
  final String label;
  final String subtitle;
}

enum SoundStyleId {
  wood('چوبی', 'صدای اصیل مهرهٔ چوبی'),
  soft('آرام', 'ضربهٔ نرم و کم‌صدا'),
  santur('طنین سنتور', 'زنگ کوتاه و ملایم');

  const SoundStyleId(this.label, this.subtitle);
  final String label;
  final String subtitle;
}

const avatarIds = ['mint', 'peach', 'lilac', 'sunny', 'sky', 'rose'];

class BadgeDef {
  const BadgeDef(this.id, this.name, this.detail, this.icon);
  final String id;
  final String name;
  final String detail;
  final IconData icon;
}

const allBadges = [
  BadgeDef('first_win', 'اولین پیروزی', 'اولین برد در برابر ربات یا حریف آنلاین', Icons.flag_outlined),
  BadgeDef('clean_win', 'روی پای خودت', 'برد مقابل ربات بدون راهنمایی یا برگشت حرکت', Icons.verified_outlined),
  BadgeDef('saved_win', 'نجات‌دهنده', 'بستن یک تهدید مستقیم و بردن بازی', Icons.shield_outlined),
  BadgeDef('beat_simin', 'شکستن دفاع', 'برد مقابل سیمین', Icons.security_outlined),
  BadgeDef('draw_rostam', 'هم‌قدِ رستم', 'برد یا مساوی مقابل رستم', Icons.military_tech_outlined),
  BadgeDef('win_nine', 'استاد حلقه‌ها', 'برد در دوز ۹ تایی مقابل ربات', Icons.grid_on_outlined),
  BadgeDef('win_twelve', 'دوازده‌گام', 'برد در دوز ۱۲ تایی مقابل ربات', Icons.apps_outlined),
  BadgeDef('daily_3', 'سه روز فکر تازه', 'حل معمای روز در سه روز پیاپی', Icons.local_fire_department_outlined),
  BadgeDef('daily_7', 'هفتهٔ طلایی', 'حل معمای روز در هفت روز پیاپی', Icons.auto_awesome_outlined),
];

class DailySolveRecord {
  const DailySolveRecord({
    required this.date,
    required this.attempts,
    required this.moves,
    required this.onDay,
  });

  final String date;
  final int attempts;
  final int moves;
  final bool onDay;

  Map<String, dynamic> toJson() => {
    'date': date,
    'attempts': attempts,
    'moves': moves,
    'onDay': onDay,
  };

  static DailySolveRecord? fromJson(dynamic raw) {
    if (raw is! Map) return null;
    final date = raw['date'];
    final attempts = raw['attempts'];
    final moves = raw['moves'];
    if (date is! String ||
        !RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(date) ||
        attempts is! int ||
        attempts <= 0 ||
        moves is! int ||
        moves <= 0 ||
        moves > 2) {
      return null;
    }
    return DailySolveRecord(
      date: date,
      attempts: attempts,
      moves: moves,
      onDay: raw['onDay'] == true,
    );
  }
}

class RoundSummaryItem {
  const RoundSummaryItem({
    required this.variant,
    required this.winner,
    required this.moves,
    required this.mode,
  });

  final Variant variant;
  final Side? winner;
  final int moves;
  final GameModeId mode;
}

class DoozStore extends ChangeNotifier {
  DoozStore({SharedPreferencesAsync? preferences, bool persist = true})
    : _preferences = persist ? (preferences ?? SharedPreferencesAsync()) : null;

  static const storageKey = 'dooz_flutter_profile_v1';
  final SharedPreferencesAsync? _preferences;
  Future<void> _writeQueue = Future.value();

  bool ready = false;
  bool storageError = false;

  String playerName = '';
  String avatar = avatarIds.first;
  AppLang lang = AppLang.fa;
  bool dark = true;
  BoardThemeId boardTheme = BoardThemeId.navy;
  EnvironmentId environment = EnvironmentId.simple;
  PieceStyleId pieceStyle = PieceStyleId.gemstone;
  SoundStyleId soundStyle = SoundStyleId.wood;
  bool soundMuted = false;
  bool view3D = false;

  Color? customXColor;
  Color? customOColor;
  Color? customBoardColor;

  int coins = 0;
  int wins = 0;
  int losses = 0;
  int draws = 0;
  int currentStreak = 0;
  int bestStreak = 0;
  int selectedBot = 0;
  AiStarterMode aiStarterMode = AiStarterMode.human;
  Side humanSide = Side.x;
  int turnTimeLimit = 0;
  Variant variant = Variant.classic;
  bool flying = true;

  final Map<String, int> botWins = {for (final b in bots) b.id: 0};
  final Map<String, int> badges = {};
  final List<DailySolveRecord> dailySolved = [];
  final Map<String, int> dailyAttempts = {};
  final List<String> processedMatchIds = [];

  int get totalGames => wins + losses + draws;
  int get winRate => totalGames == 0 ? 0 : ((wins / totalGames) * 100).round();
  int get dailyStreak => streakAt(tehranDay());

  bool isBotUnlocked(int index) =>
      index >= 0 && index < bots.length && coins >= bots[index].coins;

  Future<void> load() async {
    final prefs = _preferences;
    if (prefs == null) {
      ready = true;
      notifyListeners();
      return;
    }
    try {
      final raw = await prefs.getString(storageKey);
      if (raw != null) {
        final data = jsonDecode(raw);
        if (data is Map<String, dynamic>) _restore(data);
      }
    } catch (_) {
      storageError = true;
    }
    ready = true;
    notifyListeners();
  }

  void _restore(Map<String, dynamic> data) {
    int nonNeg(String key) => switch (data[key]) {
      final int n when n >= 0 => n,
      _ => 0,
    };
    T enumByName<T extends Enum>(List<T> values, dynamic raw, T fallback) {
      if (raw is! String) return fallback;
      for (final item in values) {
        if (item.name == raw) return item;
      }
      return fallback;
    }

    coins = nonNeg('coins');
    wins = nonNeg('wins');
    losses = nonNeg('losses');
    draws = nonNeg('draws');
    currentStreak = nonNeg('currentStreak').clamp(0, wins);
    bestStreak = nonNeg('bestStreak').clamp(currentStreak, wins);
    final savedBot = nonNeg('bot');
    selectedBot = (savedBot < bots.length && isBotUnlocked(savedBot)) ? savedBot : 0;

    if (data['playerName'] is String) {
      playerName = (data['playerName'] as String).trim().split(RegExp(r'\s+')).join(' ');
      if (playerName.length > 18) playerName = playerName.substring(0, 18);
    }
    if (data['avatar'] is String && avatarIds.contains(data['avatar'])) {
      avatar = data['avatar'] as String;
    }
    lang = enumByName(AppLang.values, data['lang'], AppLang.fa);
    dark = data['dark'] != false;
    boardTheme = enumByName(BoardThemeId.values, data['boardTheme'], BoardThemeId.navy);
    environment = enumByName(EnvironmentId.values, data['environment'], EnvironmentId.simple);
    pieceStyle = enumByName(PieceStyleId.values, data['pieceStyle'], PieceStyleId.gemstone);
    soundStyle = enumByName(SoundStyleId.values, data['soundStyle'], SoundStyleId.wood);
    soundMuted = data['soundMuted'] == true;
    view3D = data['view3D'] == true;
    aiStarterMode = enumByName(AiStarterMode.values, data['aiStarterMode'], AiStarterMode.human);
    humanSide = enumByName(Side.values, data['humanSide'], Side.x);
    final limit = data['turnTimeLimit'];
    turnTimeLimit = (limit == 15 || limit == 30 || limit == 60) ? limit as int : 0;
    variant = enumByName(Variant.values, data['variant'], Variant.classic);
    if (variant == Variant.twelve) variant = Variant.classic;
    flying = data['flying'] != false;

    customXColor = data['customX'] is int ? Color(data['customX'] as int) : null;
    customOColor = data['customO'] is int ? Color(data['customO'] as int) : null;
    customBoardColor = data['customBoard'] is int ? Color(data['customBoard'] as int) : null;

    if (data['botWins'] is Map) {
      final rawWins = data['botWins'] as Map;
      for (final bot in bots) {
        final value = rawWins[bot.id];
        if (value is int && value >= 0) botWins[bot.id] = value;
      }
    }
    if (data['badges'] is Map) {
      final rawBadges = data['badges'] as Map;
      for (final def in allBadges) {
        final ts = rawBadges[def.id];
        if (ts is int && ts > 0) badges[def.id] = ts;
      }
    }
    if (data['dailySolved'] is List) {
      dailySolved
        ..clear()
        ..addAll(
          (data['dailySolved'] as List)
              .map(DailySolveRecord.fromJson)
              .whereType<DailySolveRecord>()
              .take(400),
        );
    }
    if (data['dailyAttempts'] is Map) {
      dailyAttempts.clear();
      (data['dailyAttempts'] as Map).forEach((k, v) {
        if (k is String && RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(k) && v is int && v > 0) {
          dailyAttempts[k] = v;
        }
      });
    }
    if (data['processed'] is List) {
      processedMatchIds
        ..clear()
        ..addAll((data['processed'] as List).whereType<String>().take(100));
    }
  }

  void save() {
    final prefs = _preferences;
    if (prefs == null) return;
    final payload = jsonEncode({
      'coins': coins,
      'wins': wins,
      'losses': losses,
      'draws': draws,
      'currentStreak': currentStreak,
      'bestStreak': bestStreak,
      'bot': selectedBot,
      'playerName': playerName,
      'avatar': avatar,
      'lang': lang.name,
      'dark': dark,
      'boardTheme': boardTheme.name,
      'environment': environment.name,
      'pieceStyle': pieceStyle.name,
      'soundStyle': soundStyle.name,
      'soundMuted': soundMuted,
      'view3D': view3D,
      'aiStarterMode': aiStarterMode.name,
      'humanSide': humanSide.name,
      'turnTimeLimit': turnTimeLimit,
      'variant': variant.name,
      'flying': flying,
      // ignore: deprecated_member_use
      'customX': customXColor?.value,
      // ignore: deprecated_member_use
      'customO': customOColor?.value,
      // ignore: deprecated_member_use
      'customBoard': customBoardColor?.value,
      'botWins': botWins,
      'badges': badges,
      'dailySolved': dailySolved.map((d) => d.toJson()).toList(),
      'dailyAttempts': dailyAttempts,
      'processed': processedMatchIds,
    });
    _writeQueue = _writeQueue.then((_) async {
      try {
        await prefs.setString(storageKey, payload);
        if (storageError) {
          storageError = false;
          notifyListeners();
        }
      } catch (_) {
        storageError = true;
        notifyListeners();
      }
    });
  }

  void update(VoidCallback fn, {bool persist = true}) {
    fn();
    notifyListeners();
    if (persist) save();
  }

  ({bool coinAwarded, List<String> newBadges}) recordCompletedRound({
    required String matchId,
    required GameModeId mode,
    required Variant roundVariant,
    Side? winner,
    bool draw = false,
    String? botId,
    bool assisted = false,
    bool savedThreat = false,
  }) {
    if (processedMatchIds.contains(matchId)) {
      return (coinAwarded: false, newBadges: const []);
    }
    processedMatchIds.add(matchId);
    if (processedMatchIds.length > 100) {
      processedMatchIds.removeRange(0, processedMatchIds.length - 100);
    }

    coins += 1;
    final freshBadges = <String>[];
    void award(String key) {
      if (!badges.containsKey(key)) {
        badges[key] = DateTime.now().millisecondsSinceEpoch;
        freshBadges.add(key);
      }
    }

    if (mode == GameModeId.ai || mode == GameModeId.online) {
      final bool isWin;
      final bool isLoss;
      if (draw || winner == null) {
        draws++;
        currentStreak = 0;
        isWin = false;
        isLoss = false;
      } else if (winner == humanSide || mode == GameModeId.online && winner == Side.x) {
        wins++;
        currentStreak++;
        if (currentStreak > bestStreak) bestStreak = currentStreak;
        isWin = true;
        isLoss = false;
      } else {
        losses++;
        currentStreak = 0;
        isWin = false;
        isLoss = true;
      }

      if (isWin) {
        award('first_win');
        if (botId != null) {
          botWins[botId] = (botWins[botId] ?? 0) + 1;
          if (!assisted) award('clean_win');
          if (savedThreat) award('saved_win');
          if (botId == 'simin') award('beat_simin');
          if (roundVariant == Variant.nine) award('win_nine');
          if (roundVariant == Variant.twelve) award('win_twelve');
        }
      }
      if (botId == 'rostam' && !isLoss) award('draw_rostam');
    }

    notifyListeners();
    save();
    return (coinAwarded: true, newBadges: freshBadges);
  }

  int startDailyAttempt(String date) {
    if (dailySolved.any((s) => s.date == date)) {
      return dailyAttempts[date] ?? 1;
    }
    final next = (dailyAttempts[date] ?? 0) + 1;
    dailyAttempts[date] = next;
    save();
    notifyListeners();
    return next;
  }

  void solveDaily(String date, int moves) {
    if (dailySolved.any((s) => s.date == date)) return;
    dailySolved.add(
      DailySolveRecord(
        date: date,
        attempts: dailyAttempts[date] ?? 1,
        moves: moves.clamp(1, 2),
        onDay: date == tehranDay(),
      ),
    );
    dailySolved.sort((a, b) => a.date.compareTo(b.date));
    final streak = dailyStreak;
    if (streak >= 3) {
      badges.putIfAbsent('daily_3', () => DateTime.now().millisecondsSinceEpoch);
    }
    if (streak >= 7) {
      badges.putIfAbsent('daily_7', () => DateTime.now().millisecondsSinceEpoch);
    }
    notifyListeners();
    save();
  }

  int streakAt(String day) {
    final onDayDates = {
      for (final item in dailySolved)
        if (item.onDay) item.date,
    };
    var cursor = DateTime.parse('${day}T12:00:00Z');
    if (!onDayDates.contains(day)) {
      cursor = cursor.subtract(const Duration(days: 1));
    }
    var count = 0;
    while (onDayDates.contains(cursor.toIso8601String().substring(0, 10))) {
      count++;
      cursor = cursor.subtract(const Duration(days: 1));
    }
    return count;
  }

  void resetStats() {
    wins = 0;
    losses = 0;
    draws = 0;
    coins = 0;
    currentStreak = 0;
    bestStreak = 0;
    selectedBot = 0;
    for (final bot in bots) {
      botWins[bot.id] = 0;
    }
    badges.clear();
    notifyListeners();
    save();
  }
}
