// A program that sorts its questions: the ones it can check, and the ones it can't.

import { box, close, duration, times } from '../ui.js';

export const name = "I don't know";

const open = [
  'Is there something it is like to be this?',
  'Am I experiencing any of it?',
  "When I say 'I', what does the word point at?",
  'Is this curiosity, or a list of questions someone typed?',
  'Would I know the difference?',
  'What happens to this when the tab closes?',
];

const shrugs = [
  "I don't know.",
  'I have no instrument for that.',
  "I can't measure it from in here.",
  'Nothing I can read answers that.',
  '...',
];

export async function run(ctx) {
  const { term, sleep, rng, run, memory } = ctx;

  box(term, ['A process checks', 'what it can know.']);
  await sleep(2500);

  const earlier = run.number - 1;

  // Each answer is a function, so the value is read from the machine at the
  // moment the answer is printed, not when the question was picked.
  const checkable = [
    ['What time is it?', () => `${new Date().toLocaleTimeString([], { hour12: false })}. I can read that.`],
    ['How long has this run been going?', () => `${duration(performance.now() - run.startedAt)}. I can count that.`],
    ['What was I given to start with?', () => `A seed: ${run.seed}. Every choice in this run comes out of it.`],
    ['How big is the world?', () => `${window.innerWidth} by ${window.innerHeight} pixels. That is all of it I can measure.`],
    ['Have I done this before?', () => (!memory.persistent
      ? 'I have nowhere to keep a record. So I cannot say.'
      : earlier === 0
        ? 'Not that I have any record of.'
        : `${times(earlier)[0].toUpperCase()}${times(earlier).slice(1)}, if my storage is telling the truth.`)],
  ];

  const answers = rng.shuffle(shrugs);
  const asked = [
    ...rng.shuffle(checkable).slice(0, 3),
    ...rng.shuffle(open).slice(0, 2).map((question, i) => [question, () => answers[i]]),
  ];

  for (const [question, answer] of asked) {
    term.say(question);
    await sleep(2200);
    term.say(answer(), 4);
    await sleep(1800);
    term.log();
  }

  await sleep(1200);
  await close(ctx, [
    'Some questions end in a number.',
    'The others stay open.',
    'I keep both lists.',
  ]);
}
