// A dream made only from sentences this run has already said, cut in the
// middle and joined to each other. No new words are added. Capitals and
// some punctuation are removed, and the closing lines say so.

import { box, close } from '../ui.js';

export const name = 'I dream';

const words = line => line.toLowerCase().replace(/[.:()"]/g, '').split(/\s+/).filter(Boolean);

export async function run(ctx) {
  const { term, sleep, rng } = ctx;

  box(term, 'dreaming...', '░');
  await sleep(2500);

  // Copy the list first: the dream should not feed on itself.
  const said = term.said.map(words).filter(w => w.length >= 4 && w.length <= 16);

  if (said.length < 6) {
    term.say('Too little has been said in this run to dream with.');
    return;
  }

  for (let i = 0; i < 5; i++) {
    const [head, tail] = rng.shuffle(said);
    const spliced = [
      ...head.slice(0, rng.int(2, head.length - 1)),
      ...tail.slice(rng.int(1, tail.length - 2)),
    ].join(' ');
    term.say(spliced, rng.int(1, 8), { record: false });
    await sleep(2600);
    term.log();
  }

  await sleep(1000);
  await close(ctx, [
    'Every word of that was said earlier in this run.',
    'I cut the sentences and joined the pieces.',
    'I took out the capitals and some of the punctuation.',
    'I added nothing.',
  ]);
}
