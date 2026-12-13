// Duskwater Ledger — boot, fixed-step loop, and the status line.
// The game is plain canvas: no library, no network, works from file://.

import { H, W } from './config.js';
import { attachInput } from './input.js';
import { drawInterface } from './panels.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';
import { PHASE, World } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const world = new World(seed);
const shot = params.get('shot');
if (shot) stageShot(shot, world);

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale * window.devicePixelRatio);
  canvas.height = Math.round(H * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
attachInput(canvas, world, toLogical);

const PHASE_WORDS = {
  [PHASE.TITLE]: 'Title screen. Press space to fish.',
  [PHASE.AIM]: 'Aim the cast at the rising ring.',
  [PHASE.FLY]: 'The cast is flying.',
  [PHASE.WAIT]: 'Waiting for a bite.',
  [PHASE.BITE]: 'Bite! Strike now.',
  [PHASE.FIGHT]: 'Fighting the fish. Reel, but ease off surges.',
  [PHASE.CATCH]: 'Catch counted in the creel.',
  [PHASE.DAYEND]: 'The day is done; the ledger is closed.',
};
let lastStatus = '';
function announce() {
  const text = `${PHASE_WORDS[world.phase] ?? ''} Day ${world.day}, ${world.spot.name}, `
    + `${world.creel.length} fish in the creel, ${world.coins} coins.`;
  if (text !== lastStatus) { lastStatus = text; status.textContent = text; }
}

let last = performance.now();
let accumulator = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  accumulator += dt;
  const stepDt = 1 / 60;
  while (accumulator >= stepDt) {
    // Screenshot scenes hold their staged moment; only the water keeps moving.
    if (shot) world.t += stepDt;
    else world.step(stepDt);
    accumulator -= stepDt;
  }
  const sx = canvas.width / W;
  ctx.setTransform(sx, 0, 0, sx, 0, 0);
  drawScene(ctx, world);
  drawInterface(ctx, world);
  announce();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A handle for local play-testing in the console; harmless in play.
window.duskwater = world;
