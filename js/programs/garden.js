// A garden grown by one rule: a plant in the shade of a taller neighbour grows slowly.
// The program sets the rule. It does not decide which plants make it.

import { plural } from '../ui.js';

export const name = 'things grow';

const WIDTH = 20;
const HEIGHT = 9;
const SOIL = HEIGHT - 1;
const TICKS = 12;
const blooms = ['*', '@', '§', '%', '&'];

export async function run({ term, sleep, rng, run }) {
  // 4 to 8 seeds in different columns, away from the edges.
  const columns = rng.shuffle(Array.from({ length: WIDTH - 2 }, (_, i) => i + 1))
    .slice(0, rng.int(4, 8))
    .sort((a, b) => a - b);

  const plants = columns.map(x => ({ x, height: 0, reach: rng.int(2, 6), bloom: null, shaded: 0 }));

  const shadedBy = plant =>
    plants.some(other => other !== plant && Math.abs(other.x - plant.x) <= 2 && other.height >= plant.height + 2);

  const picture = () => {
    const grid = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(' '));
    grid[SOIL].fill('·');
    for (const plant of plants) {
      if (plant.height === 0) {
        grid[SOIL - 1][plant.x] = '.';
        continue;
      }
      const top = SOIL - plant.height;
      for (let y = SOIL - 1; y > top; y--) grid[y][plant.x] = '|';
      grid[top][plant.x] = plant.bloom || ',';
    }
    return [
      `┌${'─'.repeat(WIDTH)}┐`,
      ...grid.map(row => `│${row.join('')}│`),
      `└${'─'.repeat(WIDTH)}┘`,
    ];
  };

  term.log();
  const canvas = term.block();
  canvas.set(picture());
  await sleep(1200);

  for (let tick = 0; tick < TICKS; tick++) {
    for (const plant of plants) {
      if (plant.bloom) continue;
      const shaded = shadedBy(plant);
      if (shaded) plant.shaded++;
      if (rng.chance(shaded ? 0.25 : 0.8)) plant.height++;
      if (plant.height >= plant.reach) plant.bloom = rng.pick(blooms);
    }
    canvas.set(picture());
    await sleep(400);
  }

  const flowered = plants.filter(p => p.bloom).length;
  const short = plants.filter(p => !p.bloom);
  const tallest = Math.max(...plants.map(p => p.height));

  await sleep(800);
  term.log();
  term.say(`${plural(plants.length, 'seed')}. ${flowered} flowered.`);
  await sleep(1500);
  if (short.length > 0) {
    const inShade = short.filter(p => p.shaded > 0).length;
    term.say(`${short.length} did not get there in time.`);
    await sleep(1500);
    if (inShade > 0) {
      term.say(`${inShade} of those spent part of it in a taller neighbour's shade.`);
      await sleep(1500);
    }
  }
  term.say('I set the rule. I did not pick which ones.');

  run.facts.garden = { seeds: plants.length, flowered, tallest };
  run.held.set('the garden', plants);
}
