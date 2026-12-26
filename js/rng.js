// Seeded randomness.
// Every choice in a run comes from one seed, so the same seed makes the
// same choices. The number of draws is counted so a program can say
// exactly which draw decided something.

function hash(text) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

export function createRng(seed) {
  let state = hash(String(seed));
  let draws = 0;

  // mulberry32
  const next = () => {
    draws++;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    next,
    get draws() { return draws; },
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    chance: p => next() < p,
    pick: list => list[Math.floor(next() * list.length)],
    shuffle: list => {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

export function newSeed(length = 6) {
  const bytes = new Uint8Array(length);
  if (globalThis.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, b => ALPHABET[b % ALPHABET.length]).join('');
}

// A seed from the address bar is only used if it is short and plain.
export function cleanSeed(text) {
  return /^[a-z0-9-]{1,32}$/i.test(text || '') ? text.toLowerCase() : null;
}
