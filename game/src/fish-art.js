// Fish drawn as species, not blobs: body shape, pattern, fins and eye all
// come from the species table, so a perch reads as a perch at a glance.

import { RARITY_COLOR } from './config.js';

/**
 * Draw one fish centred at (x, y), `size` px long, facing right unless flip.
 * `wiggle` bends the tail; `alpha` is for underwater shadows.
 */
export function drawFish(ctx, species, x, y, size, angle = 0, flip = false, wiggle = 0, alpha = 1) {
  const [body, belly, fin] = species.colors;
  const L = size, Hh = size * 0.42;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;

  // Tail, wagging with the swim cycle.
  const wag = Math.sin(wiggle) * L * 0.10;
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.34, 0);
  ctx.quadraticCurveTo(-L * 0.58, -Hh * 0.72 + wag, -L * 0.62, -Hh * 0.55 + wag);
  ctx.quadraticCurveTo(-L * 0.50, wag * 0.6, -L * 0.62, Hh * 0.55 + wag);
  ctx.quadraticCurveTo(-L * 0.58, Hh * 0.72 + wag, -L * 0.34, 0);
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -Hh * 0.34);
  ctx.quadraticCurveTo(0, -Hh * 0.86, L * 0.20, -Hh * 0.36);
  ctx.quadraticCurveTo(0, -Hh * 0.46, -L * 0.18, -Hh * 0.34);
  ctx.fill();

  // Body: pointed snout, deep shoulder, narrow wrist.
  const grad = ctx.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.34, -Hh * 0.52, L * 0.02, -Hh * 0.50);
  ctx.quadraticCurveTo(-L * 0.34, -Hh * 0.42, -L * 0.40, 0);
  ctx.quadraticCurveTo(-L * 0.34, Hh * 0.42, L * 0.02, Hh * 0.50);
  ctx.quadraticCurveTo(L * 0.34, Hh * 0.52, L * 0.52, 0);
  ctx.fill();

  // Pattern, clipped to the body.
  ctx.save();
  ctx.clip();
  if (species.pattern === 'stripes') {
    ctx.fillStyle = fin;
    ctx.globalAlpha = alpha * 0.55;
    for (let i = 0; i < 5; i += 1) {
      const bx = L * (0.26 - i * 0.15);
      ctx.beginPath();
      ctx.moveTo(bx, -Hh * 0.55);
      ctx.quadraticCurveTo(bx - L * 0.06, 0, bx, Hh * 0.55);
      ctx.lineTo(bx - L * 0.075, Hh * 0.55);
      ctx.quadraticCurveTo(bx - L * 0.13, 0, bx - L * 0.075, -Hh * 0.55);
      ctx.fill();
    }
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = fin;
    ctx.globalAlpha = alpha * 0.7;
    const spots = [[0.30, -0.18], [0.14, 0.10], [0.02, -0.26], [-0.10, 0.16], [-0.22, -0.12], [0.22, 0.24], [-0.28, 0.05]];
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.arc(L * sx, Hh * sy, L * 0.045, 0, 6.29);
      ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = fin;
    ctx.globalAlpha = alpha * 0.4;
    ctx.lineWidth = Math.max(1, L * 0.012);
    for (let row = 0; row < 3; row += 1) {
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.arc(L * (0.30 - i * 0.12) + (row % 2) * L * 0.05, Hh * (-0.24 + row * 0.24), L * 0.07, 0.3, 2.8);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'glow') {
    ctx.fillStyle = RARITY_COLOR[species.rarity];
    ctx.globalAlpha = alpha * 0.85;
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.arc(L * (0.34 - i * 0.11), Hh * (i % 2 ? 0.16 : -0.16), L * 0.028, 0, 6.29);
      ctx.fill();
    }
    ctx.globalAlpha = alpha * 0.30;
    ctx.fillRect(-L * 0.42, -Hh * 0.10, L * 0.94, Hh * 0.20);
  }
  ctx.restore();
  ctx.globalAlpha = alpha;

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.16, Hh * 0.16);
  ctx.quadraticCurveTo(L * 0.02, Hh * 0.52, -L * 0.08, Hh * 0.44);
  ctx.quadraticCurveTo(L * 0.04, Hh * 0.20, L * 0.16, Hh * 0.16);
  ctx.fill();
  ctx.strokeStyle = fin;
  ctx.lineWidth = Math.max(1.2, L * 0.016);
  ctx.beginPath();
  ctx.arc(L * 0.26, 0, Hh * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#14202a';
  ctx.beginPath(); ctx.arc(L * 0.36, -Hh * 0.14, Math.max(2, L * 0.035), 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.375, -Hh * 0.20, Math.max(1, L * 0.013), 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#14202a';
  ctx.lineWidth = Math.max(1.2, L * 0.014);
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.44, Hh * 0.10, L * 0.38, Hh * 0.08);
  ctx.stroke();
  ctx.restore();
}

/** A dark underwater silhouette of the same species shape. */
export function drawShadowFish(ctx, species, x, y, size, flip, wiggle) {
  drawFish(ctx, { ...species, colors: ['#0d2c3d', '#12384c', '#0a2434'], pattern: 'plain' },
    x, y, size, 0, flip, wiggle, 0.55);
}
