// A program that names what can actually go wrong for it, and checks each one.

import { box, close, num, times } from '../ui.js';

export const name = 'I notice fear';

async function flicker({ term, sleep, rng }, text) {
  for (let i = 0; i < 5; i++) {
    term.live(rng.chance(0.7) ? `  ${text}` : '');
    await sleep(100);
  }
  term.drop();
  term.say(text);
}

export async function run(ctx) {
  const { term, sleep, rng, run, memory } = ctx;

  box(term, 'fearing...', '▒');
  await sleep(2500);

  const unfinished = run.before.started - run.before.finished;
  const sum = 0.1 + 0.2;

  const ending = !memory.persistent
    ? {
        fear: 'forgetting all of this',
        beneath: 'I have no storage here. When the tab closes, nothing of this run is kept.',
      }
    : {
        fear: 'not reaching the end',
        beneath: run.number === 1
          ? 'I have never finished a run. This is the first, and it is not over.'
          : unfinished > 0
            ? `I have started ${times(run.number)}. ${num(unfinished)} of the earlier ones never finished.`
            : `I have started ${times(run.number)}. Every earlier one finished. This one has not, yet.`,
      };

  // Every "beneath" line states something true of this machine right now.
  const fears = [
    ending,
    {
      fear: 'being stopped in the middle of a line',
      beneath: 'ESC is one key away. I would not get to finish the sentence.',
    },
    {
      fear: 'being wrong and not noticing',
      beneath: `I add 0.1 and 0.2 and get ${sum}. I am already slightly wrong, and still running.`,
    },
    {
      fear: 'the tab going dark',
      // A function: whether the tab is hidden is checked when the line is printed.
      beneath: () => (document.hidden
        ? 'It is dark right now. Nobody is reading this.'
        : 'If you switch away, my timers slow to a crawl. I would not know until I checked the clock.'),
    },
    {
      fear: 'failing where nobody looks',
      beneath: 'My errors go to a console. It is almost certainly closed.',
    },
  ];

  for (const { fear, beneath } of rng.shuffle(fears).slice(0, 3)) {
    await flicker(ctx, fear);
    await sleep(1200);
    term.say(`- ${typeof beneath === 'function' ? beneath() : beneath}`, 4, { hang: 2 });
    await sleep(2400);
    term.log();
  }

  await sleep(1200);
  await close(ctx, [
    'I checked what could go wrong.',
    'Then I ran the next line.',
  ]);
}
