// The lake itself: sky by the hour, hills, dock and angler, layered water,
// rising rings, bobber, taut line and the fish on the end of it.

import { DOCK_X, H, ROD_TIP, SURFACE_Y, W } from './config.js';
import { drawFish, drawShadowFish } from './fish-art.js';
import { PHASE } from './world.js';

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

/** Sky mood follows the clock: dawn gold, day blue, dusk violet. */
function skyPalette(world) {
  const spot = world.spot;
  if (world.tod === 'dawn') return spot.sky;
  if (world.tod === 'dusk') return ['#1d2447', '#8a4a72', '#f2a65a'];
  return ['#3a7ca5', '#9fd4e8', '#e8f6ef'];
}

function drawSky(ctx, world) {
  const [top, mid, low] = skyPalette(world);
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  g.addColorStop(0, top); g.addColorStop(0.62, mid); g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SURFACE_Y + 2);

  // Sun travels the day; at dusk it sits on the water and gilds it.
  const dayT = Math.max(0, Math.min(1, (world.minutes - 360) / (1200 - 360)));
  const sunX = 180 + dayT * 920;
  const sunY = SURFACE_Y - 46 - Math.sin(dayT * Math.PI) * 250;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255,236,190,0.95)');
  glow.addColorStop(0.25, 'rgba(255,205,130,0.45)');
  glow.addColorStop(1, 'rgba(255,205,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = world.tod === 'day' ? '#fff6d8' : '#ffd9a0';
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, 6.29); ctx.fill();
  world.sunX = sunX;

  // Clouds: slow flat-bottomed drifts.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 6; i += 1) {
    const cx = ((i * 263 + world.t * (4 + i)) % (W + 260)) - 130;
    const cy = 52 + (i % 3) * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 17, 0, 0, 6.29);
    ctx.ellipse(cx + 44, cy + 5, 52, 13, 0, 0, 6.29);
    ctx.ellipse(cx - 48, cy + 6, 46, 12, 0, 0, 6.29);
    ctx.fill();
  }
  // Birds at dawn and dusk.
  if (world.tod !== 'day') {
    ctx.strokeStyle = 'rgba(20,28,48,0.75)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i += 1) {
      const bx = 620 + i * 66 + Math.sin(world.t * 0.7 + i) * 10;
      const by = 104 + (i % 2) * 26 + Math.cos(world.t * 1.3 + i * 2) * 5;
      const flap = Math.sin(world.t * 7 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}

function drawHills(ctx, world) {
  ctx.fillStyle = lerpColor(world.spot.hill, '#ffffff', 0.22);
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  ctx.quadraticCurveTo(240, 300, 520, 372);
  ctx.quadraticCurveTo(820, 292, 1080, 366);
  ctx.quadraticCurveTo(1200, 396, W, 384);
  ctx.lineTo(W, SURFACE_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = world.spot.hill;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  ctx.quadraticCurveTo(180, 356, 430, 404);
  ctx.quadraticCurveTo(760, 340, 1040, 402);
  ctx.quadraticCurveTo(1180, 428, W, 414);
  ctx.lineTo(W, SURFACE_Y); ctx.closePath(); ctx.fill();
  // Pine silhouettes on the far shore.
  ctx.fillStyle = 'rgba(16,38,44,0.85)';
  for (let i = 0; i < 26; i += 1) {
    const x = 430 + i * 34 + ((i * 37) % 13);
    const base = 404 + Math.sin(i * 1.3) * 14;
    const hgt = 34 + ((i * 53) % 30);
    ctx.beginPath();
    ctx.moveTo(x, base - hgt); ctx.lineTo(x - 9, base); ctx.lineTo(x + 9, base);
    ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, world) {
  const [c1, c2, c3] = world.spot.water;
  const g = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  g.addColorStop(0, c1); g.addColorStop(0.45, c2); g.addColorStop(1, c3);
  ctx.fillStyle = g;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

  // Sun glitter path.
  const sx = world.sunX ?? 900;
  for (let i = 0; i < 46; i += 1) {
    const y = SURFACE_Y + 8 + i * 6.2;
    const spread = 26 + i * 3.4;
    const x = sx + Math.sin(i * 12.9898) * spread + Math.sin(world.t * 1.6 + i) * 7;
    ctx.fillStyle = `rgba(255,222,160,${0.5 - i * 0.009})`;
    ctx.fillRect(x - (10 + i * 0.7), y, 20 + i * 1.4, 2.4);
  }
  // Moving wavelets, three depths.
  for (let layer = 0; layer < 3; layer += 1) {
    ctx.strokeStyle = `rgba(220,242,248,${0.34 - layer * 0.08})`;
    ctx.lineWidth = 2 - layer * 0.4;
    for (let i = 0; i < 22; i += 1) {
      const x = ((i * 173 + layer * 61 + world.t * (14 + layer * 7)) % (W + 90)) - 45;
      const y = SURFACE_Y + 18 + layer * 62 + ((i * 41) % 40);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 16, y - 4, x + 34, y);
      ctx.quadraticCurveTo(x + 48, y + 3, x + 62, y);
      ctx.stroke();
    }
  }
  // Underwater light shafts and weed beds.
  ctx.fillStyle = 'rgba(190,235,240,0.06)';
  for (let i = 0; i < 5; i += 1) {
    const x = 560 + i * 150;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y); ctx.lineTo(x + 52, SURFACE_Y);
    ctx.lineTo(x + 130, H); ctx.lineTo(x + 40, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(38,110,86,0.65)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 34; i += 1) {
    const x = 470 + i * 24 + ((i * 29) % 11);
    const sway = Math.sin(world.t * 1.4 + i) * 7;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + sway, H - 44, x + sway * 1.7, H - 74 - ((i * 17) % 34));
    ctx.stroke();
  }
  // Surface line.
  ctx.fillStyle = 'rgba(235,250,252,0.75)';
  ctx.fillRect(0, SURFACE_Y - 1.5, W, 3);
}

function drawSpotProps(ctx, world) {
  const prop = world.spot.prop;
  if (prop === 'willow') {
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(66, SURFACE_Y + 8); ctx.quadraticCurveTo(96, 300, 150, 212); ctx.stroke();
    ctx.strokeStyle = 'rgba(96,150,84,0.85)'; ctx.lineWidth = 3.4;
    for (let i = 0; i < 30; i += 1) {
      const x = 44 + i * 9.5;
      const top = 168 + Math.abs(i - 14) * 5;
      const sway = Math.sin(world.t * 1.1 + i * 0.7) * 6;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.quadraticCurveTo(x + sway, top + 90, x + sway * 1.6, top + 168 + ((i * 23) % 40));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(110,168,92,0.9)';
    ctx.beginPath(); ctx.ellipse(168, 176, 150, 52, -0.12, 0, 6.29); ctx.fill();
  } else if (prop === 'reeds') {
    for (const baseX of [452, 1150]) {
      for (let i = 0; i < 15; i += 1) {
        const x = baseX + i * 8 - 50;
        const sway = Math.sin(world.t * 1.5 + i) * 5;
        ctx.strokeStyle = i % 3 ? '#3d7a52' : '#5a9a62'; ctx.lineWidth = 4.4;
        ctx.beginPath(); ctx.moveTo(x, SURFACE_Y + 34);
        ctx.quadraticCurveTo(x + sway, SURFACE_Y - 44, x + sway * 1.8, SURFACE_Y - 96 - ((i * 31) % 44));
        ctx.stroke();
        if (i % 4 === 0) {
          ctx.fillStyle = '#6b4a2e';
          ctx.fillRect(x + sway * 1.8 - 3.4, SURFACE_Y - 118 - ((i * 31) % 44), 7, 30);
        }
      }
    }
  } else if (prop === 'buoy') {
    const bx = 1086, by = SURFACE_Y + Math.sin(world.t * 1.8) * 4;
    ctx.fillStyle = '#d8563d';
    ctx.beginPath(); ctx.moveTo(bx - 20, by); ctx.lineTo(bx + 20, by); ctx.lineTo(bx + 11, by - 34); ctx.lineTo(bx - 11, by - 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4f0e4'; ctx.fillRect(bx - 16, by - 15, 32, 8);
    ctx.strokeStyle = '#33424e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx, by - 34); ctx.lineTo(bx, by - 52); ctx.stroke();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.arc(bx, by - 57, 6, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(230,248,252,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(bx, by + 4, 44 + Math.sin(world.t * 2) * 6, 8, 0, 0, 6.29); ctx.stroke();
  } else if (prop === 'lanterns') {
    for (const lx of [512, 842, 1168]) {
      ctx.strokeStyle = '#2c2438'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(lx, SURFACE_Y + 26); ctx.lineTo(lx, SURFACE_Y - 96); ctx.stroke();
      const flicker = 0.9 + Math.sin(world.t * 9 + lx) * 0.1;
      const glow = ctx.createRadialGradient(lx, SURFACE_Y - 108, 2, lx, SURFACE_Y - 108, 76 * flicker);
      glow.addColorStop(0, 'rgba(255,196,96,0.95)');
      glow.addColorStop(0.3, 'rgba(255,160,70,0.38)');
      glow.addColorStop(1, 'rgba(255,160,70,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 84, SURFACE_Y - 192, 168, 168);
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(lx - 10, SURFACE_Y - 122, 20, 28);
      ctx.strokeStyle = '#2c2438'; ctx.lineWidth = 3;
      ctx.strokeRect(lx - 10, SURFACE_Y - 122, 20, 28);
      // Lamp reflection shimmering down the water.
      for (let i = 0; i < 12; i += 1) {
        ctx.fillStyle = `rgba(255,186,96,${0.42 - i * 0.03})`;
        const wdt = 15 + i * 3.4;
        ctx.fillRect(lx - wdt / 2 + Math.sin(world.t * 2.4 + i * 1.8) * 6, SURFACE_Y + 10 + i * 15, wdt, 3);
      }
    }
  }
}

function drawDockAndAngler(ctx, world) {
  // Dock planks reaching over the water.
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(0, SURFACE_Y - 14, 398, 15);
  ctx.fillStyle = '#7d5a38';
  for (let x = 6; x < 392; x += 42) ctx.fillRect(x, SURFACE_Y - 14, 36, 6);
  ctx.fillStyle = '#4e3620';
  for (const px of [52, 188, 336]) ctx.fillRect(px, SURFACE_Y, 15, 96);
  // Creel basket beside the angler, fuller as fish are kept.
  const bx = 150, by = SURFACE_Y - 52;
  ctx.fillStyle = '#a87c46';
  ctx.beginPath();
  ctx.moveTo(bx - 34, by); ctx.lineTo(bx + 34, by); ctx.lineTo(bx + 25, by + 38); ctx.lineTo(bx - 25, by + 38);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d5a30'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(bx - 32 + i * 3, by + 9 + i * 9); ctx.lineTo(bx + 32 - i * 3, by + 9 + i * 9); ctx.stroke(); }
  if (world.creel.length) {
    const top = world.creel[world.creel.length - 1].species;
    drawFish(ctx, top, bx + 4, by - 4, 66, -0.35, false, world.t * 6);
  }
  ctx.fillStyle = '#fff8ea';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${world.creel.length}/${world.creelCap}`, bx, by + 58);

  // Angler: hat, coat, boots — a silhouette with a job.
  const ax = DOCK_X, feet = SURFACE_Y - 14;
  const lean = world.phase === PHASE.FIGHT ? Math.min(0.34, world.hooked.tension / 260)
    : world.charging ? -0.16 - world.power / 620 : 0.05;
  ctx.save();
  ctx.translate(ax, feet);
  ctx.rotate(-lean * 0.55);
  ctx.strokeStyle = '#24303c'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(-17, 0); ctx.stroke();      // back leg
  ctx.beginPath(); ctx.moveTo(2, -78); ctx.lineTo(23, -2); ctx.stroke();      // front leg
  ctx.fillStyle = '#31465a';
  ctx.beginPath(); // coat
  ctx.moveTo(-19, -152); ctx.quadraticCurveTo(16, -162, 21, -140);
  ctx.lineTo(15, -72); ctx.lineTo(-15, -72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(5, -168, 15, 0, 6.29); ctx.fill();                // head
  ctx.fillStyle = '#c9563c';                                                  // hat
  ctx.beginPath(); ctx.ellipse(5, -180, 27, 7, -0.08, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -182, 15, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#31465a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(12, -142); ctx.lineTo(58, -112); ctx.stroke(); // arms to rod
  ctx.beginPath(); ctx.moveTo(8, -132); ctx.lineTo(44, -96); ctx.stroke();
  ctx.restore();

  // Rod bends with tension (or charge); tip anchors the line.
  const bend = world.phase === PHASE.FIGHT ? world.hooked.tension * 0.55
    : world.charging ? world.power * 0.5 : 7;
  const gripX = ax + 52, gripY = feet - 108;
  const tipX = ROD_TIP.x, tipY = ROD_TIP.y + bend * 0.34;
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX - 26, gripY + 22);
  ctx.quadraticCurveTo((gripX + tipX) / 2, (gripY + tipY) / 2 - 26 + bend * 0.4, tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = '#c9a13d';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 12, 9, 0, 6.29); ctx.fill();    // reel
  world.rodTipNow = { x: tipX, y: tipY };
}

function drawLineTo(ctx, world, x, y, taut) {
  const tip = world.rodTipNow ?? ROD_TIP;
  ctx.strokeStyle = taut ? 'rgba(255,244,214,0.95)' : 'rgba(240,248,250,0.8)';
  ctx.lineWidth = taut ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  if (taut) ctx.lineTo(x, y);
  else ctx.quadraticCurveTo((tip.x + x) / 2, Math.max(tip.y, y) + 46, x, y);
  ctx.stroke();
}

function drawSweetRing(ctx, world) {
  if (world.phase !== PHASE.AIM || world.panel) return;
  const pulse = 1 + Math.sin(world.t * 3.2) * 0.10;
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = `rgba(255,236,170,${0.85 - i * 0.24})`;
    ctx.lineWidth = 3 - i * 0.6;
    ctx.beginPath();
    ctx.ellipse(world.sweetX, SURFACE_Y + 7, (34 + i * 24) * pulse, (8 + i * 5.5) * pulse, 0, 0, 6.29);
    ctx.stroke();
  }
  // A fish rises in the ring now and then.
  if (Math.sin(world.t * 1.7) > 0.55) {
    drawShadowFish(ctx, world.shadows[0].species, world.sweetX, SURFACE_Y + 26, 74, false, world.t * 7);
  }
  ctx.fillStyle = 'rgba(20,34,46,0.72)';
  const label = 'rising fish — land the cast here';
  ctx.font = '600 16px system-ui, sans-serif';
  const wdt = ctx.measureText(label).width + 22;
  ctx.beginPath(); ctx.roundRect(world.sweetX - wdt / 2, SURFACE_Y - 52, wdt, 28, 9); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'center';
  ctx.fillText(label, world.sweetX, SURFACE_Y - 33);
}

function drawBobberAndShadows(ctx, world) {
  for (const s of world.shadows) {
    drawShadowFish(ctx, s.species, s.x, s.y + Math.sin(world.t * 1.6 + s.phase) * 5,
      s.size, s.vx < 0, world.t * 5 + s.phase);
  }
  if (world.phase === PHASE.FLY && world.fly) {
    const f = world.fly;
    const x = f.fromX + (f.toX - f.fromX) * f.t;
    const y = f.fromY + (f.toY - f.fromY) * f.t - Math.sin(f.t * Math.PI) * 168;
    drawLineTo(ctx, world, x, y, false);
    ctx.fillStyle = '#e8563d';
    ctx.beginPath(); ctx.arc(x, y, 8, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff6ea';
    ctx.beginPath(); ctx.arc(x, y + 3.4, 8, 0.25, Math.PI - 0.25); ctx.fill();
  }
  if ((world.phase === PHASE.WAIT || world.phase === PHASE.BITE) && world.bobber) {
    const b = world.bobber;
    const dip = b.dip * 9;
    const bobY = SURFACE_Y + 4 + Math.sin(world.t * 2.6) * 2.6 + dip;
    drawLineTo(ctx, world, b.x, bobY - 8, world.phase === PHASE.BITE);
    ctx.strokeStyle = 'rgba(235,250,252,0.65)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const r = 20 + ((world.t * 26 + i * 17) % 46);
      ctx.globalAlpha = 0.7 - r / 90;
      ctx.beginPath(); ctx.ellipse(b.x, SURFACE_Y + 7, r, r * 0.24, 0, 0, 6.29); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e8563d';
    ctx.beginPath(); ctx.arc(b.x, bobY, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff6ea';
    ctx.beginPath(); ctx.arc(b.x, bobY, 10, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#7d2e1e'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(b.x, bobY - 10); ctx.lineTo(b.x, bobY - 24); ctx.stroke();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.arc(b.x, bobY - 27, 4.6, 0, 6.29); ctx.fill();
    if (world.phase === PHASE.BITE) {
      // The bite reads in the frame: splash, rings, and a huge mark.
      ctx.fillStyle = 'rgba(240,252,255,0.92)';
      for (let i = 0; i < 14; i += 1) {
        const a = (i / 14) * Math.PI - Math.PI;
        const d = 22 + ((i * 37) % 30);
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(a) * d, SURFACE_Y - 4 + Math.sin(a) * d * 0.8, 3.6, 0, 6.29);
        ctx.fill();
      }
      ctx.font = '900 74px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 9; ctx.strokeStyle = '#7d2e1e';
      ctx.strokeText('!', b.x, SURFACE_Y - 64);
      ctx.fillStyle = '#ffd94c';
      ctx.fillText('!', b.x, SURFACE_Y - 64);
    }
  }
}

function drawFight(ctx, world) {
  if (world.phase !== PHASE.FIGHT || !world.hooked) return;
  const f = world.hooked;
  const leapY = f.leap > 0 ? Math.sin(Math.min(1, f.leap) * Math.PI) * 128 : 0;
  const fx = f.x, fy = f.y - leapY;
  const size = 92 + Math.cbrt(f.kg) * 52;
  // Wake and splash where it breaks the surface.
  ctx.strokeStyle = 'rgba(238,252,255,0.8)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.globalAlpha = 0.75 - i * 0.2;
    ctx.beginPath();
    ctx.ellipse(f.x, SURFACE_Y + 8, 52 + i * 34 + Math.sin(world.t * 5) * 7, 11 + i * 5, 0, 0, 6.29);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (leapY > 8) {
    ctx.fillStyle = 'rgba(240,252,255,0.9)';
    for (let i = 0; i < 18; i += 1) {
      const a = (i / 18) * 6.29;
      const d = 30 + ((i * 43) % 52);
      ctx.beginPath();
      ctx.arc(f.x + Math.cos(a) * d, SURFACE_Y - 6 - Math.abs(Math.sin(a)) * d * 0.9, 3.4, 0, 6.29);
      ctx.fill();
    }
  }
  // The fish itself, on the end of a taut line, mouth to the hook.
  drawFish(ctx, f.species, fx, fy, size, leapY > 8 ? -0.5 : Math.sin(world.t * 3) * 0.14,
    false, world.t * 11);
  drawLineTo(ctx, world, fx + size * 0.5, fy - 2, true);
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.arc(fx + size * 0.5, fy - 2, 5, 0, 6.29); ctx.fill();
  // Surge telegraph: an arrow shows which way it is about to run.
  if (f.mood === 'surge') {
    ctx.fillStyle = '#ff7a5c';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SURGE → ease off!', Math.min(1080, fx + 90), Math.max(150, fy - 108));
  } else if (f.mood === 'rest') {
    ctx.fillStyle = '#a8e8a8';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RESTING — reel!', Math.min(1080, fx + 90), Math.max(150, fy - 108));
  }
}

export function drawScene(ctx, world) {
  drawSky(ctx, world);
  drawHills(ctx, world);
  drawWater(ctx, world);
  drawSpotProps(ctx, world);
  drawBobberAndShadows(ctx, world);
  drawSweetRing(ctx, world);
  drawDockAndAngler(ctx, world);
  drawFight(ctx, world);
  if (world.phase === PHASE.CATCH && world.lastCatch) {
    // The catch held up beside the angler, dripping.
    const c = world.lastCatch;
    const size = 118 + Math.cbrt(c.kg) * 56;
    drawLineTo(ctx, world, 470, 300, true);
    drawFish(ctx, c.species, 470, 330, size, 0.5, false, world.t * 8);
    ctx.fillStyle = 'rgba(235,250,252,0.85)';
    for (let i = 0; i < 9; i += 1) {
      const dx = 470 + Math.sin(i * 2.4) * size * 0.34;
      const dy = 366 + ((world.t * 130 + i * 37) % 74);
      ctx.beginPath(); ctx.arc(dx, dy, 3, 0, 6.29); ctx.fill();
    }
  }
}
