// Interface that stays out of the water: a slim top ledger bar, spot and
// bait tabs along the dock, and panels for the catch card, shop and log —
// the pages that show what the day was worth.

import { BAITS, RARITY_COLOR, SPECIES, SPOTS, UPGRADES, clockText } from './config.js';
import { drawFish } from './fish-art.js';
import { PHASE } from './world.js';

const INK = '#f4ecd9';
const PANEL = 'rgba(16,30,42,0.97)';
const GOLD = '#f2c94c';

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = 'rgba(242,201,76,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
  if (title) {
    ctx.fillStyle = GOLD;
    ctx.font = '800 27px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 26, y + 42);
  }
}

function topBar(ctx, world) {
  ctx.fillStyle = 'rgba(12,24,36,0.86)';
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = GOLD;
  ctx.font = '800 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Duskwater Ledger', 20, 38);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = INK;
  const items = [
    `Day ${world.day} · ${clockText(world.minutes)} ${world.tod}`,
    `Coins ${world.coins}`,
    `Creel ${world.creel.length}/${world.creelCap} · ${world.creelValue}c`,
    `Today ${world.dayCaught} fish · ${world.dayValue}c`,
    `Species ${world.discovered.size}/${SPECIES.length}`,
  ];
  let x = 288;
  for (const item of items) {
    ctx.fillText(item, x, 38);
    x += ctx.measureText(item).width + 34;
  }
  // Day progress: dawn to dusk in one thin rule.
  const t = Math.max(0, Math.min(1, (world.minutes - 360) / 840));
  ctx.fillStyle = 'rgba(244,236,217,0.25)';
  ctx.fillRect(20, 50, 1240, 4);
  ctx.fillStyle = GOLD;
  ctx.fillRect(20, 50, 1240 * t, 4);
}

function tabs(ctx, world) {
  // Spot tabs (keys 1-4) and bait tabs (Q/W/E), clickable.
  world.clickZones = [];
  ctx.font = '700 18px system-ui, sans-serif';
  SPOTS.forEach((spot, i) => {
    const x = 18 + i * 196, y = 664, w = 186, h = 42;
    const active = i === world.spotIndex;
    ctx.fillStyle = active ? 'rgba(242,201,76,0.94)' : 'rgba(12,24,36,0.82)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 11); ctx.fill();
    ctx.fillStyle = active ? '#2c2110' : INK;
    ctx.textAlign = 'center';
    ctx.fillText(`${spot.key} ${spot.name}${spot.bestAt === world.tod ? ' ★' : ''}`, x + w / 2, y + 28);
    world.clickZones.push({ x, y, w, h, action: () => world.setSpot(i) });
  });
  BAITS.forEach((bait, i) => {
    const x = 818 + i * 150, y = 664, w = 142, h = 42;
    const active = i === world.baitIndex;
    ctx.fillStyle = active ? 'rgba(125,216,160,0.94)' : 'rgba(12,24,36,0.82)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 11); ctx.fill();
    ctx.fillStyle = active ? '#12301e' : INK;
    ctx.textAlign = 'center';
    ctx.fillText(`${bait.key} ${bait.name.split(' ')[1] ?? bait.name}`, x + w / 2, y + 28);
    world.clickZones.push({ x, y, w, h, action: () => world.setBait(i) });
  });
}

function prompt(ctx, world) {
  let text = '';
  if (world.phase === PHASE.AIM) {
    text = world.charging
      ? 'Release SPACE / mouse to cast — land on the golden ring, mind the wind'
      : `Hold SPACE (or mouse) to charge the cast · wind ${world.wind > 0 ? '→' : world.wind < 0 ? '←' : 'calm'} ${Math.abs(world.wind) || ''} · B shop · L log`;
  } else if (world.phase === PHASE.WAIT) text = 'Wait… a nibble twitches, a bite drowns the bobber. Strike only on the bite.';
  else if (world.phase === PHASE.BITE) text = 'BITE! Strike now!';
  else if (world.phase === PHASE.FIGHT) text = 'Hold SPACE / mouse to reel · release through surges · keep tension in the green';
  else if (world.phase === PHASE.CATCH) text = 'Counted in the creel. Press SPACE to cast again · B shop · L log';
  if (!text) return;
  ctx.font = '700 20px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(12,24,36,0.86)';
  ctx.beginPath(); ctx.roundRect(640 - w / 2, 612, w, 40, 12); ctx.fill();
  ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText(text, 640, 639);
  if (world.message && world.messageT > 0) {
    ctx.font = '600 19px system-ui, sans-serif';
    const mw = ctx.measureText(world.message).width + 32;
    ctx.fillStyle = 'rgba(58,42,18,0.90)';
    ctx.beginPath(); ctx.roundRect(640 - mw / 2, 566, mw, 36, 11); ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(world.message, 640, 590);
  }
}

function powerMeter(ctx, world) {
  if (world.phase !== PHASE.AIM) return;
  const x = 452, y = 96, w = 376, h = 26;
  ctx.fillStyle = 'rgba(12,24,36,0.86)';
  ctx.beginPath(); ctx.roundRect(x - 14, y - 34, w + 28, h + 58, 13); ctx.fill();
  ctx.fillStyle = INK; ctx.font = '800 18px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`CAST POWER  ·  wind ${world.wind > 0 ? 'pushes →' : world.wind < 0 ? 'pushes ←' : 'calm'} ${Math.abs(world.wind) || ''}`, x, y - 10);
  // The sweet band: power that lands on the ring, wind included.
  const need = ((world.sweetX - world.wind - 482) / world.castRange) * 100;
  ctx.fillStyle = 'rgba(244,236,217,0.22)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(125,216,125,0.85)';
  ctx.fillRect(x + (Math.max(0, need - 4) / 100) * w, y, (8 / 100) * w, h);
  ctx.fillStyle = GOLD;
  ctx.fillRect(x, y, (world.power / 100) * w, h);
  ctx.fillStyle = '#fff8ea';
  ctx.fillRect(x + (world.power / 100) * w - 2, y - 4, 4, h + 8);
}

function tensionMeter(ctx, world) {
  if (world.phase !== PHASE.FIGHT || !world.hooked) return;
  const f = world.hooked;
  const x = 392, y = 92, w = 496, h = 30;
  ctx.fillStyle = 'rgba(12,24,36,0.88)';
  ctx.beginPath(); ctx.roundRect(x - 16, y - 40, w + 32, h + 92, 14); ctx.fill();
  ctx.fillStyle = INK; ctx.font = '800 19px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`LINE TENSION — ${f.species.name} · ${f.kg.toFixed(1)} kg`, x, y - 14);
  ctx.fillStyle = 'rgba(244,236,217,0.20)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(125,216,125,0.55)'; ctx.fillRect(x + w * 0.18, y, w * 0.52, h); // green
  ctx.fillStyle = 'rgba(242,201,76,0.65)'; ctx.fillRect(x + w * 0.70, y, w * 0.18, h);  // amber
  ctx.fillStyle = 'rgba(232,86,61,0.75)'; ctx.fillRect(x + w * 0.88, y, w * 0.12, h);   // snap
  const t = Math.min(1, f.tension / 100);
  ctx.fillStyle = f.tension > 88 ? '#ff5c3d' : f.tension > 70 ? GOLD : '#7dd87d';
  ctx.fillRect(x, y, w * t, h);
  ctx.fillStyle = '#fff8ea';
  ctx.fillRect(x + w * t - 2.5, y - 5, 5, h + 10);
  // Distance-to-dock bar under it: the catch, counted down.
  ctx.font = '700 17px system-ui, sans-serif'; ctx.fillStyle = INK;
  ctx.fillText('DISTANCE TO DOCK', x, y + h + 24);
  ctx.fillStyle = 'rgba(244,236,217,0.20)'; ctx.fillRect(x + 196, y + h + 8, w - 196, 15);
  ctx.fillStyle = '#5ab0e8';
  ctx.fillRect(x + 196, y + h + 8, (w - 196) * Math.max(0, Math.min(1, f.distance / 100)), 15);
}

function titleScreen(ctx, world) {
  ctx.fillStyle = 'rgba(10,20,32,0.42)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 316, 118, 648, 452, null);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '800 62px Georgia, serif';
  ctx.fillText('Duskwater Ledger', 640, 206);
  ctx.fillStyle = INK;
  ctx.font = 'italic 600 23px Georgia, serif';
  ctx.fillText('One lake, four spots, dawn to dusk — every fish counted.', 640, 244);
  ctx.font = '600 21px system-ui, sans-serif';
  const lines = [
    'Hold SPACE to charge, release to land on the rising ring.',
    'A nibble twitches. A bite drowns the bobber — strike then.',
    'Reel through the rests, ease off through the surges.',
    'Sell the creel, upgrade the gear, fill the species log.',
    '',
    '1–4 spots · Q/W/E bait · B shop · L log · mouse works too',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 302 + i * 36));
  const pulse = 0.75 + Math.sin(world.t * 4) * 0.25;
  ctx.fillStyle = `rgba(242,201,76,${pulse})`;
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('Press SPACE or click to fish', 640, 540);
}

function catchCard(ctx, world) {
  if (world.phase !== PHASE.CATCH || !world.lastCatch) return;
  const c = world.lastCatch;
  const x = 742, y = 128, w = 470, h = 356;
  panel(ctx, x, y, w, h, 'Catch counted ✓');
  drawFish(ctx, c.species, x + w / 2, y + 128, 250, 0, false, world.t * 7);
  ctx.textAlign = 'center';
  ctx.fillStyle = RARITY_COLOR[c.species.rarity];
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(`${c.species.rarity.toUpperCase()}${c.isNew ? ' · NEW SPECIES!' : ''}`, x + w / 2, y + 196);
  ctx.fillStyle = INK;
  ctx.font = '800 38px Georgia, serif';
  ctx.fillText(c.species.name, x + w / 2, y + 238);
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(`${c.kg.toFixed(2)} kg · ${c.lengthCm} cm · worth ${c.value} coins`, x + w / 2, y + 276);
  ctx.font = 'italic 600 20px Georgia, serif';
  ctx.fillStyle = '#c9d8e2';
  ctx.fillText(c.species.note, x + w / 2, y + 308);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(`Creel ${world.creel.length}/${world.creelCap} · today ${world.dayCaught} fish, ${world.dayValue}c`, x + w / 2, y + 340);
}

function shopPanel(ctx, world) {
  if (world.panel !== 'shop') return;
  const x = 252, y = 84, w = 776, h = 540;
  panel(ctx, x, y, w, h, 'Tackle Shop — what the day was worth');
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '700 23px system-ui, sans-serif';
  ctx.fillText(`Coins ${world.coins}   ·   Creel ${world.creel.length}/${world.creelCap} fish worth ${world.creelValue}c`, x + 26, y + 84);
  // Sell button.
  const sell = { x: x + w - 252, y: y + 56, w: 224, h: 46 };
  ctx.fillStyle = world.creel.length ? '#7dd87d' : 'rgba(244,236,217,0.25)';
  ctx.beginPath(); ctx.roundRect(sell.x, sell.y, sell.w, sell.h, 12); ctx.fill();
  ctx.fillStyle = '#12301e'; ctx.textAlign = 'center';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillText(`SELL ALL · ${world.creelValue}c (S)`, sell.x + sell.w / 2, sell.y + 31);
  world.clickZones.push({ ...sell, action: () => world.sellCreel() });
  // Today's creel, itemised — the day in fish.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c9d8e2';
  ctx.font = '600 19px system-ui, sans-serif';
  const creelLine = world.creel.length
    ? world.creel.map((f) => `${f.species.name.split(' ')[1] ?? f.species.name} ${f.kg.toFixed(1)}kg`).join(' · ')
    : 'Creel empty — go and fill it.';
  ctx.fillText(`In the creel: ${creelLine}`, x + 26, y + 122);
  UPGRADES.forEach((up, i) => {
    const ry = y + 148 + i * 68;
    const level = world.gear[up.id];
    const maxed = level >= up.max;
    const cost = maxed ? null : up.costs[level];
    ctx.fillStyle = 'rgba(244,236,217,0.07)';
    ctx.beginPath(); ctx.roundRect(x + 22, ry, w - 44, 58, 12); ctx.fill();
    ctx.fillStyle = INK; ctx.textAlign = 'left';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${up.name}`, x + 40, ry + 27);
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillStyle = '#c9d8e2';
    ctx.fillText(up.blurb, x + 40, ry + 50);
    // Level pips.
    for (let p = 0; p < up.max; p += 1) {
      ctx.fillStyle = p < level ? GOLD : 'rgba(244,236,217,0.25)';
      ctx.beginPath(); ctx.arc(x + 452 + p * 26, ry + 29, 9, 0, 6.29); ctx.fill();
    }
    const btn = { x: x + w - 196, y: ry + 8, w: 158, h: 42 };
    ctx.fillStyle = maxed ? 'rgba(244,236,217,0.22)' : world.coins >= cost ? GOLD : 'rgba(232,86,61,0.55)';
    ctx.beginPath(); ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 11); ctx.fill();
    ctx.fillStyle = '#2c2110'; ctx.textAlign = 'center';
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.fillText(maxed ? 'BEST' : `BUY · ${cost}c`, btn.x + btn.w / 2, btn.y + 28);
    if (!maxed) world.clickZones.push({ ...btn, action: () => world.buy(up.id) });
  });
  ctx.fillStyle = '#c9d8e2';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Keys 1–5 buy · S sells the creel · B or Esc closes', x + w / 2, y + h - 18);
}

function logPanel(ctx, world) {
  if (world.panel !== 'log') return;
  const x = 212, y = 84, w = 856, h = 540;
  panel(ctx, x, y, w, h, `Fishing Log — Day ${world.day}, ${world.dayCaught} caught, ${world.dayValue}c of fish`);
  // Species grid: discovered in colour, the rest as silhouettes to chase.
  SPECIES.forEach((s, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const cx = x + 108 + col * 164, cy = y + 118 + row * 92;
    const found = world.discovered.has(s.id);
    ctx.fillStyle = 'rgba(244,236,217,0.06)';
    ctx.beginPath(); ctx.roundRect(cx - 76, cy - 42, 152, 84, 12); ctx.fill();
    if (found) drawFish(ctx, s, cx, cy - 8, 104, 0, false, world.t * 5 + i);
    else drawFish(ctx, { ...s, colors: ['#22384a', '#22384a', '#1a2c3c'], pattern: 'plain' }, cx, cy - 8, 104, 0, false, 0, 0.8);
    ctx.textAlign = 'center';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillStyle = found ? RARITY_COLOR[s.rarity] : '#7d93a5';
    ctx.fillText(found ? s.name : '???', cx, cy + 32);
  });
  // Recent catches, itemised with spot and hour.
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  ctx.font = '800 21px Georgia, serif';
  ctx.fillText('Recent catches', x + 26, y + 412);
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillStyle = INK;
  if (!world.log.length) ctx.fillText('Nothing yet — the first page is blank and waiting.', x + 26, y + 444);
  world.log.slice(0, 4).forEach((f, i) => {
    ctx.fillStyle = RARITY_COLOR[f.species.rarity];
    ctx.fillText(f.species.name, x + 26, y + 444 + i * 30);
    ctx.fillStyle = INK;
    ctx.fillText(`${f.kg.toFixed(2)} kg · ${f.lengthCm} cm · ${f.value}c · ${f.spot} at ${f.tod}${f.quality === 'perfect' ? ' · perfect cast' : ''}`,
      x + 252, y + 444 + i * 30);
  });
  ctx.fillStyle = '#c9d8e2';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('L or Esc closes the log', x + w / 2, y + h - 16);
}

function dayEndPanel(ctx, world) {
  if (world.phase !== PHASE.DAYEND) return;
  const x = 356, y = 128, w = 568, h = 420;
  panel(ctx, x, y, w, h, `Day ${world.day} — the ledger closes`);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '700 25px system-ui, sans-serif';
  const rows = [
    ['Fish caught', `${world.dayCaught}`],
    ['Worth of the day', `${world.dayValue} coins`],
    ['Still in creel', `${world.creel.length} fish · ${world.creelValue}c`],
    ['Coins in pocket', `${world.coins}`],
    ['Species discovered', `${world.discovered.size} of ${SPECIES.length}`],
    ['Best fish', world.bestToday ? `${world.bestToday.species.name}, ${world.bestToday.kg.toFixed(1)} kg` : '—'],
  ];
  rows.forEach(([label, value], i) => {
    ctx.fillStyle = '#c9d8e2';
    ctx.fillText(label, x + 44, y + 108 + i * 44);
    ctx.fillStyle = INK;
    ctx.textAlign = 'right';
    ctx.fillText(value, x + w - 44, y + 108 + i * 44);
    ctx.textAlign = 'left';
  });
  if (world.bestToday) drawFish(ctx, world.bestToday.species, x + w / 2, y + h - 74, 170, 0, false, world.t * 6);
  ctx.fillStyle = GOLD;
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press SPACE for tomorrow at dawn', x + w / 2, y + h - 22);
}

export function drawInterface(ctx, world) {
  world.clickZones = [];
  if (world.phase !== PHASE.TITLE) topBar(ctx, world);
  if (!world.panel) {
    powerMeter(ctx, world);
    tensionMeter(ctx, world);
  }
  if (world.phase !== PHASE.TITLE && world.phase !== PHASE.DAYEND) tabs(ctx, world);
  if (!world.panel) prompt(ctx, world);
  catchCard(ctx, world);
  shopPanel(ctx, world);
  logPanel(ctx, world);
  dayEndPanel(ctx, world);
  if (world.phase === PHASE.TITLE) titleScreen(ctx, world);
}
