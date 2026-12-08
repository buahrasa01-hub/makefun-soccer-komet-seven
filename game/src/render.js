// Celestial broadcast rendering for AURELIA — the floating Sky Palace final. Gameplay remains in flat field
// coordinates; every visual is projected through art.js so the sim never changes.
import { CLUBS, FIELD, FORMATIONS, H, VENUES, W, clamp, lerp } from './config.js';
import { SCENARIOS, DRILLS } from './challenges.js';
import { PITCH, TAU, clipWorldSegment, drawConfetti, fillPoly, fillWorldPoly, glow, is3D, pathPoly, pitchPoly, project, rgba, rnd, rounded, setView, shade, shield, star, text } from './art.js';
import { weatherNow, weatherNext } from './weather.js';
import { decreeNow } from './decree.js';
import { COMMENTARY_LINES } from './commentary.js';

export const SCREEN_TITLE = 'menu';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'end';

const HAIR = ['#17151a', '#3a261d', '#171b21', '#5b3b27', '#221a25', '#10141a', '#49301f'];
const SKIN = ['#c58b68', '#a86f52', '#e0aa80', '#8c5b42', '#d09972'];
const SPRAY = ['#ffffff', '#ffe06a', '#ff7a59', '#7fe7c4', '#83b8ff'];
function px(x, y, z = 0) { return project(x, y, z); }
function playerNumber(p) { return p.number || (p.keeper ? 1 : p.index + 1); }
function teamClub(state, team) { return CLUBS[team === 0 ? state.config.club : state.config.opponent]; }
function prettyTime(s) {
  const t = Math.floor(Math.min(s.time, s.matchSeconds) / s.matchSeconds * 5400);
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

function skyline(ctx, venue, time) {
  // AURELIA SKY PALACE: violet dawn, aurora ribbons, a ringed moon, floating
  // palace islands with waterfalls, and gold domes behind the terraces.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#071426'); sky.addColorStop(.5, '#0a1e38'); sky.addColorStop(1, '#071426');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 150; i += 1) {
    const x = rnd(i + 10) * W, y = rnd(i + 90) * 240;
    ctx.globalAlpha = .18 + rnd(i + 3) * .6; ctx.fillStyle = i % 7 ? '#fff6dd' : venue.glow;
    const r = i % 11 === 0 ? 2 : 1.2; ctx.fillRect(x, y, r, r);
  }
  ctx.globalAlpha = 1;
  // Aurora ribbons sweeping the dawn.
  for (let band = 0; band < 3; band += 1) {
    const cols = ['rgba(120,160,150,.07)', 'rgba(120,140,170,.06)', 'rgba(170,140,160,.05)'];
    ctx.beginPath();
    for (let x = -40; x <= W + 40; x += 40) {
      const y = 34 + band * 26 + Math.sin(x / 190 + time * .35 + band * 1.7) * 20 + x * .018;
      x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    for (let x = W + 40; x >= -40; x -= 40) {
      const y = 74 + band * 26 + Math.sin(x / 190 + time * .35 + band * 1.7) * 20 + x * .018;
      ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = cols[band]; ctx.fill();
  }
  // Ringed celestial moon, high centre behind the palace domes.
  glow(ctx, 640, 96, 160, '#e8e0cc', .16);
  const moon = ctx.createRadialGradient(618, 74, 8, 640, 96, 62);
  moon.addColorStop(0, '#e6e0d0'); moon.addColorStop(.7, '#cfc6ae'); moon.addColorStop(1, '#a89a80');
  ctx.fillStyle = moon; ctx.beginPath(); ctx.arc(640, 96, 54, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(210,200,175,.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 104, 104, 20, -.16, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(640, 104, 122, 24, -.16, 0, TAU); ctx.stroke();
  // Floating palace islands with waterfalls, drifting slowly.
  for (const [ix, iy, s, ph] of [[292, 92, .92, 0], [988, 92, .92, 2], [118, 150, .6, 4], [1162, 150, .6, 1]]) {
    const bob = Math.sin(time * .7 + ph) * 4;
    ctx.save(); ctx.translate(ix, iy + bob); ctx.scale(s, s);
    glow(ctx, 0, 6, 60, venue.glow, .12);
    // island rock
    const rock = ctx.createLinearGradient(0, 8, 0, 74);
    rock.addColorStop(0, '#5a4470'); rock.addColorStop(1, '#241536');
    ctx.fillStyle = rock; ctx.beginPath();
    ctx.moveTo(-58, 10); ctx.lineTo(58, 10); ctx.lineTo(30, 46); ctx.lineTo(6, 76); ctx.lineTo(-18, 48); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e8f6e'; ctx.beginPath(); ctx.ellipse(0, 9, 60, 10, 0, 0, TAU); ctx.fill();
    // palace: marble walls, gold dome, twin minarets
    ctx.fillStyle = '#f3e6cf'; ctx.fillRect(-30, -18, 60, 28);
    ctx.fillStyle = '#d9c49a'; for (let c = -2; c <= 2; c += 1) ctx.fillRect(c * 12 - 2, -18, 4, 28);
    const dome = ctx.createLinearGradient(-24, -52, 24, -16);
    dome.addColorStop(0, '#c9b98f'); dome.addColorStop(.55, '#a08a5c'); dome.addColorStop(1, '#6f5f3e');
    ctx.fillStyle = dome; ctx.beginPath(); ctx.arc(0, -18, 25, Math.PI, 0); ctx.quadraticCurveTo(10, -58, 0, -66); ctx.quadraticCurveTo(-10, -58, -25, -18); ctx.fill();
    star(ctx, 0, -72, 6, 2.6, 5, '#ffe9a8');
    for (const mx of [-44, 44]) {
      ctx.fillStyle = '#e8d7b8'; ctx.fillRect(mx - 5, -46, 10, 56);
      ctx.fillStyle = dome; ctx.beginPath(); ctx.moveTo(mx - 8, -46); ctx.lineTo(mx, -70); ctx.lineTo(mx + 8, -46); ctx.closePath(); ctx.fill();
      glow(ctx, mx, -30, 16, '#ffd98a', .8); ctx.fillStyle = '#fff3cf'; ctx.fillRect(mx - 2, -34, 4, 7);
    }
    for (let wx = -20; wx <= 20; wx += 13) { glow(ctx, wx, -4, 12, '#ffca71', .7); ctx.fillStyle = '#ffe9b8'; ctx.fillRect(wx - 2.5, -9, 5, 9); }
    // waterfall pouring off the island into the clouds
    const wf = ctx.createLinearGradient(0, 14, 0, 150);
    wf.addColorStop(0, 'rgba(190,235,255,.75)'); wf.addColorStop(1, 'rgba(190,235,255,0)');
    ctx.fillStyle = wf;
    ctx.beginPath(); ctx.moveTo(-7, 14); ctx.quadraticCurveTo(-11 + Math.sin(time * 2 + ph) * 3, 80, -5, 150); ctx.lineTo(7, 150); ctx.quadraticCurveTo(9, 80, 7, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Grand palace silhouette: domes + minarets along the horizon behind stands.
  for (let i = 0; i < 7; i += 1) {
    const x = 70 + i * 190, base = 252, domeR = 34 + rnd(i * 3) * 26;
    ctx.fillStyle = 'rgba(24,12,44,.92)';
    ctx.fillRect(x - domeR - 16, base - 58, (domeR + 16) * 2, 58);
    ctx.beginPath(); ctx.arc(x, base - 58, domeR, Math.PI, 0); ctx.quadraticCurveTo(x + 12, base - 58 - domeR - 22, x, base - 66 - domeR); ctx.quadraticCurveTo(x - 12, base - 58 - domeR - 22, x - domeR, base - 58); ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,110,.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, base - 58, domeR, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
    for (const mx of [x - domeR - 26, x + domeR + 26]) {
      ctx.fillStyle = 'rgba(24,12,44,.92)'; ctx.fillRect(mx - 4, base - 118, 8, 118);
      ctx.beginPath(); ctx.moveTo(mx - 8, base - 118); ctx.lineTo(mx, base - 146); ctx.lineTo(mx + 8, base - 118); ctx.closePath(); ctx.fill();
      glow(ctx, mx, base - 96, 15, '#ffd98a', .75); ctx.fillStyle = '#ffe9b8'; ctx.fillRect(mx - 2, base - 101, 4, 8);
    }
    for (let wy = 0; wy < 3; wy += 1) for (let wx = -2; wx <= 2; wx += 1) {
      if (rnd(i * 17 + wy * 5 + wx) > .42) { ctx.globalAlpha = .5 + rnd(wx + wy) * .5; ctx.fillStyle = '#ffd98a'; ctx.fillRect(x + wx * 20 - 2, base - 46 + wy * 15, 4, 7); }
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = 'rgba(10,5,24,.4)'; ctx.fillRect(0, 238, W, 24);
}

function floodlights(ctx, venue, time) {
  // Masts at the bowl corners, soft light only — no glare.
  const masts = [[-.2, .45], [1.2, .45], [1.05, -.3]];
  for (const [mu, mv] of masts) {
    const base = uv(mu, mv, 58);
    const topY = base.y - 104;
    ctx.fillStyle = '#141920'; ctx.fillRect(base.x - 3.5, topY + 14, 7, base.y - topY);
    ctx.fillRect(base.x - 30, topY + 8, 60, 8);
    const flicker = .9 + Math.sin(time * 3 + base.x) * .04;
    for (let row = 0; row < 2; row += 1) for (let col = 0; col < 5; col += 1) {
      ctx.fillStyle = '#f4f0e2'; ctx.fillRect(base.x - 27 + col * 11.5, topY + row * 5, 8.5, 3.8);
    }
    glow(ctx, base.x, topY + 4, 74, '#eef0ea', .13 * flicker);
    // Gentle cone of light toward the pitch.
    const target = uv(.5, .5, 0);
    const cone = ctx.createLinearGradient(base.x, topY, target.x, target.y);
    cone.addColorStop(0, rgba('#eef0ea', .05)); cone.addColorStop(1, rgba(venue.glow, 0));
    ctx.fillStyle = cone; ctx.beginPath();
    ctx.moveTo(base.x - 26, topY + 12); ctx.lineTo(base.x + 26, topY + 12);
    ctx.lineTo(target.x + 130, target.y + 60); ctx.lineTo(target.x - 130, target.y - 60);
    ctx.closePath(); ctx.fill();
  }
  const wash = ctx.createLinearGradient(0, PITCH.farY, 0, PITCH.nearY);
  wash.addColorStop(0, rgba('#fff1c5', .02)); wash.addColorStop(1, rgba(venue.glow, .04));
  fillPoly(ctx, [project(FIELD.left, FIELD.top), project(FIELD.right, FIELD.top), project(FIELD.right, FIELD.bottom), project(FIELD.left, FIELD.bottom)], wash);
}

const SEAT_COLORS = ['#173f5f', '#173f5f', '#7a1f2b', '#14532d', '#1d4e6b', '#5b2333', '#0f766e', '#334155'];
const HAIR_COLORS = ['#17151a', '#3a261d', '#5b3b27', '#10141a', '#6b7280', '#2b2118'];
function crowdFigure(ctx, x, y, s, shirt, skin, bob, armsUp, seat = '#173f5f', seed = 0) {
  // One SEATED spectator, drawn large enough to read as a person: seat back
  // and cushion, torso with shoulders, head with hair, arms resting to the
  // lap (or thrown up in the wave), thighs horizontal, shins down, shoes.
  // (x, y) is the seat cushion; the figure rises ~13s above it.
  const hair = HAIR_COLORS[Math.abs(seed) % HAIR_COLORS.length];
  const trousers = ['#1f2937', '#334155', '#3f3f46', '#292524', '#1e3a5f'][Math.abs(seed * 3) % 5];
  // Seat: backrest behind the torso + cushion under the thighs.
  ctx.fillStyle = seat;
  ctx.beginPath(); ctx.roundRect(x - 5.4 * s, y - 7.5 * s, 10.8 * s, 10.5 * s, 2.2 * s); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.fillRect(x - 5.4 * s, y - 7.5 * s, 10.8 * s, 1.6 * s);
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.roundRect(x - 5.6 * s, y + 1.8 * s, 11.2 * s, 3 * s, 1.4 * s); ctx.fill();
  // Shins + shoes below the cushion edge.
  ctx.strokeStyle = trousers; ctx.lineWidth = 2.3 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 2.7 * s, y + 3.4 * s); ctx.lineTo(x - 2.9 * s, y + 8.6 * s);
  ctx.moveTo(x + 2.7 * s, y + 3.4 * s); ctx.lineTo(x + 2.9 * s, y + 8.6 * s);
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath(); ctx.ellipse(x - 3.1 * s, y + 9.3 * s, 2 * s, 1 * s, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 3.1 * s, y + 9.3 * s, 2 * s, 1 * s, 0, 0, TAU); ctx.fill();
  // Thighs, horizontal from hip to knee.
  ctx.strokeStyle = trousers; ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(x - 2.4 * s, y + .6 * s); ctx.lineTo(x - 2.9 * s, y + 3.6 * s);
  ctx.moveTo(x + 2.4 * s, y + .6 * s); ctx.lineTo(x + 2.9 * s, y + 3.6 * s);
  ctx.stroke();
  // Torso: shoulders wider than waist, slight lean with the bob.
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.moveTo(x - 4.3 * s, y - 6.4 * s + bob);
  ctx.quadraticCurveTo(x, y - 8.2 * s + bob, x + 4.3 * s, y - 6.4 * s + bob);
  ctx.lineTo(x + 3.5 * s, y + 1.6 * s);
  ctx.quadraticCurveTo(x, y + 2.6 * s, x - 3.5 * s, y + 1.6 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.fillRect(x - .7 * s, y - 6.8 * s + bob, 1.4 * s, 8.6 * s);
  // Arms: sleeves to the elbow, forearms to the lap — or up in the wave.
  ctx.lineCap = 'round';
  if (armsUp) {
    ctx.strokeStyle = shirt; ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(x - 3.9 * s, y - 5.6 * s + bob); ctx.lineTo(x - 6.4 * s, y - 10.5 * s + bob);
    ctx.moveTo(x + 3.9 * s, y - 5.6 * s + bob); ctx.lineTo(x + 6.4 * s, y - 10.5 * s + bob);
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(x - 6.6 * s, y - 11.2 * s + bob, 1.5 * s, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 6.6 * s, y - 11.2 * s + bob, 1.5 * s, 0, TAU); ctx.fill();
  } else {
    ctx.strokeStyle = shirt; ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(x - 3.9 * s, y - 5.6 * s + bob); ctx.lineTo(x - 4.9 * s, y - .6 * s + bob * .5);
    ctx.moveTo(x + 3.9 * s, y - 5.6 * s + bob); ctx.lineTo(x + 4.9 * s, y - .6 * s + bob * .5);
    ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 1.9 * s;
    ctx.beginPath();
    ctx.moveTo(x - 4.9 * s, y - .6 * s + bob * .5); ctx.lineTo(x - 2.2 * s, y + 1.8 * s);
    ctx.moveTo(x + 4.9 * s, y - .6 * s + bob * .5); ctx.lineTo(x + 2.2 * s, y + 1.8 * s);
    ctx.stroke();
  }
  // Neck + head + hair cap.
  ctx.fillStyle = skin;
  ctx.fillRect(x - 1.3 * s, y - 9.6 * s + bob, 2.6 * s, 2.6 * s);
  ctx.beginPath(); ctx.arc(x, y - 11.6 * s + bob, 3.3 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.arc(x, y - 12.1 * s + bob, 3.35 * s, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
}

function uv(u, v, lift = 0) {
  // A point in pitch space (u: goal-to-goal, v: far-to-near touchline),
  // optionally lifted vertically for a raised tier of the bowl.
  const p = project(
    FIELD.left + u * (FIELD.right - FIELD.left),
    FIELD.top + v * (FIELD.bottom - FIELD.top),
  );
  return { x: p.x, y: p.y - lift, scale: p.scale, u, v };
}

function humanScale(u, v) {
  // Seated spectator scale at a bowl position: smaller on the far side,
  // larger toward the near-left corner where the camera sits.
  return 1.02 + clamp(v, -.5, 1.5) * .42;
}

function ringPoints(a, b, lift) {
  // Rounded-rectangle perimeter in pitch space, expanded by a (past each
  // goal) and b (past each touchline), lifted as one tier of the bowl.
  const u0 = -a, u1 = 1 + a, v0 = -b, v1 = 1 + b;
  const ru = Math.min(.15, a + .06), rv = Math.min(.24, b + .08);
  const corners = [
    [u1 - ru, v0 + rv, -Math.PI / 2], [u1 - ru, v1 - rv, 0],
    [u0 + ru, v1 - rv, Math.PI / 2], [u0 + ru, v0 + rv, Math.PI],
  ];
  const pts = [];
  for (const [cu, cv, start] of corners) {
    for (let i = 0; i <= 10; i += 1) {
      const ang = start + (i / 10) * Math.PI / 2;
      pts.push(uv(cu + Math.cos(ang) * ru, cv + Math.sin(ang) * rv, lift));
    }
  }
  return pts;
}

function traceRing(ctx, a, b, lift) {
  const pts = ringPoints(a, b, lift);
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  return pts;
}

function perimeterCrowd(ctx, a, b, lift, time, tier, shirts, skins) {
  // Walk the tier perimeter at even screen spacing and seat a spectator at
  // each step, so density stays even around the whole bowl.
  const pts = ringPoints(a, b, lift);
  let carry = rnd(tier * 7 + 3) * 14;
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    const segLen = Math.hypot(q.x - p.x, q.y - p.y);
    let d = carry;
    while (d < segLen) {
      const k = segLen ? d / segLen : 0;
      const x = lerp(p.x, q.x, k), y = lerp(p.y, q.y, k);
      const u = lerp(p.u, q.u, k), v = lerp(p.v, q.v, k);
      const idx = Math.floor((x + y * 3) / 14);
      const wave = Math.sin(time * 2.4 - (u * 6 + v * 4) + tier * 1.3) * .5 + .5;
      const bob = Math.sin(time * 3.1 + idx * 1.7 + tier * 4) * (0.6 + wave * 1.4);
      crowdFigure(ctx, x, y, humanScale(u, v) * 1.12,
        shirts[Math.abs(idx * 3 + tier * 7) % shirts.length],
        skins[Math.abs(idx + tier) % skins.length], bob, wave > .86,
        SEAT_COLORS[Math.abs(idx * 5 + tier * 3) % SEAT_COLORS.length], idx + tier * 13);
      d += 16.5;
    }
    carry = d - segLen;
  }
}

function bowlStands(ctx, venue, time, crowdPulse) {
  // CIRCULAR BOWL seen from high in the side tribune: concentric rounded
  // tiers wrap the diagonal pitch on all four sides, each outer tier raised
  // higher, with aisles, luxury boxes, flags, a tifo and an LED ribbon.
  const shirts = ['#e5e7eb', '#b91c1c', '#d97706', '#0f766e', '#2563eb', '#e5e7eb', '#f2ead8', '#6d28d9', '#15803d', '#facc15', '#334155', '#be185d'];
  const skins = ['#c58b68', '#a86f52', '#e0aa80', '#8c5b42', '#d09972'];
  const TIERS = 3;
  const expand = (t) => ({ a: .035 + t * .135, b: .045 + t * .30, lift: t * 34 });
  // Tier bands, outermost (highest) first.
  for (let tier = TIERS - 1; tier >= 0; tier -= 1) {
    const e = expand(tier / (TIERS - 1));
    traceRing(ctx, e.a, e.b, e.lift);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, tier % 2 ? '#12283d' : '#162f47');
    g.addColorStop(1, tier % 2 ? '#0c1d2e' : '#10263a');
    ctx.fillStyle = g; ctx.fill();
    // Lit step edge on the pitch-facing boundary of the tier.
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.6; ctx.stroke();
    // Two seated rows on this tier, back row first so the front row
    // overlaps its shins — real raked seating, figures read individually.
    for (const f of [.78, .42]) {
      const mid = expand(Math.max(0, (tier + f) / TIERS));
      perimeterCrowd(ctx, mid.a, mid.b, mid.lift + 6, time, tier * 2 + (f > .5 ? 0 : 1), shirts, skins);
    }
    // Fascia wall at the front of the tier: the dark band that separates
    // one tier from the next, with a lit top edge.
    const front = expand(tier / TIERS);
    traceRing(ctx, front.a, front.b, front.lift + 2);
    ctx.strokeStyle = '#0a1622'; ctx.lineWidth = 13; ctx.stroke();
    traceRing(ctx, front.a, front.b, front.lift + 8);
    ctx.strokeStyle = 'rgba(250,204,21,.55)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Radial stair aisles climbing the tiers on every side.
  ctx.lineCap = 'round';
  const aisle = (u0, v0, u1, v1) => {
    const p = uv(u0, v0, 36), q = uv(u1, v1, 2);
    ctx.strokeStyle = 'rgba(158,164,170,.8)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,66,74,.85)'; ctx.lineWidth = 1.4;
    for (let i = 1; i < 10; i += 1) {
      const k = i / 10, x = lerp(p.x, q.x, k), y = lerp(p.y, q.y, k);
      ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.stroke();
    }
  };
  for (const u of [.12, .3, .48, .66, .84]) { aisle(u, -.345, u, -.045); aisle(u, 1.345, u, 1.045); }
  for (const v of [.18, .42, .66, .88]) { aisle(-.17, v, -.035, v); aisle(1.17, v, 1.035, v); }
  // Luxury glass boxes along the far stand.
  for (let i = 0; i < 6; i += 1) {
    const u0 = .08 + i * .145, u1 = u0 + .125;
    const quad = [uv(u0, -.255, 30), uv(u1, -.255, 30), uv(u1, -.185, 20), uv(u0, -.185, 20)];
    fillPoly(ctx, quad, 'rgba(120,140,160,.26)');
    ctx.strokeStyle = 'rgba(250,204,21,.7)'; ctx.lineWidth = 1.6;
    pathPoly(ctx, quad); ctx.stroke();
    ctx.fillStyle = 'rgba(52,38,24,.65)';
    for (let sIdx = 0; sIdx < 3; sIdx += 1) {
      const p = uv(u0 + .03 + sIdx * .04, -.22, 25);
      ctx.beginPath(); ctx.arc(p.x, p.y, 4.2, 0, TAU); ctx.fill();
    }
  }
  // Giant flags on poles rising from the far stand.
  for (const [fu, fc, phase] of [[.24, '#a08a4a', 0], [.76, '#4a6a72', 4]]) {
    const base = uv(fu, -.3, 34);
    ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(base.x, base.y - 96); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(base.x, base.y - 94);
    for (let k = 0; k <= 8; k += 1) ctx.lineTo(base.x + k * 10, base.y - 94 + Math.sin(time * 5 + k * .9 + phase) * 4 + k * 1.6);
    for (let k = 8; k >= 0; k -= 1) ctx.lineTo(base.x + k * 10, base.y - 62 + Math.sin(time * 5 + k * .9 + phase) * 4 + k * 1.6);
    ctx.closePath();
    const fg = ctx.createLinearGradient(base.x, base.y - 94, base.x + 80, base.y - 50);
    fg.addColorStop(0, shade(fc, 36)); fg.addColorStop(1, shade(fc, -32));
    ctx.fillStyle = fg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.4; ctx.stroke();
    star(ctx, base.x + 38, base.y - 76 + Math.sin(time * 5 + 3.4 + phase) * 3, 11, 5, 5, 'rgba(255,255,255,.95)');
  }
  // LED ribbon ringing the pitch.
  traceRing(ctx, .032, .045, 2);
  ctx.strokeStyle = '#1c2733'; ctx.lineWidth = 15; ctx.stroke();
  traceRing(ctx, .032, .045, 2);
  ctx.strokeStyle = 'rgba(205,212,218,.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  const ledFar = uv(.5, -.045, 2), ledNear = uv(.5, 1.045, 2);
  ctx.save(); ctx.translate(ledFar.x, ledFar.y); ctx.rotate(0);
  text(ctx, '♛ AURELIA  •  CELESTIAL CUP  •  SKY PALACE FINAL  •  ROYAL DECREE LIVE', 0, 0, 12.5, '#dfe6ec', 850, 'center');
  ctx.restore();
  ctx.save(); ctx.translate(ledNear.x, ledNear.y); ctx.rotate(0);
  text(ctx, '♛ AURELIA  •  GRAND FINAL  •  AURELIA', 0, 0, 12.5, '#dfe6ec', 850, 'center');
  ctx.restore();
  // Roof rim crowning the bowl + truss ticks over the far stand.
  traceRing(ctx, .175, .355, 40);
  ctx.strokeStyle = '#20242b'; ctx.lineWidth = 11; ctx.stroke();
  traceRing(ctx, .175, .355, 40);
  ctx.strokeStyle = 'rgba(205,212,218,.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(170,178,186,.5)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i += 1) {
    const u = i / 12;
    const p = uv(u, -.355, 40), q = uv(u, -.3, 32);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    glow(ctx, q.x, q.y, 12, '#e8e4d8', .2);
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(q.x, q.y, 2.6, 0, TAU); ctx.fill();
  }
  // Soft fireworks over the far roof corners.
  for (const [fx, fy, fc, ph] of [[210, 70, '#ffd94d', 0], [1090, 120, '#ff8ab0', 2.2]]) {
    const cycle = ((time * .45 + ph) % 1);
    const R = 12 + cycle * 44, alpha = (1 - cycle) * .26;
    glow(ctx, fx, fy, R * 1.5, fc, .1 * alpha);
    ctx.strokeStyle = rgba(fc, alpha); ctx.lineWidth = 2;
    for (let i = 0; i < 12; i += 1) {
      const ang = i / 12 * TAU + ph;
      ctx.beginPath();
      ctx.moveTo(fx + Math.cos(ang) * R * .55, fy + Math.sin(ang) * R * .55);
      ctx.lineTo(fx + Math.cos(ang) * R, fy + Math.sin(ang) * R + cycle * 8);
      ctx.stroke();
    }
  }
}

function foregroundStand(ctx, time) {
  // Near stand below the near touchline: two raked rows of large seated
  // spectators above the bottom HUD bar, backs to the camera side.
  const shirts = ['#e5e7eb', '#b91c1c', '#d97706', '#0f766e', '#2563eb', '#f2ead8', '#6d28d9', '#15803d'];
  const skins = ['#c58b68', '#a86f52', '#e0aa80', '#8c5b42', '#d09972'];
  ctx.fillStyle = '#10263a'; ctx.fillRect(0, 572, W, 42);
  ctx.fillStyle = 'rgba(250,204,21,.5)'; ctx.fillRect(0, 572, W, 2);
  for (let row = 0; row < 2; row += 1) {
    const y = 592 + row * 17;
    for (let i = 0; i < 76; i += 1) {
      const x = 10 + i * 16.8 + (row % 2) * 8;
      const bob = Math.sin(time * 3 + i * 1.7 + row * 3) * .8;
      crowdFigure(ctx, x, y, 1.18, shirts[(i * 3 + row * 5) % shirts.length],
        skins[(i + row * 2) % skins.length], bob, false,
        SEAT_COLORS[(i * 5 + row * 3) % SEAT_COLORS.length], i + row * 31);
    }
  }
}

function stands3D(ctx, venue, time) {
  // Stadium in real perspective from behind the player: the east stand
  // stacked behind the attacking goal, north/south stands converging
  // along both touchlines, roofs, LED boards and floodlight pylons.
  // Everything is world geometry projected through art.js, so tiers,
  // crowd figures and boards all shrink with distance.
  const shirts = ['#e5e7eb', '#b91c1c', '#d97706', '#0f766e', '#2563eb', '#f2ead8', '#6d28d9', '#15803d', '#facc15', '#334155'];
  const skins = ['#c58b68', '#a86f52', '#e0aa80', '#8c5b42', '#d09972'];
  const quad = (pts, fill) => fillWorldPoly(ctx, pts.map(([x, y, z]) => ({ x, y, z })), fill);
  const crowdRow = (pts, tier) => {
    pts.forEach(([x, y, z], i) => {
      const q = px(x, y, z);
      if (q.behind || q.x < -30 || q.x > W + 30 || q.y < 60 || q.y > 640) return;
      const wave = Math.sin(time * 2.4 - i * .55 + tier * 1.3) * .5 + .5;
      crowdFigure(ctx, q.x, q.y, clamp(q.scale, .3, 1.3) * .68,
        shirts[Math.abs(i * 3 + tier * 7) % shirts.length],
        skins[Math.abs(i + tier) % skins.length],
        Math.sin(time * 3.1 + i * 1.7) * (0.5 + wave), wave > .88,
        SEAT_COLORS[Math.abs(i * 5 + tier * 3) % SEAT_COLORS.length], i + tier * 13);
    });
  };
  // Side stands first (farther visual layer), then the east stand.
  for (const side of [0, 1]) {
    const yBase = side ? FIELD.bottom + 58 : FIELD.top - 58;
    const yOut = side ? yBase + 120 : yBase - 120;
    for (let tier = 2; tier >= 0; tier -= 1) {
      const z0 = 14 + tier * 40, z1 = z0 + 42;
      const yF = yBase + (side ? 1 : -1) * tier * 34;
      quad([[430, yF, z0], [1260, yF, z0], [1260, yF, z1], [430, yF, z1]],
        tier % 2 ? '#1a3a58' : '#22496e');
      // Fascia lip on top of each tier.
      quad([[430, yF, z1], [1260, yF, z1], [1260, yF + (side ? 10 : -10), z1 + 5], [430, yF + (side ? 10 : -10), z1 + 5]],
        'rgba(250,204,21,.35)');
      for (const rowZ of [z0 + 10, z0 + 24, z0 + 37]) {
        const pts = [];
        for (let x = 560; x <= 1245; x += 15) pts.push([x, yF + (side ? 7 : -7), rowZ]);
        crowdRow(pts, tier * 2 + (rowZ > z0 + 20 ? 1 : 0) + side * 9);
      }
    }
    // Side roof slab + LED board along the touchline.
    quad([[430, yOut, 150], [1280, yOut, 150], [1240, yBase, 132], [430, yBase, 132]], '#101a28');
    quad([[520, side ? FIELD.bottom + 34 : FIELD.top - 34, 0], [1225, side ? FIELD.bottom + 34 : FIELD.top - 34, 0],
          [1225, side ? FIELD.bottom + 34 : FIELD.top - 34, 21], [520, side ? FIELD.bottom + 34 : FIELD.top - 34, 21]], '#16283e');
    const bA = px(side ? 700 : 980, side ? FIELD.bottom + 34 : FIELD.top - 34, 11);
    const bB = px(side ? 980 : 1210, side ? FIELD.bottom + 34 : FIELD.top - 34, 11);
    if (!bA.behind && !bB.behind) {
      ctx.save(); ctx.translate((bA.x + bB.x) / 2, (bA.y + bB.y) / 2);
      let ang = Math.atan2(bB.y - bA.y, bB.x - bA.x);
      if (ang > Math.PI / 2) ang -= Math.PI;
      if (ang < -Math.PI / 2) ang += Math.PI;
      ctx.rotate(ang);
      text(ctx, '♛ AURELIA ♛', 0, 0,
        clamp(bB.scale * 12, 7, 14), '#dfe6ec', 850, 'center');
      ctx.restore();
    }
  }
  // LED advertising board ringing the far goal, like a broadcast stadium.
  quad([[FIELD.right + 36, 92, 0], [FIELD.right + 36, 728, 0],
        [FIELD.right + 36, 728, 24], [FIELD.right + 36, 92, 24]], '#101d33');
  quad([[FIELD.right + 36, 92, 24], [FIELD.right + 36, 728, 24],
        [FIELD.right + 36, 728, 27], [FIELD.right + 36, 92, 27]], 'rgba(250,204,21,.85)');
  for (const ly of [210, 410, 610]) {
    const lp = px(FIELD.right + 34, ly, 12);
    if (!lp.behind) text(ctx, '♛ AURELIA ♛', lp.x, lp.y, clamp(lp.scale * 13, 7, 15), '#e8edf2', 900, 'center');
  }
  // East stand behind the attacking goal: three raked tiers.
  for (let tier = 2; tier >= 0; tier -= 1) {
    const xF = FIELD.right + 62 + tier * 40, z0 = 16 + tier * 44, z1 = z0 + 46;
    quad([[xF, 66, z0], [xF, 754, z0], [xF, 754, z1], [xF, 66, z1]],
      tier % 2 ? '#1c3f63' : '#26507c');
    quad([[xF, 66, z1], [xF, 754, z1], [xF + 14, 754, z1 + 6], [xF + 14, 66, z1 + 6]],
      'rgba(250,204,21,.4)');
    for (const rowZ of [z0 + 11, z0 + 25, z0 + 38]) {
      const pts = [];
      for (let y = 84; y <= 738; y += 13) pts.push([xF + 8, y, rowZ]);
      crowdRow(pts, tier * 2 + (rowZ > z0 + 22 ? 1 : 0) + 20);
    }
    // Stair aisles cutting the east tiers.
    for (const ay of [196, 410, 624]) {
      quad([[xF - 2, ay - 9, z0], [xF - 2, ay + 9, z0], [xF - 2, ay + 9, z1], [xF - 2, ay - 9, z1]],
        'rgba(158,164,170,.55)');
    }
  }
  // East roof, banner and floodlight pylons at both corners.
  quad([[FIELD.right + 30, 46, 168], [FIELD.right + 230, 46, 196], [FIELD.right + 230, 774, 196], [FIELD.right + 30, 774, 168]], '#0e1826');
  quad([[FIELD.right + 34, 46, 168], [FIELD.right + 34, 774, 168], [FIELD.right + 34, 774, 158], [FIELD.right + 34, 46, 158]], 'rgba(250,204,21,.5)');
  const banner = px(FIELD.right + 66, FIELD.midY, 150);
  if (!banner.behind) text(ctx, '♛ AURELIA ♛', banner.x, banner.y, clamp(banner.scale * 26, 12, 30), '#ffe9a8', 950, 'center');
  for (const fy of [158, 662]) {
    const base = px(FIELD.right + 96, fy, 108), top = px(FIELD.right + 96, fy, 186);
    if (base.behind || top.behind) continue;
    ctx.strokeStyle = '#141920'; ctx.lineWidth = Math.max(3, top.scale * 6);
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
    glow(ctx, top.x, top.y, 66 * top.scale + 18, '#eef0ea', .16);
    ctx.fillStyle = '#f4f0e2';
    const hw = 30 * top.scale + 8;
    ctx.fillRect(top.x - hw, top.y - 9 * top.scale - 3, hw * 2, 15 * top.scale + 5);
    ctx.fillStyle = 'rgba(20,28,40,.55)';
    for (let i = 1; i < 5; i += 1) ctx.fillRect(top.x - hw + i * hw * 2 / 5, top.y - 9 * top.scale - 3, 1.6, 15 * top.scale + 5);
  }
  // Aerial perspective: far stands sit in dawn haze.
  const haze = ctx.createLinearGradient(0, 150, 0, 450);
  haze.addColorStop(0, 'rgba(140,170,205,.16)'); haze.addColorStop(1, 'rgba(140,170,205,0)');
  ctx.fillStyle = haze; ctx.fillRect(0, 150, W, 300);
}

function lanternString(ctx, x0, x1, y0, y1, sag, time, count, seed) {
  ctx.strokeStyle = '#c9a86b88'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); ctx.stroke();
  for (let i = 1; i < count; i += 1) {
    const k = i / count, sway = Math.sin(time * 1.8 + i * 1.4 + seed) * 2.4;
    const x = lerp(lerp(x0, (x0 + x1) / 2, k), lerp((x0 + x1) / 2, x1, k), k) + sway;
    const y = lerp(lerp(y0, (y0 + y1) / 2 + sag, k), lerp((y0 + y1) / 2 + sag, y1, k), k);
    const color = ['#ffb35c', '#ff6c5e', '#f4d471', '#f29bcd'][i % 4];
    ctx.strokeStyle = '#8d734b'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 6); ctx.stroke();
    glow(ctx, x, y + 11, 10, color, .16);
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y + 11, 4.2, 6.2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff2c2'; ctx.fillRect(x - 2.2, y + 8, 4.4, 1.2);
  }
}

function nightMarket(ctx, venue, time) {
  for (const side of [0, 1]) {
    const baseY = side ? 606 : 290;
    for (let i = 0; i < 6; i += 1) {
      const x = (side ? 664 : -24) + i * 112 + (side ? 0 : -10);
      const y = baseY - (side ? i % 2 * 2 : (i % 2) * 3);
      const awning = ['#bf5a48', '#3a958b', '#b47d3e', '#73508f', '#d47d59'][i % 5];
      ctx.fillStyle = '#0e141b'; ctx.fillRect(x, y + 22, 104, side ? 24 : 8);
      ctx.fillStyle = awning; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 17, y - 17); ctx.lineTo(x + 88, y - 17); ctx.lineTo(x + 105, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f0d29622';
      for (let s = 0; s < 6; s += 1) ctx.fillRect(x + 6 + s * 16, y - 15, 7, 13);
      glow(ctx, x + 52, y + 12, 48, '#ffc873', .25);
      ctx.fillStyle = '#ffd174'; ctx.fillRect(x + 14, y + 6, 76, 2.5);
      text(ctx, side ? ['SATAY', 'ES CAMPUR', 'BATIK', 'KOPI'][i % 4] : ['SATE', 'KERUPUK', 'NASI', 'JAMU'][i % 4], x + 53, y + 39, 7, '#e7c48f', 800, 'center');
    }
  }
  lanternString(ctx, 42, 634, 302, 302, 30, time, 10, 1);
  lanternString(ctx, 646, 1238, 302, 302, 30, time, 10, 5);
  lanterning(ctx, time);
}

function lanterning(ctx, time) {
  const a = uv(.04, -.36, 66), b = uv(.96, -.36, 66);
  lanternString(ctx, a.x, b.x, a.y, b.y, 26, time, 12, 8);
}

function stadiumArch(ctx, venue, time) {
  const a = project(FIELD.left, FIELD.top, 0), b = project(FIELD.right, FIELD.top, 0);
  ctx.save(); ctx.strokeStyle = '#1b2530'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a.x - 6, a.y + 18); ctx.quadraticCurveTo(640, 140, b.x + 6, b.y + 18); ctx.stroke();
  ctx.strokeStyle = rgba(venue.glow, .28); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(a.x - 6, a.y + 15); ctx.quadraticCurveTo(640, 137, b.x + 6, b.y + 15); ctx.stroke();
  ctx.restore();
}

function drawPitch(ctx, venue, time) {
  // World-space quads, near-plane clipped in the 3D camera so the turf
  // fills the foreground and converges to the far goal.
  const wp = (x0, x1, y0, y1) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
  // Surrounding apron
  fillWorldPoly(ctx, wp(FIELD.left - 70, FIELD.right + 70, FIELD.top - 30, FIELD.bottom + 30), '#1d9e57');
  fillWorldPoly(ctx, wp(FIELD.left - 58, FIELD.right + 58, FIELD.top - 22, FIELD.bottom + 22), '#27b364');
  // Mowing stripes in perspective
  const stripes = 14;
  for (let i = 0; i < stripes; i += 1) {
    const x0 = FIELD.left + (FIELD.right - FIELD.left) * i / stripes;
    const x1 = FIELD.left + (FIELD.right - FIELD.left) * (i + 1) / stripes;
    const g = ctx.createLinearGradient(0, PITCH.farY, 0, PITCH.nearY);
    const base = i % 2 ? '#25a34b' : '#47d674';
    g.addColorStop(0, shade(base, -14)); g.addColorStop(.55, shade(base, 8)); g.addColorStop(1, shade(base, 22));
    fillWorldPoly(ctx, wp(x0, x1, FIELD.top, FIELD.bottom), g);
  }
  // Floodlight sheen
  const sheen = ctx.createRadialGradient(590, 400, 80, 590, 400, 760);
  sheen.addColorStop(0, 'rgba(255,255,230,.06)'); sheen.addColorStop(1, 'rgba(0,60,20,.05)');
  fillWorldPoly(ctx, wp(FIELD.left, FIELD.right, FIELD.top, FIELD.bottom), sheen);
  // Checkerboard mowing across the stripes + wet light reflections.
  for (let r = 0; r < 6; r += 1) for (let i = 0; i < 14; i += 1) {
    if ((r + i) % 2) continue;
    const x0 = FIELD.left + (FIELD.right - FIELD.left) * i / 14, x1 = FIELD.left + (FIELD.right - FIELD.left) * (i + 1) / 14;
    const y0 = FIELD.top + (FIELD.bottom - FIELD.top) * r / 6, y1 = FIELD.top + (FIELD.bottom - FIELD.top) * (r + 1) / 6;
    fillWorldPoly(ctx, wp(x0, x1, y0, y1), 'rgba(255,255,220,.035)');
  }
  for (let i = 0; i < 22; i += 1) {
    const gp = uv(rnd(i * 17), rnd(i * 23));
    if (gp.behind) continue;
    const x = gp.x, y = gp.y;
    const glint = .03 + .07 * Math.abs(Math.sin(time * 2.4 + i * 1.9));
    ctx.fillStyle = `rgba(255,240,190,${glint})`;
    ctx.beginPath(); ctx.ellipse(x, y, (16 + rnd(i) * 26) * (is3D() ? gp.scale : 1), 2.2 * (is3D() ? gp.scale : 1), 0, 0, TAU); ctx.fill();
  }
  // Golden centre emblem under the circle.
  const emblem = px(FIELD.midX, FIELD.midY);
  if (!emblem.behind) {
    glow(ctx, emblem.x, emblem.y, 90 * (is3D() ? emblem.scale : 1), '#d8cba0', .1);
    star(ctx, emblem.x, emblem.y, is3D() ? 46 * emblem.scale : 40, is3D() ? 20 * emblem.scale : 17, 8, 'rgba(255,240,190,.10)');
  }
  const line = (pts, w = 2.4) => { ctx.strokeStyle = 'rgba(255,244,200,.95)'; ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowBlur = 0; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); };
  const seg = (x0, y0, x1, y1, w = 2.4) => {
    const clipped = clipWorldSegment({ x: x0, y: y0 }, { x: x1, y: y1 });
    if (clipped) line(clipped, is3D() ? Math.max(1.4, w * clipped[1].scale) : w);
  };
  const arcPts = (cx, cy, r, a0, a1) => {
    const pts = [];
    for (let i = 0; i <= 40; i += 1) {
      const a = a0 + (a1 - a0) * i / 40;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * .72 });
    }
    return pts;
  };
  const strokeWorld = (pts, w = 2.4) => {
    for (let i = 0; i < pts.length - 1; i += 1) seg(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, w);
  };
  seg(FIELD.left, FIELD.top, FIELD.right, FIELD.top, 3); seg(FIELD.right, FIELD.top, FIELD.right, FIELD.bottom, 3);
  seg(FIELD.right, FIELD.bottom, FIELD.left, FIELD.bottom, 3); seg(FIELD.left, FIELD.bottom, FIELD.left, FIELD.top, 3);
  seg(FIELD.midX, FIELD.top, FIELD.midX, FIELD.bottom); ctx.shadowBlur = 0;
  // Centre circle sampled in world space: a true projected ellipse in 3D.
  const c = px(FIELD.midX, FIELD.midY);
  strokeWorld(arcPts(FIELD.midX, FIELD.midY, 92, 0, TAU));
  if (!c.behind) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(c.x, c.y, 3.4 * (is3D() ? c.scale : 1), 0, TAU); ctx.fill(); }
  for (const side of [0, 1]) {
    const gx = side ? FIELD.right : FIELD.left, dir = side ? -1 : 1;
    const bx = gx + dir * 150, sx = gx + dir * 62;
    seg(gx, FIELD.midY - 132, bx, FIELD.midY - 132); seg(bx, FIELD.midY - 132, bx, FIELD.midY + 132); seg(bx, FIELD.midY + 132, gx, FIELD.midY + 132);
    seg(gx, FIELD.midY - 62, sx, FIELD.midY - 62); seg(sx, FIELD.midY - 62, sx, FIELD.midY + 62); seg(sx, FIELD.midY + 62, gx, FIELD.midY + 62);
    const spot = px(gx + dir * 104, FIELD.midY);
    if (!spot.behind) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(spot.x, spot.y, 3 * (is3D() ? spot.scale : 1), 0, TAU); ctx.fill(); }
    // Penalty arc, sampled in world space
    strokeWorld(arcPts(gx + dir * 104, FIELD.midY, 70, side ? Math.PI * .62 : -Math.PI * .38, side ? Math.PI * 1.38 : Math.PI * .38));
  }
  // Corner arcs + flags
  for (const [cx, cy] of [[FIELD.left, FIELD.top], [FIELD.right, FIELD.top], [FIELD.left, FIELD.bottom], [FIELD.right, FIELD.bottom]]) {
    const p = px(cx, cy), pTop = px(cx, cy, 30);
    if (p.behind || pTop.behind) continue;
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pTop.x, pTop.y); ctx.stroke();
    ctx.fillStyle = '#ff6c5e'; ctx.beginPath(); ctx.moveTo(pTop.x, pTop.y); ctx.lineTo(pTop.x + 13 * p.scale, pTop.y + 5 * p.scale); ctx.lineTo(pTop.x, pTop.y + 10 * p.scale); ctx.closePath(); ctx.fill();
  }
}

function drawGoal(ctx, side, venue) {
  // Goal built from world points (posts, crossbar, net box), so in the 3D
  // camera the near post looms and the far post shrinks with real depth.
  const gx = side ? FIELD.right : FIELD.left, dir = side ? 1 : -1;
  const top = FIELD.midY - 68, bot = FIELD.midY + 68, depth = 52, HGT = 82;
  const P = (x, y, z = 0) => px(x, y, z);
  const a = P(gx, top), b = P(gx, bot);
  if (a.behind && b.behind) return;
  const segW = (p, q, style, w) => {
    const clipped = clipWorldSegment(p, q);
    if (!clipped) return;
    ctx.strokeStyle = style; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(clipped[0].x, clipped[0].y); ctx.lineTo(clipped[1].x, clipped[1].y); ctx.stroke();
  };
  const W3 = (x, y, z = 0) => ({ x, y, z });
  // Net roof + back + sides, lines interpolated in world space.
  fillWorldPoly(ctx, [W3(gx, top, HGT), W3(gx + dir * depth, top + 10, HGT * .72),
    W3(gx + dir * depth, bot - 10, HGT * .72), W3(gx, bot, HGT)], 'rgba(220,240,255,.18)');
  fillWorldPoly(ctx, [W3(gx + dir * depth, top + 10, 0), W3(gx + dir * depth, bot - 10, 0),
    W3(gx + dir * depth, bot - 10, HGT * .72), W3(gx + dir * depth, top + 10, HGT * .72)], 'rgba(220,240,255,.10)');
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8, y = lerp(top, bot, t), y2 = lerp(top + 10, bot - 10, t);
    segW(W3(gx, y, HGT), W3(gx + dir * depth, y2, HGT * .72), 'rgba(240,248,255,.75)', 1.3);
    segW(W3(gx + dir * depth, y2, 0), W3(gx + dir * depth, y2, HGT * .72), 'rgba(240,248,255,.55)', 1.1);
  }
  for (let i = 0; i <= 4; i += 1) {
    const z = HGT * i / 4, z2 = HGT * .72 * i / 4;
    segW(W3(gx, top, z), W3(gx + dir * depth, top + 10, z2), 'rgba(240,248,255,.6)', 1.1);
    segW(W3(gx, bot, z), W3(gx + dir * depth, bot - 10, z2), 'rgba(240,248,255,.6)', 1.1);
    segW(W3(gx + dir * depth, top + 10, z2), W3(gx + dir * depth, bot - 10, z2), 'rgba(240,248,255,.45)', 1);
  }
  // Posts + crossbar with a dark under-stroke, width by depth.
  const postW = Math.max(3.4, 6.4 * Math.max(a.scale, b.scale) * (is3D() ? .8 : 1));
  for (const [p, q] of [[W3(gx, top), W3(gx, top, HGT)], [W3(gx, bot), W3(gx, bot, HGT)], [W3(gx, top, HGT), W3(gx, bot, HGT)]]) {
    segW(p, q, 'rgba(10,24,18,.55)', postW + 2.6);
    segW(p, q, '#ffffff', postW);
  }
  segW(W3(gx, top, HGT), W3(gx, bot, HGT), 'rgba(255,210,110,.85)', 1.6);
}

// ---- Low-poly figure shading ---------------------------------------------
// Players are built from flat-shaded facets, not strokes/gradients: every
// limb is a tapered prism split along a centre ridge into a lit face and a
// shadow face, torsos/heads/shorts are triangulated panels. One consistent
// floodlight direction (upper-left) shades every facet, which is what makes
// the figures read as 3D low-poly models instead of flat vector cartoons.
function facet(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
// Tapered limb segment (x0,y0)->(x1,y1), half-widths w0->w1, ridge shading.
function limb3D(ctx, x0, y0, x1, y1, w0, w1, color, dark = false) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len; // normal; +n side faces the light less
  const ridge = dark ? .12 : -.18;     // ridge pushed toward the light
  const a = [x0 + nx * w0, y0 + ny * w0], b = [x1 + nx * w1, y1 + ny * w1];
  const c = [x1 - nx * w1, y1 - ny * w1], d = [x0 - nx * w0, y0 - ny * w0];
  const r0 = [x0 + nx * w0 * ridge, y0 + ny * w0 * ridge];
  const r1 = [x1 + nx * w1 * ridge, y1 + ny * w1 * ridge];
  facet(ctx, [d, c, r1, r0], shade(color, dark ? -2 : 46));   // lit face
  facet(ctx, [r0, r1, b, a], shade(color, dark ? -68 : -58)); // shadow face
  // Joint cap so knees/elbows read as modelled joints, not cut tubes.
  facet(ctx, [b, c, [x1 + dx / len * w1 * .7, y1 + dy / len * w1 * .7]], shade(color, dark ? -30 : -12));
}
// Boot as a 3D wedge: lit top, dark side, sole line, toe pointing `dir`.
function boot3D(ctx, x, y, s, dir = 1) {
  facet(ctx, [[x - 3.4 * s, y - 3.2 * s], [x + 1.2 * s, y - 3.6 * s],
    [x + dir * 6.4 * s, y - 1.2 * s], [x + dir * 6.8 * s, y], [x - 3.6 * s, y]],
    '#23262e');
  facet(ctx, [[x - 3.4 * s, y - 3.2 * s], [x + 1.2 * s, y - 3.6 * s],
    [x + dir * 6.4 * s, y - 1.2 * s], [x + .4 * s, y - 1.4 * s]], '#3d424e');
  facet(ctx, [[x - 3.6 * s, y], [x + dir * 6.8 * s, y],
    [x + dir * 6.4 * s, y + 1.1 * s], [x - 3.2 * s, y + 1.1 * s]], '#0c0e12');
}

function drawPlayer3D(ctx, p, club, state, time, selected, q) {
  // Back/front figure for the behind-player camera: broad shoulders, big
  // shirt number on the back, swinging arms, striding legs with socks and
  // boots. Size comes straight from perspective scale, so the selected
  // player towers in the foreground and opponents shrink down the pitch.
  const s = q.scale * 1.18;
  const speed = Math.hypot(p.vx || 0, p.vy || 0);
  const run = clamp(.4 + speed / 230, .4, 1);
  const fx = speed > 18 ? (p.vx || 0) / speed : (p.team === 0 ? 1 : -1);
  const back = fx > .38, front = fx < -.38;
  if (!back && !front) return false; // lateral: side-profile sprite reads better
  const phase = p.anim * 2.6;
  const stride = Math.sin(phase), bob = Math.abs(Math.cos(phase)) * 2.6 * s * run;
  const celebrate = state.phase === 'goal' && p.team === (state.score[0] > state.score[1] ? 0 : 1);
  const skin = SKIN[(p.index + p.team * 3) % SKIN.length];
  const hair = HAIR[(p.index * 2 + p.team) % HAIR.length];
  const kit = p.keeper ? '#ffd94d' : club.color;
  const trim = p.keeper ? '#233044' : club.trim;
  // Ground shadow + selection ring, both perspective ellipses.
  ctx.fillStyle = 'rgba(3,34,15,.46)';
  ctx.beginPath(); ctx.ellipse(q.x + 7 * s, q.y + 3 * s, 17 * s, 6 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(3,34,15,.28)';
  ctx.beginPath(); ctx.ellipse(q.x + 12 * s, q.y + 4 * s, 22 * s, 6.5 * s, 0, 0, TAU); ctx.fill();
  if (selected) {
    ctx.strokeStyle = '#ffe66e'; ctx.lineWidth = Math.max(2.4, 1.5 * s);
    ctx.beginPath(); ctx.ellipse(q.x, q.y + 2 * s, 19 * s, 7.5 * s, 0, 0, TAU); ctx.stroke();
    // Forward chevron on the turf ahead of the player.
    const ahead = px(p.x + 52, p.y), aheadL = px(p.x + 34, p.y - 17), aheadR = px(p.x + 34, p.y + 17);
    if (!ahead.behind) {
      ctx.strokeStyle = 'rgba(255,230,110,.95)'; ctx.lineWidth = Math.max(2.4, 1.4 * s); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(aheadL.x, aheadL.y); ctx.lineTo(ahead.x, ahead.y); ctx.lineTo(aheadR.x, aheadR.y); ctx.stroke();
    }
  }
  const hipY = q.y - 25 * s - bob, shY = q.y - 47 * s - bob, headY = q.y - 56 * s - bob;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const trimHex = trim.startsWith('#') ? trim : '#192032';
  // Legs as low-poly prisms: thigh (skin) -> calf sock (kit) -> boot wedge.
  const leg = (side, st, dark) => {
    const hipX = q.x + side * 5.6 * s;
    const kneeX = hipX + side * 2.2 * s + st * 2.6 * s;
    const kneeY = hipY + 11 * s - Math.max(0, st) * 3.4 * s;
    const footX = hipX + side * 3.4 * s + st * 4.6 * s;
    const footY = q.y - Math.max(0, st) * 6.5 * s * run - 1.2 * s;
    limb3D(ctx, hipX, hipY + 2 * s, kneeX, kneeY, 3.6 * s, 2.7 * s, skin, dark);
    const sockX = lerp(kneeX, footX, .34), sockY = lerp(kneeY, footY - 4.6 * s, .34);
    limb3D(ctx, kneeX, kneeY, sockX, sockY, 2.7 * s, 2.45 * s, skin, dark);
    limb3D(ctx, sockX, sockY, footX, footY - 2.6 * s, 2.5 * s, 1.9 * s, kit, dark);
    // Sock top band facet.
    limb3D(ctx, sockX, sockY, lerp(sockX, footX, .16), lerp(sockY, footY - 2.6 * s, .16),
      2.62 * s, 2.5 * s, trimHex, dark);
    boot3D(ctx, footX, footY, s, back ? 1 : -1);
  };
  leg(-1, stride, true);
  leg(1, -stride, false);
  // Shorts: two faceted leg panels with centre seam and hem shading.
  facet(ctx, [[q.x - 10.6*s, hipY - 2*s], [q.x, hipY - 2.6*s], [q.x, hipY + 3.4*s],
    [q.x - 1.8*s, hipY + 8.5*s], [q.x - 9.4*s, hipY + 8.5*s]], shade(trimHex, 26));
  facet(ctx, [[q.x, hipY - 2.6*s], [q.x + 10.6*s, hipY - 2*s], [q.x + 9.4*s, hipY + 8.5*s],
    [q.x + 1.8*s, hipY + 8.5*s], [q.x, hipY + 3.4*s]], shade(trimHex, -34));
  facet(ctx, [[q.x - 9.4*s, hipY + 6.6*s], [q.x - 1.8*s, hipY + 6.6*s],
    [q.x - 1.8*s, hipY + 8.5*s], [q.x - 9.4*s, hipY + 8.5*s]], shade(trimHex, -12));
  facet(ctx, [[q.x + 1.8*s, hipY + 6.6*s], [q.x + 9.4*s, hipY + 6.6*s],
    [q.x + 9.4*s, hipY + 8.5*s], [q.x + 1.8*s, hipY + 8.5*s]], shade(trimHex, -58));
  // Arms: faceted kit sleeve to the elbow, skin forearm, polygon hand.
  const arm = (side, st, dark) => {
    const shX = q.x + side * 11.4 * s;
    const elX = shX + side * 4.6 * s, elY = shY + 11 * s;
    const haX = celebrate ? shX + side * 9 * s : elX - side * 2.4 * s + st * 3.4 * s;
    const haY = celebrate ? headY - 13 * s : hipY + 1 * s;
    limb3D(ctx, shX, shY + 1.5 * s, elX, elY, 3.3 * s, 2.5 * s, kit, dark);
    limb3D(ctx, elX, elY, haX, haY, 2.4 * s, 1.8 * s, skin, dark);
    const hs = (p.keeper ? 3.6 : 2.5) * s, hand = p.keeper ? '#e8ecf2' : skin;
    facet(ctx, [[haX - hs, haY - hs * .4], [haX, haY - hs], [haX + hs, haY - hs * .3],
      [haX + hs * .6, haY + hs], [haX - hs * .6, haY + hs]], shade(hand, dark ? -30 : 12));
  };
  arm(-1, stride, true);
  // Torso as triangulated low-poly panels: shoulder yoke, lit left chest,
  // mid panel, shadow right flank, waist shade. No gradient slab.
  const TW = 12.6 * s, WW = 9.8 * s, midY = (shY + hipY) / 2;
  facet(ctx, [[q.x - TW, shY + 2*s], [q.x - 4*s, shY - 2.6*s], [q.x - 3.4*s, midY],
    [q.x - WW, hipY]], shade(kit, 58));
  facet(ctx, [[q.x - 4*s, shY - 2.6*s], [q.x + 2.6*s, shY - 3.2*s], [q.x + 2.2*s, midY],
    [q.x - 3.4*s, midY]], shade(kit, 14));
  facet(ctx, [[q.x - 3.4*s, midY], [q.x + 2.2*s, midY], [q.x + 2.8*s, hipY],
    [q.x - 4.4*s, hipY]], kit);
  facet(ctx, [[q.x + 2.6*s, shY - 3.2*s], [q.x + TW, shY + 2*s], [q.x + 7.2*s, midY],
    [q.x + 2.2*s, midY]], shade(kit, -16));
  facet(ctx, [[q.x + 7.2*s, midY], [q.x + TW, shY + 2*s], [q.x + WW, hipY],
    [q.x + 6.2*s, hipY]], shade(kit, -72));
  facet(ctx, [[q.x + 2.2*s, midY], [q.x + 7.2*s, midY], [q.x + 6.2*s, hipY],
    [q.x + 2.8*s, hipY]], shade(kit, -30));
  facet(ctx, [[q.x - WW, hipY], [q.x - 4.4*s, hipY], [q.x - 4.4*s, hipY - 3*s],
    [q.x - WW - .4*s, hipY - 3*s]], shade(kit, -22));
  // Shoulder caps + collar facet.
  facet(ctx, [[q.x - TW - 1.6*s, shY + 4.6*s], [q.x - TW, shY + 2*s], [q.x - 8.8*s, shY - 1*s],
    [q.x - 9.6*s, shY + 6*s]], shade(kit, 24));
  facet(ctx, [[q.x + TW, shY + 2*s], [q.x + TW + 1.6*s, shY + 4.6*s], [q.x + 9.6*s, shY + 6*s],
    [q.x + 8.8*s, shY - 1*s]], shade(kit, -44));
  facet(ctx, [[q.x - 4.6*s, shY - 2.8*s], [q.x + 4.6*s, shY - 2.8*s],
    [q.x + 3.2*s, shY + .6*s], [q.x - 3.2*s, shY + .6*s]], shade(trimHex, 8));
  // Fabric fold facets + hem band.
  facet(ctx, [[q.x - 7.4*s, shY + 8*s], [q.x - 5.6*s, shY + 8*s],
    [q.x - 6.4*s, hipY - 4*s], [q.x - 8*s, hipY - 4*s]], 'rgba(255,255,255,.16)');
  facet(ctx, [[q.x + 5.8*s, shY + 8*s], [q.x + 7.4*s, shY + 8*s],
    [q.x + 7*s, hipY - 4*s], [q.x + 5.4*s, hipY - 4*s]], 'rgba(0,0,0,.16)');
  facet(ctx, [[q.x - WW - .4*s, hipY - 3.2*s], [q.x + WW + .4*s, hipY - 3.2*s],
    [q.x + WW, hipY], [q.x - WW, hipY]], shade(trimHex, -6));
  const kitLum = parseInt(kit.slice(1, 3), 16) * .3 + parseInt(kit.slice(3, 5), 16) * .59 + parseInt(kit.slice(5, 7), 16) * .11;
  const ink = kitLum > 150 ? '#241133' : '#ffffff';
  if (back) {
    // Name over a big back number — the hero detail of the 3D camera.
    if (s > 1.15) text(ctx, (p.shortName || club.short).toUpperCase(), q.x, shY + 4.8 * s, 5 * s, ink, 900, 'center');
    text(ctx, String(playerNumber(p)), q.x, (shY + hipY) / 2 + 5 * s, 15.5 * s, ink, 950, 'center');
  } else {
    text(ctx, club.short, q.x, shY + 7 * s, 6.4 * s, ink, 950, 'center');
    text(ctx, String(playerNumber(p)), q.x + 6.8 * s, shY + 13 * s, 7.5 * s, ink, 950, 'center');
  }
  arm(1, -stride, false);
  // Neck + faceted low-poly head: octagonal skull split into lit/shadow
  // planes, polygon ears, triangulated hair mass (back) or face planes.
  facet(ctx, [[q.x - 3*s, headY + 4*s], [q.x, headY + 4*s], [q.x, shY + 1*s],
    [q.x - 3.2*s, shY + 1*s]], shade(skin, 8));
  facet(ctx, [[q.x, headY + 4*s], [q.x + 3*s, headY + 4*s], [q.x + 3.2*s, shY + 1*s],
    [q.x, shY + 1*s]], shade(skin, -42));
  facet(ctx, [[q.x - 8.6*s, headY - 1*s], [q.x - 6.8*s, headY - 2.4*s],
    [q.x - 6.6*s, headY + 2.6*s], [q.x - 8.4*s, headY + 3*s]], shade(skin, 16));
  facet(ctx, [[q.x + 6.8*s, headY - 2.4*s], [q.x + 8.6*s, headY - 1*s],
    [q.x + 8.4*s, headY + 3*s], [q.x + 6.6*s, headY + 2.6*s]], shade(skin, -38));
  // Skull planes (left lit, centre, right shadow, jaw).
  facet(ctx, [[q.x - 7.4*s, headY - 3.4*s], [q.x - 3.6*s, headY - 7.2*s],
    [q.x - 1*s, headY - 7.6*s], [q.x - 1.6*s, headY + 2*s], [q.x - 6.8*s, headY + 2.8*s],
    [q.x - 7.6*s, headY - .6*s]], shade(skin, 30));
  facet(ctx, [[q.x - 1*s, headY - 7.6*s], [q.x + 3.4*s, headY - 7.2*s],
    [q.x + 3*s, headY + 2*s], [q.x - 1.6*s, headY + 2*s]], shade(skin, 4));
  facet(ctx, [[q.x + 3.4*s, headY - 7.2*s], [q.x + 7.4*s, headY - 3.4*s],
    [q.x + 7.6*s, headY - .6*s], [q.x + 6.8*s, headY + 2.8*s], [q.x + 3*s, headY + 2*s]],
    shade(skin, -40));
  facet(ctx, [[q.x - 6.8*s, headY + 2.8*s], [q.x - 1.6*s, headY + 2*s], [q.x, headY + 7.4*s],
    [q.x - 4.4*s, headY + 6.4*s]], shade(skin, -4));
  facet(ctx, [[q.x - 1.6*s, headY + 2*s], [q.x + 3*s, headY + 2*s], [q.x + 6.8*s, headY + 2.8*s],
    [q.x + 4.4*s, headY + 6.4*s], [q.x, headY + 7.4*s]], shade(skin, -30));
  if (back) {
    // Triangulated hair mass to the nape, three shade planes + crown facet.
    facet(ctx, [[q.x - 7.7*s, headY - 2.6*s], [q.x - 4*s, headY - 7.4*s],
      [q.x - .8*s, headY - 7.9*s], [q.x - 1.8*s, headY + 1*s], [q.x - 6.9*s, headY + 3.6*s]],
      shade(hair, 34));
    facet(ctx, [[q.x - .8*s, headY - 7.9*s], [q.x + 3.8*s, headY - 7.4*s],
      [q.x + 3.2*s, headY + 1*s], [q.x - 1.8*s, headY + 1*s]], shade(hair, 10));
    facet(ctx, [[q.x + 3.8*s, headY - 7.4*s], [q.x + 7.7*s, headY - 2.6*s],
      [q.x + 6.9*s, headY + 3.6*s], [q.x + 3.2*s, headY + 1*s]], shade(hair, -26));
    facet(ctx, [[q.x - 6.9*s, headY + 3.6*s], [q.x - 1.8*s, headY + 1*s],
      [q.x, headY + 6.8*s], [q.x - 4.6*s, headY + 6.2*s]], shade(hair, -6));
    facet(ctx, [[q.x - 1.8*s, headY + 1*s], [q.x + 3.2*s, headY + 1*s],
      [q.x + 6.9*s, headY + 3.6*s], [q.x + 4.6*s, headY + 6.2*s], [q.x, headY + 6.8*s]],
      shade(hair, -38));
    facet(ctx, [[q.x - 4.6*s, headY - 6.4*s], [q.x - 1.4*s, headY - 7.7*s],
      [q.x - 2.2*s, headY - 4.6*s], [q.x - 5.4*s, headY - 4.2*s]], 'rgba(255,255,255,.20)');
  } else {
    // Hair cap facets + face planes: brow shadow, nose ridge, mouth.
    facet(ctx, [[q.x - 7.6*s, headY - 2.4*s], [q.x - 4*s, headY - 7.4*s],
      [q.x - .8*s, headY - 7.9*s], [q.x - 1.8*s, headY - 3.4*s], [q.x - 6.9*s, headY - 1.2*s]],
      shade(hair, 30));
    facet(ctx, [[q.x - .8*s, headY - 7.9*s], [q.x + 3.8*s, headY - 7.4*s],
      [q.x + 3.2*s, headY - 3.4*s], [q.x - 1.8*s, headY - 3.4*s]], shade(hair, 8));
    facet(ctx, [[q.x + 3.8*s, headY - 7.4*s], [q.x + 7.6*s, headY - 2.4*s],
      [q.x + 6.9*s, headY - 1.2*s], [q.x + 3.2*s, headY - 3.4*s]], shade(hair, -28));
    if (s > .8) {
      facet(ctx, [[q.x - 5.4*s, headY - 1.6*s], [q.x - 1.2*s, headY - 1.6*s],
        [q.x - 1.6*s, headY - .4*s], [q.x - 5.2*s, headY - .4*s]], 'rgba(20,12,8,.55)');
      facet(ctx, [[q.x + 1.2*s, headY - 1.6*s], [q.x + 5.4*s, headY - 1.6*s],
        [q.x + 5.2*s, headY - .4*s], [q.x + 1.6*s, headY - .4*s]], 'rgba(20,12,8,.55)');
      facet(ctx, [[q.x - .7*s, headY - .6*s], [q.x + .9*s, headY - .6*s],
        [q.x + 1.3*s, headY + 2.6*s], [q.x - 1.1*s, headY + 2.6*s]], shade(skin, -18));
      facet(ctx, [[q.x - 2.2*s, headY + 4.6*s], [q.x + 2.2*s, headY + 4.6*s],
        [q.x + 1.4*s, headY + 5.6*s], [q.x - 1.4*s, headY + 5.6*s]], 'rgba(90,40,32,.75)');
    }
  }
  if (selected) {
    const tag = `#${playerNumber(p)} ${(p.shortName || club.short).toUpperCase()}`;
    const tagY = headY - 8 * s - 17;
    rounded(ctx, q.x - 52, tagY - 12, 104, 24, 7, 'rgba(8,12,18,.94)', '#ffe66e', 1.5);
    text(ctx, tag, q.x, tagY, 13, '#ffe66e', 950, 'center');
  }
  return true;
}

function drawPlayer(ctx, p, club, state, time, selected) {
  // Side-profile running sprite: leaning torso, bent arms and legs in
  // stride, facing the way the player is moving (attack direction if idle).
  const q = px(p.x, p.y);
  if (q.behind || q.x < -140 || q.x > W + 140 || q.y < -80 || q.y > H + 160) return;
  if (is3D() && drawPlayer3D(ctx, p, club, state, time, selected, q)) return;
  const s = q.scale * 1.24;
  const speed = Math.hypot(p.vx || 0, p.vy || 0);
  const run = clamp(.45 + speed / 220, .45, 1);
  const face = Math.abs(p.vx || 0) > 12 ? Math.sign(p.vx) : (p.team === 0 ? 1 : -1);
  const phase = p.anim * 2.6;
  const stride = Math.sin(phase), stride2 = Math.sin(phase + Math.PI);
  const bob = Math.abs(Math.cos(phase)) * 3.4 * run;
  const celebrate = state.phase === 'goal' && p.team === (state.score[0] > state.score[1] ? 0 : 1);
  // Shadow + selection ring
  ctx.fillStyle = 'rgba(4,40,18,.35)';
  ctx.beginPath(); ctx.ellipse(q.x + 3 * s, q.y + 3, 16 * s, 6.5 * s, 0, 0, TAU); ctx.fill();
  if (selected) {
    ctx.strokeStyle = '#ffe66e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(q.x, q.y + 2, 20 * s, 10 * s, 0, 0, TAU); ctx.stroke();
  }
  const skin = SKIN[(p.index + p.team * 3) % SKIN.length];
  const hair = HAIR[(p.index * 2 + p.team) % HAIR.length];
  const kit = p.keeper ? '#ffd94d' : club.color;
  const trim = p.keeper ? '#233044' : club.trim;
  const hipX = q.x, hipY = q.y - 20 * s - bob;
  const shX = q.x + face * 5 * s, shY = q.y - 38 * s - bob;
  const headX = shX + face * 3.5 * s, headY = q.y - 47 * s - bob;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const trimHex = trim.startsWith('#') ? trim : '#192032';
  const armSwing = celebrate ? 0 : stride * 9 * s * run;
  const legPose = (st) => {
    const kneeX = hipX + face * st * 11 * s * run;
    const kneeY = hipY + 10 * s - Math.max(0, st) * 3 * s;
    const footX = hipX + face * st * 16 * s * run;
    const footY = q.y - Math.max(0, -st) * 7 * s * run - 1.5 * s;
    return [kneeX, kneeY, footX, footY];
  };
  const legSide = (st, dark) => {
    const [kx, ky, fx, fy] = legPose(st);
    limb3D(ctx, hipX, hipY, kx, ky, 3.5 * s, 2.6 * s, skin, dark);
    const sx = lerp(kx, fx, .36), sy = lerp(ky, fy - 3.4 * s, .36);
    limb3D(ctx, kx, ky, sx, sy, 2.6 * s, 2.3 * s, skin, dark);
    limb3D(ctx, sx, sy, fx, fy - 2.2 * s, 2.4 * s, 1.8 * s, kit, dark);
    boot3D(ctx, fx, fy, s, face);
  };
  const armSide = (near) => {
    const ex = near ? shX + face * 5 * s + armSwing * .4 : shX - face * 4 * s - armSwing * .5;
    const hx = celebrate ? shX + (near ? 13 : -12) * s : shX + (near ? armSwing : -armSwing);
    const hy = celebrate ? headY - 15 * s : hipY + (near ? 3 : 4) * s;
    limb3D(ctx, shX, shY + 2 * s, ex, shY + 12 * s, 3 * s, 2.3 * s, kit, !near);
    limb3D(ctx, ex, shY + 12 * s, hx, hy, 2.2 * s, 1.7 * s, skin, !near);
    if (p.keeper) facet(ctx, [[hx - 3.6*s, hy - 1*s], [hx, hy - 4*s], [hx + 3.6*s, hy - 1*s],
      [hx + 2.4*s, hy + 3.6*s], [hx - 2.4*s, hy + 3.6*s]], near ? '#e8ecf2' : '#aeb6c2');
  };
  // Far arm + far leg (shadow facets, behind torso)
  armSide(false);
  legSide(stride2, true);
  // Torso: leaning low-poly jersey — chest plane, flank shadow, yoke.
  facet(ctx, [[shX - face*8.6*s, shY], [shX + face*2*s, shY - 1.6*s],
    [hipX + face*1.6*s, hipY + 3*s], [hipX - face*7.6*s, hipY + 3*s]], shade(kit, 52));
  facet(ctx, [[shX + face*2*s, shY - 1.6*s], [shX + face*8.6*s, shY + 1*s],
    [hipX + face*7.6*s, hipY + 3*s], [hipX + face*1.6*s, hipY + 3*s]], shade(kit, -52));
  facet(ctx, [[shX - face*8.6*s, shY], [shX + face*8.6*s, shY + 1*s],
    [shX + face*6.4*s, shY + 5.4*s], [shX - face*6.8*s, shY + 4.6*s]], shade(kit, 10));
  facet(ctx, [[hipX - face*7.9*s, hipY - 2.5*s], [hipX + face*7.9*s, hipY - 2.5*s],
    [hipX + face*7.6*s, hipY + 1*s], [hipX - face*7.6*s, hipY + 1*s]], shade(trimHex, -4));
  const kitLum = parseInt(kit.slice(1, 3), 16) * .3 + parseInt(kit.slice(3, 5), 16) * .59 + parseInt(kit.slice(5, 7), 16) * .11;
  text(ctx, String(playerNumber(p)), (shX + hipX) / 2, (shY + hipY) / 2 + 2 * s, 11 * s, kitLum > 150 ? '#241133' : '#ffffff', 950, 'center');
  // Shorts: faceted panels, lit front / shadow back.
  facet(ctx, [[hipX - face*8.4*s, hipY - 1*s], [hipX + face*1*s, hipY - 1*s],
    [hipX + face*.6*s, hipY + 8*s], [hipX - face*7.8*s, hipY + 8*s]], shade(trimHex, 24));
  facet(ctx, [[hipX + face*1*s, hipY - 1*s], [hipX + face*8.4*s, hipY - 1*s],
    [hipX + face*7.8*s, hipY + 8*s], [hipX + face*.6*s, hipY + 8*s]], shade(trimHex, -40));
  // Near leg + near arm in stride.
  legSide(stride, false);
  armSide(true);
  // Faceted profile head: skull planes, jaw, triangulated hair swept back.
  facet(ctx, [[headX - face*5.8*s, headY - 3.4*s], [headX - face*2.6*s, headY - 6.6*s],
    [headX + face*1.8*s, headY - 6.8*s], [headX + face*2.2*s, headY + 1.6*s],
    [headX - face*4.6*s, headY + 2.4*s]], shade(skin, 26));
  facet(ctx, [[headX + face*1.8*s, headY - 6.8*s], [headX + face*6.2*s, headY - 3*s],
    [headX + face*6.8*s, headY + .8*s], [headX + face*4.4*s, headY + 5.4*s],
    [headX + face*2.2*s, headY + 1.6*s]], shade(skin, -14));
  facet(ctx, [[headX - face*4.6*s, headY + 2.4*s], [headX + face*2.2*s, headY + 1.6*s],
    [headX + face*4.4*s, headY + 5.4*s], [headX, headY + 7*s], [headX - face*4*s, headY + 5.8*s]],
    shade(skin, -26));
  facet(ctx, [[headX - face*6.4*s, headY - 2.6*s], [headX - face*3.4*s, headY - 6.8*s],
    [headX + face*.6*s, headY - 7.2*s], [headX - face*.4*s, headY - 3.8*s],
    [headX - face*5*s, headY - 1*s]], shade(hair, 30));
  facet(ctx, [[headX + face*.6*s, headY - 7.2*s], [headX + face*5.2*s, headY - 4.6*s],
    [headX + face*5.8*s, headY - 2.2*s], [headX - face*.4*s, headY - 3.8*s]], shade(hair, -16));
  facet(ctx, [[headX - face*6.4*s, headY - 2.6*s], [headX - face*5*s, headY - 1*s],
    [headX - face*9.6*s, headY + 1.4*s], [headX - face*7.2*s, headY + 2.8*s]], shade(hair, -30));
  if (s > .8) facet(ctx, [[headX + face*3.4*s, headY - .8*s], [headX + face*5.2*s, headY - .8*s],
    [headX + face*5*s, headY + .4*s], [headX + face*3.6*s, headY + .4*s]], 'rgba(20,12,8,.6)');
  if (selected) {
    const tag = `#${playerNumber(p)} ${(p.shortName || club.short).toUpperCase()}`;
    rounded(ctx, q.x - 44, headY - 36 * s, 88, 21, 6, 'rgba(8,12,18,.94)', '#ffe66e', 1.4);
    text(ctx, tag, q.x, headY - 25.5 * s, 11.5, '#ffe66e', 950, 'center');
    ctx.strokeStyle = '#ffe66e'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(q.x + face * 22 * s, q.y - 10 * s); ctx.lineTo(q.x + face * 48 * s, q.y - 18 * s); ctx.stroke();
    ctx.fillStyle = '#ffe66e'; ctx.beginPath();
    ctx.moveTo(q.x + face * 58 * s, q.y - 20 * s);
    ctx.lineTo(q.x + face * 44 * s, q.y - 24 * s);
    ctx.lineTo(q.x + face * 46 * s, q.y - 10 * s);
    ctx.closePath(); ctx.fill();
  }
}

function drawChainLane(ctx, state, time) {
  // Golden tempo-chain lane from the carrier to the next forward option,
  // with a press ring on the nearest opponent closing him down.
  const owner = state.ball.owner;
  if (!owner || owner.team !== 0 || state.phase !== 'play') return;
  const mates = state.teams[0].filter(p => p !== owner && !p.keeper && p.x > owner.x - 30)
    .sort((a, b) => (Math.hypot(a.x - owner.x, a.y - owner.y) - (a.x - owner.x) * .45)
      - (Math.hypot(b.x - owner.x, b.y - owner.y) - (b.x - owner.x) * .45));
  const mate = mates[0]; if (!mate) return;
  const a = px(owner.x, owner.y), b = px(mate.x, mate.y);
  if (a.behind || b.behind) return;
  ctx.save();
  // Wide translucent passing lane painted on the turf, then the dashes.
  ctx.strokeStyle = 'rgba(255,217,77,.34)';
  ctx.lineWidth = Math.max(10, 15 * b.scale); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a.x, a.y - 4); ctx.lineTo(b.x, b.y - 4); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,77,.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.setLineDash([14, 9]); ctx.lineDashOffset = -time * 90;
  ctx.beginPath(); ctx.moveTo(a.x, a.y - 6); ctx.lineTo(b.x, b.y - 6); ctx.stroke();
  ctx.setLineDash([]);
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  ctx.fillStyle = '#ffd94d'; ctx.beginPath();
  ctx.moveTo(b.x + Math.cos(ang) * 16, b.y - 6 + Math.sin(ang) * 16);
  ctx.lineTo(b.x + Math.cos(ang + 2.6) * 13, b.y - 6 + Math.sin(ang + 2.6) * 13);
  ctx.lineTo(b.x + Math.cos(ang - 2.6) * 13, b.y - 6 + Math.sin(ang - 2.6) * 13);
  ctx.closePath(); ctx.fill();
  const presser = state.teams[1].filter(p => !p.keeper)
    .sort((m, n) => Math.hypot(m.x - owner.x, m.y - owner.y) - Math.hypot(n.x - owner.x, n.y - owner.y))[0];
  if (presser && Math.hypot(presser.x - owner.x, presser.y - owner.y) < 190) {
    const q = px(presser.x, presser.y);
    ctx.strokeStyle = 'rgba(255,92,92,.95)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(q.x, q.y + 3, 24 * q.scale, 11 * q.scale, 0, 0, TAU); ctx.stroke();
    const labX = is3D() ? q.x + 104 : q.x - 120;
    const labY = q.y - (is3D() ? 50 : 68) * q.scale;
    rounded(ctx, labX - 48, labY - 10, 96, 20, 7, 'rgba(120,10,24,.92)', '#ff8a8a', 1.2);
    text(ctx, 'PRESSING', labX, labY, 10.5, '#ffe1e1', 950, 'center');
  }
  ctx.restore();
}

function drawBall(ctx, state, time) {
  const b = state.ball, q = px(b.x, b.y, b.z || 0), ground = px(b.x, b.y);
  if (q.behind || ground.behind) return;
  ctx.fillStyle = 'rgba(4,20,14,.4)';
  ctx.beginPath(); ctx.ellipse(ground.x, ground.y + 2, 9 * ground.scale, 3.4 * ground.scale, 0, 0, TAU); ctx.fill();
  const speed = Math.hypot(b.vx, b.vy);
  if (speed > 36) {
    const prev = px(b.x - b.vx * .09, b.y - b.vy * .09, b.z || 0);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(q.x, q.y); ctx.stroke();
  }
  const r = Math.min(30, (is3D() ? 7.4 : 13) * q.scale);
  ctx.strokeStyle = 'rgba(255,230,110,.85)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(q.x, q.y, r + 4.5, 0, TAU); ctx.stroke();
  const g = ctx.createRadialGradient(q.x - r * .35, q.y - r * .4, r * .2, q.x, q.y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9d2dc');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#16202c'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#1c2430';
  for (let i = 0; i < 5; i += 1) {
    const a = time * 2 + i * TAU / 5;
    ctx.beginPath(); ctx.arc(q.x + Math.cos(a) * r * .58, q.y + Math.sin(a) * r * .58, r * .26, 0, TAU); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(q.x, q.y, r * .3, 0, TAU); ctx.fill();
}

function drawDynamicWeather(ctx, state, time) {
  const w = state.weather; if (!w) return;
  const now = weatherNow(w);
  if (now.rain > 0.03) {
    const drops = Math.floor(90 * now.rain);
    ctx.strokeStyle = `rgba(190,225,255,${0.10 + now.rain * 0.18})`; ctx.lineWidth = 1.4;
    const slant = Math.cos(w.windAngle) * 14 * w.windStrength;
    for (let i = 0; i < drops; i += 1) {
      const x = (rnd(i * 3) * W + time * (200 + slant * 8)) % W, y = (rnd(i * 7) * H + time * 640) % H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5 - slant, y + 15); ctx.stroke();
    }
    // Splash rings on the soaked pitch
    if (w.soaked > 0.4) for (let i = 0; i < 26; i += 1) {
      const sp = uv(rnd(i * 13), rnd(i * 17));
      const x = sp.x, y = sp.y;
      const r = 2 + ((time * 3 + i) % 1) * 6;
      ctx.strokeStyle = 'rgba(190,225,255,.35)'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * 0.55, 0, 0, TAU); ctx.stroke();
    }
  }
  if (now.fog > 0.05) for (let i = 0; i < 8; i += 1) {
    const y = 230 + i * 58, x = ((time * 26 + i * 230) % 1600) - 160;
    const g = ctx.createRadialGradient(x, y, 10, x, y, 330);
    g.addColorStop(0, `rgba(212,238,238,${0.15 * now.fog})`); g.addColorStop(1, 'rgba(212,238,238,0)');
    ctx.fillStyle = g; ctx.fillRect(0, y - 64, W, 128);
  }
  if (w.lightning > 0) { ctx.fillStyle = `rgba(235,242,255,${w.lightning * 0.28})`; ctx.fillRect(0, 0, W, H); }
}
function drawOffsideLine(ctx, state) {
  if (state.offsideFlash <= 0 || state.offsideLine == null) return;
  const top = px(state.offsideLine, FIELD.top), bot = px(state.offsideLine, FIELD.bottom);
  ctx.save();
  ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 3.4; ctx.setLineDash([12, 8]);
  ctx.beginPath(); ctx.moveTo(top.x, top.y - 30); ctx.lineTo(bot.x, bot.y + 16); ctx.stroke(); ctx.setLineDash([]);
  const mid = px(state.offsideLine, FIELD.midY);
  const labX = is3D() ? clamp(mid.x - 86, 110, W - 110) : top.x;
  const labY = is3D() ? clamp(mid.y - 120, 150, 520) : top.y + 26;
  rounded(ctx, labX - 74, labY - 14, 148, 28, 9, 'rgba(60,6,20,.92)', '#ff4d6d');
  text(ctx, 'VAR • OFFSIDE LINE', labX, labY, 11, '#ffd7de', 900, 'center');
  // Assistant referee flag at the near touchline
  const fx = bot.x, fy = bot.y + 34;
  ctx.strokeStyle = '#f2eee3'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 44); ctx.stroke();
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.moveTo(fx, fy - 44); ctx.lineTo(fx + 30, fy - 36); ctx.lineTo(fx, fy - 27); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawWeather(ctx, venue, time) {
  if (venue.rain) {
    ctx.strokeStyle = 'rgba(180,220,255,.4)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 130; i += 1) {
      const x = (rnd(i * 3) * W + time * 260) % W, y = (rnd(i * 7) * H + time * 620) % H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15); ctx.stroke();
    }
  } else if (venue.weather === 'Fog') {
    for (let i = 0; i < 7; i += 1) {
      const y = 240 + i * 62, x = ((time * 22 + i * 210) % 1500) - 110;
      const g = ctx.createRadialGradient(x, y, 10, x, y, 300);
      g.addColorStop(0, 'rgba(210,235,235,.13)'); g.addColorStop(1, 'rgba(210,235,235,0)');
      ctx.fillStyle = g; ctx.fillRect(0, y - 60, W, 120);
    }
  } else if (venue.weather === 'Ashfall') {
    ctx.fillStyle = 'rgba(255,170,110,.55)';
    for (let i = 0; i < 70; i += 1) {
      const x = (rnd(i * 5) * W + Math.sin(time + i) * 16 + W) % W, y = (rnd(i * 11) * H + time * 46) % H;
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, TAU); ctx.fill();
    }
  }
}

function drawHUD(ctx, state, venue, time) {
  const a = teamClub(state, 0), b = teamClub(state, 1);
  // Clean broadcast HUD: one score bug on top, two small system pills,
  // one bottom bar. Nothing sits on the pitch.
  rounded(ctx, 322, 12, 636, 58, 14, 'rgba(7,16,30,.96)', 'rgba(255,217,120,.55)', 1.8);
  shield(ctx, 338, 19, 32, 44, a.color, '#fff1c6', a.short);
  shield(ctx, 768, 19, 32, 44, b.color, '#fff1c6', b.short);
  text(ctx, a.name.split(' ').pop().toUpperCase(), 380, 42, 20, '#ffffff', 950);
  text(ctx, b.name.split(' ').pop().toUpperCase(), 756, 42, 20, '#ffffff', 950, 'right');
  rounded(ctx, 552, 18, 96, 46, 9, '#ffffff', null);
  text(ctx, `${state.score[0]} - ${state.score[1]}`, 600, 42, 32, '#101828', 950, 'center');
  rounded(ctx, 812, 18, 130, 46, 9, '#f6c945', null);
  text(ctx, prettyTime(state), 877, 36, 24, '#201503', 950, 'center');
  text(ctx, state.half === 1 ? '1ST HALF' : '2ND HALF', 877, 55, 10, '#5a4305', 900, 'center');
  // Commentary ticker, one slim line under the bug
  if (state.commentary) {
    rounded(ctx, 322, 76, 636, 26, 13, 'rgba(7,16,30,.88)', 'rgba(255,255,255,.16)', 1);
    text(ctx, state.commentary, 640, 89, 11.5, '#fff4d8', 850, 'center');
  }
  // Half progress, broadcast style
  {
    const prog = clamp(state.time / Math.max(1, state.matchSeconds), 0, 1);
    rounded(ctx, 372, 104, 536, 17, 8.5, 'rgba(7,16,30,.88)', 'rgba(255,255,255,.16)', 1);
    text(ctx, state.half === 1 ? '1ST HALF' : '2ND HALF', 470, 112, 10, '#ffe9a8', 950, 'right');
    rounded(ctx, 482, 108, 316, 7, 3.5, 'rgba(255,255,255,.22)', null);
    rounded(ctx, 482, 108, 316 * prog, 7, 3.5, '#f6c945', null);
    text(ctx, '90:00 FULL TIME', 810, 112, 10, '#ffe9a8', 950);
  }
  // System pills: decree left, weather right
  if (state.decree) {
    const dec = decreeNow(state);
    rounded(ctx, 18, 14, 252, 40, 12, 'rgba(38,14,58,.92)', 'rgba(255,217,120,.7)', 1.4);
    text(ctx, `♛ ${dec.label}  •  PRESTIGE ${Math.round(state.decree.prestige[0])}–${Math.round(state.decree.prestige[1])}`, 34, 34, 12, '#ffe9a8', 950);
  }
  if (state.weather) {
    const now = weatherNow(state.weather);
    rounded(ctx, 1010, 14, 252, 40, 12, 'rgba(7,26,40,.92)', 'rgba(140,200,255,.5)', 1.4);
    text(ctx, `${now.icon} ${now.label}`, 1026, 34, 12, '#cfeaff', 950);
  }
  // Substitution board, compact, only while it is up
  if (state.subBoard) {
    const sb = state.subBoard;
    rounded(ctx, 1010, 62, 252, 40, 12, 'rgba(8,10,16,.94)', '#ffd94d', 1.6);
    text(ctx, `SUB  ▼ ${sb.offNumber}   ▲ ${sb.onNumber}  ${sb.name.toUpperCase()}`, 1136, 82, 12.5, '#ffd94d', 950, 'center');
  }
  // Half-time team-talk panel
  if (state.phase === 'half') {
    rounded(ctx, 340, 300, 600, 150, 18, 'rgba(8,12,20,.94)', 'rgba(255,220,150,.55)', 1.6);
    text(ctx, 'HALF-TIME TEAM TALK', 640, 328, 19, '#fff0c4', 950, 'center');
    const talks = [['1  FIRE THEM UP', 'pressing + pace'], ['2  STAY CALM', 'accuracy + control'], ['3  TACTICAL FOCUS', 'shape + trap timing']];
    talks.forEach((t, i) => {
      const x = 364 + i * 192;
      rounded(ctx, x, 352, 180, 62, 12, i === state.talkChoice ? 'rgba(244,217,138,.92)' : 'rgba(255,255,255,.1)', null);
      text(ctx, t[0], x + 90, 374, 12.5, i === state.talkChoice ? '#2a2113' : '#f2eee3', 950, 'center');
      text(ctx, t[1], x + 90, 394, 10, i === state.talkChoice ? '#5a4a22' : '#b9c8c4', 750, 'center');
    });
    text(ctx, 'PRESS 1 / 2 / 3 — YOUR WORDS CHANGE THE SECOND HALF', 640, 432, 10.5, '#ffd98a', 850, 'center');
  }
  // Bottom broadcast bar: possession, controls, stamina, radar, league line
  ctx.fillStyle = 'rgba(7,16,30,.97)'; ctx.fillRect(0, 614, W, 106);
  ctx.fillStyle = '#f6c945'; ctx.fillRect(0, 614, W, 3);
  const card = (x, w) => rounded(ctx, x, 626, w, 58, 12, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.18)', 1.2);
  card(18, 150);
  text(ctx, 'POSSESSION', 93, 642, 10.5, '#ffd94d', 950, 'center');
  text(ctx, `${Math.round(state.possession[0])}%`, 93, 664, 26, '#ffffff', 950, 'center');
  rounded(ctx, 34, 676, 118, 5, 2.5, b.color, null);
  rounded(ctx, 34, 676, 118 * clamp(state.possession[0] / 100, 0, 1), 5, 2.5, a.color, null);
  card(182, 118);
  text(ctx, 'TEMPO CHAIN', 241, 642, 10.5, '#ffd94d', 950, 'center');
  text(ctx, String(state.chain?.team === 0 ? state.chain.count : 0), 241, 664, 26, '#ffffff', 950, 'center');
  for (let i = 0; i < 10; i += 1) {
    ctx.fillStyle = i < Math.min(10, state.chain?.team === 0 ? state.chain.count : 0) ? '#ffd94d' : 'rgba(255,255,255,.22)';
    ctx.beginPath(); ctx.arc(200 + i * 9.2, 679, 3, 0, TAU); ctx.fill();
  }
  [['LMB / J', 'PASS', `${state.stats[0].passes} played`], ['L', 'THROUGH', 'split the line'],
   ['RMB / K', 'SHOOT', `${state.stats[0].onTarget} of ${state.stats[0].shots} on target`], ['SPACE', 'TACKLE', `${state.stats[0].tackles} won back`]
  ].forEach((c, i) => {
    const x = 312 + i * 118;
    card(x, 108);
    text(ctx, c[0], x + 12, 642, 9.5, '#ffd94d', 950);
    text(ctx, c[1], x + 12, 662, 16.5, '#ffffff', 950);
    text(ctx, c[2], x + 12, 678, 9, '#aebfd0', 750);
  });
  card(790, 150);
  const sel = state.teams[0][state.selected];
  text(ctx, sel ? `STAMINA · #${playerNumber(sel)} ${(sel.shortName || a.short).toUpperCase()}` : 'STAMINA', 865, 642, 10.5, '#ffd94d', 950, 'center');
  text(ctx, `${Math.round(clamp(state.stamina, 0, 1) * 100)}%`, 865, 664, 24, '#ffffff', 950, 'center');
  rounded(ctx, 806, 676, 118, 5, 2.5, 'rgba(255,255,255,.18)', null);
  rounded(ctx, 806, 676, 118 * clamp(state.stamina, 0, 1), 5, 2.5, '#62e6a8', null);
  // Radar
  const rx = 954, ry = 626, rw = 308, rh = 58;
  rounded(ctx, rx - 6, ry - 6, rw + 12, rh + 12, 12, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.18)', 1.2);
  ctx.fillStyle = '#1d9e57'; ctx.fillRect(rx, ry, rw, rh);
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2; ctx.strokeRect(rx, ry, rw, rh);
  ctx.beginPath(); ctx.moveTo(rx + rw / 2, ry); ctx.lineTo(rx + rw / 2, ry + rh); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(rx + rw / 2, ry + rh / 2, 26, 15, 0, 0, TAU); ctx.stroke();
  ctx.strokeRect(rx, ry + 12, 34, rh - 24); ctx.strokeRect(rx + rw - 34, ry + 12, 34, rh - 24);
  const dot = (x, y, color, r = 3.4) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(rx + (x - FIELD.left) / (FIELD.right - FIELD.left) * rw, ry + (y - FIELD.top) / (FIELD.bottom - FIELD.top) * rh, r, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = .8; ctx.stroke(); };
  state.teams[0].forEach(p => dot(p.x, p.y, a.color));
  state.teams[1].forEach(p => dot(p.x, p.y, b.color));
  dot(state.ball.x, state.ball.y, '#ffffff', 4);
  if (state.league) {
    const lg = state.league;
    text(ctx, `3 DIVISIONS + CUP  •  ${CLUBS.length} CLUBS  •  ${lg.playerCount.toLocaleString('en-US')} PLAYERS  •  ${FORMATIONS.length} FORMATIONS  •  8 PASS & SHOT TYPES  •  4 CAMERAS (V)  •  ${SCENARIOS.length} SCENARIOS  •  ${DRILLS.length} DRILLS  •  ${COMMENTARY_LINES} COMMENTARY LINES`, 640, 704, 11, '#cfe0ee', 850, 'center');
  }
  // Shot charge
  if (state.charge > 0) {
    rounded(ctx, 540, 592, 200, 16, 8, 'rgba(0,0,0,.55)', null);
    rounded(ctx, 543, 595, 194 * clamp(state.charge, 0, 1), 10, 5, state.charge > .85 ? '#ff6c5e' : '#ffd94d', null);
  }
  // Toast
  if (state.toast) {
    rounded(ctx, 490, 112, 300, 40, 20, 'rgba(20,16,8,.9)', 'rgba(190,180,150,.4)', 1.4);
    text(ctx, `${state.toast.icon}  ${state.toast.text}`, 640, 132, 15, '#ffe66e', 950, 'center');
  }
  // Banner / goal moment
  if (state.phase === 'goal' || state.banner === 'GOAL!') {
    drawConfetti(ctx, time, state.seed, 170, { x: 60, y: 60, w: 1160, h: 560 });
    glow(ctx, 210, 210, 150, '#ffd94d', .5); glow(ctx, 1070, 210, 150, '#ff8a5e', .5);
    ctx.save(); ctx.translate(640, 250); ctx.rotate(-.035);
    const g = ctx.createLinearGradient(-330, 0, 330, 0);
    g.addColorStop(0, '#ff6c5e'); g.addColorStop(.5, '#ffd94d'); g.addColorStop(1, '#ff8a5e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-340, -58, 680, 116, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, 'GOAL!', 0, 4, 84, '#2a1608', 950, 'center');
    ctx.restore();
  } else if (state.banner && state.phase !== 'play') {
    rounded(ctx, 470, 196, 340, 52, 16, 'rgba(8,12,20,.88)', 'rgba(255,220,150,.45)');
    text(ctx, state.banner, 640, 222, 24, '#fff0c4', 950, 'center');
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  // Smoothed 3D camera rig: glides behind the selected player instead of
  // snapping, so depth motion reads as a real broadcast chase camera.
  const rig = { pos: null, look: null };
  return {
    draw(world, time, inMatch) {
      const state = world.state;
      const venue = VENUES[state.config.venue];
      if (state.camera === 3) {
        const sel = state.teams[0]?.[state.selected] || state.ball;
        const wantPos = { x: Math.max(36, sel.x - 178), y: sel.y - 58, z: 74 };
        const wantLook = {
          x: Math.min(FIELD.right + 90, sel.x + 305),
          y: lerp(sel.y, FIELD.midY, .42),
          z: 16,
        };
        if (!rig.pos || state.shotMode
          || Math.hypot(rig.pos.x - wantPos.x, rig.pos.y - wantPos.y) > 320) {
          rig.pos = { ...wantPos }; rig.look = { ...wantLook };
        } else {
          for (const k of ['x', 'y', 'z']) {
            rig.pos[k] = lerp(rig.pos[k], wantPos[k], .07);
            rig.look[k] = lerp(rig.look[k], wantLook[k], .07);
          }
        }
        setView(3, rig.pos, rig.look);
      } else {
        rig.pos = null; rig.look = null;
        setView(state.camera);
      }
      ctx.save();
      if (state.camera === 1) { ctx.translate(640, 360); ctx.scale(.93, .93); ctx.translate(-640, -360); }
      else if (state.camera === 2) {
        const focus = px(state.ball.x, state.ball.y);
        const fx = clamp(focus.x, 430, 850), fy = clamp(focus.y, 300, 520);
        ctx.translate(640, 380); ctx.scale(1.32, 1.32); ctx.translate(-fx, -fy);
      }
      skyline(ctx, venue, time);
      if (is3D()) stands3D(ctx, venue, time);
      else bowlStands(ctx, venue, time, state.crowdPulse || 0);
      drawPitch(ctx, venue, time);
      drawGoal(ctx, 0, venue); drawGoal(ctx, 1, venue);
      drawChainLane(ctx, state, time);
      const actors = [];
      state.teams.forEach((side, ti) => side.forEach(p => actors.push({ p, club: teamClub(state, ti) })));
      // Painter's algorithm by real depth: farthest first in 3D.
      actors.sort((m, n) => is3D()
        ? px(n.p.x, n.p.y).depth - px(m.p.x, m.p.y).depth
        : m.p.y - n.p.y);
      for (const { p, club } of actors) drawPlayer(ctx, p, club, state, time, p.team === 0 && p.index === state.selected);
      drawBall(ctx, state, time);
      drawGoal(ctx, 0, venue); drawGoal(ctx, 1, venue);
      drawOffsideLine(ctx, state);
      drawWeather(ctx, venue, time);
      drawDynamicWeather(ctx, state, time);
      if (!is3D()) foregroundStand(ctx, time);
      else {
        // Foreground turf falloff: the closest grass darkens toward the
        // lens, reinforcing depth under the hero player.
        const fg = ctx.createLinearGradient(0, 500, 0, 720);
        fg.addColorStop(0, 'rgba(2,26,12,0)'); fg.addColorStop(1, 'rgba(2,26,12,.30)');
        ctx.fillStyle = fg; ctx.fillRect(0, 500, W, 220);
      }
      // Vignette
      const v = ctx.createRadialGradient(640, 360, 420, 640, 360, 880);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,4,10,.08)');
      ctx.fillStyle = v; ctx.fillRect(-400, -300, W + 800, H + 600);
      ctx.restore();
      if (inMatch) drawHUD(ctx, state, venue, time);
    },
  };
}
