<?php
declare(strict_types=1);

$value = $_GET['room'] ?? '';
$code = is_string($value) ? strtoupper(trim($value)) : '';
if (!preg_match('/^[A-HJ-NP-Z2-9]{5}$/D', $code)) {
    $code = '';
}
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
?>
<!doctype html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>دعوت به بازی دوز</title>
    <style>
        body { margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 1rem; box-sizing: border-box; background: #eef4f7; color: #172534; font: 1rem/1.8 system-ui, sans-serif; }
        main { width: min(100%, 24rem); box-sizing: border-box; padding: 1.5rem; border-radius: 1rem; background: white; text-align: center; box-shadow: 0 .35rem 1.5rem #17253417; }
        h1 { font-size: 1.35rem; margin-block: 0 .5rem; }
        code { display: block; margin-block: .75rem; font-size: 1.2rem; overflow-wrap: anywhere; }
        a { display: block; border-radius: .65rem; padding: .55rem; background: #075e61; color: white; text-decoration: none; font-weight: bold; }
        [hidden] { display: none; }
    </style>
</head>
<body>
    <main>
        <h1>دعوت به بازی دوز</h1>
        <p id="missing"<?= $code !== '' ? ' hidden' : '' ?>>کد دعوت پیدا نشد. از دوستت بخواه دوباره لینک را بفرستد.</p>
        <div id="invite"<?= $code === '' ? ' hidden' : '' ?>>
            <p id="wifi-help" hidden>به همان شبکهٔ وای‌فای وصل شو که دوستت به آن وصل است.</p>
            <code id="code" dir="ltr"><?= $code ?></code>
            <a id="open" href="dooz://invite?room=<?= $code ?>">باز کردن بازی دوز</a>
            <p>اگر دوز را نصب داری، دکمهٔ بالا را بزن. می‌توانی کد را هم در برنامه وارد کنی.</p>
        </div>
    </main>
    <script>
        const wifi = new URLSearchParams(location.hash.slice(1)).get('wifi') ?? '';
        if (/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}:[0-9]{1,5}\/[A-HJ-NP-Z2-9]{5}$/.test(wifi)) {
            document.getElementById('missing').hidden = true;
            document.getElementById('invite').hidden = false;
            document.getElementById('wifi-help').hidden = false;
            document.getElementById('code').textContent = wifi;
            document.getElementById('open').href = 'dooz://invite#' + new URLSearchParams({ wifi });
        }
    </script>
</body>
</html>
