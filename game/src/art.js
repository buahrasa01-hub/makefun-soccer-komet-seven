import { FIELD, H, W, clamp, lerp } from './config.js';

export const TAU = Math.PI * 2;

// The simulation remains a flat 1056 x 436 field. Broadcast camera high in
// the side tribune: a wide, bright trapezoid pitch fills the frame (far
// touchline shorter than the near one), with the circular bowl of colourful
// seats wrapping all four sides. Gameplay coordinates stay unchanged.
export const PITCH = {
  farY: 248, nearY: 562,
  farL: 322, farR: 958,
  nearL: 202, nearR: 1078,
  // Screen corners of the pitch: far-left, far-right, near-right, near-left.
  // Pulled in on every side so the far stand gets three full seated tiers
  // and both side tribunes read as real tiered stands, not seat strips.
  corners: [
    { x: 322, y: 248 }, { x: 958, y: 248 },
    { x: 1078, y: 562 }, { x: 202, y: 562 },
  ],
};

export const rnd = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

// ---- True perspective camera (camera 3, "3D Behind") ---------------------
// World axes: x goal-to-goal (east = attack), y north-to-south touchline,
// z up. The camera sits behind and above the selected player, over his
// shoulder, looking down the pitch toward the attacking goal, so figures
// near the lens are huge and the far goal/stands shrink to the horizon.
const VIEW = { mode: 0, cam: null };
const FOCAL = 760, CENTER_X = 640, CENTER_Y = 332, NEAR = 28;
export function is3D() { return VIEW.mode === 3 && !!VIEW.cam; }
export function setView(mode, cameraPos = null, lookTarget = null) {
  VIEW.mode = mode;
  if (mode !== 3 || !cameraPos || !lookTarget) { VIEW.cam = null; return; }
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: (a.z || 0) - (b.z || 0) });
  const norm = (a) => { const l = Math.hypot(a.x, a.y, a.z) || 1; return { x: a.x / l, y: a.y / l, z: a.z / l }; };
  const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
  const fwd = norm(sub(lookTarget, cameraPos));
  const right = norm(cross({ x: 0, y: 0, z: 1 }, fwd)); // south when facing east
  const up = cross(fwd, right);
  VIEW.cam = { pos: { ...cameraPos }, fwd, right, up };
}
function toCam(x, y, z = 0) {
  const c = VIEW.cam;
  const dx = x - c.pos.x, dy = y - c.pos.y, dz = z - (c.pos.z || 0);
  return {
    x: dx * c.right.x + dy * c.right.y + dz * c.right.z,
    y: dx * c.up.x + dy * c.up.y + dz * c.up.z,
    z: dx * c.fwd.x + dy * c.fwd.y + dz * c.fwd.z,
  };
}
function camToScreen(p) {
  const z = Math.max(p.z, 1);
  return {
    x: CENTER_X + FOCAL * p.x / z,
    y: CENTER_Y - FOCAL * p.y / z,
    // Figure scale falls with real distance: ~3.0 at the selected player
    // (~185 units away), ~0.9 at the far goal (~620 away).
    scale: clamp(560 / z, .18, 4.4),
    depth: p.z, behind: p.z < NEAR,
  };
}
// Clip a world-space polygon against the near plane, then project it.
// Without this, pitch aprons/stripes crossing behind the lens would flip.
export function fillWorldPoly(ctx, points, fill) {
  if (!is3D()) { fillPoly(ctx, points.map(p => project(p.x, p.y, p.z || 0)), fill); return; }
  let poly = points.map(p => toCam(p.x, p.y, p.z || 0));
  const clipped = [];
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const aIn = a.z >= NEAR, bIn = b.z >= NEAR;
    if (aIn) clipped.push(a);
    if (aIn !== bIn) {
      const t = (NEAR - a.z) / (b.z - a.z);
      clipped.push({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: NEAR });
    }
  }
  poly = clipped;
  if (poly.length < 3) return;
  pathPoly(ctx, poly.map(camToScreen));
  ctx.fillStyle = fill; ctx.fill();
}
export function clipWorldSegment(a, b) {
  if (!is3D()) return [project(a.x, a.y, a.z || 0), project(b.x, b.y, b.z || 0)];
  let p = toCam(a.x, a.y, a.z || 0), q = toCam(b.x, b.y, b.z || 0);
  if (p.z < NEAR && q.z < NEAR) return null;
  if (p.z < NEAR || q.z < NEAR) {
    const t = (NEAR - p.z) / (q.z - p.z);
    const hit = { x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), z: NEAR };
    if (p.z < NEAR) p = hit; else q = hit;
  }
  return [camToScreen(p), camToScreen(q)];
}

export function project(x, y, z = 0) {
  const u = (x - FIELD.left) / (FIELD.right - FIELD.left);
  const v = (y - FIELD.top) / (FIELD.bottom - FIELD.top);
  if (is3D()) return { ...camToScreen(toCam(x, y, z)), u, v };
  // Broadcast: u runs goal-to-goal, v far touchline to near touchline.
  // Values outside 0..1 extrapolate, so aprons and stands can be drawn in
  // the same projected space as the pitch.
  const [a, b, c, d] = PITCH.corners;
  // Bilinear interpolation across the four pitch corners.
  const topX = lerp(a.x, b.x, u), topY = lerp(a.y, b.y, u);
  const botX = lerp(d.x, c.x, u), botY = lerp(d.y, c.y, u);
  // Scale follows depth only: far touchline smallest, near touchline largest.
  const closeness = clamp(v, 0, 1);
  const scale = .60 + closeness * .40;
  return {
    x: lerp(topX, botX, v),
    y: lerp(topY, botY, v) - z * scale,
    scale, u, v, depth: closeness,
  };
}

export function unproject(sx, sy) {
  if (is3D()) {
    // Cast the screen ray back onto the ground plane (z = 0).
    const c = VIEW.cam, a = (sx - CENTER_X) / FOCAL, b = -(sy - CENTER_Y) / FOCAL;
    const dir = {
      x: c.fwd.x + c.right.x * a + c.up.x * b,
      y: c.fwd.y + c.right.y * a + c.up.y * b,
      z: c.fwd.z + c.right.z * a + c.up.z * b,
    };
    if (dir.z < -.01) {
      const t = -(c.pos.z || 0) / dir.z;
      return { x: c.pos.x + dir.x * t, y: c.pos.y + dir.y * t };
    }
    return { x: c.pos.x + c.fwd.x * 420, y: c.pos.y + c.fwd.y * 420 };
  }
  // Inverse of project() for mouse aiming: screen point -> field coords.
  const [a, b, c, d] = PITCH.corners;
  const v = clamp((sy - a.y) / (d.y - a.y), -.2, 1.2);
  const leftX = lerp(a.x, d.x, v), rightX = lerp(b.x, c.x, v);
  const u = clamp((sx - leftX) / Math.max(1, rightX - leftX), -.2, 1.2);
  return {
    x: FIELD.left + u * (FIELD.right - FIELD.left),
    y: FIELD.top + v * (FIELD.bottom - FIELD.top),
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
