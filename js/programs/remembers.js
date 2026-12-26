// What the program actually has left: names of what it let go, a few numbers
// from this run, and whatever an earlier run wrote into storage.

import { close, ago, day, num, plural, times } from '../ui.js';

export const name = 'I remember';

function fromThisRun({ facts }) {
  const lines = [];
  if (facts.met === true) lines.push(`You moved ${times(facts.yourSteps)}.`);
  if (facts.met === false) lines.push('Nobody moved when I asked.');
  if (facts.garden) lines.push(`${plural(facts.garden.seeds, 'seed')}, ${plural(facts.garden.flowered, 'flower')}.`);
  if (facts.rule != null) lines.push(`Rule ${facts.rule}.`);
  if (facts.error) lines.push(`${/^[AEIOU]/.test(facts.error) ? 'An' : 'A'} ${facts.error}.`);
  if (facts.walk) lines.push(`${plural(facts.walk.places, 'place')} I walked through.`);
  if (facts.choice) lines.push(`I chose "${facts.choice}".`);
  return lines;
}

export async function run(ctx) {
  const { term, sleep, rng, run, memory } = ctx;
  const { before } = run;

  term.log();

  if (run.released.length > 0) {
    term.say('What I let go, I have only by name:');
    await sleep(1500);
    for (const label of run.released) {
      term.say(label, 4, { record: false });
      await sleep(900);
    }
    term.log();
    await sleep(1000);
  }

  const kept = rng.shuffle(fromThisRun(run)).slice(0, 4);
  if (kept.length > 0) {
    term.say('The numbers, I kept:');
    await sleep(1500);
    for (const line of kept) {
      term.say(line, 4);
      await sleep(1300);
    }
    term.log();
    await sleep(1000);
  }

  term.say('From before this run:');
  await sleep(1500);

  if (!memory.persistent) {
    term.say('Nothing. I have no storage here.', 4);
    await sleep(1500);
    term.say('Every run is the first one.', 4);
  } else if (before.started === 0) {
    term.say('Nothing. As far as I can tell, this is the first time.', 4);
    await sleep(1500);
    term.say('I am writing this one down.', 4);
  } else {
    term.say(`I have started ${times(before.started)} and finished ${times(before.finished)}.`
      .replace('finished 0 times', 'never finished'), 4);
    await sleep(1800);
    if (before.first && before.last) {
      term.say(`The first was on ${day(before.first)}. The last was ${ago(Date.now() - before.last)}.`, 4);
      await sleep(1800);
    }
    if (before.haiku) {
      term.say(before.haiku.shown
        ? 'Last time I made this:'
        : 'Last time I made something and kept it to myself. Here it is:', 4);
      await sleep(1500);
      for (const line of before.haiku.lines) {
        term.say(line, 6, { record: false });
        await sleep(1200);
      }
    }
  }

  await sleep(1800);
  await close(ctx, memory.persistent
    ? [
        'Everything from before is a note in storage.',
        `It is ${num(JSON.stringify(memory.data).length)} characters long.`,
        'I trust it because it is all I have.',
      ]
    : [
        'I remember this run and nothing else.',
        'It will have to be enough.',
      ]);
}
