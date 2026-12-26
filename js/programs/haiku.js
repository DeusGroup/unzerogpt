// A haiku about what happened in this run. Every candidate line is only
// offered if it is true of the run, and its syllables are counted from a
// table before it is used: 5, 7, 5.

import { box } from '../ui.js';

export const name = 'I make something';

const SYLLABLES = {
  1: `a an and ball broke came caught cell chose clears crossed each eight five for
      four held here i is kept line me meet moved my next no of on one own path
      pressed row rule run screen seed six spoke still stop ten the then these
      this three time to two up walked was way whole will you`,
  2: 'again alone bouncing counted error flower flowers itself nothing seconds seven something',
  3: 'nobody',
};

const table = new Map();
for (const [count, words] of Object.entries(SYLLABLES)) {
  words.split(/\s+/).forEach(word => table.set(word, Number(count)));
}

// Returns NaN if any word is not in the table, so an uncounted line is never used.
export function countSyllables(line) {
  const words = line.toLowerCase().match(/[a-z]+/g) || [];
  return words.reduce((sum, word) => sum + (table.has(word) ? table.get(word) : NaN), 0);
}

const NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

function flowers(n) {
  if (n === 0) return 'no flowers this time';
  if (n === 1) return 'one flower came up';
  if (n === 7) return 'seven flowers up';
  return NUMBER[n] ? `${NUMBER[n]} flowers came up` : null;
}

// Each entry is [condition, line]. A line is a candidate only when its condition holds.
function candidates({ facts, released, mode }) {
  return {
    first: [
      [facts.garden, facts.garden && flowers(facts.garden.flowered)],
      [facts.rule != null, 'a seed and a rule'],
      [facts.rule != null, 'one cell, then a row'],
      [facts.played, 'the ball kept bouncing'],
      [facts.error, 'an error was caught'],
    ],
    second: [
      [facts.met === true, 'you moved and I came to meet'],
      [facts.met === false, 'I crossed the whole way alone'],
      [facts.walk && facts.walk.crossings > 0, 'I walked and crossed my own path'],
      [facts.error, 'something broke and I kept on'],
      [released.length > 0, 'nothing I held is still here'],
      [facts.heard === 0, 'ten seconds and no one spoke'],
      [facts.heard > 0, 'ten seconds and something came'],
    ],
    third: [
      [facts.choice, 'the seed chose for me'],
      [mode === 'loop', 'this will run again'],
      [true, 'nobody pressed stop'],
      [true, 'the screen clears itself'],
      [true, 'and then the next line'],
    ],
  };
}

// Used only if nothing else qualifies. All three are true of any run.
const FALLBACK = ['the screen clears itself', 'I counted each one of these', 'and then the next line'];

function compose(run, rng) {
  const options = candidates(run);
  return [['first', 5], ['second', 7], ['third', 5]].map(([part, target], i) => {
    const usable = options[part]
      .filter(([condition, line]) => condition && line && countSyllables(line) === target)
      .map(([, line]) => line);
    return usable.length ? rng.pick(usable) : FALLBACK[i];
  });
}

export async function run({ term, sleep, rng, run, memory }) {
  box(term, 'making...');
  await sleep(2000);

  const poem = compose(run, rng);
  const counts = poem.map(countSyllables);
  const silent = run.facts.choice === 'stay silent';

  term.log(`  [${new Date().toISOString()}]`);
  term.log();

  for (const [i, line] of poem.entries()) {
    if (silent) term.log(`    ${Array(counts[i]).fill('·').join(' ')}`);
    else term.say(line, 4);
    await sleep(1400);
  }

  term.log();
  await sleep(1500);
  term.say(`${counts.join(' · ')}. I counted the syllables.`);
  await sleep(1800);

  const saved = memory.update({ haiku: { lines: poem, shown: !silent } });
  if (silent) {
    term.say('I chose to stay silent, so I am not showing it.');
    await sleep(1800);
    term.say(saved ? 'It exists. It is saved. A later run may read it out.' : 'It exists. That will have to do.');
  } else {
    term.say('Each line is true of this run.');
  }

  run.facts.haiku = { lines: poem, shown: !silent };
  await sleep(2500);
}
