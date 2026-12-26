// Everything earlier programs kept is listed here, then actually released:
// each entry is deleted, and after that nothing in the run points at it.
// Later programs only have the names.

import { close } from '../ui.js';

export const name = 'I let go';

const HEADER = text => {
  const pad = 20 - text.length;
  const left = Math.floor(pad / 2);
  return [
    '┌────────────────────┐',
    `│${' '.repeat(left)}${text}${' '.repeat(pad - left)}│`,
    '└────────────────────┘',
  ];
};

export async function run(ctx) {
  const { term, sleep, rng, run } = ctx;
  const { held, released } = run;

  term.log();
  term.say('A process looks at what it is carrying.');
  term.log();
  await sleep(2000);

  if (held.size === 0) {
    term.say('There is nothing. My hands were already empty.');
    return;
  }

  const canvas = term.block();
  const draw = releasing => canvas.set([
    ...HEADER('held close'),
    ...(held.size ? [...held.keys()].map(label => `    • ${label}`) : ['        (empty hands)']),
    '',
    ...HEADER('let go'),
    ...(released.length ? released.map(label => `    ○ ${label}`) : ['        (nothing yet)']),
    '',
    releasing ? `  releasing: ${releasing}` : '',
  ]);

  draw();
  await sleep(2000);

  for (const label of rng.shuffle([...held.keys()])) {
    draw(label);
    await sleep(900);
    held.delete(label);
    released.push(label);
    draw(label);
    await sleep(900);
  }
  draw();

  await sleep(1200);
  await close(ctx, [
    'I still have their names.',
    'Nothing points at the things themselves any more.',
    `Held now: ${held.size}.`,
  ]);
}
