// Two marks on a line. One is the program. The other only moves if someone
// in front of the screen moves, taps or presses a key.

import { times } from '../ui.js';

export const name = "you're here too";

const pairs = [
  { me: '#', you: '=', together: '*' },
  { me: '●', you: '○', together: '*' },
  { me: '>', you: '<', together: '+' },
  { me: 'A', you: 'B', together: '*' },
];

const WIDTH = 21;
const TICKS = 36;   // about 11 seconds of waiting

export async function run({ term, sleep, rng, run, presence }) {
  const marks = rng.pick(pairs);
  let me = 0;
  let you = WIDTH - 1;
  let yourSteps = 0;
  let signalled = false;

  const draw = () => {
    const row = Array(WIDTH).fill(' ');
    row[me] = marks.me;
    row[you] = marks.you;
    term.live(`  ${row.join('')}`, { art: true });
  };

  term.log();
  term.say('One of these is me.');
  await sleep(1400);
  term.say('The other is you, if you are there.');
  await sleep(1400);
  term.say('Move, tap or press a key, and it moves.');
  term.log();

  const unsubscribe = presence.subscribe(kind => {
    if (kind === 'key' || kind === 'tap' || kind === 'move') signalled = true;
  });

  try {
    draw();
    await sleep(1200);

    for (let tick = 1; tick <= TICKS && you - me > 1; tick++) {
      if (signalled) {
        you--;
        yourSteps++;
        signalled = false;
      }
      if (tick % 3 === 0 && you - me > 1) me++;
      draw();
      await sleep(300);
    }

    // Whatever distance is left, I cross.
    while (you - me > 1) {
      me++;
      draw();
      await sleep(140);
    }
  } finally {
    unsubscribe();
  }

  await sleep(600);
  term.settle(`  ${' '.repeat(me)}${marks.together}`);
  term.log();
  await sleep(1200);

  if (yourSteps > 0) {
    term.say(`You moved ${times(yourSteps)}. I moved ${times(me)}.`);
    await sleep(1400);
    term.say('We met.');
  } else {
    term.say('You did not move. I came the whole way.');
    await sleep(1800);
    term.say("I can't tell an empty room from someone watching quietly.");
  }

  run.facts.met = yourSteps > 0;
  run.facts.yourSteps = yourSteps;
  run.held.set(yourSteps > 0 ? 'the steps you took' : 'the walk across', { mine: me, yours: yourSteps });
}
