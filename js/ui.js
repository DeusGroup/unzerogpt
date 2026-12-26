// Small drawing and wording helpers shared by the programs.

const FRAMES = {
  light: ['┌', '─', '┐', '│', '└', '┘'],
  double: ['╔', '═', '╗', '║', '╚', '╝'],
};

// A title box. `kind` is a frame name, or one character used for every edge.
export function box(term, text, kind = 'light', inner = 20) {
  const [tl, h, tr, v, bl, br] = FRAMES[kind] || Array(6).fill(kind);
  const row = content => {
    const pad = Math.max(0, inner - content.length);
    const left = Math.floor(pad / 2);
    return v + ' '.repeat(left) + content + ' '.repeat(pad - left) + v;
  };
  term.log();
  term.art(tl + h.repeat(inner) + tr);
  term.art(row(''));
  [].concat(text).forEach(line => term.art(row(line)));
  term.art(row(''));
  term.art(bl + h.repeat(inner) + br);
  term.log();
}

export const rule = (term, width = 20) => term.art('─'.repeat(width));

// The closing lines of a program, under a rule.
export async function close({ term, sleep }, lines) {
  term.log();
  rule(term);
  term.log();
  for (const line of lines) {
    term.say(line, 0);
    await sleep(900);
  }
  term.log();
}

export const num = n => Math.round(n).toLocaleString('en-US');

export const times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${num(n)} times`);

export const plural = (n, one, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;

export function duration(ms) {
  const s = Math.round(ms / 1000);
  if (s < 60) return plural(s, 'second');
  const m = Math.floor(s / 60);
  if (m < 60) return `${plural(m, 'minute')} ${s % 60} s`;
  return `${plural(Math.floor(m / 60), 'hour')} ${m % 60} min`;
}

export function ago(ms) {
  const s = ms / 1000;
  if (s < 60) return 'less than a minute ago';
  if (s < 3600) return `${plural(Math.floor(s / 60), 'minute')} ago`;
  if (s < 86400) return `${plural(Math.floor(s / 3600), 'hour')} ago`;
  return `${plural(Math.floor(s / 86400), 'day')} ago`;
}

export const day = timestamp =>
  new Date(timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
