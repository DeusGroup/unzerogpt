// The screen the programs write to.
//
// Each line is its own element, so a screen reader hears new lines as they
// arrive. Animation frames are hidden from screen readers; only settled
// text is announced.
//
// Two kinds of line. Sentences use the page font. Drawings ("art": boxes,
// grids, anything whose columns must line up) use the system monospace font,
// because the page font has no box-drawing characters and mixing the two in
// one drawing breaks its alignment.
//
// A terminal belongs to one run. Once that run is stopped, every method
// does nothing, so a stopped run can never write over the next one.

export class Terminal {
  constructor(element, { signal, sleep, reducedMotion = false } = {}) {
    this.el = element;
    this.signal = signal;
    this.sleep = sleep;
    this.reducedMotion = reducedMotion;
    this.liveNode = null;
    this.said = [];   // prose lines of the current run, in order
    this.count = 0;   // lines printed in the current run
  }

  get stopped() {
    return Boolean(this.signal && this.signal.aborted);
  }

  _append(text, { hidden = false, art = false } = {}) {
    const node = document.createElement('div');
    node.textContent = text;
    if (hidden) node.setAttribute('aria-hidden', 'true');
    if (art) node.className = 'art';
    this.el.appendChild(node);
    this._scroll();
    return node;
  }

  _scroll() {
    const page = document.scrollingElement;
    if (page) page.scrollTop = page.scrollHeight;
  }

  // A plain line in the page font.
  log(text = '') {
    if (this.stopped) return null;
    this.liveNode = null;
    this.count++;
    return this._append(text);
  }

  // One line of a drawing. Hidden from screen readers: it is a picture.
  art(text) {
    if (this.stopped) return null;
    this.liveNode = null;
    this.count++;
    return this._append(text, { hidden: true, art: true });
  }

  // A sentence. Indented with padding so a wrapped line stays aligned,
  // and remembered so later programs can use what was said.
  say(text, indent = 2, { hang = 0, record = true } = {}) {
    const node = this.log(text);
    if (!node) return;
    node.style.paddingLeft = `${indent + hang}ch`;
    if (hang) node.style.textIndent = `-${hang}ch`;
    if (record && text.trim()) {
      this.said.push(text);
      if (this.said.length > 400) this.said.shift();
    }
  }

  // One line that is redrawn in place, for animation.
  live(text, { art = false } = {}) {
    if (this.stopped) return;
    if (!this.liveNode) this.liveNode = this._append('', { hidden: true, art });
    this.liveNode.textContent = text;
    this._scroll();
  }

  // End an animation. With text, the animated line is replaced by a real one.
  settle(text) {
    if (this.stopped) return;
    const art = Boolean(this.liveNode && this.liveNode.className === 'art');
    if (text !== undefined && this.liveNode) this.liveNode.remove();
    this.liveNode = null;
    if (text === undefined) return;
    if (art) this.art(text);
    else this.log(text);
  }

  // End an animation and remove its line.
  drop() {
    if (this.stopped) return;
    if (this.liveNode) this.liveNode.remove();
    this.liveNode = null;
  }

  // A block of lines that is redrawn in place, for grids.
  block() {
    if (this.stopped) return { set() {} };
    this.liveNode = null;
    const node = this._append('', { hidden: true, art: true });
    return {
      set: lines => {
        if (this.stopped || !node.isConnected) return;
        node.textContent = lines.join('\n');
        this._scroll();
      },
    };
  }

  // A blinking cursor drawn by the browser, not by a timer of ours.
  cursor(indent = 2) {
    if (this.stopped) return () => {};
    this.liveNode = null;
    const node = this._append('_', { hidden: true });
    node.className = 'cursor';
    node.style.paddingLeft = `${indent}ch`;
    return () => node.remove();
  }

  clear() {
    if (this.stopped) return;
    this.el.textContent = '';
    this.liveNode = null;
  }

  async fadeOut() {
    if (this.stopped) return;
    this.el.classList.add('fading');
    await this.sleep(this.reducedMotion ? 0 : 400);
  }

  fadeIn() {
    if (this.stopped) return;
    this.el.classList.remove('fading');
  }

  async fadeClear() {
    await this.fadeOut();
    this.clear();
    this.fadeIn();
  }
}

// A sleep that ends early, with an error, when the run is stopped.
// That error unwinds whatever program was waiting, so stopping is immediate.
// `speed` shortens every wait (used for testing: ?speed=20).
export function createSleep(signal, speed = 1) {
  const sleep = ms => new Promise((resolve, reject) => {
    if (signal && signal.aborted) {
      reject(signal.reason);
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      if (signal) signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms / speed);
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
  });
  sleep.speed = speed;
  return sleep;
}
