// Real input from whoever is in front of the screen.
// Programs subscribe to hear it. Nothing is recorded beyond a count,
// and nothing is sent anywhere.
//
// Kinds: 'key', 'tap', 'move' count as someone being there.
//        'away', 'back', 'resize' are heard but do not count.

export function createPresence(signal) {
  const subscribers = new Set();
  let total = 0;
  let lastX = null;
  let lastY = null;
  let lastMove = 0;

  // The key or tap that started the run is still being delivered when this
  // is created. Anything from before this moment is not about the run.
  const born = performance.now();
  const early = e => e.timeStamp <= born;

  const emit = (kind, counts) => {
    if (counts) total++;
    subscribers.forEach(fn => fn(kind));
  };

  const onKey = e => {
    if (early(e) || e.key === 'Escape' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    emit('key', true);
  };

  const onDown = e => {
    if (early(e) || (e.target && e.target.closest && e.target.closest('button'))) return;
    emit('tap', true);
  };

  // Browsers can fire pointer events when the page moves under a still
  // pointer. Only a real change of position counts, at most 3 times a second.
  const onMove = e => {
    const moved = lastX !== null && (Math.abs(e.screenX - lastX) > 2 || Math.abs(e.screenY - lastY) > 2);
    lastX = e.screenX;
    lastY = e.screenY;
    const now = performance.now();
    if (!moved || now - lastMove < 300) return;
    lastMove = now;
    emit('move', true);
  };

  const onVisibility = () => emit(document.hidden ? 'away' : 'back', false);
  const onResize = () => emit('resize', false);

  const bindings = [
    [window, 'keydown', onKey],
    [window, 'pointerdown', onDown],
    [window, 'pointermove', onMove],
    [window, 'resize', onResize],
    [document, 'visibilitychange', onVisibility],
  ];
  bindings.forEach(([target, type, fn]) => target.addEventListener(type, fn, { passive: true }));

  const dispose = () => {
    bindings.forEach(([target, type, fn]) => target.removeEventListener(type, fn));
    subscribers.clear();
  };
  if (signal) signal.addEventListener('abort', dispose, { once: true });

  return {
    get total() { return total; },
    subscribe(fn) {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
    dispose,
  };
}
