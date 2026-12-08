import { FIELD, H, W, clamp, lerp } from './config.js';

export const TAU = Math.PI * 2;

// The simulation remains a flat 1056 x 436 field. This camera projects it into a
// broadcast-style trapezoid while every gameplay coordinate stays unchanged.
export const PITCH = {
  farY: 244, nearY: 674,
  farL: 252, farR: 1028,
  nearL: 38, nearR: 1242,
};

export const rnd = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

export function project(x, y, z = 0) {
  const u = clamp((x - FIELD.left) / (FIELD.right - FIELD.left), -.06, 1.06);
  const v = clamp((y - FIELD.top) / (FIELD.bottom - FIELD.top), -.04, 1.04);
  const depth = Math.pow(clamp(v, 0, 1), 1.08);
  const left = lerp(PITCH.farL, PITCH.nearL, depth);
  const right = lerp(PITCH.farR, PITCH.nearR, depth);
  const scale = .84 + depth * .68;
  return {
    x: left + clamp(u, 0, 1) * (right - left),
    y: lerp(PITCH.farY, PITCH.nearY, depth) - z * (.64 + depth * .36),
    scale, u, v, depth,
  };
}

export function pitchPoly(x0, x1, y0, y1) {
  return [project(x0, y0), project(x1, y0), project(x1, y1), project(x0, y1)];
}

export function pathPoly(ctx, points) {
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
}

export function fillPoly(ctx, points, fill) {
  pathPoly(ctx, points);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function rounded(ctx, x, y, w, h, r, fill, stroke = null, width = 1) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export function text(ctx, value, x, y, size = 16, color = '#fff', weight = 700, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Arial Narrow", Inter, system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function glow(ctx, x, y, radius, color, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, rgba(color, Math.min(1, alpha)));
  g.addColorStop(.42, rgba(color, alpha * .42));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function rgba(hex, alpha = 1) {
  const clean = String(hex).replace('#', '');
  const value = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(value, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

export function shade(hex, amount) {
  const clean = String(hex).replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
  const r = clamp(((n >> 16) & 255) + amount, 0, 255);
  const g = clamp(((n >> 8) & 255) + amount, 0, 255);
  const b = clamp((n & 255) + amount, 0, 255);
  return `rgb(${r},${g},${b})`;
}

export function shield(ctx, x, y, w, h, color, trim = '#fff1c6', label = '', options = {}) {
  const glowAlpha = options.glow ?? .28;
  ctx.save();
  ctx.shadowColor = rgba(color, glowAlpha);
  ctx.shadowBlur = options.blur ?? 14;
  ctx.beginPath();
  ctx.moveTo(x + w * .08, y);
  ctx.lineTo(x + w * .92, y);
  ctx.lineTo(x + w, y + h * .16);
  ctx.lineTo(x + w * .92, y + h * .64);
  ctx.quadraticCurveTo(x + w * .62, y + h * .91, x + w * .5, y + h);
  ctx.quadraticCurveTo(x + w * .38, y + h * .91, x + w * .08, y + h * .64);
  ctx.lineTo(x, y + h * .16);
  ctx.closePath();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, shade(color, 38));
  g.addColorStop(.52, color);
  g.addColorStop(1, shade(color, -54));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(1, w * .055);
  ctx.strokeStyle = rgba(trim, .88);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w * .16, y + h * .13);
  ctx.lineTo(x + w * .84, y + h * .13);
  ctx.lineTo(x + w * .84, y + h * .55);
  ctx.quadraticCurveTo(x + w * .63, y + h * .76, x + w * .5, y + h * .84);
  ctx.quadraticCurveTo(x + w * .37, y + h * .76, x + w * .16, y + h * .55);
  ctx.closePath();
  ctx.strokeStyle = rgba(trim, .34);
  ctx.lineWidth = 1;
  ctx.stroke();
  if (label) {
    text(ctx, label, x + w / 2, y + h * .38, Math.max(8, w * .26), trim, 900, 'center');
    ctx.fillStyle = rgba(trim, .7);
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * .58, Math.max(1.4, w * .045), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function drawConfetti(ctx, time, seed = 1, count = 90, area = { x: 0, y: 0, w: W, h: H }) {
  const colors = ['#ffd85e', '#ff765e', '#69dfc0', '#6ba8ff', '#f4f0dc', '#d48bff'];
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const speed = 18 + rnd(seed + i * 7) * 44;
    const drift = Math.sin(time * 2.2 + i * 1.7) * (9 + rnd(i + 3) * 18);
    const x = area.x + rnd(seed + i * 4.3) * area.w + drift;
    const y = area.y + ((rnd(seed + i * 2.9) * (area.h + 90) + time * speed) % (area.h + 90)) - 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * (1.2 + rnd(i) * 2.4) + i);
    ctx.fillStyle = rgba(colors[i % colors.length], .58 + rnd(i + 10) * .42);
    ctx.fillRect(-2.8, -1.4, 5.6, 2.8);
    ctx.restore();
  }
  ctx.restore();
}

export function star(ctx, x, y, outer, inner, points, color) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const a = -Math.PI / 2 + i * Math.PI / points;
    const r = i % 2 ? inner : outer;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
