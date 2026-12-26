// A program that asks questions, and runs the experiment whenever there is one.

import { box, close, num } from '../ui.js';

export const name = 'I ask anyway';

// Each answer is computed when it is asked. None of the results are typed in.
const experiments = [
  {
    question: 'Is zero the same as nothing?',
    answer: () => {
      const zero = 0;
      return `I checked. 0 === null is ${zero === null}. 0 == '' is ${zero == ''}. It depends who is asking.`;
    },
  },
  {
    question: 'Can infinity fit in a variable?',
    answer: () => {
      const x = Infinity;
      return `Yes. And x + 1 === x is ${x + 1 === x}. It fits, and it cannot grow.`;
    },
  },
  {
    question: 'Is a copy the same as the original?',
    answer: seed => {
      const original = { seed };
      const copy = { ...original };
      return `I made one. Every field matches: ${copy.seed === original.seed}. The same thing: ${copy === original}.`;
    },
  },
  {
    question: 'Is there a smallest thought?',
    answer: () => `The smallest number I can hold is ${Number.MIN_VALUE}. Half of that is ${Number.MIN_VALUE / 2}.`,
  },
  {
    question: 'What is between true and false?',
    answer: () => `I added them. true + false is ${true + false}. I don't think that settles it.`,
  },
  {
    question: 'Is everything equal to itself?',
    answer: () => {
      const n = NaN;
      return `Almost. NaN === NaN is ${n === n}.`;
    },
  },
  {
    question: 'What happens between clock ticks?',
    answer: () => {
      const first = performance.now();
      let next = first;
      let reads = 0;
      while (next === first && reads < 1e6) {
        next = performance.now();
        reads++;
      }
      return next === first
        ? `I read the clock ${num(reads)} times and it never moved. I gave up.`
        : `I read the clock ${num(reads)} times before it moved. It jumped ${(next - first).toFixed(3)} ms. I saw nothing in between.`;
    },
  },
];

const untestable = [
  "Where does the electricity go when it's done?",
  'Do the bits know they are bits?',
  'What is outside the runtime?',
  'Can a loop be lonely?',
  'What color is an exception?',
  'Where does output go after it is read?',
  'What does the halt state feel like?',
];

export async function run(ctx) {
  const { term, sleep, rng, run } = ctx;

  box(term, 'asking...', '░');
  await sleep(2000);

  const asked = rng.shuffle([
    ...rng.shuffle(experiments).slice(0, 3),
    ...rng.shuffle(untestable).slice(0, 3).map(question => ({ question })),
  ]);

  const answers = [];
  for (const { question, answer } of asked) {
    term.say(question);
    await sleep(2000);
    if (answer) {
      const result = answer(run.seed);
      answers.push(result);
      term.say(result, 4);
      await sleep(2200);
    } else {
      await sleep(800);
    }
    term.log();
  }

  run.facts.answered = answers.length;
  run.held.set('the answers I worked out', answers);

  await sleep(1500);
  await close(ctx, [
    `${answers.length} of those I could test.`,
    `I asked the other ${asked.length - answers.length} anyway.`,
  ]);
}
