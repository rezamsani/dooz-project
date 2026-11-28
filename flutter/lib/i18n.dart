enum AppLang {
  fa('فارسی', true),
  en('English', false),
  ar('العربية', true);

  const AppLang(this.label, this.isRtl);
  final String label;
  final bool isRtl;
}

const _translations = <String, (String en, String ar)>{
  'دوز': ('Dooz', 'دوز'),
  'بازی': ('Play', 'العب'),
  'ظاهر': ('Style', 'المظهر'),
  'پروفایل': ('Profile', 'ملفي'),
  'معمای روز': ('Daily', 'لغز اليوم'),
  'تاریخچه': ('History', 'التاريخ'),
  'معمای امروز؛ برد در دو حرکت': ('Today’s puzzle: Win in two moves', 'لغز اليوم: فز في حركتين'),
  'نوبتِ یک\nفکر تازه‌ست.': ('Time for\na fresh idea.', 'حان وقت\nفكرة جديدة.'),
  'با کی بازی می‌کنی؟': ('Who are you playing with?', 'مع من ستلعب؟'),
  'با ربات': ('Vs. bot', 'ضد الروبوت'),
  'کنار هم': ('Local 2P', 'محلي'),
  'از راه دور': ('Online', 'عبر الإنترنت'),
  'با وای‌فای': ('Wi-Fi play', 'عبر Wi-Fi'),
  'حریف رباتی‌ات را انتخاب کن': ('Choose your bot opponent', 'اختر خصمك الروبوت'),
  'کدوم دوز؟': ('Choose game variant', 'اختر نوع اللعبة'),
  'دوز ۳ تایی کلاسیک': ('Classic 3-piece Dooz', 'دوز ٣ قطع كلاسيكي'),
  'دوز ۳ تایی بی‌نهایت': ('Infinite 3-piece Dooz', 'دوز ٣ قطع لا نهائي'),
  'دوز ۹ تایی': ('Nine Men’s Morris', 'دوز ٩ قطع'),
  'دوز ۱۲ تایی': ('Twelve Men’s Morris', 'دوز ١٢ قطعة'),
  'تنظیمات بیشتر بازی': ('More match settings', 'إعدادات إضافية'),
  'مهره شما': ('Your piece', 'قطعتك'),
  'شروع‌کنندهٔ بازی': ('First turn', 'البادئ باللعب'),
  'من': ('Me', 'أنا'),
  'ربات': ('Bot', 'الروبوت'),
  'نوبتی': ('Alternating', 'بالتناوب'),
  'زمان هر نوبت': ('Turn clock', 'وقت الدور'),
  'آزاد': ('Off', 'مفتوح'),
  'پرش آزاد با سه مهره': ('Free flying with 3 pieces', 'القفز الحر بـ ٣ قطع'),
  'پوستهٔ تیره': ('Dark theme', 'الوضع الداكن'),
  'زبان': ('Language', 'اللغة'),
  'نمای بزرگ': ('Full view', 'ملء الشاشة'),
  'نمای معمولی': ('Normal view', 'العرض العادي'),
  'نمای سه‌بعدی': ('3D angle', 'منظور ثلاثي الأبعاد'),
  'نمای دوبعدی': ('2D view', 'عرض ثنائي الأبعاد'),
  'برگشت حرکت': ('Undo', 'تراجع'),
  'پیشنهاد حرکت': ('Hint', 'تلميح'),
  'بازپخش بازی': ('Replay', 'إعادة العرض'),
  'راهنمای بازی دوز': ('Dooz Game Guide', 'دليل لعبة دوز'),
  'متوجه شدم': ('Got it', 'فهمت'),
};

String localizeDigits(AppLang lang, Object input) {
  final raw = '$input';
  if (lang == AppLang.en) return raw;
  const digits = <String>[
    '۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹',
  ];
  const arDigits = <String>[
    '٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩',
  ];
  final target = lang == AppLang.ar ? arDigits : digits;
  final buffer = StringBuffer();
  for (var i = 0; i < raw.length; i++) {
    final code = raw.codeUnitAt(i);
    if (code >= 48 && code <= 57) {
      buffer.write(target[code - 48]);
    } else {
      buffer.writeCharCode(code);
    }
  }
  return buffer.toString();
}

String tr(AppLang lang, String faText, [List<String> args = const []]) {
  var result = switch (lang) {
    AppLang.fa => faText,
    AppLang.en => _translations[faText]?.$1 ?? faText,
    AppLang.ar => _translations[faText]?.$2 ?? faText,
  };
  for (var i = 0; i < args.length; i++) {
    result = result.replaceAll('{$i}', args[i]);
  }
  return result;
}
