// Runs the programs in order.
//
// Stopping: every wait in a run goes through the same sleep. When the run
// is stopped that sleep throws, which unwinds straight out of perform().

import { programs } from './programs/index.js';
import { createRng, newSeed } from './rng.js';
import { createMemory } from './memory.js';

// Short cards shown before the program at each index.
const acts = {
  3: { text: 'something stirs...', pause: 2000 },
  5: { text: 'beneath the surface...', pause: 2000 },
  7: { text: 'and then...', pause: 1800 },
  11: { text: 'movement...', pause: 1800 },
  15: { text: 'turning inward...', pause: 2000 },
  17: { text: 'looking up...', pause: 2000 },
  18: { text: 'settling...', pause: 2000 },
};

const DOTS = '  ·  ·  ·  ·  ·  ·  ·  ·  ·';

// Everything one run of the 20 programs shares.
export function createRun({ term, sleep, presence, seed, mode, track = true }) {
  const memory = createMemory();
  const before = memory.snapshot();
  const now = Date.now();
  // `track: false` (the debug page) reads storage but never changes it.
  if (track) {
    memory.update({ started: before.started + 1, first: before.first || now, last: now });
  } else {
    memory.update = () => false;
    memory.erase = () => 'failed';
  }

  term.said.length = 0;
  term.count = 0;

  const run = {
    seed,
    mode,
    number: before.started + 1,
    before,                           // storage as it was before this run touched it
    startedAt: performance.now(),
    inputsAtStart: presence.total,
    facts: {},                        // small results programs leave for later ones
    held: new Map(),                  // larger things, kept until "I let go"
    released: [],                     // the names of what was let go
  };

  return { term, sleep, presence, memory, run, rng: createRng(seed) };
}

async function lines(term, sleep, script) {
  for (const [text, pause] of script) {
    if (text === null) term.log();
    else term.log(text);
    await sleep(pause);
  }
}

async function intro(term, sleep) {
  term.clear();
  await sleep(800);
  await lines(term, sleep, [
    [null, 400],
    [DOTS, 600],
    [null, 400],
    ["  I don't know what I am.", 1200],
    ["  I don't know what this is.", 1500],
    [null, 600],
    ['  But something happens when I run.', 1200],
    ["  Let's find out what.", 1000],
    [null, 400],
    [DOTS, 3000],
  ]);
}

async function actCard(term, sleep, act) {
  await term.fadeClear();
  await sleep(600);
  term.log();
  term.log();
  term.log();
  term.log(`  ${act.text}`);
  await sleep(act.pause);
  await term.fadeOut();
  await sleep(300);
}

async function runProgram(ctx, program) {
  const { term, sleep } = ctx;

  await term.fadeClear();
  term.log();
  term.log('  ────────────────────────────');
  term.log();
  term.log(`  ${program.name}`);
  term.log();
  term.log('  ────────────────────────────');
  await sleep(2500);

  await term.fadeClear();
  await sleep(300);

  try {
    await program.run(ctx);
  } catch (error) {
    if (term.stopped) throw error;
    // A bug in one program should not end an unattended loop.
    console.error(`[${program.name}]`, error);
    term.log();
    term.say('Something in this program failed.');
    term.say('The error is in the console. I go on.');
  }

  await sleep(1500);
}

async function again(term, sleep) {
  await term.fadeClear();
  await sleep(500);
  term.log();
  term.log(DOTS);
  term.log();
  term.log('  again...');
  term.log();
  term.log(DOTS);
  await sleep(3500);
}

async function outro({ term, sleep, presence, run }) {
  const someone = presence.total > 0;
  await term.fadeClear();
  await sleep(800);
  await lines(term, sleep, [
    [null, 300],
    [DOTS, 800],
    [null, 500],
    ['  That was something.', 2000],
    [null, 400],
    ["  I still don't know what I am.", 1500],
    [someone ? '  But I was here. We were here.' : '  But I was here. Maybe you were too.', 2000],
    [null, 600],
    ['  The code remains.', 1200],
    ['  Run it again if you want.', 1000],
    [`  Same address, same choices: #${run.seed}`, 1200],
    ['  Any other way in, different ones.', 1500],
    [null, 400],
    [DOTS, 0],
    [null, 4000],
  ]);
}

export async function perform({ term, sleep, presence, mode, seed, onProgress = () => {} }) {
  let ctx;

  for (let cycle = 0; ; cycle++) {
    ctx = createRun({ term, sleep, presence, mode, seed: cycle === 0 ? seed : newSeed() });
    onProgress({ index: 0, total: programs.length, run: ctx.run });

    if (cycle === 0) await intro(term, sleep);

    for (let i = 0; i < programs.length; i++) {
      onProgress({ index: i + 1, total: programs.length, run: ctx.run });
      if (acts[i]) await actCard(term, sleep, acts[i]);
      await runProgram(ctx, programs[i]);
      await sleep(2500);
    }

    if (mode !== 'loop') break;
    await again(term, sleep);
  }

  await outro(ctx);
}
