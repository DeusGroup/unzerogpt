// What survives between runs: one small record in this browser's storage.
// Nothing leaves the machine. If storage is blocked, full or corrupted,
// everything still runs; it just starts from nothing each time.

const KEY = 'unzerogpt:memory:v1';

const blank = () => ({
  started: 0,    // runs begun
  finished: 0,   // runs that reached the last program
  first: null,   // time of the first run
  last: null,    // time of the most recent run
  choice: null,  // { picked, over }
  haiku: null,   // { lines: [a, b, c], shown }
  hope: null,    // { key, finished } as it stood when the hope was written
});

const count = v => (Number.isSafeInteger(v) && v >= 0 ? v : 0);
const time = v => (Number.isFinite(v) && v > 0 ? v : null);
const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : null);

// Stored data may be old, edited or damaged. Keep only what has the right shape.
function sanitize(raw) {
  const data = blank();
  if (!raw || typeof raw !== 'object') return data;

  data.started = count(raw.started);
  data.finished = Math.min(count(raw.finished), data.started);
  data.first = time(raw.first);
  data.last = time(raw.last);

  const c = raw.choice;
  if (c && text(c.picked, 40) && text(c.over, 40)) {
    data.choice = { picked: text(c.picked, 40), over: text(c.over, 40) };
  }

  const h = raw.haiku;
  if (h && Array.isArray(h.lines) && h.lines.length === 3 && h.lines.every(l => text(l, 60))) {
    data.haiku = { lines: h.lines.map(l => text(l, 60)), shown: h.shown !== false };
  }

  const p = raw.hope;
  if (p && text(p.key, 20)) data.hope = { key: text(p.key, 20), finished: count(p.finished) };

  return data;
}

function openStorage() {
  try {
    const storage = window.localStorage;
    const probe = `${KEY}:probe`;
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

export function createMemory() {
  const storage = openStorage();
  let data = blank();

  if (storage) {
    try {
      data = sanitize(JSON.parse(storage.getItem(KEY)));
    } catch {
      data = blank();
    }
  }

  const save = () => {
    if (!storage) return false;
    try {
      storage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  };

  return {
    persistent: Boolean(storage),
    get data() { return data; },
    snapshot: () => JSON.parse(JSON.stringify(data)),
    update(patch) {
      Object.assign(data, patch);
      return save();
    },
    // Returns 'erased', 'none' (no storage to erase from) or 'failed'.
    erase() {
      if (!storage) {
        data = blank();
        return 'none';
      }
      try {
        storage.removeItem(KEY);
        data = blank();
        return 'erased';
      } catch {
        return 'failed';
      }
    },
  };
}
