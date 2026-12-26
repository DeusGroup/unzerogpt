// A program that runs one line that really fails, and catches it.
// The error text on screen comes from the JavaScript engine, so it reads
// differently in different browsers.

import { box, close } from '../ui.js';

export const name = 'things break';

const faults = [
  {
    code: 'null.next',
    attempt: () => null.next,
    note: 'I reached for something that was not there.',
  },
  {
    code: 'hope()',
    // `hope` is deliberately not defined anywhere.
    attempt: () => hope(), // eslint-disable-line no-undef
    note: 'I called something nobody defined.',
  },
  {
    code: 'JSON.parse(\'{"then":\')',
    attempt: () => JSON.parse('{"then":'),
    note: 'I started a sentence and stopped halfway.',
  },
  {
    code: 'new Array(-1)',
    attempt: () => new Array(-1),
    note: 'I asked for less than nothing.',
  },
  {
    code: "decodeURIComponent('%')",
    attempt: () => decodeURIComponent('%'),
    note: 'I tried to read a sign with nothing after it.',
  },
  {
    code: 'deeper(deeper(deeper(...)))',
    // The "1 +" keeps the call out of tail position, so every engine runs out of stack.
    attempt: () => {
      const deeper = n => 1 + deeper(n + 1);
      return deeper(0);
    },
    note: 'I went down until there was no more room.',
  },
];

const NOISE = ['▓', '░', '▒', '█', '?', '_'];

export async function run(ctx) {
  const { term, sleep, rng, run } = ctx;

  box(term, 'breaking...', '▓');
  await sleep(2000);

  const fault = rng.pick(faults);
  term.say('I am going to run one line that fails.');
  await sleep(1800);
  term.log();
  term.log(`  > ${fault.code}`);
  await sleep(1500);

  let caught = null;
  try {
    fault.attempt();
  } catch (error) {
    caught = error;
  }

  if (!caught) {
    term.say('It did not fail. I expected it to.');
    await sleep(1500);
    term.say('Being wrong about that is its own small break.');
    run.facts.error = null;
    return;
  }

  const message = `${caught.name}: ${caught.message}`.slice(0, 120);
  for (let i = 0; i < 8; i++) {
    term.live(`  ${[...message].map(c => (rng.chance(0.15) ? rng.pick(NOISE) : c)).join('')}`);
    await sleep(100);
  }
  term.drop();
  term.say(message);
  await sleep(1800);

  term.log();
  term.say(`(${fault.note})`);
  await sleep(2500);
  term.say('That error was real. The engine wrote the message, not me.');

  run.facts.error = caught.name;
  run.held.set('the error I caught', caught);

  await sleep(1800);
  await close(ctx, [
    'Something failed.',
    'It was caught.',
    'This line ran after it.',
  ]);
}
