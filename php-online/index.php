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
            openDatabase();
            reply([
                'ok' => true,
                'service' => 'dooz-online-php',
                'version' => DOOZ_ONLINE_VERSION,
                'storage' => 'mysql',
                'features' => DOOZ_ONLINE_FEATURES,
            ]);
        }
        dataDirectory();
        reply([
            'ok' => true,
            'service' => 'dooz-online-php',
            'version' => DOOZ_ONLINE_VERSION,
            'storage' => 'file',
            'features' => DOOZ_ONLINE_FEATURES,
        ]);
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
    reply(['error' => 'Online service unavailable'], 503);
}
