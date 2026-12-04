# دوز سه‌بعدی دونفره | خلاصهٔ هاست، انتشار و پیگیری

این فایل وضعیت ثبت‌شده در گفتگو را جمع می‌کند. فعال بودن سرویس در پنل، موفقیت تست اینترنتی، تأیید بازار و رفع مسدودی گوگل هرکدام جداگانه بررسی می‌شوند.

## ۱. هاست و بازی آنلاین

| مورد | مقدار |
|---|---|
| ناحیهٔ کاربری | [میهن‌وب‌هاست](https://mihanwebhost.com/my/clientarea.php) |
| پلن خریداری‌شده | [هاست سی‌پنل ایران ۲۰۰ مگابایت](https://mihanwebhost.com/my/iran-cpanel-linux-web-host)، سه‌ماهه ۱۷۰٬۰۰۰ تومان، پرداخت با مالیات ۱۸۷٬۰۰۰ تومان |
| فاکتور هاست | [۲۸۲۴۲۵۶](https://mihanwebhost.com/my/viewinvoice.php?id=2824256) |
| دامنه | `doozbadoost.ir`، ثبت یک‌ساله ۱۷۵٬۰۰۰ تومان، پرداخت با مالیات ۱۹۲٬۵۰۰ تومان. در پنل «فعال» دیده شد. |
| مدیریت دامنه | [مشخصات و نام‌سرورها](https://mihanwebhost.com/my/clientarea.php?action=domaindetails&id=551854) |
| نام‌سرورها | `ns935.mihanwebhost.com` و `ns936.mihanwebhost.com` |
| کنترل پنل | از «مشاهده مشخصات سرویس ← ورود با HTTPS». میزبان [cPanel](https://cp200.unitedhost.com:2083)، نام سرور `ircpanel200` |
| IP اعلام‌شده در مشخصات هاست | `89.32.248.116`، با عنوان IP برای API / درگاه. مقدار رکورد A را پشتیبانی تأیید کند. |
| پیگیری DNS | تیکت میهن‌وب‌هاست **۲۲۱۲۸۸۷** ثبت شد. آخرین خطای دیده‌شده `DNS_PROBE_FINISHED_NXDOMAIN` بود. |

- بستهٔ آپلودشده [dooz-online-php-room-settings.zip](../tmp/dooz-online-php-room-settings.zip)، حدود ۱۲ کیلوبایت. فایل‌ها در مسیر `public_html/dooz-online/` استخراج شدند. کد اصلی در [php-online/](../php-online/) و راهنما در [README سرور](../php-online/README.md) است.
- فایل‌های اصلی `index.php`، `rooms.php`، `rules.php` و `invite.php` هستند. فایل `assetlinks.json.example` نمونهٔ تنظیم لینک دعوت اندروید است.
- سرور به **PHP 8.1 یا بالاتر** نیاز دارد. نسخهٔ پیشنهادی برای این نصب PHP 8.3 است. **HTTPS معتبر** و پوشهٔ قابل‌نوشتن `.dooz-online` خارج از `public_html` لازم است. MySQL نیاز نیست.
- تنظیم اپ در `appsettings.json`، مقدار `online.phpServerUrl` برابر `https://doozbadoost.ir` است. نمونه در [appsettings.example.json](../appsettings.example.json) قرار دارد. APK نسخهٔ ۱٫۱ با همین نشانی ساخته شد.
- [آدرس تست PHP](https://doozbadoost.ir/dooz-online/index.php) باید پاسخ `{"ok":true,"service":"dooz-online-php"}` بدهد. تست محلی با دو کلاینت HTTP موفق بود. تست اینترنتی هنوز تأیید نشده است.
- بعد از برقراری DNS و HTTPS، با دو گوشی روی اینترنت‌های جدا وارد «با دوست ← بازی با اینترنت» شو. با یکی اتاق بساز و با دیگری وارد شو. چند حرکت و تغییر تنظیمات اتاق را امتحان کن. با همین دامنه نیازی به بیلد مجدد نیست.
- [نمونهٔ لینک دعوت](https://doozbadoost.ir/dooz-online/invite.php?room=ABCDE) و [مسیر Android App Links](https://doozbadoost.ir/.well-known/assetlinks.json). برای باز شدن مستقیم لینک، فایل App Links باید مطابق راهنمای سرور و با اثرانگشت گواهی انتشار تنظیم شود. کد وای‌فای فقط محلی است و از سرور PHP استفاده نمی‌کند.

## ۲. بازار و خروجی اندروید

| مورد | مقدار |
|---|---|
| نام برنامه | دوز سه‌بعدی دونفره |
| نام بسته | `ir.rezamsanitrrga.dooz` |
| نسخهٔ امضاشده | `versionName 1.1`، `versionCode 3` در [build.gradle](../android/app/build.gradle) |
| APK بازار | [dist/apk/dooz-bazaar-release.apk](../dist/apk/dooz-bazaar-release.apk) |
| پنل بازار | [برنامه‌ها](https://pishkhan.cafebazaar.ir/apps) · [پیش‌نویس ۲۴۶۳۰۶](https://pishkhan.cafebazaar.ir/draft-apps/246306) · [تنظیمات ناشر](https://pishkhan.cafebazaar.ir/settings/publisher) |
| وضعیت | نسخهٔ ۱٫۱ محلی آماده و امضا تأیید شد. بارگذاری یا انتشار این نسخه تأیید نشده. پنل ناشر «بررسی‌نشده» و خطای `Publisher account verification is incomplete` را نشان داد. |
| پرداخت | محصول یک‌باره و غیرمصرفی `dooz_twelve_unlock` به قیمت **۳۴٬۰۰۰ تومان** برای دوز ۱۲تایی و تم‌های پولی. کلید عمومی بازار در `android.billing.bazaar.publicKey` فایل تنظیمات محلی است. |

دستور ساخت در پوشهٔ پروژه:

```powershell
npm.cmd run android:build -- --bazaar
```

بدون `--bazaar` خروجی نصب مستقیم `dist/apk/dooz-release.apk` ساخته می‌شود. `--debug` خروجی آزمایشی `dist/apk/dooz-debug.apk` می‌سازد. برای به‌روزرسانی، همان کلید انتشار قبلی را نگه دار. فایل‌های محلی امضا `android/dooz-release.keystore` و `android/keystore.properties` هستند.

**متن تغییرات نسخهٔ ۱٫۱:** بازطراحی صفحهٔ اصلی، تم روشن و نمای سه‌بعدی پیش‌فرض با امکان انتخاب نمای دوبعدی، و تغییر تنظیمات بازی در همان اتاق آنلاین یا وای‌فای.

## ۳. گوگل و Play Protect

- [راهنمای هشدارها](https://developers.google.com/android/play-protect/warning-dev-guidance) · [فرم مستقیم اعتراض](https://support.google.com/googleplay/android-developer/contact/protectappeals) · [بارگذاری APK در VirusTotal](https://www.virustotal.com/gui/home/upload) · [ثبت نام بستهٔ برنامه برای انتشار خارج از گوگل‌پلی](https://developer.android.com/developer-verification/guides/android-developer-console)
- ابتدا پیام «اسکن برنامه توصیه می‌شود» دیده شد و بعد نسخهٔ امضاشده روی یک گوشی پیام «برای محافظت از دستگاهتان برنامه مسدود شد» داد.
- فرم اعتراض ارسال شد و گوگل پیام `Your email has been sent` نشان داد. این پیام تأیید ارسال است. گوگل در همان صفحه اعلام کرد پاسخ جداگانه‌ای ارسال نمی‌کند. رفع مسدودی هنوز تأیید نشده است.
- برای بررسی نتیجه، همان فایل APK با همان هش را روی گوشی‌ای که خطا می‌داد دوباره نصب کن. ثبت نام بسته و امضای APK حذف هشدار را تضمین نمی‌کنند.

**SHA-256 فایل APK بازار**، مقدار درج‌شده برای فرم اعتراض:

```text
42f132d33c432080b515e7a2cf3cb46762f26332380a41d57b474b90a2d34232
```

**SHA-256 گواهی امضای انتشار**، قابل استفاده برای تنظیم App Links:

```text
e8e78c93115ab54d893b73cb04347aeef0c4e93c93737d08324b677268387be6
```

## ۴. تبلیغات و فروشگاه‌ها

- [پنل ادیوری](https://panel.adivery.com/u/7d3phMUH) · [برنامهٔ اصلی ادیوری ۲۶۰۳۹۲](https://panel.adivery.com/u/7d3phMUH/apps/260392) · [پنل کمپین تپسل](https://app.tapsell.ir/campaigns/new)
- شناسه‌های زیر از پنل نقل شده‌اند. وضعیت استفادهٔ هر جایگاه در نسخهٔ فعلی از روی این فهرست مشخص نمی‌شود. شناسهٔ برنامهٔ SDK جدا از شناسهٔ جایگاه است.

| جایگاه | شناسه |
|---|---|
| تمام‌صفحه ۱ | `7fc448a4-c11b-4fe1-8be1-1fcda7aa0eb4` |
| تمام‌صفحهٔ جایزه‌ای | `c2529f9f-4d19-49d9-a37f-a4b31966e524` |
| همسان | `bcbafb23-bfc8-4d12-afc6-d6d8502173c4` |
| بازگشت به برنامه | `96b1fb73-a773-4837-a53c-8b04db90d72a` |
| ویدئوی پیش از نمایش | `d68fbaa5-0045-4ca5-8646-5929140392ca` |
| تمام‌صفحه ۶ | `cf33d2cb-7bc3-4575-8a4e-8733f6b97af7` |
| جایزه | `1b982a39-c34a-4713-beef-827ccd5af86a` |
| بنر | `a274da6d-7390-4360-9b7f-3ca5b4cd58df` |

در گفتگو برای حذف رکورد آزمایشی ادیوری **۲۶۰۳۶۹** اجازهٔ ارسال تیکت داده شد. حذف رکورد تأیید نشده است. انتشار نسخهٔ مایکت نیز در این گفتگو تأیید نشده است.
