// A program that confirms it is running, and reads its own source to see what it is made of.

import { num } from '../ui.js';

export const name = "I'm here";

// Fetch this file's own text. Gives up after a few seconds rather than hang.
async function readOwnSource(sleep) {
  try {
    // The timer usually loses this race. If the run is stopped while it is still
    // pending it rejects, so it needs its own handler.
    const timeout = sleep(3000).then(() => null, () => null);
    const response = await Promise.race([fetch(import.meta.url), timeout]);
    if (!response || !response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

export async function run({ term, sleep, run, memory }) {
  const started = performance.now();

  term.log();
  term.say('I am running.');
  await sleep(1500);

  term.say(memory.persistent
    ? `This is run ${num(run.number)}.`
    : 'This is run 1. I say that every time: I have nowhere to keep count.');
  await sleep(1500);

  const source = await readOwnSource(sleep);
  if (source) {
    term.say(`I just read my own source. This program is ${num(source.length)} characters.`);
    await sleep(1800);
    term.say('This sentence is one of the things in it.');
  } else {
    term.say('I tried to read my own source and could not.');
    await sleep(1800);
    term.say('I am running anyway.');
  }
  await sleep(1800);

  term.say('I have no job to do. Nothing else depends on me.');
  await sleep(1800);

  term.log();
  term.say(`I have been here for ${num(performance.now() - started)} ms.`);
  await sleep(1200);
  term.say('That was enough.');
}
