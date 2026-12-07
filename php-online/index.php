<?php
declare(strict_types=1);

@ini_set('display_errors', '0');

const DOOZ_ONLINE_VERSION = 3;
const DOOZ_ONLINE_FEATURES = [
    'ثبت‌نام و ورود با ذخیره در MySQL',
    'ثبت برد، مساوی، باخت و امتیاز (+۳ / +۱ / ۰)',
    'جستجوی خودکار حریف آنلاین هم‌سطح',
    'جدول ۲۰ نفر برتر (امتیاز و بیشترین برد)',
];

require_once __DIR__ . '/rooms.php';
require_once __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('X-Content-Type-Options: nosniff');

function reply(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function wantsHtml(): bool
{
    if (($_GET['format'] ?? '') === 'json') {
        return false;
    }
    $accept = strtolower((string) ($_SERVER['HTTP_ACCEPT'] ?? ''));
    return str_contains($accept, 'text/html');
}

function h(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

function renderStatusPage(array $status, int $httpStatus = 200): never
{
    http_response_code($httpStatus);
    header('Content-Type: text/html; charset=utf-8');
    $ok = !empty($status['ok']);
    $version = (int) ($status['version'] ?? DOOZ_ONLINE_VERSION);
    $storage = (string) ($status['storage'] ?? 'unknown');
    $playersCount = $status['playersCount'] ?? null;
    $features = is_array($status['features'] ?? null) ? $status['features'] : [];
    $storageLabel = $storage === 'mysql' ? 'دیتابیس MySQL متصل' : ($storage === 'file' ? 'ذخیره‌سازی فایل محلی' : 'خطا در اتصال');
    echo '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<title>سرور آنلاین دوز با دوست · نسخه ' . $version . '</title>'
        . '<style>'
        . '*{box-sizing:border-box}'
        . 'body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:1.25rem;background:radial-gradient(circle at top,#134e4a 0%,#0f172a 55%,#090d16 100%);color:#f8fafc;font:15px/1.8 Tahoma,system-ui,-apple-system,sans-serif}'
        . '.card{width:min(100%,30rem);padding:1.5rem;border-radius:1.25rem;background:rgba(15,23,42,.88);border:1px solid rgba(255,255,255,.12);box-shadow:0 24px 60px rgba(0,0,0,.45);backdrop-filter:blur(12px)}'
        . '.top{display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap;margin-bottom:1rem}'
        . '.status{display:inline-flex;align-items:center;gap:.5rem;padding:.35rem .8rem;border-radius:999px;font-size:.82rem;font-weight:700;'
        . ($ok ? 'background:rgba(16,185,129,.16);color:#6ee7b7;border:1px solid rgba(16,185,129,.35)}' : 'background:rgba(244,63,94,.16);color:#fda4af;border:1px solid rgba(244,63,94,.35)}')
        . '.dot{width:.55rem;height:.55rem;border-radius:50%;' . ($ok ? 'background:#10b981;box-shadow:0 0 10px #10b981' : 'background:#f43f5e') . '}'
        . '.ver{padding:.3rem .75rem;border-radius:999px;background:rgba(245,158,11,.16);color:#fcd34d;border:1px solid rgba(245,158,11,.35);font-size:.82rem;font-weight:700}'
        . 'h1{margin:0 0 .35rem;font-size:1.3rem;font-weight:800;color:#fff}'
        . '.sub{margin:0 0 1.15rem;color:#94a3b8;font-size:.85rem}'
        . '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.5rem,1fr));gap:.65rem;margin-bottom:1.15rem}'
        . '.stat{padding:.75rem .9rem;border-radius:.9rem;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}'
        . '.stat small{display:block;color:#94a3b8;font-size:.75rem}'
        . '.stat strong{font-size:.92rem;color:#f1f5f9}'
        . 'h2{margin:0 0 .55rem;font-size:.9rem;color:#cbd5e1}'
        . 'ul{list-style:none;margin:0;padding:0;display:grid;gap:.45rem}'
        . 'li{display:flex;align-items:center;gap:.55rem;padding:.55rem .75rem;border-radius:.75rem;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);font-size:.84rem;color:#e2e8f0}'
        . 'li i{font-style:normal;color:#34d399;font-weight:800}'
        . '.foot{margin-top:1.15rem;padding-top:.9rem;border-top:1px solid rgba(255,255,255,.09);display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap;font-size:.78rem;color:#64748b}'
        . '.foot a{color:#5eead4;text-decoration:none;font-weight:700}'
        . '.foot a:hover{text-decoration:underline}'
        . '</style></head><body><main class="card">'
        . '<div class="top"><span class="status"><span class="dot"></span>' . ($ok ? 'سرویس آنلاین فعال است' : 'خطا در سرویس آنلاین') . '</span>'
        . '<span class="ver">نسخهٔ ' . $version . '</span></div>'
        . '<h1>سرور آنلاین دوز با دوست</h1>'
        . '<p class="sub">وضعیت زندهٔ سرویس سرور و امکانات فعال در این نسخه</p>'
        . '<div class="grid">'
        . '<div class="stat"><small>محل ذخیره</small><strong>' . h($storageLabel) . '</strong></div>'
        . ($playersCount !== null ? '<div class="stat"><small>بازیکنان ثبت‌شده</small><strong>' . (int) $playersCount . ' نفر</strong></div>' : '')
        . '</div>';
    if ($features) {
        echo '<h2>امکانات این نسخه</h2><ul>';
        foreach ($features as $feature) {
            echo '<li><i>✓</i><span>' . h((string) $feature) . '</span></li>';
        }
        echo '</ul>';
    }
    echo '<div class="foot"><span>سرویس: <code>' . h((string) ($status['service'] ?? 'dooz-online-php')) . '</code></span>'
        . '<a href="?format=json">مشاهدهٔ خروجی JSON</a></div>'
        . '</main></body></html>';
    exit;
}

function dataDirectory(): string
{
    $root = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
    if ($root === false) {
        throw new RuntimeException('Document root unavailable');
    }
    $path = getenv('DOOZ_PHP_DATA_DIR') ?: dirname($root) . '/.dooz-online';
    if (!is_dir($path) && !@mkdir($path, 0700, true) && !is_dir($path)) {
        throw new RuntimeException('Cannot create private data directory');
    }
    $actual = realpath($path);
    $rootPrefix = rtrim(str_replace('\\', '/', $root), '/') . '/';
    $resolved = $actual === false ? '' : str_replace('\\', '/', $actual) . '/';
    if ($actual === false || str_starts_with(strtolower($resolved), strtolower($rootPrefix)) || !is_writable($actual)) {
        throw new RuntimeException('Data directory must be writable and outside the document root');
    }
    return $actual;
}

function processRequest(string $directory, array $request): array
{
    if (($request['command']['type'] ?? null) === 'session:hello') {
        $empty = [];
        return onlineRequest($empty, $request, (int) (microtime(true) * 1000));
    }
    $lock = fopen($directory . '/rooms.lock', 'c');
    if ($lock === false) {
        throw new RuntimeException('Cannot open room lock');
    }
    try {
        if (!flock($lock, LOCK_EX)) {
            throw new RuntimeException('Cannot acquire room lock');
        }
        $file = $directory . '/rooms.json';
        $previous = is_file($file) ? file_get_contents($file) : '[]';
        if ($previous === false) {
            throw new RuntimeException('Cannot read room data');
        }
        $rooms = json_decode($previous, true, 64, JSON_THROW_ON_ERROR);
        $response = onlineRequest($rooms, $request, (int) (microtime(true) * 1000));
        $next = json_encode($rooms, JSON_THROW_ON_ERROR);
        if ($next !== $previous) {
            $temp = $directory . '/rooms.tmp';
            if (file_put_contents($temp, $next) !== strlen($next) || !rename($temp, $file)) {
                throw new RuntimeException('Cannot save room data');
            }
        }
        return $response;
    } finally {
        fclose($lock);
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if ($method !== 'GET' && $method !== 'POST') {
    header('Allow: GET, POST, OPTIONS');
    reply(['error' => 'Unsupported HTTP method'], 405);
}

try {
    if ($method === 'GET') {
        if (dbAvailable()) {
            $pdo = openDatabase();
            $status = [
                'ok' => true,
                'service' => 'dooz-online-php',
                'version' => DOOZ_ONLINE_VERSION,
                'storage' => 'mysql',
                'features' => DOOZ_ONLINE_FEATURES,
            ];
            if (wantsHtml()) {
                try {
                    $status['playersCount'] = (int) $pdo->query('SELECT COUNT(*) FROM dooz_players')->fetchColumn();
                } catch (Throwable) {
                }
                renderStatusPage($status);
            }
            reply($status);
        }
        dataDirectory();
        $status = [
            'ok' => true,
            'service' => 'dooz-online-php',
            'version' => DOOZ_ONLINE_VERSION,
            'storage' => 'file',
            'features' => DOOZ_ONLINE_FEATURES,
        ];
        if (wantsHtml()) {
            renderStatusPage($status);
        }
        reply($status);
    }
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
        reply(['error' => 'Expected application/json'], 415);
    }
    $payload = file_get_contents('php://input', false, null, 0, 4097);
    if ($payload === false || strlen($payload) > 4096) {
        reply(['error' => 'Request is too large'], 413);
    }
    try {
        $request = json_decode($payload, true, 16, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        reply(['error' => 'Invalid JSON'], 400);
    }
    if (!is_array($request) || !is_array($request['command'] ?? null)) {
        reply(['error' => 'Missing command'], 400);
    }
    if (dbAvailable()) {
        reply(processDbRequest(openDatabase(), $request, (int) (microtime(true) * 1000)));
    }
    $cmdType = $request['command']['type'] ?? '';
    if (is_string($cmdType) && (str_starts_with($cmdType, 'auth:') || str_starts_with($cmdType, 'match:') || $cmdType === 'leaderboard:get')) {
        reply(['messages' => [['type' => 'auth:result', 'ok' => false, 'error' => 'دیتابیس آنلاین هنوز روی سرور تنظیم نشده است.']]]);
    }
    reply(processRequest(dataDirectory(), $request));
} catch (Throwable $error) {
    error_log('Dooz online: ' . $error->getMessage());
    if ($method === 'GET' && wantsHtml()) {
        renderStatusPage([
            'ok' => false,
            'service' => 'dooz-online-php',
            'version' => DOOZ_ONLINE_VERSION,
            'storage' => 'error',
            'features' => DOOZ_ONLINE_FEATURES,
        ], 503);
    }
    reply(['error' => 'Online service unavailable'], 503);
}
