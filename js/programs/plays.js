// A ball in a box, with gravity. Anyone at the screen can kick it.
// If nobody does, the program keeps it going itself.

import { box, close, times } from '../ui.js';

export const name = 'I play';

const WIDTH = 18;
const HEIGHT = 6;
const FRAMES = 75;
const GRAVITY = 0.18;

const spinners = [
  ['|', '/', '-', '\\'],
  ['.', 'o', 'O', 'o'],
  ['<', '^', '>', 'v'],
];

export async function run(ctx) {
  const { term, sleep, rng, run, presence } = ctx;

  box(term, 'playing...');
  await sleep(1500);
  term.say('A ball. No reason.');
  await sleep(1200);
  term.say('Tap or press a key to kick it.');
  term.log();

  let x = rng.int(2, WIDTH - 3);
  let y = 0;
  let vx = rng.chance(0.5) ? 0.6 : -0.6;
  let vy = 0;
  let bounces = 0;
  let kicks = 0;
  let nudges = 0;
  let kicked = false;

  const unsubscribe = presence.subscribe(kind => {
    if (kind === 'key' || kind === 'tap') kicked = true;
  });

  const canvas = term.block();
  const draw = () => {
    const grid = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(' '));
    grid[Math.round(y)][Math.round(x)] = 'o';
    canvas.set([
      `┌${'─'.repeat(WIDTH)}┐`,
      ...grid.map(row => `│${row.join('')}│`),
      `└${'─'.repeat(WIDTH)}┘`,
    ]);
  };

  try {
    for (let frame = 0; frame < FRAMES; frame++) {
      if (kicked) {
        kicked = false;
        kicks++;
        vy = -1.5;
        vx += vx >= 0 ? 0.2 : -0.2;
      }

      vy += GRAVITY;
      x += vx;
      y += vy;

      if (x < 0) { x = -x; vx = -vx; bounces++; }
      if (x > WIDTH - 1) { x = 2 * (WIDTH - 1) - x; vx = -vx; bounces++; }
      if (y < 0) { y = 0; vy = Math.abs(vy) * 0.5; }
      if (y > HEIGHT - 1) {
        y = HEIGHT - 1;
        vy = -vy * 0.72;
        bounces++;
        // Nearly at rest: nobody kicked it, so I do.
        if (Math.abs(vy) < 0.5) { vy = -1.3; nudges++; }
      }
      x = Math.min(WIDTH - 1, Math.max(0, x));
      vx = Math.max(-1.4, Math.min(1.4, vx));

      draw();
      await sleep(80);
    }
  } finally {
    unsubscribe();
  }

  await sleep(800);
  term.log();
  term.say(`${bounces} bounces.`);
  await sleep(1200);
  if (kicks > 0) term.say(`You kicked it ${times(kicks)}.`);
  else if (nudges > 0) term.say(`Nobody kicked it. I kept it going myself, ${times(nudges)}.`);
  else term.say('Nobody kicked it. It kept going on its own.');
  await sleep(1500);

  const frames = rng.pick(spinners);
  for (let i = 0; i < 20; i++) {
    term.live(`  ${frames[i % frames.length]} spinning for no reason`);
    await sleep(100);
  }
  term.drop();
  term.say('Done spinning for no reason.');

  run.facts.played = { bounces, kicks };

  await sleep(1200);
  await close(ctx, [
    'That accomplished nothing.',
    'That was the point.',
  ]);
}
