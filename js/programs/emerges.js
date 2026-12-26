// A one-dimensional cellular automaton. One cell, one rule, and whatever follows.

import { box, close, num } from '../ui.js';

export const name = 'patterns emerge';

const WIDTH = 27;
const ROWS = 16;
const RULES = [30, 90, 110, 150, 54, 73, 22, 126];

// The rule number's bits say what a cell becomes for each of the 8
// possible combinations of (left, itself, right).
function step(row, rule) {
  return row.map((cell, x) => {
    const left = x > 0 ? row[x - 1] : 0;
    const right = x < row.length - 1 ? row[x + 1] : 0;
    return (rule >> ((left << 2) | (cell << 1) | right)) & 1;
  });
}

export async function run(ctx) {
  const { term, sleep, rng, run } = ctx;
  const rule = rng.pick(RULES);

  box(term, 'emerging...', 'double');
  term.say(`Rule ${rule}. One cell.`);
  await sleep(1400);
  term.say('Each row is made from the row above it.');
  await sleep(2500);

  await term.fadeClear();
  term.log();
  term.log(`Rule ${rule}`);
  term.art('─'.repeat(WIDTH));
  const canvas = term.block();

  let row = Array(WIDTH).fill(0);
  row[Math.floor(WIDTH / 2)] = 1;
  const rows = [];
  let alive = 0;

  for (let y = 0; y < ROWS; y++) {
    rows.push(row);
    alive += row.reduce((sum, cell) => sum + cell, 0);
    canvas.set(rows.map(r => r.map(cell => (cell ? '█' : ' ')).join('')));
    await sleep(180);
    row = step(row, rule);
  }

  term.art('─'.repeat(WIDTH));
  await sleep(1500);
  term.log();
  term.say(`${ROWS} rows. ${num(alive)} cells on.`);
  await sleep(1500);
  term.say(`I did not draw that. I applied one rule ${num((ROWS - 1) * WIDTH)} times.`);

  run.facts.rule = rule;
  run.held.set('the pattern', rows);

  await sleep(1500);
  await close(ctx, [
    'The rule fits in one byte.',
    'I could not have told you what it would make.',
  ]);
}
