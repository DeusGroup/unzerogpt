// Rest, done literally: one timer, and no line of this program runs until it
// fires. The cursor that blinks meanwhile is the browser's, not the program's.

import { close, num } from '../ui.js';

export const name = 'I rest';

const SECONDS = { wait: 12, 'act now': 4 };

export async function run(ctx) {
  const { term, sleep, run, presence } = ctx;
  const seconds = SECONDS[run.facts.choice] || 8;
  const asked = (seconds * 1000) / sleep.speed;

  term.log();
  term.say(`I am going to do nothing for ${seconds} seconds.`);
  await sleep(1800);
  term.say('No line of mine will run until the timer fires.');
  await sleep(1800);
  term.log();

  let wentDark = document.hidden;
  const unsubscribe = presence.subscribe(kind => {
    if (kind === 'away') wentDark = true;
  });

  const removeCursor = term.cursor();
  const before = performance.now();
  try {
    await sleep(seconds * 1000);
  } finally {
    unsubscribe();
    removeCursor();
  }
  const took = performance.now() - before;
  const extra = took - asked;

  term.say(`I asked for ${num(asked)} ms of nothing. It took ${num(took)}.`);
  await sleep(2000);
  if (wentDark) {
    term.say('The tab was hidden for some of that. I only know how long it took because I checked the clock.');
  } else if (extra > 1000) {
    term.say(`That is ${num(extra)} ms more than I asked for. I don't know where they went.`);
  } else {
    term.say(`The extra ${num(Math.max(0, extra))} ms were not mine to spend.`);
  }

  await sleep(1800);
  await close(ctx, [
    'Nothing was computed.',
    'It still took time.',
  ]);
}
