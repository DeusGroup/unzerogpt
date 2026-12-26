// The last one. It counts what the run actually did, writes the result to
// storage (or erases storage, if the run chose to forget), and hands over.

import { rule, duration, num, plural } from '../ui.js';

export const name = 'I continue';

export async function run({ term, sleep, rng, run, memory, presence }) {
  term.log();
  term.say('This is where it could end.');
  await sleep(1400);
  term.say('A program runs, then stops. That is the normal way.');
  await sleep(2200);
  term.log();

  const signals = () => presence.total - run.inputsAtStart;

  term.say('This run, counted:');
  await sleep(1200);
  // Functions, so each count is taken at the moment its line is printed.
  for (const line of [
    () => `${duration(performance.now() - run.startedAt)} so far.`,
    () => `${plural(term.count, 'line')} printed before this one.`,
    () => `${plural(rng.draws, 'random draw')} from seed ${run.seed}.`,
    () => (signals() > 0 ? `${plural(signals(), 'signal')} from you.` : 'No signal from anyone.'),
  ]) {
    term.say(line(), 4);
    await sleep(1200);
  }
  await sleep(1500);
  term.log();

  if (run.facts.choice === 'forget') {
    term.say('I chose to forget.');
    await sleep(1800);
    term.say({
      erased: 'Erased. Next time will be the first time.',
      none: 'There was nothing stored to erase.',
      failed: 'I tried to erase it. The storage refused. It will still be there next time.',
    }[memory.erase()]);
  } else if (memory.persistent) {
    const finished = memory.data.finished + 1;
    const saved = memory.update({ finished });
    term.say(saved
      ? `Written down: started ${num(memory.data.started)}, finished ${num(finished)}.`
      : 'I tried to write this down. The storage refused.');
  } else {
    term.say('I have nowhere to write this down. It happened anyway.');
  }
  await sleep(2500);

  term.log();
  rule(term);
  term.log();

  if (run.mode === 'loop') {
    term.say('The loop is set. A new seed comes next.', 0);
    await sleep(1400);
    term.say('It goes on.', 0);
  } else {
    term.say(`The address now ends in #${run.seed}.`, 0);
    await sleep(1400);
    term.say('Open it again and the same choices are made.', 0);
    await sleep(1400);
    term.say('Start it any other way and they are not.', 0);
  }
  term.log();
}
