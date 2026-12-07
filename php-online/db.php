<?php
declare(strict_types=1);

function dbConfigPath(): ?string
{
    $override = getenv('DOOZ_DB_CONFIG');
    if (is_string($override) && $override !== '' && is_file($override)) {
        return $override;
    }
    $root = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
    if ($root !== false) {
        $candidate = dirname($root) . '/.dooz-online/db-config.php';
        if (is_file($candidate)) {
            return $candidate;
        }
    }
    $local = dirname(__DIR__) . '/.dooz-online/db-config.php';
    return is_file($local) ? $local : null;
}

function dbAvailable(): bool
{
    return dbConfigPath() !== null;
}

function openDatabase(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $path = dbConfigPath();
    if ($path === null) {
        throw new RuntimeException('Database configuration not found');
    }
    $cfg = require $path;
    if (!is_array($cfg)) {
        throw new RuntimeException('Invalid database configuration');
    }
    $host = (string) ($cfg['host'] ?? 'localhost');
    $port = (int) ($cfg['port'] ?? 3306);
    $dbname = (string) ($cfg['database'] ?? '');
    $user = (string) ($cfg['username'] ?? '');
    $pass = (string) ($cfg['password'] ?? '');
    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $host, $port, $dbname);
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    ensureSchema($pdo);
    return $pdo;
}

function ensureSchema(PDO $pdo): void
{
    static $initialized = false;
    if ($initialized) {
        return;
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS dooz_players (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(24) NOT NULL,
            username_key VARCHAR(24) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            avatar_cartoon VARCHAR(32) NOT NULL DEFAULT \'mint\',
            avatar_gravatar CHAR(64) NULL,
            wins INT UNSIGNED NOT NULL DEFAULT 0,
            draws INT UNSIGNED NOT NULL DEFAULT 0,
            losses INT UNSIGNED NOT NULL DEFAULT 0,
            points INT NOT NULL DEFAULT 0,
            session_token_hash CHAR(64) NULL UNIQUE,
            created_at BIGINT UNSIGNED NOT NULL,
            last_seen_at BIGINT UNSIGNED NOT NULL,
            INDEX idx_points (points DESC, wins DESC, id ASC),
            INDEX idx_wins (wins DESC, points DESC, id ASC)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS dooz_match_queue (
            player_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
            variant ENUM(\'THREE\', \'NINE\', \'TWELVE\') NOT NULL,
            points INT NOT NULL DEFAULT 0,
            allow_twelve TINYINT(1) NOT NULL DEFAULT 1,
            matched_room CHAR(5) NULL,
            queued_at BIGINT UNSIGNED NOT NULL,
            heartbeat_at BIGINT UNSIGNED NOT NULL,
            INDEX idx_queue_lookup (variant, matched_room, heartbeat_at, points)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS dooz_rooms (
            code CHAR(5) NOT NULL PRIMARY KEY,
            is_ranked TINYINT(1) NOT NULL DEFAULT 0,
            variant ENUM(\'THREE\', \'NINE\', \'TWELVE\') NOT NULL,
            status ENUM(\'WAITING\', \'PLAYING\', \'FINISHED\') NOT NULL,
            state_json MEDIUMTEXT NOT NULL,
            updated_at BIGINT UNSIGNED NOT NULL,
            INDEX idx_updated (updated_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $initialized = true;
}

function rankTitleForPoints(int $points): string
{
    if ($points >= 500) return 'استاد بزرگ';
    if ($points >= 250) return 'استاد';
    if ($points >= 100) return 'پهلوان';
    if ($points >= 45) return 'مبارز';
    if ($points >= 15) return 'نوآموز';
    return 'تازه‌کار';
}

function publicPlayerProfile(array $row): array
{
    $points = (int) ($row['points'] ?? 0);
    return [
        'id' => (int) $row['id'],
        'username' => (string) $row['username'],
        'avatar' => [
            'cartoon' => (string) ($row['avatar_cartoon'] ?? 'mint'),
            'gravatarHash' => $row['avatar_gravatar'] ?: null,
        ],
        'wins' => (int) ($row['wins'] ?? 0),
        'draws' => (int) ($row['draws'] ?? 0),
        'losses' => (int) ($row['losses'] ?? 0),
        'points' => $points,
        'rankTitle' => rankTitleForPoints($points),
    ];
}

function sanitizeAvatarInput(mixed $avatar): array
{
    $avatars = ['mint', 'rose', 'lilac', 'peach', 'svg_rookie', 'violet', 'sunny', 'sky', 'sage',
        'svg_sketch', 'svg_pixel', 'svg_neon', 'svg_samurai', 'svg_frostflame', 'svg_cosmos', 'svg_falcon'];
    $cartoon = is_array($avatar) ? ($avatar['cartoon'] ?? null) : null;
    $gravatar = is_array($avatar) ? ($avatar['gravatarHash'] ?? null) : null;
    return [
        'cartoon' => in_array($cartoon, $avatars, true) ? $cartoon : 'mint',
        'gravatarHash' => is_string($gravatar) && preg_match('/^[a-f0-9]{64}$/D', $gravatar) ? $gravatar : null,
    ];
}

function findPlayerByToken(PDO $pdo, mixed $token): ?array
{
    if (!is_string($token) || !preg_match('/^[a-f0-9]{64}$/D', $token)) {
        return null;
    }
    $stmt = $pdo->prepare('SELECT * FROM dooz_players WHERE session_token_hash = ? LIMIT 1');
    $stmt->execute([hash('sha256', $token)]);
    $row = $stmt->fetch();
    return is_array($row) ? $row : null;
}

function handleAuthCommand(PDO $pdo, string $type, array $command, mixed $requestToken, int $now): array
{
    if ($type === 'auth:me') {
        $player = findPlayerByToken($pdo, $command['token'] ?? $requestToken);
        if (!$player) {
            return ['messages' => [['type' => 'auth:result', 'ok' => false, 'user' => null]]];
        }
        return ['messages' => [['type' => 'auth:result', 'ok' => true, 'user' => publicPlayerProfile($player)]]];
    }

    if ($type === 'auth:logout') {
        $player = findPlayerByToken($pdo, $command['token'] ?? $requestToken);
        if ($player) {
            $pdo->prepare('UPDATE dooz_players SET session_token_hash = NULL WHERE id = ?')->execute([(int) $player['id']]);
            $pdo->prepare('DELETE FROM dooz_match_queue WHERE player_id = ?')->execute([(int) $player['id']]);
        }
        return ['messages' => [['type' => 'auth:logged_out']]];
    }

    $rawUser = cleanText($command['username'] ?? null, 18);
    $rawPass = is_string($command['password'] ?? null) ? $command['password'] : '';
    $charLen = function_exists('mb_strlen') ? mb_strlen($rawUser, 'UTF-8') : strlen($rawUser);
    if ($charLen < 3 || $charLen > 18) {
        return ['messages' => [['type' => 'auth:result', 'ok' => false, 'error' => 'نام کاربری باید بین ۳ تا ۱۸ حرف باشد.']]];
    }
    if (strlen($rawPass) < 4 || strlen($rawPass) > 72) {
        return ['messages' => [['type' => 'auth:result', 'ok' => false, 'error' => 'رمز عبور باید حداقل ۴ کاراکتر باشد.']]];
    }
    $userKey = function_exists('mb_strtolower') ? mb_strtolower($rawUser, 'UTF-8') : strtolower($rawUser);
    $avatar = sanitizeAvatarInput($command['avatar'] ?? []);

    if ($type === 'auth:register') {
        $check = $pdo->prepare('SELECT id FROM dooz_players WHERE username_key = ? LIMIT 1');
        $check->execute([$userKey]);
        if ($check->fetch()) {
            return ['messages' => [['type' => 'auth:result', 'ok' => false, 'error' => 'این نام کاربری قبلاً ثبت شده است.']]];
        }
        $token = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $token);
        $passHash = password_hash($rawPass, PASSWORD_DEFAULT);
        $ins = $pdo->prepare(
            'INSERT INTO dooz_players (username, username_key, password_hash, avatar_cartoon, avatar_gravatar, created_at, last_seen_at, session_token_hash)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $ins->execute([$rawUser, $userKey, $passHash, $avatar['cartoon'], $avatar['gravatarHash'], $now, $now, $tokenHash]);
        $id = (int) $pdo->lastInsertId();
        $stmt = $pdo->prepare('SELECT * FROM dooz_players WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return ['messages' => [['type' => 'auth:result', 'ok' => true, 'token' => $token, 'user' => publicPlayerProfile($row)]]];
    }

    // auth:login
    $stmt = $pdo->prepare('SELECT * FROM dooz_players WHERE username_key = ? LIMIT 1');
    $stmt->execute([$userKey]);
    $row = $stmt->fetch();
    if (!$row || !password_verify($rawPass, (string) $row['password_hash'])) {
        return ['messages' => [['type' => 'auth:result', 'ok' => false, 'error' => 'نام کاربری یا رمز عبور اشتباه است.']]];
    }
    $token = bin2hex(random_bytes(32));
    $tokenHash = hash('sha256', $token);
    $upd = $pdo->prepare(
        'UPDATE dooz_players SET session_token_hash = ?, avatar_cartoon = ?, avatar_gravatar = ?, last_seen_at = ? WHERE id = ?'
    );
    $upd->execute([$tokenHash, $avatar['cartoon'], $avatar['gravatarHash'], $now, (int) $row['id']]);
    $row['avatar_cartoon'] = $avatar['cartoon'];
    $row['avatar_gravatar'] = $avatar['gravatarHash'];
    return ['messages' => [['type' => 'auth:result', 'ok' => true, 'token' => $token, 'user' => publicPlayerProfile($row)]]];
}

function handleLeaderboardCommand(PDO $pdo, mixed $token): array
{
    $player = findPlayerByToken($pdo, $token);
    $mapRow = static function (array $row, int $idx): array {
        $points = (int) $row['points'];
        return [
            'rank' => $idx + 1,
            'username' => (string) $row['username'],
            'avatar' => ['cartoon' => (string) $row['avatar_cartoon'], 'gravatarHash' => $row['avatar_gravatar'] ?: null],
            'points' => $points,
            'wins' => (int) $row['wins'],
            'draws' => (int) $row['draws'],
            'losses' => (int) $row['losses'],
            'rankTitle' => rankTitleForPoints($points),
        ];
    };

    $byPointsRows = $pdo->query(
        'SELECT id, username, avatar_cartoon, avatar_gravatar, points, wins, draws, losses
         FROM dooz_players ORDER BY points DESC, wins DESC, id ASC LIMIT 20'
    )->fetchAll();
    $byWinsRows = $pdo->query(
        'SELECT id, username, avatar_cartoon, avatar_gravatar, points, wins, draws, losses
         FROM dooz_players ORDER BY wins DESC, points DESC, id ASC LIMIT 20'
    )->fetchAll();

    $me = null;
    if ($player) {
        $pPoints = (int) $player['points'];
        $pWins = (int) $player['wins'];
        $pId = (int) $player['id'];
        $rp = $pdo->prepare(
            'SELECT 1 + COUNT(*) FROM dooz_players WHERE points > ? OR (points = ? AND wins > ?) OR (points = ? AND wins = ? AND id < ?)'
        );
        $rp->execute([$pPoints, $pPoints, $pWins, $pPoints, $pWins, $pId]);
        $rw = $pdo->prepare(
            'SELECT 1 + COUNT(*) FROM dooz_players WHERE wins > ? OR (wins = ? AND points > ?) OR (wins = ? AND points = ? AND id < ?)'
        );
        $rw->execute([$pWins, $pWins, $pPoints, $pWins, $pPoints, $pId]);
        $me = publicPlayerProfile($player) + [
            'rankByPoints' => (int) $rp->fetchColumn(),
            'rankByWins' => (int) $rw->fetchColumn(),
        ];
    }

    return ['messages' => [[
        'type' => 'leaderboard:data',
        'byPoints' => array_map($mapRow, $byPointsRows, array_keys($byPointsRows)),
        'byWins' => array_map($mapRow, $byWinsRows, array_keys($byWinsRows)),
        'me' => $me,
    ]]];
}

function generateRoomCodeDb(PDO $pdo): string
{
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    do {
        $code = '';
        for ($i = 0; $i < 5; $i++) {
            $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
        }
        $check = $pdo->prepare('SELECT 1 FROM dooz_rooms WHERE code = ? LIMIT 1');
        $check->execute([$code]);
    } while ($check->fetch());
    return $code;
}

function createRankedMatchRoom(PDO $pdo, array $playerA, array $playerB, string $variant, int $now): array
{
    $swap = random_int(0, 1) === 1;
    $pX = $swap ? $playerB : $playerA;
    $pO = $swap ? $playerA : $playerB;
    $code = generateRoomCodeDb($pdo);
    $room = [
        'code' => $code,
        'isRanked' => true,
        'variant' => $variant,
        'status' => 'PLAYING',
        'boardRule' => 'CLASSIC',
        'series' => ['targetWins' => 0, 'winner' => null],
        'allowFlying' => true,
        'loseAtThree' => false,
        'turnTimeLimit' => 30,
        'players' => [
            'X' => [
                'identity' => 'u_' . $pX['id'],
                'dbId' => (int) $pX['id'],
                'seen' => $now,
                'chatAt' => 0,
                'name' => (string) $pX['username'],
                'points' => (int) $pX['points'],
                'rankTitle' => rankTitleForPoints((int) $pX['points']),
                'avatar' => ['cartoon' => (string) $pX['avatar_cartoon'], 'gravatarHash' => $pX['avatar_gravatar'] ?: null],
                'allowTwelve' => true,
            ],
            'O' => [
                'identity' => 'u_' . $pO['id'],
                'dbId' => (int) $pO['id'],
                'seen' => $now,
                'chatAt' => 0,
                'name' => (string) $pO['username'],
                'points' => (int) $pO['points'],
                'rankTitle' => rankTitleForPoints((int) $pO['points']),
                'avatar' => ['cartoon' => (string) $pO['avatar_cartoon'], 'gravatarHash' => $pO['avatar_gravatar'] ?: null],
                'allowTwelve' => true,
            ],
        ],
        'scores' => ['X' => 0, 'O' => 0, 'draws' => 0],
        'updated' => $now,
        'chatId' => 0,
        'chat' => [],
        'roundScored' => null,
        'rankedDelta' => null,
    ];
    startRound($room, 'X', $now);
    $ins = $pdo->prepare(
        'INSERT INTO dooz_rooms (code, is_ranked, variant, status, state_json, updated_at) VALUES (?, 1, ?, \'PLAYING\', ?, ?)'
    );
    $ins->execute([$code, $variant, json_encode($room, JSON_THROW_ON_ERROR), $now]);
    return $room;
}

function findBestQueueOpponent(PDO $pdo, int $myId, int $myPoints, string $variant, int $maxDiff, int $now): ?array
{
    $minHeartbeat = $now - 6000;
    $stmt = $pdo->prepare(
        'SELECT q.player_id, q.points, p.*
         FROM dooz_match_queue q
         JOIN dooz_players p ON p.id = q.player_id
         WHERE q.variant = ? AND q.matched_room IS NULL AND q.player_id <> ?
           AND q.heartbeat_at >= ? AND ABS(q.points - ?) <= ?
         ORDER BY ABS(q.points - ?) ASC, q.queued_at ASC
         LIMIT 1
         FOR UPDATE'
    );
    $stmt->execute([$variant, $myId, $minHeartbeat, $myPoints, $maxDiff, $myPoints]);
    $row = $stmt->fetch();
    return is_array($row) ? $row : null;
}

function handleMatchmakingCommand(PDO $pdo, array $player, string $type, array $command, int $now): array
{
    $myId = (int) $player['id'];
    $myPoints = (int) $player['points'];

    if ($type === 'match:cancel') {
        $pdo->prepare('DELETE FROM dooz_match_queue WHERE player_id = ? AND matched_room IS NULL')->execute([$myId]);
        return ['messages' => [['type' => 'match:cancelled']]];
    }

    if ($type === 'match:enqueue') {
        $variant = $command['variant'] ?? 'THREE';
        $variant = in_array($variant, ['NINE', 'TWELVE'], true) ? $variant : 'THREE';
        $allowTwelve = ($command['allowTwelve'] ?? true) !== false;
        if ($variant === 'TWELVE' && !$allowTwelve) {
            return ['messages' => [roomError('برای بازی آنلاین ۱۲ تایی، ابتدا این حالت را باز کن.')]];
        }
        $pdo->beginTransaction();
        try {
            // Clean stale searchers (>6s silent) and old matched stubs (>30s)
            $pdo->prepare('DELETE FROM dooz_match_queue WHERE (matched_room IS NULL AND heartbeat_at < ?) OR (matched_room IS NOT NULL AND heartbeat_at < ?)')->execute([$now - 6000, $now - 30000]);
            $pdo->prepare('DELETE FROM dooz_match_queue WHERE player_id = ?')->execute([$myId]);

            // Step 1: Try exact skill band (+/- 5 points) first
            $opp = findBestQueueOpponent($pdo, $myId, $myPoints, $variant, 5, $now);
            if ($opp) {
                $room = createRankedMatchRoom($pdo, $player, $opp, $variant, $now);
                $pdo->prepare('UPDATE dooz_match_queue SET matched_room = ?, heartbeat_at = ? WHERE player_id = ?')
                    ->execute([$room['code'], $now, (int) $opp['id']]);
                $pdo->commit();
                $role = seatRole($room, 'u_' . $myId) ?? 'X';
                $snapshot = roomSnapshot($room, $now);
                $revision = hash('sha256', json_encode($snapshot, JSON_THROW_ON_ERROR));
                return [
                    'messages' => [
                        ['type' => 'match:found', 'code' => $room['code']],
                        ['type' => 'room:state', 'room' => $snapshot, 'yourRole' => $role],
                    ],
                    'revision' => $revision,
                    'cursor' => 0,
                ];
            }

            $pdo->prepare(
                'INSERT INTO dooz_match_queue (player_id, variant, points, allow_twelve, matched_room, queued_at, heartbeat_at)
                 VALUES (?, ?, ?, ?, NULL, ?, ?)'
            )->execute([$myId, $variant, $myPoints, $allowTwelve ? 1 : 0, $now, $now]);
            $pdo->commit();
            return ['messages' => [['type' => 'match:searching', 'elapsedMs' => 0, 'scope' => 'same']]];
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $e;
        }
    }

    // match:poll
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('SELECT * FROM dooz_match_queue WHERE player_id = ? LIMIT 1 FOR UPDATE');
        $stmt->execute([$myId]);
        $mine = $stmt->fetch();
        if (!$mine) {
            $pdo->commit();
            return ['messages' => [['type' => 'match:cancelled']]];
        }
        if ($mine['matched_room'] !== null) {
            $code = (string) $mine['matched_room'];
            $pdo->prepare('DELETE FROM dooz_match_queue WHERE player_id = ?')->execute([$myId]);
            $rStmt = $pdo->prepare('SELECT state_json FROM dooz_rooms WHERE code = ? LIMIT 1');
            $rStmt->execute([$code]);
            $rRow = $rStmt->fetch();
            $pdo->commit();
            if ($rRow) {
                $room = json_decode((string) $rRow['state_json'], true, 64, JSON_THROW_ON_ERROR);
                $role = seatRole($room, 'u_' . $myId) ?? 'O';
                $snapshot = roomSnapshot($room, $now);
                $revision = hash('sha256', json_encode($snapshot, JSON_THROW_ON_ERROR));
                return [
                    'messages' => [
                        ['type' => 'match:found', 'code' => $code],
                        ['type' => 'room:state', 'room' => $snapshot, 'yourRole' => $role],
                    ],
                    'revision' => $revision,
                    'cursor' => $room['chatId'] ?? 0,
                ];
            }
            return ['messages' => [['type' => 'match:cancelled']]];
        }

        $pdo->prepare('UPDATE dooz_match_queue SET heartbeat_at = ? WHERE player_id = ?')->execute([$now, $myId]);
        $elapsed = max(0, $now - (int) $mine['queued_at']);
        if ($elapsed < 5000) {
            $maxDiff = 5;
            $scope = 'same';
        } elseif ($elapsed < 12000) {
            $maxDiff = 25;
            $scope = 'near';
        } else {
            $maxDiff = 999999;
            $scope = 'any';
        }

        $opp = findBestQueueOpponent($pdo, $myId, $myPoints, (string) $mine['variant'], $maxDiff, $now);
        if ($opp) {
            $room = createRankedMatchRoom($pdo, $player, $opp, (string) $mine['variant'], $now);
            $pdo->prepare('UPDATE dooz_match_queue SET matched_room = ?, heartbeat_at = ? WHERE player_id = ?')
                ->execute([$room['code'], $now, (int) $opp['id']]);
            $pdo->prepare('DELETE FROM dooz_match_queue WHERE player_id = ?')->execute([$myId]);
            $pdo->commit();
            $role = seatRole($room, 'u_' . $myId) ?? 'X';
            $snapshot = roomSnapshot($room, $now);
            $revision = hash('sha256', json_encode($snapshot, JSON_THROW_ON_ERROR));
            return [
                'messages' => [
                    ['type' => 'match:found', 'code' => $room['code']],
                    ['type' => 'room:state', 'room' => $snapshot, 'yourRole' => $role],
                ],
                'revision' => $revision,
                'cursor' => 0,
            ];
        }

        $pdo->commit();
        return ['messages' => [['type' => 'match:searching', 'elapsedMs' => $elapsed, 'scope' => $scope]]];
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}

function awardRankedOutcome(PDO $pdo, array &$room): bool
{
    if (($room['isRanked'] ?? false) !== true || $room['status'] !== 'FINISHED') {
        return false;
    }
    if (($room['roundScored'] ?? null) === $room['roundId']) {
        return false;
    }
    $xId = (int) ($room['players']['X']['dbId'] ?? 0);
    $oId = (int) ($room['players']['O']['dbId'] ?? 0);
    if ($xId <= 0 || $oId <= 0 || $xId === $oId) {
        return false;
    }
    $room['roundScored'] = $room['roundId'];
    $winner = $room['winner'] ?? null;
    if ($winner === 'X') {
        $pdo->prepare('UPDATE dooz_players SET wins = wins + 1, points = points + 3 WHERE id = ?')->execute([$xId]);
        $pdo->prepare('UPDATE dooz_players SET losses = losses + 1 WHERE id = ?')->execute([$oId]);
        $room['rankedDelta'] = ['X' => 3, 'O' => 0];
    } elseif ($winner === 'O') {
        $pdo->prepare('UPDATE dooz_players SET wins = wins + 1, points = points + 3 WHERE id = ?')->execute([$oId]);
        $pdo->prepare('UPDATE dooz_players SET losses = losses + 1 WHERE id = ?')->execute([$xId]);
        $room['rankedDelta'] = ['X' => 0, 'O' => 3];
    } else {
        $pdo->prepare('UPDATE dooz_players SET draws = draws + 1, points = points + 1 WHERE id IN (?, ?)')->execute([$xId, $oId]);
        $room['rankedDelta'] = ['X' => 1, 'O' => 1];
    }
    return true;
}

function processDbRequest(PDO $pdo, array $request, int $now): array
{
    $command = $request['command'] ?? null;
    $type = is_array($command) ? ($command['type'] ?? null) : null;
    if (!is_string($type)) {
        return ['messages' => [roomError('درخواست بازی نامعتبر است.')]];
    }

    if (str_starts_with($type, 'auth:')) {
        return handleAuthCommand($pdo, $type, $command, $request['token'] ?? '', $now);
    }
    if ($type === 'leaderboard:get') {
        return handleLeaderboardCommand($pdo, $request['token'] ?? '');
    }

    $token = $type === 'session:hello' ? ($command['token'] ?? '') : ($request['token'] ?? '');
    $player = findPlayerByToken($pdo, $token);
    if ($type === 'session:hello') {
        if ($player) {
            return ['messages' => [[
                'type' => 'session:welcome',
                'token' => (string) $token,
                'playerId' => 'u_' . $player['id'],
                'user' => publicPlayerProfile($player),
            ]]];
        }
        return ['messages' => [[
            'type' => 'session:welcome',
            'token' => '',
            'playerId' => '',
            'user' => null,
        ]]];
    }

    if (!$player) {
        return ['messages' => [
            ['type' => 'auth:required'],
            roomError('برای بازی آنلاین ابتدا وارد حساب خود شو یا ثبت‌نام کن.'),
        ]];
    }

    $pdo->prepare('UPDATE dooz_players SET last_seen_at = ? WHERE id = ?')->execute([$now, (int) $player['id']]);

    if (str_starts_with($type, 'match:')) {
        return handleMatchmakingCommand($pdo, $player, $type, $command, $now);
    }

    $identity = 'u_' . $player['id'];
    $oldCode = is_string($request['room'] ?? null) ? $request['room'] : '';
    $code = $oldCode;
    $starting = $type === 'room:create' || $type === 'room:join';

    $pdo->beginTransaction();
    try {
        // Prune expired rooms
        $pdo->prepare('DELETE FROM dooz_rooms WHERE (status = \'WAITING\' AND updated_at < ?) OR (status <> \'WAITING\' AND updated_at < ?)')
            ->execute([$now - 600000, $now - 3600000]);

        if ($type === 'room:create') {
            $code = generateRoomCodeDb($pdo);
            $variant = $command['variant'] ?? 'THREE';
            $variant = in_array($variant, ['NINE', 'TWELVE'], true) ? $variant : 'THREE';
            $lose = $variant !== 'THREE' && ($command['loseAtThree'] ?? false) === true;
            $timer = $command['turnTimeLimit'] ?? 0;
            $seatName = cleanText($command['playerName'] ?? null, 18) ?: (string) $player['username'];
            $avatar = sanitizeAvatarInput($command['avatar'] ?? []);
            $room = [
                'code' => $code, 'isRanked' => false, 'variant' => $variant, 'status' => 'WAITING',
                'boardRule' => ($command['boardRule'] ?? null) === 'INFINITE' ? 'INFINITE' : 'CLASSIC',
                'series' => ['targetWins' => ($command['targetWins'] ?? null) === 3 ? 3 : 0, 'winner' => null],
                'allowFlying' => !$lose && ($command['allowFlying'] ?? true) !== false, 'loseAtThree' => $lose,
                'turnTimeLimit' => in_array($timer, [15, 30, 60], true) ? $timer : 0,
                'players' => [
                    'X' => [
                        'identity' => $identity, 'dbId' => (int) $player['id'], 'seen' => $now, 'chatAt' => 0,
                        'name' => $seatName, 'points' => (int) $player['points'],
                        'rankTitle' => rankTitleForPoints((int) $player['points']),
                        'avatar' => $avatar,
                    ],
                    'O' => null,
                ],
                'scores' => ['X' => 0, 'O' => 0, 'draws' => 0], 'updated' => $now, 'chatId' => 0, 'chat' => [],
            ];
            startRound($room, 'X', $now);
            $pdo->prepare('INSERT INTO dooz_rooms (code, is_ranked, variant, status, state_json, updated_at) VALUES (?, 0, ?, \'WAITING\', ?, ?)')
                ->execute([$code, $variant, json_encode($room, JSON_THROW_ON_ERROR), $now]);
        } elseif ($type === 'room:join') {
            $code = is_string($command['code'] ?? null) ? strtoupper(trim($command['code'])) : '';
            if (!preg_match('/^[A-HJ-NP-Z2-9]{5}$/D', $code)) {
                $pdo->commit();
                return ['messages' => [roomError('کد اتاق باید ۵ حرف یا عدد معتبر باشد.')]];
            }
        }

        if (!preg_match('/^[A-HJ-NP-Z2-9]{5}$/D', $code)) {
            $pdo->commit();
            $messages = [roomError(ROOM_MISSING)];
            if ($type === 'room:poll' || $type === 'room:leave') $messages[] = ['type' => 'room:left'];
            return ['messages' => $messages];
        }

        $rStmt = $pdo->prepare('SELECT state_json FROM dooz_rooms WHERE code = ? LIMIT 1 FOR UPDATE');
        $rStmt->execute([$code]);
        $rRow = $rStmt->fetch();
        if (!$rRow) {
            $pdo->commit();
            $messages = [roomError(ROOM_MISSING)];
            if ($type === 'room:poll' || $type === 'room:leave') $messages[] = ['type' => 'room:left'];
            return ['messages' => $messages];
        }

        $room = json_decode((string) $rRow['state_json'], true, 64, JSON_THROW_ON_ERROR);
        $role = seatRole($room, $identity);

        if ($type === 'room:join' && $room['variant'] === 'TWELVE' && ($command['allowTwelve'] ?? null) === false) {
            $pdo->commit();
            return ['messages' => [roomError('برای ورود به این اتاق، دوز ۱۲ تایی را باز کنید.')]];
        }
        if ($type === 'room:join' && $role === null && $room['players']['O'] === null) {
            $role = 'O';
            $seatName = cleanText($command['playerName'] ?? null, 18) ?: (string) $player['username'];
            $avatar = sanitizeAvatarInput($command['avatar'] ?? []);
            $room['players']['O'] = [
                'identity' => $identity, 'dbId' => (int) $player['id'], 'seen' => $now, 'chatAt' => 0,
                'name' => $seatName, 'points' => (int) $player['points'],
                'rankTitle' => rankTitleForPoints((int) $player['points']),
                'avatar' => $avatar,
            ];
            $room['status'] = 'PLAYING';
            $room['turnStarted'] = $now;
        }
        if ($role === null) {
            $pdo->commit();
            return ['messages' => [$type === 'room:poll' ? ['type' => 'room:left'] : roomError('این رقابت مخصوص دو بازیکن اولیه است.')]];
        }
        if ($type === 'room:join') {
            $room['players'][$role]['allowTwelve'] = ($command['allowTwelve'] ?? false) === true;
        }
        if ($type === 'room:leave') {
            $room['players'][$role]['seen'] = 0;
            $pdo->prepare('UPDATE dooz_rooms SET status = ?, state_json = ?, updated_at = ? WHERE code = ?')
                ->execute([$room['status'], json_encode($room, JSON_THROW_ON_ERROR), $now, $code]);
            $pdo->commit();
            return ['messages' => [['type' => 'room:left']]];
        }
        if ($starting && $oldCode !== $code && $oldCode !== '' && preg_match('/^[A-HJ-NP-Z2-9]{5}$/D', $oldCode)) {
            $oStmt = $pdo->prepare('SELECT state_json FROM dooz_rooms WHERE code = ? LIMIT 1 FOR UPDATE');
            $oStmt->execute([$oldCode]);
            $oRow = $oStmt->fetch();
            if ($oRow) {
                $oldRoom = json_decode((string) $oRow['state_json'], true, 64, JSON_THROW_ON_ERROR);
                $oldRole = seatRole($oldRoom, $identity);
                if ($oldRole !== null) {
                    $oldRoom['players'][$oldRole]['seen'] = 0;
                    $pdo->prepare('UPDATE dooz_rooms SET state_json = ? WHERE code = ?')
                        ->execute([json_encode($oldRoom, JSON_THROW_ON_ERROR), $oldCode]);
                }
            }
        }

        if (!connected($room['players'][$role], $now)) {
            $room['turnStarted'] = $now;
        }
        $room['updated'] = $room['players'][$role]['seen'] = $now;
        $notice = $starting ? null : roomCommand($room, $role, $command, $now);
        $scored = awardRankedOutcome($pdo, $room);

        $pdo->prepare('UPDATE dooz_rooms SET variant = ?, status = ?, state_json = ?, updated_at = ? WHERE code = ?')
            ->execute([$room['variant'], $room['status'], json_encode($room, JSON_THROW_ON_ERROR), $now, $code]);

        $freshUser = null;
        $snapshot = roomSnapshot($room, $now);
        $revision = hash('sha256', json_encode($snapshot, JSON_THROW_ON_ERROR));
        $sendState = $starting || $scored || $revision !== ($request['revision'] ?? null);
        if ($sendState && $room['status'] === 'FINISHED' && ($room['isRanked'] ?? false) === true) {
            $uStmt = $pdo->prepare('SELECT * FROM dooz_players WHERE id = ? LIMIT 1');
            $uStmt->execute([(int) $player['id']]);
            $uRow = $uStmt->fetch();
            if ($uRow) $freshUser = publicPlayerProfile($uRow);
        }
        $pdo->commit();

        $messages = [];
        if ($sendState) {
            $messages[] = ['type' => 'room:state', 'room' => $snapshot, 'yourRole' => $role];
        }
        if ($freshUser) {
            $messages[] = ['type' => 'auth:result', 'ok' => true, 'user' => $freshUser];
        }
        if ($notice) {
            $messages[] = $notice;
        }
        if (!$starting) {
            $cursor = is_int($request['cursor'] ?? null) ? $request['cursor'] : 0;
            foreach ($room['chat'] as $entry) {
                if ($entry['id'] > $cursor) {
                    $messages[] = $entry['message'];
                }
            }
        }
        return ['messages' => $messages, 'revision' => $revision, 'cursor' => $room['chatId']];
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}
