// Broadcast perspective rendering for KOMET SEVEN. Gameplay remains in flat field
// coordinates; every visual is projected through art.js so the sim never changes.
import { CLUBS, FIELD, H, VENUES, W, clamp, lerp } from './config.js';
import { PITCH, TAU, drawConfetti, fillPoly, glow, pathPoly, pitchPoly, project, rgba, rnd, rounded, shade, shield, star, text } from './art.js';

export const SCREEN_TITLE = 'menu';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'end';

const HAIR = ['#17151a', '#3a261d', '#171b21', '#5b3b27', '#221a25', '#10141a', '#49301f'];
const SKIN = ['#c58b68', '#a86f52', '#e0aa80', '#8c5b42', '#d09972'];
const SPRAY = ['#ffffff', '#ffe06a', '#ff7a59', '#7fe7c4', '#83b8ff'];
function px(x, y, z = 0) { return project(x, y, z); }
function playerNumber(p) { return p.keeper ? 1 : p.index + 3; }
function teamClub(state, team) { return CLUBS[team === 0 ? state.config.club : state.config.opponent]; }
function prettyTime(s) {
  const t = Math.floor(Math.min(s.time, s.matchSeconds) / 60) * 60 + Math.floor(Math.min(s.time, s.matchSeconds) % 60);
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

function skyline(ctx, venue, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, shade(venue.sky, 10)); sky.addColorStop(.42, venue.sky); sky.addColorStop(.7, venue.tint); sky.addColorStop(1, '#080b13');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i += 1) {
    const x = rnd(i + 10) * W, y = rnd(i + 90) * 210;
    ctx.globalAlpha = .12 + rnd(i + 3) * .38; ctx.fillStyle = i % 9 ? '#f7edda' : venue.glow;
    ctx.fillRect(x, y, 1.3, 1.3);
  }
  ctx.globalAlpha = 1;
  glow(ctx, W / 2, 140, 420, venue.glow, .34);
  glow(ctx, 1060, 122, 250, venue.glow, .17);
  for (let layer = 0; layer < 3; layer += 1) {
    const base = 240 + layer * 16, tone = ['#111722', '#151b28', '#1a202d'][layer];
    for (let i = 0; i < 18; i += 1) {
      const w = 40 + rnd(i * 3 + layer) * 56, x = i * 76 - 26 + layer * 17, hgt = 38 + rnd(i + layer * 5) * (106 - layer * 14);
      ctx.fillStyle = tone; ctx.fillRect(x, base - hgt, w, hgt + 30);
      if (layer > 0 && rnd(i + layer) > .55) { ctx.fillStyle = shade(tone, 12); ctx.fillRect(x + w * .2, base - hgt - 14, w * .34, 14); }
      for (let wy = base - hgt + 9; wy < base - 7; wy += 13) for (let wx = 6; wx < w - 7; wx += 11) {
        if (rnd(i * 31 + wy * 3 + wx + layer * 7) > .63) {
          ctx.globalAlpha = .18 + rnd(wx + wy * 2) * .34; ctx.fillStyle = rnd(wx + wy) > .25 ? '#ffd58b' : '#90d9e7'; ctx.fillRect(x + wx, wy, 3, 5);
        }
      }
      ctx.globalAlpha = 1;
    }
  }
  // Towers and antennae, with red aviation lights.
  for (const [x, hg] of [[158, 160], [1108, 180], [962, 118]]) {
    ctx.fillStyle = '#0d121b'; ctx.fillRect(x - 3, 238 - hg, 6, hg); ctx.fillRect(x - 14, 238 - hg + 28, 28, 4);
    ctx.fillStyle = '#ff5b55'; ctx.globalAlpha = .55 + Math.sin(time * 2.6 + x) * .35; ctx.beginPath(); ctx.arc(x, 236 - hg, 2.2, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.fillStyle = 'rgba(3,7,12,.45)'; ctx.fillRect(0, 238, W, 24);
}

function floodlights(ctx, venue, time) {
  const towers = [[70, 58, 128], [642, 32, 96], [1210, 52, 136]];
  for (const [x, y, len] of towers) {
    ctx.fillStyle = '#0a0f18'; ctx.fillRect(x - 4, y + 18, 8, 290 - y);
    ctx.fillRect(x - 26, y + 10, 52, 10); ctx.fillRect(x - len * .38, y + 12, len * .76, 4);
    const flicker = .88 + Math.sin(time * 3 + x) * .05;
    for (let row = 0; row < 2; row += 1) for (let col = 0; col < 5; col += 1) {
      ctx.fillStyle = '#fff8dd'; ctx.fillRect(x - 28 + col * 12, y + row * 5, 9, 4);
    }
    glow(ctx, x, y + 2, len, '#fff2c8', .58 * flicker);
    ctx.save();
    const cone = ctx.createLinearGradient(0, y + 12, 0, 560);
    cone.addColorStop(0, rgba('#fff0b8', .13)); cone.addColorStop(.55, rgba(venue.glow, .045)); cone.addColorStop(1, rgba(venue.glow, 0));
    ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(x - 28, y + 14); ctx.lineTo(x + 28, y + 14);
    ctx.lineTo(x + len * .8, 590); ctx.lineTo(x - len * .8, 590); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const wash = ctx.createLinearGradient(0, PITCH.farY, 0, PITCH.nearY);
  wash.addColorStop(0, rgba('#fff1c5', .05)); wash.addColorStop(1, rgba(venue.glow, .09));
  fillPoly(ctx, [project(FIELD.left, FIELD.top), project(FIELD.right, FIELD.top), project(FIELD.right, FIELD.bottom), project(FIELD.left, FIELD.bottom)], wash);
}

function tieredStands(ctx, venue, time, crowdPulse) {
  const tiers = [
    { y: 170, h: 22, a: '#33465c', b: '#1d2a3a' },
    { y: 194, h: 20, a: '#3a5068', b: '#22344a' },
    { y: 216, h: 19, a: '#425a70', b: '#2a4056' },
    { y: 236, h: 17, a: '#4a6478', b: '#324a5e' },
  ];
  for (let t = 0; t < tiers.length; t += 1) {
    const tier = tiers[t];
    const top = project(FIELD.left - 80, FIELD.top - 40, 0).y + t * 9;
    const g = ctx.createLinearGradient(0, top, 0, top + tier.h);
    g.addColorStop(0, tier.a); g.addColorStop(1, tier.b);
    ctx.fillStyle = g; ctx.fillRect(0, top, W, tier.h + 6);
    ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.fillRect(0, top + tier.h + 2, W, 5);
    for (let i = 0; i < 92; i += 1) {
      const x = rnd(i + t * 41) * W, bob = Math.sin(time * (2.4 + rnd(i) * 2) + i + t) * (1.1 + crowdPulse * 3);
      const yy = top + 7 + bob + (i % 3) * 3;
      ctx.fillStyle = ['#e5b17d', '#da876d', '#9b8ed0', '#68b9ad', '#eedcaf', '#d5748a'][i % 6];
      ctx.globalAlpha = .5 + rnd(i + t) * .42;
      ctx.beginPath(); ctx.arc(x, yy, 2.6, 0, TAU); ctx.fill(); ctx.fillRect(x - 2.4, yy + 2, 4.8, 4.6);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,222,160,.08)'; ctx.fillRect(0, top, W, 1);
  }
  // Stairways break up the tiers; they read like a real stand.
  for (let i = 0; i < 9; i += 1) {
    const x = 18 + i * 150 + rnd(i) * 22;
    ctx.fillStyle = 'rgba(5,9,14,.42)'; ctx.fillRect(x, 168, 8, 94);
  }
  // Advert boards carry the venue and club mood.
  rounded(ctx, 0, 250, W, 25, 0, '#0c141b', '#ffffff10');
  for (let i = 0; i < 9; i += 1) {
    const x = 26 + i * 140;
    ctx.fillStyle = i % 2 ? rgba(venue.glow, .14) : '#ffffff08';
    ctx.fillRect(x, 253, 116, 15);
    text(ctx, ['KOMET SEVEN', 'NIGHT MARKET CUP', 'JAKARTA', 'ROOFTOP LEAGUE'][i % 4], x + 58, 261, 7, i % 2 ? '#f1d58d' : '#aab9bd', 800, 'center');
  }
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
    glow(ctx, x, y + 11, 17, color, .52);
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
  lanternString(ctx, 12, 350, 268, 292, 16, time, 6, 8);
  lanternString(ctx, 930, 1268, 268, 292, 16, time, 6, 11);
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
  // Surrounding apron
  fillPoly(ctx, pitchPoly(FIELD.left - 70, FIELD.right + 70, FIELD.top - 30, FIELD.bottom + 30), shade(venue.tint, 18));
  // Mowing stripes in perspective
  const stripes = 14;
  for (let i = 0; i < stripes; i += 1) {
    const x0 = FIELD.left + (FIELD.right - FIELD.left) * i / stripes;
    const x1 = FIELD.left + (FIELD.right - FIELD.left) * (i + 1) / stripes;
    const g = ctx.createLinearGradient(0, PITCH.farY, 0, PITCH.nearY);
    const base = i % 2 ? '#1d7a5c' : '#22936c';
    g.addColorStop(0, shade(base, -18)); g.addColorStop(1, shade(base, 14));
    fillPoly(ctx, pitchPoly(x0, x1, FIELD.top, FIELD.bottom), g);
  }
  // Floodlight sheen
  const sheen = ctx.createRadialGradient(640, 430, 80, 640, 430, 760);
  sheen.addColorStop(0, 'rgba(255,240,200,.14)'); sheen.addColorStop(1, 'rgba(0,0,0,.22)');
  fillPoly(ctx, pitchPoly(FIELD.left, FIELD.right, FIELD.top, FIELD.bottom), sheen);
  const line = (pts, w = 2.4) => { ctx.strokeStyle = 'rgba(255,255,250,.92)'; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); };
  const seg = (x0, y0, x1, y1, w) => line([px(x0, y0), px(x1, y1)], w);
  seg(FIELD.left, FIELD.top, FIELD.right, FIELD.top, 3); seg(FIELD.right, FIELD.top, FIELD.right, FIELD.bottom, 3);
  seg(FIELD.right, FIELD.bottom, FIELD.left, FIELD.bottom, 3); seg(FIELD.left, FIELD.bottom, FIELD.left, FIELD.top, 3);
  seg(FIELD.midX, FIELD.top, FIELD.midX, FIELD.bottom);
  // Centre circle as projected ellipse
  const c = px(FIELD.midX, FIELD.midY);
  ctx.strokeStyle = 'rgba(255,255,250,.92)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(c.x, c.y, 118 * c.scale, 54 * c.scale, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(c.x, c.y, 3.4, 0, TAU); ctx.fill();
  for (const side of [0, 1]) {
    const gx = side ? FIELD.right : FIELD.left, dir = side ? -1 : 1;
    const bx = gx + dir * 150, sx = gx + dir * 62;
    seg(gx, FIELD.midY - 132, bx, FIELD.midY - 132); seg(bx, FIELD.midY - 132, bx, FIELD.midY + 132); seg(bx, FIELD.midY + 132, gx, FIELD.midY + 132);
    seg(gx, FIELD.midY - 62, sx, FIELD.midY - 62); seg(sx, FIELD.midY - 62, sx, FIELD.midY + 62); seg(sx, FIELD.midY + 62, gx, FIELD.midY + 62);
    const spot = px(gx + dir * 104, FIELD.midY);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(spot.x, spot.y, 3, 0, TAU); ctx.fill();
    // Penalty arc
    ctx.beginPath(); ctx.ellipse(spot.x, spot.y, 62 * spot.scale, 30 * spot.scale, 0, side ? Math.PI * .62 : -Math.PI * .38, side ? Math.PI * 1.38 : Math.PI * .38); ctx.stroke();
  }
  // Corner arcs + flags
  for (const [cx, cy] of [[FIELD.left, FIELD.top], [FIELD.right, FIELD.top], [FIELD.left, FIELD.bottom], [FIELD.right, FIELD.bottom]]) {
    const p = px(cx, cy);
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 26 * p.scale); ctx.stroke();
    ctx.fillStyle = '#ff6c5e'; ctx.beginPath(); ctx.moveTo(p.x, p.y - 26 * p.scale); ctx.lineTo(p.x + 13 * p.scale, p.y - 21 * p.scale); ctx.lineTo(p.x, p.y - 16 * p.scale); ctx.closePath(); ctx.fill();
  }
}

function drawGoal(ctx, side, venue) {
  const gx = side ? FIELD.right : FIELD.left, dir = side ? 1 : -1;
  const top = FIELD.midY - 62, bot = FIELD.midY + 62, depth = 34;
  const a = px(gx, top), b = px(gx, bot);
  const a2 = px(gx + dir * depth, top + 10), b2 = px(gx + dir * depth, bot - 10);
  const h = 44 * a.scale;
  // Net
  ctx.strokeStyle = 'rgba(240,248,255,.4)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 6; i += 1) {
    const t = i / 6;
    ctx.beginPath(); ctx.moveTo(lerp(a.x, b.x, t), lerp(a.y, b.y, t) - h); ctx.lineTo(lerp(a2.x, b2.x, t), lerp(a2.y, b2.y, t) - h * .72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lerp(a.x, a2.x, t), lerp(a.y, a2.y, t) - lerp(h, h * .72, t)); ctx.lineTo(lerp(b.x, b2.x, t), lerp(b.y, b2.y, t) - lerp(h, h * .72, t)); ctx.stroke();
  }
  fillPoly(ctx, [{ x: a.x, y: a.y - h }, { x: a2.x, y: a2.y - h * .72 }, { x: b2.x, y: b2.y - h * .72 }, { x: b.x, y: b.y - h }], 'rgba(220,240,255,.10)');
  // Posts + crossbar
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x, a.y - h); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x, b.y - h); ctx.moveTo(a.x, a.y - h); ctx.lineTo(b.x, b.y - h); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,110,.85)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(a.x, a.y - h); ctx.lineTo(b.x, b.y - h); ctx.stroke();
}

function drawPlayer(ctx, p, club, state, time, selected) {
  const q = px(p.x, p.y);
  const s = q.scale * 1.18;
  const speed = Math.hypot(p.vx || 0, p.vy || 0);
  const run = clamp(speed / 190, 0, 1);
  const phase = p.anim * 2.4;
  const bob = Math.abs(Math.sin(phase)) * 3.2 * run;
  const celebrate = state.phase === 'goal' && p.team === (state.score[0] > state.score[1] ? 0 : 1);
  // Shadow
  ctx.fillStyle = 'rgba(4,20,14,.42)';
  ctx.beginPath(); ctx.ellipse(q.x, q.y + 2, 15 * s, 5 * s, 0, 0, TAU); ctx.fill();
  if (selected) {
    ctx.strokeStyle = '#ffe66e'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(q.x, q.y + 2, 21 * s, 8 * s, 0, 0, TAU); ctx.stroke();
    glow(ctx, q.x, q.y - 18 * s, 30 * s, '#ffe66e', .35);
  }
  const hipY = q.y - 17 * s - bob, shoulderY = q.y - 36 * s - bob, headY = q.y - 46 * s - bob;
  const swing = Math.sin(phase) * 10 * s * (0.25 + run);
  const skin = SKIN[(p.index + p.team * 3) % SKIN.length];
  const hair = HAIR[(p.index * 2 + p.team) % HAIR.length];
  const kit = p.keeper ? '#f4f1e6' : club.color;
  const trim = p.keeper ? '#233044' : club.trim;
  ctx.lineCap = 'round';
  // Legs (socks + boots)
  for (const dir of [-1, 1]) {
    const footX = q.x + dir * 5 * s + swing * dir, footY = q.y - Math.max(0, Math.cos(phase * dir)) * 4 * s * run;
    ctx.strokeStyle = skin; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(q.x + dir * 3.4 * s, hipY); ctx.lineTo(footX, footY - 6 * s); ctx.stroke();
    ctx.strokeStyle = kit; ctx.lineWidth = 5.4 * s;
    ctx.beginPath(); ctx.moveTo(lerp(q.x + dir * 3.4 * s, footX, .55), lerp(hipY, footY - 6 * s, .55)); ctx.lineTo(footX, footY - 6 * s); ctx.stroke();
    ctx.fillStyle = '#16181f'; ctx.beginPath(); ctx.ellipse(footX + 2.4 * s, footY - 2 * s, 5.4 * s, 2.6 * s, 0, 0, TAU); ctx.fill();
  }
  // Shorts
  ctx.fillStyle = trim;
  ctx.beginPath(); ctx.roundRect(q.x - 8.6 * s, hipY - 4 * s, 17.2 * s, 10 * s, 3 * s); ctx.fill();
  // Arms
  for (const dir of [-1, 1]) {
    const handX = celebrate ? q.x + dir * 13 * s : q.x + dir * 11 * s - swing * dir * .8;
    const handY = celebrate ? headY - 13 * s : hipY + 3 * s;
    ctx.strokeStyle = skin; ctx.lineWidth = 4.6 * s;
    ctx.beginPath(); ctx.moveTo(q.x + dir * 7.6 * s, shoulderY + 3 * s); ctx.lineTo(handX, handY); ctx.stroke();
    if (p.keeper) { ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(handX, handY, 4.6 * s, 0, TAU); ctx.fill(); }
  }
  // Torso jersey with sash + number
  const torso = ctx.createLinearGradient(q.x - 10 * s, shoulderY, q.x + 10 * s, hipY);
  torso.addColorStop(0, shade(kit, 26)); torso.addColorStop(1, shade(kit, -22));
  ctx.fillStyle = torso;
  ctx.beginPath(); ctx.roundRect(q.x - 9.4 * s, shoulderY, 18.8 * s, 21 * s, 5 * s); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(q.x - 9.4 * s, shoulderY, 18.8 * s, 21 * s, 5 * s); ctx.clip();
  ctx.fillStyle = rgba(trim.startsWith('#') ? trim : '#192032', .85);
  ctx.beginPath(); ctx.moveTo(q.x - 10 * s, hipY); ctx.lineTo(q.x + 3 * s, shoulderY); ctx.lineTo(q.x + 10 * s, shoulderY); ctx.lineTo(q.x - 3 * s, hipY); ctx.closePath(); ctx.fill();
  ctx.restore();
  text(ctx, String(playerNumber(p)), q.x, shoulderY + 10.5 * s, 10.5 * s, '#ffffff', 900, 'center');
  // Head + hair
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(q.x, headY, 7.4 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(q.x, headY - 2.2 * s, 7.4 * s, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.fillRect(q.x - 7.4 * s, headY - 4.4 * s, 14.8 * s, 3.4 * s);
  if (selected) text(ctx, `#${playerNumber(p)} ${club.short}`, q.x, headY - 17 * s, 10, '#ffe66e', 900, 'center');
}

function drawBall(ctx, state, time) {
  const b = state.ball, q = px(b.x, b.y, b.z || 0), ground = px(b.x, b.y);
  ctx.fillStyle = 'rgba(4,20,14,.4)';
  ctx.beginPath(); ctx.ellipse(ground.x, ground.y + 2, 9 * ground.scale, 3.4 * ground.scale, 0, 0, TAU); ctx.fill();
  const speed = Math.hypot(b.vx, b.vy);
  if (speed > 260) {
    ctx.strokeStyle = 'rgba(255,240,190,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(q.x - b.vx * .07, q.y - b.vy * .07); ctx.lineTo(q.x, q.y); ctx.stroke();
  }
  const r = 8.6 * q.scale;
  const g = ctx.createRadialGradient(q.x - r * .35, q.y - r * .4, r * .2, q.x, q.y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9d2dc');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1c2430';
  for (let i = 0; i < 5; i += 1) {
    const a = time * 2 + i * TAU / 5;
    ctx.beginPath(); ctx.arc(q.x + Math.cos(a) * r * .58, q.y + Math.sin(a) * r * .58, r * .26, 0, TAU); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(q.x, q.y, r * .3, 0, TAU); ctx.fill();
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
  // Score bug
  rounded(ctx, 452, 16, 376, 62, 16, 'rgba(10,15,24,.88)', 'rgba(255,220,150,.4)', 1.4);
  shield(ctx, 472, 26, 34, 42, a.color, '#fff1c6', a.short);
  shield(ctx, 774, 26, 34, 42, b.color, '#fff1c6', b.short);
  text(ctx, String(state.score[0]), 566, 47, 36, '#ffffff', 950, 'center');
  text(ctx, '—', 640, 47, 24, '#9fb3b8', 800, 'center');
  text(ctx, String(state.score[1]), 714, 47, 36, '#ffffff', 950, 'center');
  rounded(ctx, 566, 82, 148, 26, 13, '#f4d98a', null);
  text(ctx, `${state.half === 1 ? '1ST' : '2ND'} HALF  ${prettyTime(state)}`, 640, 95, 12.5, '#2a2113', 900, 'center');
  // Venue card
  rounded(ctx, 22, 16, 238, 54, 14, 'rgba(10,15,24,.82)', 'rgba(255,255,255,.16)');
  text(ctx, 'NIGHT MARKET CUP', 40, 36, 13, '#ffd98a', 900);
  text(ctx, `${venue.name} • ${venue.weather}`.toUpperCase(), 40, 56, 10, '#b9c8c4', 750);
  // Stats card
  rounded(ctx, 1020, 16, 238, 54, 14, 'rgba(10,15,24,.82)', 'rgba(255,255,255,.16)');
  text(ctx, `POSSESSION  ${Math.round(state.possession[0])}% — ${Math.round(state.possession[1])}%`, 1038, 36, 11.5, '#f2eee3', 850);
  text(ctx, `SHOTS ${state.stats[0].shots}   ON TARGET ${state.stats[0].onTarget}`, 1038, 56, 11.5, '#b9c8c4', 750);
  // Commentary ticker
  rounded(ctx, 300, 668, 680, 36, 18, 'rgba(8,12,20,.88)', 'rgba(255,220,150,.3)');
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(322, 678, 4, 16);
  text(ctx, state.commentary || '', 340, 686, 13.5, '#fff4d8', 850);
  // Player card + stamina
  const sel = state.teams[0][state.selected];
  if (sel) {
    rounded(ctx, 22, 622, 216, 62, 14, 'rgba(10,15,24,.85)', 'rgba(255,255,255,.16)');
    text(ctx, `#${playerNumber(sel)} ${a.short} • ${sel.keeper ? 'KEEPER' : 'OUTFIELD'}`, 40, 642, 12.5, '#ffffff', 900);
    text(ctx, 'STAMINA', 40, 666, 9.5, '#9fb3b8', 800);
    rounded(ctx, 104, 660, 116, 9, 4.5, 'rgba(255,255,255,.16)', null);
    rounded(ctx, 104, 660, 116 * clamp(state.stamina, 0, 1), 9, 4.5, '#62e6a8', null);
  }
  // Shot charge
  if (state.charge > 0) {
    rounded(ctx, 540, 622, 200, 16, 8, 'rgba(0,0,0,.55)', null);
    rounded(ctx, 543, 625, 194 * clamp(state.charge, 0, 1), 10, 5, state.charge > .85 ? '#ff6c5e' : '#ffd94d', null);
  }
  // Radar
  rounded(ctx, 1052, 580, 206, 104, 14, 'rgba(8,16,14,.88)', 'rgba(255,255,255,.2)');
  text(ctx, 'TACTICAL RADAR', 1068, 596, 9.5, '#cfe3d8', 900);
  const rx = 1066, ry = 606, rw = 178, rh = 62;
  ctx.fillStyle = '#17604a'; ctx.fillRect(rx, ry, rw, rh);
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.strokeRect(rx, ry, rw, rh);
  ctx.beginPath(); ctx.moveTo(rx + rw / 2, ry); ctx.lineTo(rx + rw / 2, ry + rh); ctx.stroke();
  const dot = (x, y, color, r = 3) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(rx + (x - FIELD.left) / (FIELD.right - FIELD.left) * rw, ry + (y - FIELD.top) / (FIELD.bottom - FIELD.top) * rh, r, 0, TAU); ctx.fill(); };
  state.teams[0].forEach(p => dot(p.x, p.y, a.color));
  state.teams[1].forEach(p => dot(p.x, p.y, b.color));
  dot(state.ball.x, state.ball.y, '#ffffff', 3.6);
  // Toast
  if (state.toast) {
    rounded(ctx, 490, 122, 300, 40, 20, 'rgba(20,16,8,.9)', 'rgba(255,217,77,.7)', 1.4);
    text(ctx, `${state.toast.icon}  ${state.toast.text}`, 640, 142, 15, '#ffe66e', 950, 'center');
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
  return {
    draw(world, time, inMatch) {
      const state = world.state;
      const venue = VENUES[state.config.venue];
      skyline(ctx, venue, time);
      floodlights(ctx, venue, time);
      tieredStands(ctx, venue, time, state.crowdPulse || 0);
      stadiumArch(ctx, venue, time);
      drawPitch(ctx, venue, time);
      drawGoal(ctx, 0, venue); drawGoal(ctx, 1, venue);
      lanterning(ctx, time);
      const actors = [];
      state.teams.forEach((side, ti) => side.forEach(p => actors.push({ p, club: teamClub(state, ti) })));
      actors.sort((m, n) => m.p.y - n.p.y);
      for (const { p, club } of actors) drawPlayer(ctx, p, club, state, time, p.team === 0 && p.index === state.selected);
      drawBall(ctx, state, time);
      drawWeather(ctx, venue, time);
      // Vignette
      const v = ctx.createRadialGradient(640, 360, 420, 640, 360, 880);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,4,10,.42)');
      ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
      if (inMatch) drawHUD(ctx, state, venue, time);
    },
  };
}
