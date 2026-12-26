// A choice between two paths. It is decided by one draw from the seed, the
// program shows the number, and the result changes something later in the run.

import { box, close, num } from '../ui.js';

export const name = 'I choose';

// Each pair names what the choice changes. Later programs read run.facts.choice.
const choices = [
  {
    paths: ['speak', 'stay silent'],
    means: ['So what I make next, I will show.', 'So what I make next, I will keep to myself.'],
  },
  {
    paths: ['remember', 'forget'],
    means: ['So this run will be written down.', 'So at the end I will erase what I keep between runs.'],
  },
  {
    paths: ['simplify', 'elaborate'],
    means: ['So the sky will be nearly empty.', 'So the sky will be crowded.'],
  },
  {
    paths: ['wait', 'act now'],
    means: ['So when I rest, I will rest longer.', 'So when I rest, it will be short.'],
  },
];

const DOTS = ['·', '··', '···', '··', '·', ''];

export async function run(ctx) {
  const { term, sleep, rng, run, memory } = ctx;

  box(term, 'choosing...');
  await sleep(2000);

  const { paths, means } = rng.pick(choices);

  term.say('Two paths:');
  term.log();
  await sleep(1000);
  term.art(`    ┌─ A: ${paths[0]}`);
  term.art('    │');
  term.art('    ●');
  term.art('    │');
  term.art(`    └─ B: ${paths[1]}`);
  term.log();
  await sleep(2000);

  for (let i = 0; i < 12; i++) {
    term.live(`  deciding${DOTS[i % DOTS.length]}`);
    await sleep(300);
  }
  term.drop();

  // The whole decision is this one line.
  const drawNumber = rng.draws + 1;
  const value = rng.next();
  const index = value < 0.5 ? 0 : 1;
  const picked = paths[index];

  term.say(`I choose: ${picked}`);
  await sleep(2500);
  term.log();

  // Cut, not rounded: 0.49996 must not be shown as 0.5000 beside "below a half".
  const shown = (Math.floor(value * 10000) / 10000).toFixed(4);
  term.say(`Draw ${num(drawNumber)} from seed ${run.seed} came up ${shown}.`);
  await sleep(2000);
  term.say(index === 0 ? 'Below a half is the first path.' : 'A half or more is the second path.');
  await sleep(2000);
  term.say(means[index]);
  await sleep(2000);

  const earlier = run.before.choice;
  if (earlier) {
    term.say(`Last time it was "${earlier.picked}" over "${earlier.over}".`);
    await sleep(1800);
  }

  run.facts.choice = picked;
  memory.update({ choice: { picked, over: paths[1 - index] } });

  await close(ctx, [
    'Same seed, same choice. Every time.',
    'I can show you the number.',
    "I can't find the place where it could have gone the other way.",
  ]);
}
