<?php
declare(strict_types=1);

function opponent(string $role): string
{
    return $role === 'X' ? 'O' : 'X';
}

function startRound(array &$room, string $starter, int $now): void
{
    $room['roundId'] = bin2hex(random_bytes(12));
    $room['starter'] = $starter;
    $room['turnStarted'] = $now;
    $room['rematchVotes'] = [];
    $room['drawOfferFrom'] = $room['winner'] = $room['endReason'] = null;
    $room['isDraw'] = $room['threeDraw'] = false;
    $room['threeBoard'] = array_fill(0, 9, null);
    $room['threeXQueue'] = $room['threeOQueue'] = [];
    $room['threeTurn'] = $starter;
    $room['threeMoveCount'] = 0;
    $room['threeLastMove'] = $room['threeWin'] = null;
    $variant = $room['variant'];
    $pieces = $variant === 'NINE' ? 9 : 12;
    $room['morrisState'] = $variant === 'THREE' ? null : [
        'variant' => $variant, 'allowFlying' => $room['allowFlying'], 'loseAtThree' => $room['loseAtThree'],
        'board' => array_fill(0, 24, null), 'inHand' => ['X' => $pieces, 'O' => $pieces],
        'captured' => ['X' => 0, 'O' => 0], 'currentTurn' => $starter, 'action' => 'PLACE',
        'selectedNode' => null, 'lastMill' => null, 'lastMovedNode' => null, 'moveCount' => 0,
        'winner' => null, 'isDraw' => false, 'winReason' => null,
    ];
}

function finishRound(array &$room, ?string $winner, string $reason): void
{
    $room['status'] = 'FINISHED';
    $room['winner'] = $winner;
    $room['isDraw'] = $winner === null;
    $room['endReason'] = $reason;
    $room['drawOfferFrom'] = null;
    $room['scores'][$winner ?? 'draws']++;
    if ($winner && $room['series']['targetWins'] === 3 && $room['scores'][$winner] === 3) {
        $room['series']['winner'] = $winner;
    }
}

function node(mixed $value, int $limit): bool
{
    return is_int($value) && $value >= 0 && $value < $limit;
}

function moveThree(array &$room, string $role, mixed $index, mixed $from = null): bool
{
    if (!node($index, 9) || $room['threeBoard'][$index] !== null) {
        return false;
    }
    $board = &$room['threeBoard'];
    $queue = &$room["three{$role}Queue"];
    $relocating = $room['boardRule'] === 'INFINITE' && count($queue) === 3;
    if ($from !== null && (!$relocating || !node($from, 9) || !in_array($from, $queue, true) || $board[$from] !== $role)) {
        return false;
    }
    if ($relocating) {
        $source = $from ?? $queue[0];
        $board[$source] = null;
        array_splice($queue, array_search($source, $queue, true), 1);
    }
    $queue[] = $index;
    $board[$index] = $role;
    $room['threeLastMove'] = $index;
    $room['threeMoveCount']++;
    $lines = [
        [[0, 1, 2], 28, 50, 272, 50], [[3, 4, 5], 28, 150, 272, 150], [[6, 7, 8], 28, 250, 272, 250],
        [[0, 3, 6], 50, 28, 50, 272], [[1, 4, 7], 150, 28, 150, 272], [[2, 5, 8], 250, 28, 250, 272],
        [[0, 4, 8], 34, 34, 266, 266], [[2, 4, 6], 266, 34, 34, 266],
    ];
    foreach ($lines as [$cells, $x1, $y1, $x2, $y2]) {
        if ($board[$cells[0]] === $role && $board[$cells[1]] === $role && $board[$cells[2]] === $role) {
            $room['threeWin'] = ['winner' => $role, 'cells' => $cells, 'geometry' => compact('cells', 'x1', 'y1', 'x2', 'y2')];
            finishRound($room, $role, 'NORMAL');
            return true;
        }
    }
    $room['threeDraw'] = !in_array(null, $board, true);
    if ($room['threeDraw']) {
        finishRound($room, null, 'NORMAL');
    } else {
        $room['threeTurn'] = opponent($role);
    }
    return true;
}

function mills(string $variant): array
{
    $lines = [
        [0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 0],
        [8, 9, 10], [10, 11, 12], [12, 13, 14], [14, 15, 8],
        [16, 17, 18], [18, 19, 20], [20, 21, 22], [22, 23, 16],
        [1, 9, 17], [3, 11, 19], [5, 13, 21], [7, 15, 23],
    ];
    return $variant === 'TWELVE' ? [...$lines, [0, 8, 16], [2, 10, 18], [4, 12, 20], [6, 14, 22]] : $lines;
}

function formedMill(array $state, int $at, string $role): ?array
{
    foreach (mills($state['variant']) as $line) {
        [$a, $b, $c] = $line;
        if (in_array($at, $line, true) && $state['board'][$a] === $role
            && $state['board'][$b] === $role && $state['board'][$c] === $role) {
            return $line;
        }
    }
    return null;
}

function removable(array $state, string $role): array
{
    $pieces = array_keys($state['board'], $role, true);
    $outside = array_values(array_filter($pieces, fn(int $at) => formedMill($state, $at, $role) === null));
    return $outside ?: $pieces;
}

function destinations(array $state, int $from, string $role): array
{
    $vacant = array_keys($state['board'], null, true);
    if ($state['allowFlying'] && $state['inHand'][$role] === 0 && count(array_keys($state['board'], $role, true)) === 3) {
        return $vacant;
    }
    $ring = intdiv($from, 8) * 8;
    $offset = $from % 8;
    $neighbors = [$ring + ($offset + 1) % 8, $ring + ($offset + 7) % 8];
    if ($offset % 2 === 1 || $state['variant'] === 'TWELVE') {
        $neighbors[] = $from - 8;
        $neighbors[] = $from + 8;
    }
    return array_intersect($neighbors, $vacant);
}

function moveMorris(array &$room, string $role, array $command): bool
{
    $state = $room['morrisState'];
    $enemy = opponent($role);
    $type = $command['type'];
    $at = match ($type) {
        'room:morris_place' => $command['nodeId'] ?? null,
        'room:morris_move' => $command['to'] ?? null,
        'room:morris_remove' => $command['target'] ?? null,
        default => null,
    };
    if (!node($at, 24)) {
        return false;
    }
    if ($type === 'room:morris_remove' && $state['action'] === 'REMOVE' && in_array($at, removable($state, $enemy), true)) {
        $state['board'][$at] = null;
        $state['captured'][$role]++;
    } elseif ($type === 'room:morris_place' && $state['action'] === 'PLACE'
        && $state['inHand'][$role] > 0 && $state['board'][$at] === null) {
        $state['inHand'][$role]--;
        $state['board'][$at] = $role;
    } elseif ($type === 'room:morris_move' && $state['action'] === 'MOVE') {
        $from = $command['from'] ?? null;
        if (!node($from, 24) || $state['board'][$from] !== $role || !in_array($at, destinations($state, $from, $role), true)) {
            return false;
        }
        $state['board'][$from] = null;
        $state['board'][$at] = $role;
    } else {
        return false;
    }

    $state['lastMovedNode'] = $at;
    if ($type !== 'room:morris_remove') {
        $state['moveCount']++;
        $state['lastMill'] = formedMill($state, $at, $role);
        if ($state['lastMill'] && removable($state, $enemy)) {
            $state['action'] = 'REMOVE';
            $room['morrisState'] = $state;
            return true;
        }
    }

    $empty = in_array(null, $state['board'], true);
    $enemyPieces = array_keys($state['board'], $enemy, true);
    $inHand = $state['inHand'][$enemy];
    if (!$empty && $inHand === 0 && $state['inHand'][$role] === 0) {
        $state['isDraw'] = true;
    } elseif ($state['loseAtThree'] ? count($enemyPieces) + $inHand <= 3 : $inHand === 0 && count($enemyPieces) < 3) {
        $state['winner'] = $role;
        $state['winReason'] = 'PIECES';
    } else {
        $state['currentTurn'] = $enemy;
        $state['action'] = $inHand ? 'PLACE' : 'MOVE';
        $canMove = $inHand > 0 && $empty;
        if (!$inHand) {
            foreach ($enemyPieces as $piece) {
                if (destinations($state, $piece, $enemy)) {
                    $canMove = true;
                    break;
                }
            }
        }
        if (!$canMove) {
            $state['winner'] = $role;
            $state['winReason'] = 'BLOCKED';
        }
    }
    $room['morrisState'] = $state;
    if ($state['winner'] || $state['isDraw']) {
        finishRound($room, $state['winner'], 'NORMAL');
    }
    return true;
}
