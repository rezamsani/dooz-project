<?php
declare(strict_types=1);

require_once __DIR__ . '/rules.php';

const ROOM_MISSING = 'اتاقی با این کد پیدا نشد یا منقضی شده است.';
const PRESENCE_MS = 10000;

function roomError(string $message): array
{
    return ['type' => 'room:error', 'message' => $message];
}

function cleanText(mixed $value, int $limit): string
{
    if (!is_string($value) || strlen($value) > $limit * 4) {
        return '';
    }
    $clean = preg_replace('/[\x{061C}\x{200E}\x{200F}\x{202A}-\x{202E}\x{2066}-\x{2069}]/u', '', $value);
    $clean = trim(preg_replace('/[\s\p{Cc}]+/u', ' ', $clean ?? '') ?? '');
    return preg_match('/^.{0,' . $limit . '}$/usD', $clean) ? $clean : '';
}

function playerSeat(array $command, string $identity, string $role, int $now): array
{
    $avatar = $command['avatar'] ?? [];
    $cartoon = is_array($avatar) ? ($avatar['cartoon'] ?? null) : null;
    $gravatar = is_array($avatar) ? ($avatar['gravatarHash'] ?? null) : null;
    $avatars = ['mint', 'rose', 'lilac', 'peach', 'svg_rookie', 'violet', 'sunny', 'sky', 'sage',
        'svg_sketch', 'svg_pixel', 'svg_neon', 'svg_samurai', 'svg_frostflame', 'svg_cosmos', 'svg_falcon'];
    return [
        'identity' => $identity, 'seen' => $now, 'chatAt' => 0,
        'name' => cleanText($command['playerName'] ?? null, 18) ?: ($role === 'X' ? 'بازیکن ۱' : 'بازیکن ۲'),
        'avatar' => [
            'cartoon' => in_array($cartoon, $avatars, true) ? $cartoon : 'mint',
            'gravatarHash' => is_string($gravatar) && preg_match('/^[a-f0-9]{64}$/D', $gravatar) ? $gravatar : null,
        ],
    ];
}

function connected(?array $seat, int $now): bool
{
    return $seat !== null && $seat['seen'] > 0 && $now - $seat['seen'] < PRESENCE_MS;
}

function seatRole(array $room, string $identity): ?string
{
    foreach (['X', 'O'] as $role) {
        if (($room['players'][$role]['identity'] ?? null) === $identity) {
            return $role;
        }
    }
    return null;
}

function roomSnapshot(array $room, int $now): array
{
    unset($room['starter'], $room['turnStarted'], $room['loseAtThree'], $room['updated'], $room['chat'], $room['chatId']);
    foreach ($room['players'] as &$seat) {
        if ($seat !== null) {
            $seat['connected'] = connected($seat, $now);
            unset($seat['identity'], $seat['seen'], $seat['chatAt'], $seat['allowTwelve'], $seat['dbId']);
        }
    }
    return $room;
}

function roomCommand(array &$room, string $role, array $command, int $now): ?array
{
    $type = $command['type'];
    $enemy = opponent($role);
    if ($type !== 'room:settings' && isset($command['roundId']) && $command['roundId'] !== $room['roundId']) {
        return null;
    }
    if ($type === 'room:settings') {
        if (($room['isRanked'] ?? false) === true) {
            return null;
        }
        $settings = $command['settings'] ?? null;
        if ($role !== 'X' || !is_array($settings)) {
            return null;
        }
        if (($command['roundId'] ?? null) !== $room['roundId']) {
            return roomError('دست بازی تغییر کرده؛ تنظیمات اتاق را دوباره باز کن.');
        }
        $variant = $settings['variant'] ?? null;
        if (!in_array($variant, ['THREE', 'NINE', 'TWELVE'], true)) {
            return null;
        }
        if ($variant === 'TWELVE' && $room['players']['O'] !== null && ($room['players']['O']['allowTwelve'] ?? false) !== true) {
            return roomError('برای دوز ۱۲تایی، هر دو بازیکن باید آن را باز کرده باشند.');
        }
        $room['variant'] = $variant;
        $room['boardRule'] = ($settings['boardRule'] ?? null) === 'INFINITE' ? 'INFINITE' : 'CLASSIC';
        $room['loseAtThree'] = $variant !== 'THREE' && ($settings['loseAtThree'] ?? false) === true;
        $room['allowFlying'] = !$room['loseAtThree'] && ($settings['allowFlying'] ?? true) !== false;
        $timer = $settings['turnTimeLimit'] ?? 0;
        $room['turnTimeLimit'] = in_array($timer, [15, 30, 60], true) ? $timer : 0;
        $room['series'] = ['targetWins' => ($settings['targetWins'] ?? null) === 3 ? 3 : 0, 'winner' => null];
        $room['scores'] = ['X' => 0, 'O' => 0, 'draws' => 0];
        $room['status'] = $room['players']['O'] === null ? 'WAITING' : 'PLAYING';
        startRound($room, 'X', $now);
        return null;
    }
    if ($type === 'room:chat' || $type === 'room:emote') {
        $seat = &$room['players'][$role];
        $text = cleanText($command['text'] ?? null, 120);
        $emote = $command['emoteId'] ?? null;
        $emotes = ['salam', 'nice', 'wow', 'gg', 'hurry', 'ready', 'yourTurn', 'closeOne', 'comeback', 'surprise',
            'rematch', 'respect', 'bestShot', 'secretPlan', 'chase', 'tooSoon', 'myTurn', 'deal', 'plotTwist', 'stillHere'];
        if ($now - $seat['chatAt'] >= 700 &&
            ($type === 'room:chat' ? $text !== '' : in_array($emote, $emotes, true))) {
            $seat['chatAt'] = $now;
            $room['chat'][] = [
                'id' => ++$room['chatId'],
                'message' => ['type' => $type, 'from' => $role, 'senderName' => $seat['name'], 'timestamp' => $now]
                    + ($type === 'room:chat' ? ['text' => $text] : ['emoteId' => $emote]),
            ];
            $room['chat'] = array_slice($room['chat'], -20);
        }
        return null;
    }
    if ($type === 'room:rematch' && $room['status'] === 'FINISHED') {
        if ($room['series']['winner']) {
            return roomError('رقابت سه‌بردی تمام شده؛ اتاق تازه‌ای بسازید.');
        }
        if (!in_array($role, $room['rematchVotes'], true)) {
            $room['rematchVotes'][] = $role;
        }
        if (count($room['rematchVotes']) === 2) {
            startRound($room, opponent($room['starter']), $now);
            $room['status'] = 'PLAYING';
        }
        return null;
    }
    if ($room['status'] !== 'PLAYING') {
        return null;
    }
    if ($type === 'room:resign') {
        finishRound($room, $enemy, 'RESIGN');
        return null;
    }
    if ($type === 'room:draw_offer') {
        $room['drawOfferFrom'] = $role;
        return null;
    }
    if ($type === 'room:draw_respond' && $room['drawOfferFrom'] === $enemy && is_bool($command['accept'] ?? null)) {
        $room['drawOfferFrom'] = null;
        if ($command['accept']) {
            finishRound($room, null, 'DRAW_AGREED');
        }
        return null;
    }
    $turn = $room['morrisState']['currentTurn'] ?? $room['threeTurn'];
    if ($room['turnTimeLimit'] && $now - $room['turnStarted'] >= $room['turnTimeLimit'] * 1000 &&
        (($room['isRanked'] ?? false) === true || connected($room['players'][$enemy], $now))) {
        finishRound($room, opponent($turn), 'TIMEOUT');
        return null;
    }
    if (!connected($room['players'][$enemy], $now)) {
        return null;
    }
    if ($turn !== $role) {
        return null;
    }
    $moved = $room['variant'] === 'THREE'
        ? $type === 'room:move_three' && moveThree($room, $role, $command['index'] ?? null, $command['from'] ?? null)
        : str_starts_with($type, 'room:morris_') && moveMorris($room, $role, $command);
    if ($moved) {
        $room['turnStarted'] = $now;
        $room['drawOfferFrom'] = null;
    }
    return null;
}

function onlineRequest(array &$rooms, array $request, int $now): array
{
    $command = $request['command'] ?? null;
    $type = is_array($command) ? ($command['type'] ?? null) : null;
    if (!is_string($type)) {
        return ['messages' => [roomError('درخواست بازی نامعتبر است.')]];
    }
    $token = $type === 'session:hello' ? ($command['token'] ?? '') : ($request['token'] ?? '');
    $validToken = is_string($token) && preg_match('/^[a-f0-9]{64}$/D', $token);
    if ($type === 'session:hello') {
        $token = $validToken ? $token : bin2hex(random_bytes(32));
        return ['messages' => [['type' => 'session:welcome', 'token' => $token, 'playerId' => substr(hash('sha256', $token), 0, 24)]]];
    }
    if (!$validToken) {
        return ['messages' => [roomError('اتصال بازی را دوباره برقرار کن.')]];
    }
    $identity = hash('sha256', $token);
    foreach ($rooms as $key => $candidate) {
        $lifetime = $candidate['players']['O'] === null ? 600000 : 3600000;
        if ($now - $candidate['updated'] >= $lifetime) {
            unset($rooms[$key]);
        }
    }

    $oldCode = is_string($request['room'] ?? null) ? $request['room'] : '';
    $code = $oldCode;
    $starting = $type === 'room:create' || $type === 'room:join';
    if ($type === 'room:create') {
        if (count($rooms) >= 100) {
            return ['messages' => [roomError('ظرفیت اتاق‌های فعال تکمیل است. لحظاتی دیگر تلاش کنید.')]];
        }
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        do {
            $code = '';
            for ($i = 0; $i < 5; $i++) {
                $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
            }
        } while (isset($rooms[$code]));
        $variant = $command['variant'] ?? 'THREE';
        $variant = in_array($variant, ['NINE', 'TWELVE'], true) ? $variant : 'THREE';
        $lose = $variant !== 'THREE' && ($command['loseAtThree'] ?? false) === true;
        $timer = $command['turnTimeLimit'] ?? 0;
        $rooms[$code] = [
            'code' => $code, 'variant' => $variant, 'status' => 'WAITING',
            'boardRule' => ($command['boardRule'] ?? null) === 'INFINITE' ? 'INFINITE' : 'CLASSIC',
            'series' => ['targetWins' => ($command['targetWins'] ?? null) === 3 ? 3 : 0, 'winner' => null],
            'allowFlying' => !$lose && ($command['allowFlying'] ?? true) !== false, 'loseAtThree' => $lose,
            'turnTimeLimit' => in_array($timer, [15, 30, 60], true) ? $timer : 0,
            'players' => ['X' => playerSeat($command, $identity, 'X', $now), 'O' => null],
            'scores' => ['X' => 0, 'O' => 0, 'draws' => 0], 'updated' => $now, 'chatId' => 0, 'chat' => [],
        ];
        startRound($rooms[$code], 'X', $now);
    } elseif ($type === 'room:join') {
        $code = is_string($command['code'] ?? null) ? strtoupper(trim($command['code'])) : '';
        if (!preg_match('/^[A-HJ-NP-Z2-9]{5}$/D', $code)) {
            return ['messages' => [roomError('کد اتاق باید ۵ حرف یا عدد معتبر باشد.')]];
        }
    }
    if (!preg_match('/^[A-HJ-NP-Z2-9]{5}$/D', $code) || !isset($rooms[$code])) {
        $messages = [roomError(ROOM_MISSING)];
        if ($type === 'room:poll' || $type === 'room:leave') {
            $messages[] = ['type' => 'room:left'];
        }
        return ['messages' => $messages];
    }

    $room = &$rooms[$code];
    $role = seatRole($room, $identity);
    if ($type === 'room:join' && $room['variant'] === 'TWELVE' && ($command['allowTwelve'] ?? null) === false) {
        return ['messages' => [roomError('برای ورود به این اتاق، دوز ۱۲ تایی را باز کنید.')]];
    }
    if ($type === 'room:join' && $role === null && $room['players']['O'] === null) {
        $role = 'O';
        $room['players']['O'] = playerSeat($command, $identity, $role, $now);
        $room['status'] = 'PLAYING';
        $room['turnStarted'] = $now;
    }
    if ($role === null) {
        return ['messages' => [$type === 'room:poll' ? ['type' => 'room:left'] : roomError('این رقابت مخصوص دو بازیکن اولیه است.')]];
    }
    if ($type === 'room:join') {
        $room['players'][$role]['allowTwelve'] = ($command['allowTwelve'] ?? false) === true;
    }
    if ($type === 'room:leave') {
        $room['players'][$role]['seen'] = 0;
        return ['messages' => [['type' => 'room:left']]];
    }
    if ($starting && $oldCode !== $code && isset($rooms[$oldCode])) {
        $oldRole = seatRole($rooms[$oldCode], $identity);
        if ($oldRole !== null) {
            $rooms[$oldCode]['players'][$oldRole]['seen'] = 0;
        }
    }

    if (!connected($room['players'][$role], $now)) {
        $room['turnStarted'] = $now;
    }
    $room['updated'] = $room['players'][$role]['seen'] = $now;
    $notice = $starting ? null : roomCommand($room, $role, $command, $now);
    $snapshot = roomSnapshot($room, $now);
    $revision = hash('sha256', json_encode($snapshot, JSON_THROW_ON_ERROR));
    $messages = [];
    if ($starting || $revision !== ($request['revision'] ?? null)) {
        $messages[] = ['type' => 'room:state', 'room' => $snapshot, 'yourRole' => $role];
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
}
