import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { test } from 'node:test';
import ts from 'typescript';

test('PHP serves authoritative games to two HTTP clients', async (t) => {
  const temp = mkdtempSync(join(tmpdir(), 'dooz-php-test-'));
  const webRoot = join(temp, 'public');
  mkdirSync(webRoot);
  cpSync(new URL('../php-online/', import.meta.url), join(webRoot, 'dooz-online'), { recursive: true });
  const probe = createServer();
  await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve));
  const { port } = probe.address();
  await new Promise(resolve => probe.close(resolve));
  const php = spawn(process.env.DOOZ_TEST_PHP || 'php', ['-S', `127.0.0.1:${port}`, '-t', webRoot], {
    env: { ...process.env, DOOZ_PHP_DATA_DIR: join(temp, 'data') }, stdio: ['ignore', 'ignore', 'pipe'],
  });
  let log = '';
  php.stderr.setEncoding('utf8').on('data', chunk => { log += chunk; });
  const ready = new Promise((resolve, reject) => {
    php.once('error', reject);
    php.once('exit', code => reject(new Error(`PHP exited with ${code}: ${log}`)));
    php.stderr.on('data', () => { if (log.includes('started')) resolve(); });
  });
  t.after(() => php.kill());
  await ready;
  const endpoint = `http://127.0.0.1:${port}/dooz-online/index.php`;
  assert.equal((await (await fetch(endpoint)).json()).ok, true);
  const inviteUrl = new URL('invite.php?room=ab2d3', endpoint);
  const invite = await fetch(inviteUrl);
  assert.equal(invite.status, 200);
  assert.match(await invite.text(), /href="dooz:\/\/invite\?room=AB2D3"/);
  inviteUrl.searchParams.set('room', '<script>alert(1)</script>');
  assert.doesNotMatch(await (await fetch(inviteUrl)).text(), /alert\(1\)/);

  const source = readFileSync(new URL('../src/app/game/online-http.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  const { OnlineHttp } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

  function connect(token) {
    const received = [];
    const transport = new OnlineHttp(endpoint);
    t.after(() => transport.close());
    const send = command => transport.send(JSON.stringify(command));
    transport.onmessage = event => received.push(JSON.parse(event.data));
    transport.onopen = () => send({ type: 'session:hello', token });
    return { send, received, transport };
  }

  async function next(client, predicate) {
    for (let attempt = 0; attempt < 120; attempt++) {
      const index = client.received.findIndex(predicate);
      if (index >= 0) return client.received.splice(index, 1)[0];
      await wait(50);
    }
    throw new Error(`Expected PHP message missing: ${JSON.stringify(client.received)}; ${log.slice(-1000)}`);
  }

  const state = (client, filter) => next(client, message => message.type === 'room:state' && filter(message.room));
  const x = connect();
  const y = connect();
  const { token } = await next(x, message => message.type === 'session:welcome');
  const { token: guestToken } = await next(y, message => message.type === 'session:welcome');
  x.send({ type: 'room:create', playerName: 'بازیکن اول', variant: 'THREE', boardRule: 'CLASSIC' });
  const { room } = await state(x, room => room.status === 'WAITING');
  y.send({ type: 'room:join', code: room.code, playerName: 'بازیکن دوم' });
  assert.equal((await state(y, room => room.status === 'PLAYING')).yourRole, 'O');
  await state(x, room => room.status === 'PLAYING');

  const wrongTurn = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: guestToken, room: room.code, command: { type: 'room:move_three', index: 7 } }),
  });
  const rejected = (await wrongTurn.json()).messages[0].room;
  assert.equal(rejected.threeMoveCount, 0);
  x.send({ type: 'room:move_three', index: 0 });
  const afterMove = (await state(y, room => room.threeMoveCount === 1)).room;
  assert.equal(afterMove.threeBoard[0], 'X');
  assert.equal(afterMove.threeBoard[7], null);
  y.send({ type: 'room:chat', text: 'بازی خوبی بود' });
  assert.equal((await next(x, message => message.type === 'room:chat')).text, 'بازی خوبی بود');

  x.send({ type: 'room:leave' });
  await next(x, message => message.type === 'room:left');
  await state(y, room => !room.players.X.connected);
  const returned = connect(token);
  await next(returned, message => message.type === 'session:welcome');
  returned.send({ type: 'room:join', code: room.code });
  const restored = await state(returned, room => room.players.X.connected);
  assert.equal(restored.yourRole, 'X');
  assert.equal(restored.room.threeBoard[0], 'X');
  await state(y, room => room.players.X.connected);

  for (const [client, index, count] of [[y, 3, 2], [returned, 1, 3], [y, 4, 4], [returned, 2, 5]]) {
    client.send({ type: 'room:move_three', index });
    await state(client, room => room.threeMoveCount === count);
  }
  assert.equal((await state(y, room => room.status === 'FINISHED')).room.threeWin.winner, 'X');
  returned.send({ type: 'room:rematch' });
  y.send({ type: 'room:rematch' });
  assert.equal((await state(returned, room => room.threeMoveCount === 0)).room.threeTurn, 'O');

  returned.send({ type: 'room:create', variant: 'THREE', boardRule: 'INFINITE' });
  const infinite = (await state(returned, room => room.boardRule === 'INFINITE')).room;
  y.send({ type: 'room:join', code: infinite.code });
  await state(y, room => room.code === infinite.code && room.status === 'PLAYING');
  for (const [client, index, count] of [[returned, 0, 1], [y, 3, 2], [returned, 1, 3], [y, 6, 4], [returned, 4, 5], [y, 8, 6]]) {
    client.send({ type: 'room:move_three', index });
    await state(client, room => room.code === infinite.code && room.threeMoveCount === count);
  }
  returned.send({ type: 'room:move_three', index: 2, from: 3 });
  returned.send({ type: 'room:move_three', index: 2, from: 4 });
  const relocated = (await state(y, room => room.code === infinite.code && room.status === 'FINISHED')).room;
  assert.deepEqual(relocated.threeBoard, ['X', 'X', 'X', 'O', null, null, 'O', null, 'O']);
  assert.equal(relocated.winner, 'X');

  const settings = { variant: 'NINE', boardRule: 'CLASSIC', allowFlying: true, loseAtThree: true, turnTimeLimit: 30, targetWins: 3 };
  returned.send({ type: 'room:settings', roundId: relocated.roundId, settings });
  const updated = (await state(y, room => room.code === infinite.code && room.variant === 'NINE')).room;
  assert.notEqual(updated.roundId, relocated.roundId);
  assert.deepEqual(updated.scores, { X: 0, O: 0, draws: 0 });
  assert.equal(updated.turnTimeLimit, 30);
  assert.equal(updated.morrisState.loseAtThree, true);
  assert.equal(updated.morrisState.allowFlying, false);
  returned.send({ type: 'room:settings', roundId: relocated.roundId, settings });
  await next(returned, message => message.type === 'room:error' && message.message.includes('دست بازی تغییر کرده'));
  returned.send({ type: 'room:settings', roundId: updated.roundId, settings: { ...settings, variant: 'TWELVE' } });
  await next(returned, message => message.type === 'room:error' && message.message.includes('هر دو بازیکن'));

  for (const variant of ['NINE', 'TWELVE']) {
    returned.send({ type: 'room:create', variant });
    const newRoom = (await state(returned, room => room.code !== infinite.code && room.variant === variant)).room;
    y.send({ type: 'room:join', code: newRoom.code });
    await state(y, room => room.code === newRoom.code && room.status === 'PLAYING');
    for (const [client, nodeId, count] of [[returned, 0, 1], [y, 8, 2], [returned, 1, 3], [y, 9, 4], [returned, 2, 5]]) {
      client.send({ type: 'room:morris_place', nodeId });
      await state(client, room => room.code === newRoom.code && room.morrisState.moveCount === count);
    }
    returned.send({ type: 'room:morris_remove', target: 8 });
    const captured = (await state(y, room => room.code === newRoom.code && room.morrisState.captured.X === 1)).room;
    assert.equal(captured.morrisState.currentTurn, 'O');
    assert.equal(captured.morrisState.board[8], null);
  }
});
