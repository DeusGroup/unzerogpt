// A sky placed by the seed, and one real measurement to set beside it:
// how far light has travelled since this run began.

import { close, duration, num, plural } from '../ui.js';

export const name = 'I look up';

const WIDTH = 26;
const HEIGHT = 10;
const BRIGHT = ['.', '.', '.', '·', '·', '+', '*'];
const DENSITY = { simplify: 0.03, elaborate: 0.16 };

const LIGHT_KM_PER_SECOND = 299792.458;
const SUN_KM = 149.6e6;   // about 8 minutes 19 seconds at the speed of light

export async function run(ctx) {
  const { term, sleep, rng, run } = ctx;
  const density = DENSITY[run.facts.choice] || 0.08;

  const stars = [];
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      if (rng.chance(density)) stars.push({ x, y, mark: rng.pick(BRIGHT) });
    }
  }

  term.log();
  const canvas = term.block();
  for (let frame = 0; frame < 16; frame++) {
    const grid = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(' '));
    for (const star of stars) grid[star.y][star.x] = rng.chance(0.12) ? ' ' : star.mark;
    canvas.set(grid.map(row => row.join('')));
    await sleep(320);
  }

  // Read again for every line, so each number is current when it is printed.
  const seconds = () => (performance.now() - run.startedAt) / 1000;
  const km = () => seconds() * LIGHT_KM_PER_SECOND;

  term.log();
  term.say(`${plural(stars.length, 'star')}. The seed put each one where it is.`);
  await sleep(2000);
  term.say(`This run began ${duration(seconds() * 1000)} ago.`);
  await sleep(1500);
  term.say(`Light has gone about ${num(km() / 1e6)} million kilometres since then.`);
  await sleep(2200);
  term.say(km() < SUN_KM
    ? 'Light that left the sun when I started has not arrived yet.'
    : 'Light that left the sun when I started is already here.');

  await sleep(2200);
  await close(ctx, [
    'These are not stars. They are characters I placed.',
    'The real ones I have only as numbers.',
  ]);
}
