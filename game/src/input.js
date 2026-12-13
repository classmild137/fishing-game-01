// Keyboard and mouse, both first-class: SPACE (or hold the mouse) charges,
// casts, strikes and reels; number keys move spots; letters open the pages.

import { UPGRADES } from './config.js';
import { PHASE } from './world.js';

export function attachInput(canvas, world, toLogical) {
  let spaceHeld = false;
  let mouseHeld = false;

  function press() { world.press(); }
  function release() { world.release(); }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      if (!spaceHeld) { spaceHeld = true; press(); }
      return;
    }
    if (key === 'escape') { world.panel = null; return; }
    if (key === 'b') { world.togglePanel('shop'); return; }
    if (key === 'l' || key === 'tab') { event.preventDefault(); world.togglePanel('log'); return; }
    if (world.panel === 'shop') {
      if (key === 's') { world.sellCreel(); return; }
      const n = Number(key);
      if (n >= 1 && n <= UPGRADES.length) { world.buy(UPGRADES[n - 1].id); return; }
      return;
    }
    if (world.panel) return;
    if (['1', '2', '3', '4'].includes(key)) world.setSpot(Number(key) - 1);
    else if (key === 'q') world.setBait(0);
    else if (key === 'w') world.setBait(1);
    else if (key === 'e') world.setBait(2);
    else if (key === 'a' || key === 'arrowleft') {
      world.setSpot((world.spotIndex + 3) % 4);
    } else if (key === 'd' || key === 'arrowright') {
      world.setSpot((world.spotIndex + 1) % 4);
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      spaceHeld = false;
      if (!mouseHeld) release();
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    const zone = (world.clickZones ?? []).find(
      (z) => p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h);
    if (zone) { zone.action(); return; }
    mouseHeld = true;
    press();
  });
  window.addEventListener('pointerup', () => {
    if (mouseHeld) { mouseHeld = false; if (!spaceHeld) release(); }
  });
  // A click during the bite is a strike even if it began as a hold.
  canvas.addEventListener('click', () => {
    if (world.phase === PHASE.BITE) world.press();
  });
}
