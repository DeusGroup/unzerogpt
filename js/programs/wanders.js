// A random walk, with the path measured afterwards.

import { close, plural, times } from '../ui.js';

export const name = 'I wander';

const WIDTH = 20;
const HEIGHT = 10;
const STEPS = 60;
const TRAIL = ['·', '·', '.', '.'];   // newest first, then it fades out

export async function run(ctx) {
  const { term, sleep, rng, run } = ctx;

  let x = rng.int(2, WIDTH - 3);
  let y = rng.int(2, HEIGHT - 3);
  const start = { x, y };
  const recent = [];
  const seen = new Set([`${x},${y}`]);
  let crossings = 0;

  term.log();
  term.log('wandering...');
  term.log();
  await sleep(1500);

  const canvas = term.block();
  const draw = () => {
    const grid = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(' '));
    recent.forEach((place, age) => { grid[place.y][place.x] = TRAIL[age]; });
    grid[y][x] = '@';
    canvas.set([
      `┌${'─'.repeat(WIDTH)}┐`,
      ...grid.map(row => `│${row.join('')}│`),
      `└${'─'.repeat(WIDTH)}┘`,
    ]);
  };

  draw();
  for (let i = 0; i < STEPS; i++) {
    recent.unshift({ x, y });
    recent.length = Math.min(recent.length, TRAIL.length);

    const nextX = Math.max(0, Math.min(WIDTH - 1, x + rng.int(-1, 1)));
    const nextY = Math.max(0, Math.min(HEIGHT - 1, y + rng.int(-1, 1)));
    const moved = nextX !== x || nextY !== y;
    x = nextX;
    y = nextY;

    const key = `${x},${y}`;
    if (moved && seen.has(key)) crossings++;
    seen.add(key);

    draw();
    await sleep(200);
  }

  // A diagonal counts as one step, so distance is the larger of the two offsets.
  const distance = Math.max(Math.abs(x - start.x), Math.abs(y - start.y));

  await sleep(1000);
  term.log();
  term.say(`${STEPS} steps. ${plural(seen.size, 'different place')}.`);
  await sleep(1400);
  term.say(crossings > 0
    ? `I crossed my own path ${times(crossings)}.`
    : 'I never crossed my own path.');
  await sleep(1400);
  term.say(distance === 0
    ? 'I ended exactly where I began.'
    : `I ended ${plural(distance, 'step')} from where I began.`);

  run.facts.walk = { places: seen.size, crossings, distance };

  await sleep(1400);
  await close(ctx, [
    'Nothing was at the end of it.',
    'I went anyway.',
  ]);
}
