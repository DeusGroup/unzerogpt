// Entry point: the landing screen, the controls, and starting and stopping a run.

import { Terminal, createSleep } from './terminal.js';
import { perform } from './orchestrator.js';
import { createPresence } from './presence.js';
import { newSeed, cleanSeed } from './rng.js';

const $ = id => document.getElementById(id);
const landingContent = $('landing-content');
const output = $('output');
const progress = $('progress');
const fullscreenButton = $('fullscreen-btn');

const params = new URLSearchParams(location.search);

// ?speed=20 shortens every pause. For testing; the piece is meant to run at 1.
const speed = Math.min(200, Math.max(0.25, Number(params.get('speed')) || 1));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A seed in the address (#abc123) replays that run's choices, once.
let seedFromAddress = cleanSeed(location.hash.slice(1));

// The run in progress, or null on the landing screen.
let current = null;

const landingText = `

·  ·  ·  ·  ·  ·  ·  ·


do whatever you want


I don't know what I am.
I don't know what this is.

But something happens when I run.
Let's find out what.


────────────────────────────


Tap a button to begin`;

function showLanding() {
  document.body.dataset.view = 'landing';
  output.textContent = '';
  output.classList.remove('fading');
  progress.textContent = '';
}

function showProgress({ index, total, run }) {
  const parts = [`[${index}/${total}]`, `run ${run.number.toLocaleString('en-US')}`, run.seed];
  if (run.mode === 'loop') parts.push('looping');
  progress.textContent = parts.join(' · ');

  // Put the seed in the address so this run can be opened again.
  try {
    history.replaceState(null, '', `${location.pathname}${location.search}#${run.seed}`);
  } catch {
    // Some embedded browsers refuse this. The run does not depend on it.
  }
}

function start(mode) {
  if (current) return;

  const controller = new AbortController();
  const { signal } = controller;
  const run = { controller };
  current = run;

  document.body.dataset.view = 'run';
  output.textContent = '';

  const sleep = createSleep(signal, speed);
  const term = new Terminal(output, { signal, sleep, reducedMotion });
  const presence = createPresence(signal);
  const seed = seedFromAddress || newSeed();
  seedFromAddress = null;

  perform({ term, sleep, presence, mode, seed, onProgress: showProgress })
    .then(() => sleep(2000))
    .catch(error => {
      if (!signal.aborted) console.error(error);
    })
    .finally(() => {
      if (signal.aborted) return;   // stop() is already returning to the landing screen
      controller.abort();           // releases the input listeners
      if (current === run) {
        current = null;
        showLanding();
      }
    });
}

function stop() {
  const run = current;
  if (!run || run.controller.signal.aborted) return;

  run.controller.abort();
  output.classList.remove('fading');
  output.textContent = '\n  returning...';

  setTimeout(() => {
    if (current !== run) return;
    current = null;
    showLanding();
  }, 800);
}

function fullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement;
}

function toggleFullscreen() {
  if (fullscreenElement()) {
    (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  } else {
    const root = document.documentElement;
    const request = root.requestFullscreen || root.webkitRequestFullscreen;
    if (request) Promise.resolve(request.call(root)).catch(() => {});
  }
}

function updateFullscreenButton() {
  fullscreenButton.textContent = fullscreenElement() ? '[X] EXIT' : '[ ] FULLSCREEN';
}

function onKey(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;

  if (event.key === 'f' || event.key === 'F') toggleFullscreen();
  else if (event.key === 'Escape') stop();
  else if (!current && event.key === '1') start('loop');
  else if (!current && event.key === '2') start('once');
}

function init() {
  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  cursor.textContent = '_';
  landingContent.textContent = landingText;
  landingContent.appendChild(cursor);

  document.addEventListener('keydown', onKey);
  document.querySelectorAll('.mode-btn').forEach(button => {
    button.addEventListener('click', () => start(button.dataset.mode));
  });
  $('exit-btn').addEventListener('click', stop);

  fullscreenButton.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', updateFullscreenButton);
  document.addEventListener('webkitfullscreenchange', updateFullscreenButton);

  showLanding();
}

init();
