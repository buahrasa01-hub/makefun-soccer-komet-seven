import { CLUBS, FIELD, H, VENUES, W, clamp } from './config.js';

const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
function rounded(ctx, x, y, w, h, r, fill, stroke = null, width = 1) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function text(ctx, value, x, y, size = 16, color = '#fff', weight = 700, align = 'left') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px Inter, system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(value, x, y);
}
function glow(ctx, x, y, radius, color, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius); g.addColorStop(0, `${color}${Math.round(alpha * 55).toString(16).padStart(2, '0')}`); g.addColorStop(1, `${color}00`); ctx.fillStyle = g; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}
function paintBackdrop(ctx, world, time, menu = false) {
  const venue = VENUES[world.state.config.venue];
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, venue.sky); sky.addColorStop(.46, '#181c2b'); sky.addColorStop(1, venue.tint);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  glow(ctx, 640, 120, 270, venue.glow, .58); glow(ctx, 120, 180, 190, '#fb743f', .15); glow(ctx, 1155, 175, 180, '#6d91ff', .18);
  for (let i = 0; i < 16; i += 1) {
    const x = i * 94 - 18, h = 70 + rnd(i) * 98;
    ctx.fillStyle = i % 2 ? '#141923' : '#1b202b'; ctx.fillRect(x, 174 - h, 70, h);
    ctx.fillStyle = '#edaa62'; for (let wy = 0; wy < h - 22; wy += 25) for (let wx = 9; wx < 63; wx += 20) if (rnd(i * 13 + wy * 2 + wx) > .38) { ctx.globalAlpha = .18 + rnd(wx + wy) * .2; ctx.fillRect(x + wx, 174 - h + wy + 12, 7, 9); } ctx.globalAlpha = 1;
  }
  // Night-market roofs, strung lamps and stalls frame the stand.
  for (let side = 0; side < 2; side += 1) {
    const y = 166 + side * 468;
    for (let i = 0; i < 7; i += 1) {
      const x = 20 + i * 178;
      ctx.fillStyle = ['#bc5945', '#3a9b94', '#ae7c40', '#7352a1'][i % 4]; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 82, y - 17); ctx.lineTo(x + 160, y); ctx.lineTo(x + 158, y + 26); ctx.lineTo(x + 3, y + 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4c77c'; ctx.globalAlpha = .66; ctx.fillRect(x + 14, y + 9, 132, 3); ctx.globalAlpha = 1;
      glow(ctx, x + 80, y + 36, 48, '#ffcb6e', .27);
    }
  }
  // Crowd dots along the far and near stands.
  for (let i = 0; i < 180; i += 1) {
    const x = 65 + rnd(i + 8) * 1150;
    for (const y of [177 + rnd(i + 22) * 10, 632 + rnd(i + 45) * 27]) {
      const bob = Math.sin(time * 3 + i) * 1.4;
      ctx.fillStyle = ['#e6b77c', '#69c5bf', '#e47e84', '#b49cdb', '#f0e4bb'][i % 5]; ctx.globalAlpha = .38 + rnd(i + y) * .52;
      ctx.beginPath(); ctx.arc(x, y + bob, 1.2 + rnd(i) * 1.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 13; i += 1) {
    const x = 75 + i * 94, y = 136 + Math.sin(i * 1.8) * 11;
    ctx.strokeStyle = '#ddb76d'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.lineTo(x, y + 6); ctx.stroke();
    glow(ctx, x, y + 10, 38, venue.glow, .7); ctx.fillStyle = venue.glow; ctx.beginPath(); ctx.ellipse(x, y + 10, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#5c534b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(42, 184); ctx.quadraticCurveTo(640, 105, 1238, 184); ctx.stroke();
}
function paintPitch(ctx, world, time) {
  const f = FIELD, venue = VENUES[world.state.config.venue];
  ctx.save();
  ctx.shadowColor = '#000'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 9;
  const turf = ctx.createLinearGradient(0, f.top, 0, f.bottom); turf.addColorStop(0, '#246c62'); turf.addColorStop(.5, '#197162'); turf.addColorStop(1, '#125b54');
  ctx.fillStyle = '#161a20'; ctx.fillRect(f.left - 16, f.top - 16, f.right - f.left + 32, f.bottom - f.top + 32);
  ctx.fillStyle = turf; ctx.fillRect(f.left, f.top, f.right - f.left, f.bottom - f.top); ctx.restore();
  const stripe = (f.right - f.left) / 8;
  for (let i = 0; i < 8; i += 1) { ctx.fillStyle = i % 2 ? '#ffffff06' : '#001d2024'; ctx.fillRect(f.left + stripe * i, f.top, stripe, f.bottom - f.top); }
  const light = ctx.createRadialGradient(640, 390, 70, 640, 390, 600); light.addColorStop(0, '#a9f5cf0e'); light.addColorStop(1, '#090c1e4a'); ctx.fillStyle = light; ctx.fillRect(f.left, f.top, f.right - f.left, f.bottom - f.top);
  ctx.strokeStyle = '#e5f4ddbb'; ctx.lineWidth = 2;
  ctx.strokeRect(f.left + 2, f.top + 2, f.right - f.left - 4, f.bottom - f.top - 4);
  ctx.beginPath(); ctx.moveTo(f.midX, f.top); ctx.lineTo(f.midX, f.bottom); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(f.midX, f.midY, 71, 71, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#eff4df'; ctx.beginPath(); ctx.arc(f.midX, f.midY, 3, 0, Math.PI * 2); ctx.fill();
  for (const side of [0, 1]) {
    const x = side ? f.right : f.left, sign = side ? -1 : 1;
    ctx.strokeRect(x + sign * 154, f.midY - 130, -sign * 154, 260);
    ctx.strokeRect(x + sign * 63, f.midY - 78, -sign * 63, 156);
    ctx.beginPath(); ctx.arc(x + sign * 92, f.midY, 2.8, 0, Math.PI * 2); ctx.fill();
    const gx = side ? f.right + 14 : f.left - 14;
    ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = '#edddbb'; ctx.fillStyle = '#ffffff0a';
    ctx.fillRect(side ? f.right : f.left - 14, f.midY - 68, 14, 136); ctx.strokeRect(side ? f.right : f.left - 14, f.midY - 68, 14, 136);
    ctx.strokeStyle = '#c3d2c244'; ctx.lineWidth = 1;
    for (let y = f.midY - 59; y < f.midY + 68; y += 12) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + (side ? 20 : -20), y + 2); ctx.stroke(); }
    for (let xx = side ? f.right + 14 : f.left - 14; side ? xx <= f.right + 34 : xx >= f.left - 34; xx += side ? 9 : -9) { ctx.beginPath(); ctx.moveTo(xx, f.midY - 68); ctx.lineTo(xx, f.midY + 68); ctx.stroke(); }
    ctx.restore();
  }
  // Floodlights with broad soft cones.
  for (const x of [50, 1230]) {
    ctx.fillStyle = '#090e16'; ctx.fillRect(x - 7, 80, 14, 111); ctx.fillRect(x - 29, 74, 58, 13);
    glow(ctx, x, 83, 130, venue.glow, .35); ctx.fillStyle = '#fff5d0'; ctx.fillRect(x - 21, 76, 42, 5);
  }
  if (venue.rain) {
    ctx.strokeStyle = '#b9def52c'; ctx.lineWidth = 1;
    for (let i = 0; i < 115; i += 1) { const x = rnd(i + Math.floor(time * 70)) * W, y = rnd(i + 30) * H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); ctx.stroke(); }
    ctx.fillStyle = '#b7cbd20b'; ctx.fillRect(f.left, f.top, f.right - f.left, f.bottom - f.top);
  }
}
function player(ctx, p, selected, club, time) {
  const x = p.x, y = p.y, running = Math.hypot(p.vx, p.vy) > 30, stride = running ? Math.sin(p.anim * 2.4) : Math.sin(time * 2 + p.index) * .1;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#020a0c66'; ctx.beginPath(); ctx.ellipse(0, 12, 14 + Math.abs(stride) * 2, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (selected) { ctx.strokeStyle = '#fff4a8c8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 11, 19, 8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#fff5a8'; ctx.beginPath(); ctx.moveTo(0, -31); ctx.lineTo(-6, -39); ctx.lineTo(6, -39); ctx.fill(); }
  const limb = (ax, ay, bx, by, width, color) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); };
  const legA = stride * 7, legB = -stride * 7;
  limb(-4, 6, -6 + legA, 17, 4, '#171b24'); limb(-6 + legA, 17, -9 + legA, 21, 3, '#d8d9d3');
  limb(4, 6, 6 + legB, 17, 4, '#171b24'); limb(6 + legB, 17, 9 + legB, 21, 3, '#d8d9d3');
  limb(-9, -6, -13 - stride * 3, 4, 3.2, p.keeper ? '#d9e4ed' : club.color);
  limb(9, -6, 13 + stride * 3, 4, 3.2, p.keeper ? '#d9e4ed' : club.color);
  ctx.fillStyle = p.keeper ? '#d9e4ed' : club.color;
  ctx.beginPath(); ctx.roundRect(-10, -22, 20, 28, 5); ctx.fill();
  ctx.fillStyle = club.trim; ctx.globalAlpha = .63; ctx.fillRect(-2, -20, 4, 23); ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffffc9'; ctx.beginPath(); ctx.arc(0, -14, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#bd8568'; ctx.beginPath(); ctx.arc(0, -28, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17212b'; ctx.beginPath(); ctx.arc(0, -30, 7.5, Math.PI, Math.PI * 2); ctx.fill();
  if (selected) { ctx.globalAlpha = .4 + Math.sin(time * 7) * .12; ctx.fillStyle = '#ffed8c'; ctx.beginPath(); ctx.arc(0, -28, 11, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  ctx.fillStyle = '#f2eee4'; ctx.font = '700 8px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(p.index === 0 ? 1 : p.index + 3), x, y - 27);
}
function ball(ctx, b, time) {
  ctx.fillStyle = '#030b0e6d'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 3, 8 + b.z * .015, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(b.x, b.y - b.z); ctx.rotate(time * 3 + b.vx * .001);
  ctx.shadowColor = '#fff6d3'; ctx.shadowBlur = 10; ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#18252a'; for (let i = 0; i < 5; i += 1) { const a = i * Math.PI * 2 / 5; ctx.beginPath(); ctx.arc(Math.cos(a) * 3.3, Math.sin(a) * 3.3, 1.7, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function drawCrowdPulse(ctx, world, time) {
  if (world.state.crowdPulse <= 0) return;
  ctx.save(); ctx.globalAlpha = world.state.crowdPulse * .5;
  for (let i = 0; i < 15; i += 1) { const x = 70 + i * 82; ctx.strokeStyle = i % 2 ? '#ffcf74' : '#e68aff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 649); ctx.lineTo(x + Math.sin(time * 9 + i) * 9, 620 - world.state.crowdPulse * 30); ctx.stroke(); }
  ctx.restore();
}
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(world, time = 0, overlay = true) {
      const state = world.state;
      paintBackdrop(ctx, world, time, state.screen === 'menu'); paintPitch(ctx, world, time);
      state.teams.forEach((team, side) => team.forEach(p => player(ctx, p, side === 0 && p.index === state.selected, CLUBS[side === 0 ? state.config.club : state.config.opponent], time)));
      ball(ctx, state.ball, time); drawCrowdPulse(ctx, world, time);
      if (state.target) {
        ctx.save(); ctx.strokeStyle = '#fff4a8dd'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(state.target.x, state.target.y, 15 + Math.sin(time * 6) * 2, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(state.ball.x, state.ball.y); ctx.lineTo(state.target.x, state.target.y); ctx.stroke(); ctx.restore();
      }
      if (state.charge > 0) { const cx = state.teams[0][state.selected].x, cy = state.teams[0][state.selected].y - 49; rounded(ctx, cx - 24, cy, 48, 6, 4, '#17212b'); rounded(ctx, cx - 23, cy + 1, 46 * state.charge, 4, 3, state.charge > .8 ? '#ff795e' : '#f6d75c'); }
      if (overlay) this.hud(world, time);
      if (VENUES[state.config.venue].rain && state.screen !== 'menu') {
        ctx.save(); ctx.globalAlpha = .21; ctx.fillStyle = '#bbd7ec'; for (let i = 0; i < 64; i += 1) { const x = rnd(i + Math.floor(time * 80)) * W, y = (rnd(i + 23) * H + time * 280) % H; ctx.fillRect(x, y, 1.4, 9); } ctx.restore();
      }
    },
    hud(world, time) {
      const s = world.state, own = CLUBS[s.config.club], rival = CLUBS[s.config.opponent];
      rounded(ctx, 460, 14, 360, 73, 16, '#10141be9', '#ffffff1a');
      ctx.fillStyle = own.color; ctx.beginPath(); ctx.arc(484, 49, 13, 0, Math.PI * 2); ctx.fill(); text(ctx, own.short, 506, 39, 13, '#e7e7e7', 800); text(ctx, String(s.score[0]), 584, 51, 30, '#fff', 900, 'center'); text(ctx, '—', 640, 50, 18, '#929ba5', 700, 'center'); text(ctx, String(s.score[1]), 695, 51, 30, '#fff', 900, 'center'); text(ctx, rival.short, 744, 39, 13, '#e7e7e7', 800, 'center'); ctx.fillStyle = rival.color; ctx.beginPath(); ctx.arc(785, 49, 13, 0, Math.PI * 2); ctx.fill();
      const shownTime = s.screen === 'penalty' ? 'PEN' : `${String(Math.floor(Math.min(s.time, s.matchSeconds) / 60)).padStart(2, '0')}:${String(Math.floor(Math.min(s.time, s.matchSeconds) % 60)).padStart(2, '0')}`;
      rounded(ctx, 562, 75, 156, 22, 8, '#f5e9c5'); text(ctx, `${s.half === 1 ? '1ST' : '2ND'} HALF   ${shownTime}`, 640, 86, 10, '#1a2026', 850, 'center');
      rounded(ctx, 25, 24, 252, 50, 12, '#11161ee8', '#ffffff1a'); text(ctx, `${s.config.mode === 1 ? 'CUP ROUND ' + s.cupRound : s.config.mode === 2 ? 'SHOOTOUT' : 'NIGHT MARKET CUP'}`, 43, 42, 11, '#f5d98c', 800); text(ctx, `${s.config.venue >= 0 ? ['ROOFTOP LANTERNS', 'MONSOON RAIN', 'VOLCANO DUSK', 'HARBOUR FOG'][s.config.venue] : ''}`, 43, 59, 10, '#b6c4c8', 650);
      rounded(ctx, 1014, 24, 240, 50, 12, '#11161ee8', '#ffffff1a'); text(ctx, `POSSESSION   ${Math.round(s.possession[0])}% — ${Math.round(s.possession[1])}%`, 1030, 42, 11, '#e7eaf0', 750); text(ctx, `SHOTS ${s.stats[0]?.shots ?? 0}   ON TARGET ${s.stats[0]?.onTarget ?? 0}`, 1030, 60, 10, '#aeb9bf', 700);
      // Commentary ticker.
      rounded(ctx, 256, 658, 768, 40, 12, '#11161ee8', '#ffffff15'); ctx.fillStyle = '#f4d45e'; ctx.fillRect(272, 671, 3, 14); text(ctx, (s.commentary || 'THE NIGHT MARKET CUP IS UNDER WAY').slice(0, 94), 287, 678, 12, '#e7ece9', 650);
      // Radar.
      rounded(ctx, 1083, 574, 172, 100, 11, '#10151cdc', '#ffffff24'); text(ctx, 'TACTICAL RADAR', 1094, 586, 9, '#b7c9c8', 800);
      ctx.fillStyle = '#266c5f'; ctx.fillRect(1096, 596, 146, 64); ctx.strokeStyle = '#d2ead277'; ctx.lineWidth = 1; ctx.strokeRect(1096, 596, 146, 64); ctx.beginPath(); ctx.moveTo(1169, 596); ctx.lineTo(1169, 660); ctx.stroke(); ctx.beginPath(); ctx.arc(1169, 628, 11, 0, Math.PI * 2); ctx.stroke();
      for (let team = 0; team < 2; team += 1) for (const p of s.teams[team]) { const px = 1096 + (p.x - FIELD.left) / (FIELD.right - FIELD.left) * 146, py = 596 + (p.y - FIELD.top) / (FIELD.bottom - FIELD.top) * 64; ctx.fillStyle = team ? rival.color : own.color; ctx.beginPath(); ctx.arc(px, py, p.keeper ? 2.8 : 2.2, 0, Math.PI * 2); ctx.fill(); }
      const bx = 1096 + (s.ball.x - FIELD.left) / (FIELD.right - FIELD.left) * 146, by = 596 + (s.ball.y - FIELD.top) / (FIELD.bottom - FIELD.top) * 64; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 2.8, 0, Math.PI * 2); ctx.fill();
      // Stamina in the lower left.
      rounded(ctx, 27, 595, 203, 76, 11, '#10151ce8', '#ffffff1a'); text(ctx, `#${s.selected + 4}  ${own.short}  •  ${s.teams[0][s.selected]?.keeper ? 'KEEPER' : 'OUTFIELD'}`, 42, 612, 10, '#f1ecdc', 750); text(ctx, 'STAMINA', 42, 637, 9, '#aebbbc', 750); rounded(ctx, 100, 632, 110, 9, 4, '#263136'); rounded(ctx, 101, 633, 108 * s.stamina, 7, 3, s.stamina > .24 ? '#70d7ab' : '#ff7d61');
      if (s.phaseTimer > 0 && s.banner) {
        rounded(ctx, 490, 111, 300, 42, 14, '#10151de8', '#ffebbb48'); text(ctx, s.banner, 640, 132, 18, '#fff0c6', 900, 'center');
      }
      if (s.toast) { rounded(ctx, 490, 163, 300, 42, 12, '#d5a84eeb', '#fff2cd80'); text(ctx, `${s.toast.icon}   ${s.toast.text}`, 640, 184, 14, '#1c2126', 900, 'center'); }
      if (s.charge > 0) { rounded(ctx, 550, 623, 180, 23, 9, '#11151de8'); text(ctx, `SHOT POWER ${Math.round(s.charge * 100)}%`, 640, 635, 10, s.charge > .8 ? '#ff8c65' : '#f4e39c', 800, 'center'); }
      if (s.config.venue === 3) { const fog = ctx.createLinearGradient(0, 0, 0, H); fog.addColorStop(0, '#d5f1f20a'); fog.addColorStop(.5, '#c7e9ed0c'); fog.addColorStop(1, '#b3d9de15'); ctx.fillStyle = fog; ctx.fillRect(0, 0, W, H); }
    },
  };
}
