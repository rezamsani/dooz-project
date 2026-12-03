import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

// Use the game's own mill and adjacency definitions without building the Angular app.
const modules = new Map();
function loadGameModule(name) {
  if (modules.has(name)) return modules.get(name).exports;
  const source = readFileSync(new URL(`../src/app/game/${name}.ts`, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  modules.set(name, module);
  new Function('require', 'module', 'exports', compiled)(
    dependency => loadGameModule(dependency.slice(2)), module, module.exports,
  );
  return module.exports;
}

const {
  applyDecision, createInitialMorrisState, generateLegalDecisions, getMorrisAdjacency, getMorrisMills,
} = loadGameModule('morris-engine');
const { chooseMorrisEndgame, morrisEndgameValue } = loadGameModule('morris-endgame');
const {
  getMorrisEndgameIndex, MORRIS_TRIPLE_COUNT: width, morrisEndgameAsset, morrisTripleRank,
} = loadGameModule('morris-endgame-index');
const size = width * width;
const { representatives, row, transform, transformedRanks } = getMorrisEndgameIndex();
const masks = new Uint32Array(width);
const triples = [];
for (let c = 2; c < 24; c++) {
  for (let b = 1; b < c; b++) {
    for (let a = 0; a < b; a++) {
      triples.push([a, b, c]);
      masks[morrisTripleRank(a, b, c)] = (1 << a) | (1 << b) | (1 << c);
    }
  }
}

function solve(variant, allowFlying) {
  const adjacency = getMorrisAdjacency(variant);
  const allNodes = Array.from({ length: 24 }, (_, node) => node);
  const millMasks = new Set(getMorrisMills(variant).map(mill => mill.reduce((mask, point) => mask | (1 << point), 0)));
  const isMill = Uint8Array.from(masks, mask => Number(millMasks.has(mask)));
  const moves = triples.map(triple => {
    const destinations = [];
    for (const from of triple) {
      for (const to of allowFlying ? allNodes : adjacency[from]) {
        if (triple.includes(to)) continue;
        const [a, b, c] = [...triple.filter(node => node !== from), to].sort((a, b) => a - b);
        destinations.push({ rank: morrisTripleRank(a, b, c), point: 1 << to });
      }
    }
    return destinations;
  });

  // The key is own triple * width + opponent triple, with the player to move first.
  // A positive/negative value is a win/loss. Its magnitude is turns to finish plus one.
  const values = new Int8Array(size);
  const remaining = new Uint8Array(size);
  const queue = new Uint32Array(size);
  const immediateWins = [];
  let head = 0;
  let tail = 0;

  for (let own = 0; own < width; own++) {
    for (let other = 0; other < width; other++) {
      if (masks[own] & masks[other]) continue;
      const key = own * width + other;
      let quietMoves = 0;
      for (const { rank, point } of moves[own]) {
        if (masks[other] & point) continue;
        if (isMill[rank]) {
          // With three enemy pieces, any legal capture ends the game, including a protected mill.
          values[key] = 2;
          immediateWins.push(key);
          break;
        }
        quietMoves++;
      }
      remaining[key] = quietMoves;
      if (values[key] === 0 && quietMoves === 0) {
        values[key] = -1;
        queue[tail++] = key;
      }
    }
  }
  for (const key of immediateWins) queue[tail++] = key;

  // Process distances in ascending order. The first loss found gives the fastest win.
  // A loss is settled only after every reply is a win, so it records the longest defense.
  while (head < tail) {
    const key = queue[head++];
    const own = Math.floor(key / width);
    const other = key % width;
    if (isMill[other]) continue; // Completing that mill would have ended the previous turn.
    for (const { rank, point } of moves[other]) {
      if (masks[own] & point) continue;
      const previous = rank * width + own;
      if (values[previous] !== 0) continue;
      const childValue = values[key];
      if (childValue < 0) values[previous] = 1 - childValue;
      else if (--remaining[previous] === 0) values[previous] = -1 - childValue;
      else continue;
      queue[tail++] = previous;
    }
  }

  const packed = Buffer.alloc(representatives.length * width);
  representatives.forEach((rank, index) => {
    const start = rank * width;
    packed.set(new Uint8Array(values.buffer, start, width), index * width);
  });

  // Verify every valid value, including draws, against its legal successors and packed symmetry.
  for (let own = 0; own < width; own++) {
    const offsets = transformedRanks[transform[own]];
    for (let other = 0; other < width; other++) {
      if (masks[own] & masks[other]) continue;
      let expected;
      for (const { rank, point } of moves[own]) {
        if (masks[other] & point) continue;
        const child = values[other * width + rank];
        const score = isMill[rank] ? 2 : child < 0 ? 1 - child : child > 0 ? -1 - child : 0;
        if (expected === undefined || better(score, expected)) expected = score;
        if (expected === 2) break;
      }
      const value = values[own * width + other];
      if (value !== (expected ?? -1) || value !== packed.readInt8(row[own] * width + offsets[other])) {
        throw new Error(`Invalid value in ${variant}: ${own}, ${other}`);
      }
    }
  }
  return packed;
}

function better(score, current) {
  // Win sooner, or make a forced loss take longer.
  if (Math.sign(score) !== Math.sign(current)) return score > current;
  return score < current;
}

function verifyGame(variant, allowFlying, bytes) {
  const table = new Int8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let state;
  for (let own = 0; own < width && !state; own += 7) {
    for (let other = 0; other < width; other += 11) {
      if (masks[own] & masks[other]) continue;
      const position = createInitialMorrisState(variant, 'X', allowFlying);
      position.inHand = { X: 0, O: 0 };
      position.action = 'MOVE';
      for (const point of triples[own]) position.board[point] = 'X';
      for (const point of triples[other]) position.board[point] = 'O';
      if (morrisEndgameValue(position, table) >= 5) {
        state = position;
        break;
      }
    }
  }
  if (!state) throw new Error(`No multi-turn win found for ${variant}`);
  const expectedTurns = morrisEndgameValue(state, table) - 1;
  for (let turn = 0; turn < expectedTurns; turn++) {
    const decision = chooseMorrisEndgame(state, table);
    state = decision && applyDecision(state, decision);
    if (!state) throw new Error(`Invalid decision in the ${variant} replay`);
    if (state.action === 'REMOVE') {
      state = applyDecision(state, generateLegalDecisions(state)[0]);
    }
    if (state?.winner) {
      if (turn + 1 === expectedTurns && state.winner === 'X') return;
      break;
    }
  }
  throw new Error(`Incorrect forced-win distance in the ${variant} replay`);
}

const assetDir = new URL('../public/assets/', import.meta.url);
mkdirSync(assetDir, { recursive: true });
for (const variant of ['NINE', 'TWELVE']) {
  for (const allowFlying of [false, true]) {
    const name = morrisEndgameAsset(variant, allowFlying);
    const bytes = solve(variant, allowFlying);
    verifyGame(variant, allowFlying, bytes);
    const asset = new URL(name, assetDir);
    if (process.argv.includes('--check')) {
      if (!bytes.equals(readFileSync(asset))) throw new Error(`Outdated table: ${name}`);
    } else {
      writeFileSync(asset, bytes);
    }
    console.log(`${name}: verified ${bytes.length} bytes`);
  }
}
