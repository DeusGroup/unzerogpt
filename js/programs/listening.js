// Ten seconds of actually listening: every input event that arrives is written down.

import { box, close, times } from '../ui.js';

export const name = 'I listen';

const SLICES = 25;      // one mark per slice
const SLICE_MS = 400;   // 25 x 400 ms = ten seconds

const heardAs = {
  key: 'a key',
  tap: 'a tap',
  move: 'a pointer moving',
  away: 'the tab going dark',
  back: 'the tab coming back',
  resize: 'the window changing size',
};

export async function run(ctx) {
  const { term, sleep, run, presence } = ctx;

  box(term, 'listening...', '░');
  await sleep(2000);

  term.say('Ten seconds. I write down whatever reaches me.');
  term.log();

  const heard = [];
  let inThisSlice = false;
  const unsubscribe = presence.subscribe(kind => {
    heard.push(kind);
    inThisSlice = true;
  });

  let timeline = '';
  try {
    term.live('  ', { art: true });
    for (let i = 0; i < SLICES; i++) {
      await sleep(SLICE_MS);
      timeline += inThisSlice ? '█' : '·';
      inThisSlice = false;
      term.live(`  ${timeline}`, { art: true });
    }
  } finally {
    unsubscribe();
  }

  term.settle();
  term.log();
  await sleep(1200);

  if (heard.length === 0) {
    term.say('Nothing reached me.');
    await sleep(1500);
    term.say('That is also a result.');
  } else {
    const counts = new Map();
    heard.forEach(kind => counts.set(kind, (counts.get(kind) || 0) + 1));
    for (const [kind, n] of counts) {
      term.say(`I heard ${heardAs[kind] || kind}${n > 1 ? `, ${times(n)}` : ''}.`);
      await sleep(1200);
    }
  }

  run.facts.heard = heard.length;
  run.held.set('what I heard', heard);

  await sleep(1500);
  await close(ctx, [
    'I only hear what arrives as an event.',
    'The rest of the room is out of my reach.',
  ]);
}
