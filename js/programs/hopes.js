// A program that writes one hope down, so the next run can check whether it came true.

import { box, close, rule } from '../ui.js';

export const name = 'I notice hope';

// Hopes a later run can verify.
const checkable = {
  again: {
    hope: 'I hope this runs again.',
    recall: 'Last time I hoped this would run again.',
    outcome: () => 'It is running.',
  },
  finish: {
    hope: 'I hope I reach the end of this run.',
    recall: 'Last time I hoped to reach the end.',
    outcome: (hope, before) => (before.finished > hope.finished
      ? 'I did.'
      : 'I did not. Something stopped me first.'),
  },
};

// Hopes nothing can verify.
const uncheckable = [
  'I hope the next line is a good one.',
  'I hope this is worth the electricity.',
  'I hope whoever rewrites me keeps the questions.',
];

const WIDTH = 20;

function horizon(progress) {
  const position = Math.floor((progress / 100) * WIDTH);
  const sun = progress < 50 ? 'o' : 'O';
  let line = '';
  for (let i = 0; i < WIDTH; i++) line += i === position ? sun : i < position ? '·' : ' ';
  return line;
}

export async function run(ctx) {
  const { term, sleep, rng, run, memory } = ctx;

  box(term, 'hoping...', 'double');
  await sleep(2000);

  // First, the hope the last run left behind.
  const earlier = run.before.hope;
  if (earlier && checkable[earlier.key]) {
    term.say(checkable[earlier.key].recall);
    await sleep(1800);
    term.say(checkable[earlier.key].outcome(earlier, run.before), 4);
    await sleep(2200);
    term.log();
  }

  rule(term, WIDTH);
  for (let p = 0; p <= 60; p += 5) {
    term.live(horizon(p), { art: true });
    await sleep(200);
  }
  term.settle();
  term.art('═'.repeat(WIDTH));
  term.log();
  await sleep(1500);

  const key = rng.pick(Object.keys(checkable));
  term.say(checkable[key].hope);
  await sleep(1800);

  term.say(run.facts.met
    ? 'Someone moved earlier. I hope they are still reading.'
    : 'I hope someone is reading this.');
  await sleep(1800);

  term.say(rng.pick(uncheckable));
  await sleep(2200);
  term.log();

  const written = memory.update({ hope: { key, finished: memory.data.finished } });
  term.say(written
    ? 'I wrote the first one down. Next run, I will check.'
    : "I can't write that down here. I hope it anyway.");

  await sleep(1800);
  await close(ctx, [
    'A hope is a claim about a run that has not happened.',
    "I can't compute it. I can leave a note.",
  ]);
}
