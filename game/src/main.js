import { CLUBS, DIFFICULTIES, FORMATIONS, MODES, TACTICS, VENUES, DT, FIELD, W, H, clamp } from './config.js';
import { SCENARIOS, DRILLS } from './challenges.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { drawMenu, drawPause, drawEnd } from './hud.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed')) || 1207;
const world = createWorld(seed);
const input = createInput(canvas);
const audio = createAudio();
const renderer = createRenderer(canvas);
let screen = 'menu';
let time = 0;
let prev = performance.now();
let accumulator = 0;
let muted = false;
let menuIndex = 0;
let shootoutPower = 0;
let shootoutAim = 0;
let shootoutRunning = false;
let flash = 0;
let targetState = 'menu';

function announce(message) { status.textContent = message; }
function beginMatch() {
  input.consume(); audio.unlock(); audio.setRain(VENUES[world.state.config.venue].rain);
  world.resetMatch(); screen = world.state.screen === 'penalty' ? 'penalty' : 'play'; targetState = screen;
  if (screen === 'play') audio.whistle();
  world.state.shotMode = false; announce(`${MODES[world.state.config.mode]}: ${CLUBS[world.state.config.club].name} versus ${CLUBS[world.state.config.opponent].name}.`);
}
function cycle(field, amount = 1) {
  const cfg = world.state.config;
  const sizes = { club: CLUBS.length, mode: MODES.length, difficulty: DIFFICULTIES.length, formation: FORMATIONS.length, tactic: TACTICS.length, venue: VENUES.length, scenario: SCENARIOS.length, drill: DRILLS.length };
  cfg[field] = (cfg[field] + amount + sizes[field]) % sizes[field];
  if (field === 'club') cfg.opponent = Math.floor(cfg.club / 20) * 20 + ((cfg.club % 20) + 7) % 20;
  if (field === 'venue') audio.setRain(VENUES[cfg.venue].rain);
}
function menuInput() {
  if (input.just('arrowleft')) { if (menuIndex === 0) cycle('club', -1); else cycle(['mode', 'difficulty', 'formation', 'tactic', 'venue'][menuIndex - 1], -1); }
  if (input.just('arrowright')) { if (menuIndex === 0) cycle('club'); else cycle(['mode', 'difficulty', 'formation', 'tactic', 'venue'][menuIndex - 1]); }
  const number = input.matching(/^[1-8]$/);
  if (number && input.just(number)) { world.state.config.club = Number(number) - 1; world.state.config.opponent = (world.state.config.club + 7) % 20; }
  if (input.just('arrowup')) menuIndex = (menuIndex + 5) % 6;
  if (input.just('arrowdown')) menuIndex = (menuIndex + 1) % 6;
  if (input.just('d')) cycle('difficulty');
  if (input.just('f')) cycle('formation');
  if (input.just('t')) cycle('tactic');
  if (input.just('v')) cycle('venue');
  if (input.just('c')) cycle('scenario');
  if (input.just('x')) cycle('drill');
  if (input.just('enter', ' ')) beginMatch();
  if (input.just('m')) { muted = !muted; audio.setMuted(muted); }
  input.consume();
}
function handleMatchInput() {
  if (input.just('m')) { muted = !muted; audio.setMuted(muted); }
  if (input.just('p', 'escape')) { screen = screen === 'pause' ? targetState : 'pause'; world.state.paused = screen === 'pause'; input.consume(); return; }
  if (screen === 'pause') {
    if (input.just('r')) beginMatch();
    input.consume(); return;
  }
  if (input.just('r')) { beginMatch(); input.consume(); return; }
  if (screen === 'end' && input.just('enter', ' ')) { screen = 'menu'; world.state.screen = 'menu'; menuIndex = 0; input.consume(); return; }
  if (screen === 'penalty') updatePenaltyInput();
  input.consume();
}
function updatePenaltyInput() {
  const p = world.state.penalty;
  if (p.phase === 'aim') {
    if (input.held('a', 'arrowleft')) shootoutAim = Math.max(-1, shootoutAim - .025);
    if (input.held('d', 'arrowright')) shootoutAim = Math.min(1, shootoutAim + .025);
    if (input.pointer) shootoutAim = clamp((input.pointer.y - FIELD.midY) / 150, -1, 1);
    if (input.held(' ')) { shootoutRunning = true; shootoutPower = Math.min(1, shootoutPower + .018); }
    if (shootoutRunning && !input.held(' ')) takePenalty();
  } else if (p.phase === 'keeper') {
    if (input.just('a', 'arrowleft')) p.keeper = -1;
    if (input.just('d', 'arrowright')) p.keeper = 1;
    if (input.just(' ')) resolvePenalty();
  }
}
function takePenalty() {
  const p = world.state.penalty;
  if (p.phase !== 'aim') return;
  const aimY = FIELD.midY + shootoutAim * 118;
  const strength = Math.max(.28, shootoutPower);
  const success = Math.abs(aimY - (FIELD.midY + p.keeper * 50)) > 39 || strength > .91;
  p.phase = 'keeper'; p.timer = 1.5; p.pendingGoal = success; p.pendingY = aimY; shootoutRunning = false;
  world.state.ball = { x: 180, y: FIELD.midY, z: 0, vx: 650 * strength, vy: (aimY - FIELD.midY) * 1.8, vz: 60, owner: null, lastTouch: 0 };
  world.state.stats[0].shots += 1; world.state.shots.push({ x: 180, y: FIELD.midY, team: 0, goal: success }); audio.kick();
}
function resolvePenalty() {
  const p = world.state.penalty;
  if (p.phase !== 'keeper') return;
  if (p.pendingGoal) { p.score[p.turn % 2] += 1; audio.goal(); } else audio.save();
  p.attempts[p.turn % 2] += 1; p.turn += 1; p.phase = 'result'; p.timer = 1.2;
  world.state.score = [p.score[0], p.score[1]];
  world.state.commentary = p.pendingGoal ? 'COOL AS YOU LIKE FROM THE SPOT!' : 'THE KEEPER READS IT! SAVED!';
}
function stepPenalty(dt) {
  const p = world.state.penalty;
  if (p.phase === 'keeper' && p.timer > 0) {
    p.timer -= dt; world.state.ball.x += world.state.ball.vx * dt; world.state.ball.y += world.state.ball.vy * dt; world.state.ball.vx *= .985;
    if (p.timer <= 0) resolvePenalty();
  } else if (p.phase === 'result') {
    p.timer -= dt;
    const done = p.turn >= 10 || (p.turn >= 6 && Math.abs(p.score[0] - p.score[1]) > Math.ceil((10 - p.turn) / 2));
    if (done) { world.state.screen = 'end'; world.state.result = p.score[0] > p.score[1] ? 'SHOOTOUT WINNERS' : p.score[0] < p.score[1] ? 'SHOOTOUT DEFEAT' : 'SUDDEN DEATH'; screen = 'end'; }
    else if (p.timer <= 0) { p.phase = 'aim'; p.aim = 0; p.keeper = 0; shootoutPower = 0; shootoutAim = 0; }
  }
}
function renderPenalty() {
  const p = world.state.penalty;
  ctx.fillStyle = '#0b111ab8'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff1ce'; ctx.font = '900 23px system-ui'; ctx.textAlign = 'center'; ctx.fillText('PENALTY SHOOTOUT', 640, 250);
  ctx.font = '800 17px system-ui'; ctx.fillText(`${CLUBS[world.state.config.club].short}  ${p.score[0]}  —  ${p.score[1]}  ${CLUBS[world.state.config.opponent].short}`, 640, 286);
  const centerX = 640, centerY = 410;
  ctx.fillStyle = '#b78d55'; ctx.fillRect(720, 330, 245, 160); ctx.strokeStyle = '#f4f1df'; ctx.lineWidth = 3; ctx.strokeRect(745, 355, 18, 110);
  ctx.strokeStyle = '#ffffffbb'; ctx.setLineDash([7, 7]); ctx.beginPath(); ctx.moveTo(centerX, centerY); ctx.lineTo(750, centerY + shootoutAim * 68); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#f7eddb'; ctx.beginPath(); ctx.arc(750, centerY + shootoutAim * 68, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2d164'; ctx.font = '700 13px system-ui'; ctx.fillText(p.phase === 'aim' ? `AIM ${Math.round((shootoutAim + 1) * 50)}%   •   HOLD SPACE ${Math.round(shootoutPower * 100)}%` : p.phase === 'keeper' ? 'KEEPER DIVE: A / D THEN SPACE' : 'NEXT KICK IN A MOMENT', 640, 530);
}
function sceneDraw() {
  renderer.draw(world, time, screen !== 'menu');
  if (screen === 'menu') drawMenu(ctx, world, time);
  if (screen === 'pause') drawPause(ctx, world);
  if (screen === 'end') drawEnd(ctx, world, time);
  if (screen === 'penalty') renderPenalty();
  if (screen === 'play' && flash > 0) { ctx.fillStyle = `rgba(255,245,210,${flash * .12})`; ctx.fillRect(0, 0, W, H); flash -= .02; }
}
function stageShot() {
  const shot = params.get('shot');
  if (!shot) return false;
  const chosen = ['start', 'play', 'end', 'goal'].includes(shot) ? shot : 'start';
  world.state.config.club = 0; world.state.config.opponent = 3; world.state.config.mode = 0; world.state.config.venue = 0;
  world.resetMatch(); world.state.shotMode = true; world.state.screen = chosen === 'start' ? 'menu' : 'play';
  screen = chosen === 'start' ? 'menu' : chosen === 'end' ? 'end' : 'play';
  if (chosen === 'end') {
    world.state.score = [3, 2]; world.state.time = 90; world.state.half = 2; world.state.result = 'AURELIA TAKES THE CROWN';
    world.state.commentary = 'FULL TIME IN THE SKY PALACE! AURELIA HOLDS ON FOR A THRILLING WIN.';
    Object.assign(world.state.stats[0], { shots: 12, onTarget: 7, passes: 114, tackles: 18, saves: 2, xg: 2.46 });
    Object.assign(world.state.stats[1], { shots: 9, onTarget: 5, passes: 92, tackles: 21, saves: 4, xg: 1.82 });
    world.state.shots = [{ x: 370, y: 470, team: 0 }, { x: 510, y: 330, team: 0 }, { x: 850, y: 280, team: 1 }, { x: 924, y: 446, team: 0, goal: true }, { x: 730, y: 350, team: 1 }, { x: 1024, y: 400, team: 0, goal: true }, { x: 288, y: 380, team: 1 }];
    world.state.subsUsed = [3, 2]; world.state.morale.level = [.86, .38];
  }
  if (chosen === 'play' || chosen === 'goal') {
    world.state.time = 67.4; world.state.half = 2; world.state.score = chosen === 'goal' ? [2, 1] : [2, 1];
    world.state.phase = chosen === 'goal' ? 'goal' : 'play'; world.state.phaseTimer = chosen === 'goal' ? 4 : 0;
    world.state.banner = chosen === 'goal' ? 'GOAL!' : ''; world.state.commentary = chosen === 'goal' ? 'JAKARTA AURELIA • WHAT A FINISH!' : 'AURELIA BREAK DOWN THE RIGHT • SPACE OPENS UP!';
    world.state.teams.forEach((side, ti) => side.forEach((p, i) => { p.x = p.homeX + (ti ? -34 : 44) + ((i * 37) % 40) - 20; p.y = p.homeY + ((i * 53 + ti * 29) % 56) - 28; p.anim = i * .9 + time; }));
    world.state.selected = 9; world.state.ball.x = chosen === 'goal' ? 1125 : 780; world.state.ball.y = chosen === 'goal' ? 410 : 352; world.state.ball.vx = chosen === 'goal' ? 0 : 200; world.state.ball.vy = chosen === 'goal' ? 0 : 56; world.state.ball.owner = chosen === 'goal' ? null : world.state.teams[0][9];
    world.state.stamina = .64; world.state.stats[0].shots = 6; world.state.stats[0].onTarget = 3; world.state.stats[1].shots = 4; world.state.stats[1].onTarget = 2;
    world.state.toast = chosen === 'goal' ? { text: 'FIRST GOAL', icon: '★', time: 4 } : null;
    if (chosen === 'play') {
      // Hero shot in the 3D behind-player camera: selected #10 large in the
      // foreground, teammates and opponents layered down the pitch to the
      // far goal and east stand.
      world.state.camera = 3;
      const place = (team, i, x, y, vx, vy) => {
        const p = world.state.teams[team][i];
        p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.anim = i * .9 + team * 1.7;
      };
      place(0, 9, 742, 452, 185, -24);   // selected, ball at his feet
      place(0, 8, 962, 330, 150, 18);
      place(0, 10, 918, 552, 142, -30);
      place(0, 7, 948, 232, 128, 34);
      place(0, 6, 688, 566, 96, -14);
      place(0, 5, 842, 286, 104, 22);
      place(0, 4, 626, 430, 60, 10);
      place(1, 4, 896, 448, -128, 16);   // presser facing the camera
      place(1, 5, 1006, 512, -112, -20);
      place(1, 2, 1046, 322, -86, 26);
      place(1, 3, 1072, 540, -92, -16);
      place(1, 6, 1018, 408, -104, 8);
      place(1, 0, 1148, 392, -18, 0);    // keeper in the far goal
      // Remaining players spread in shape, not clustered on the goalmouth.
      place(0, 0, 392, 420, 20, 0); place(0, 1, 548, 300, 70, 12);
      place(0, 2, 566, 520, 66, -10); place(0, 3, 610, 392, 74, 6);
      place(1, 1, 1088, 238, -70, 14); place(1, 7, 1058, 452, -96, -8);
      place(1, 8, 982, 262, -88, 18); place(1, 9, 1104, 596, -76, -14);
      place(1, 10, 1036, 640, -82, -6);
      world.state.teams[0][9].anim = .65;
      world.state.ball.x = 770; world.state.ball.y = 462; world.state.ball.z = 0;
      world.state.ball.vx = 120; world.state.ball.vy = -14;
      world.state.ball.owner = world.state.teams[0][9];
      // Aurelia showcase: royal decree, monsoon, VAR offside line, sub board, morale swing.
      world.state.weather.phase = 0; world.state.weather.next = 1; world.state.weather.soaked = .15;
      world.state.weather.windStrength = .2; world.state.weather.windAngle = -.35;
      world.state.offsideFlash = 0; world.state.offsideLine = null;
      world.state.subBoard = null;
      world.state.subsUsed = [1, 1];
      world.state.morale.level = [.78, .42]; world.state.morale.momentum = .62;
      world.state.decree.index = 0; world.state.decree.prestige = [74, 46];
      world.state.chain = { team: 0, count: 10, best: 10 }; world.state.stats[0].passes = 87; world.state.stats[0].tackles = 9;
      world.state.commentary = 'TEN-PASS TEMPO CHAIN — PHOENIX CAN\'T GET NEAR IT!';
    }
  }
  return true;
}
const isShot = stageShot();
if (isShot) { sceneDraw(); requestAnimationFrame(() => { sceneDraw(); window.__shotReady = true; }); }
else {
  function frame(now) {
    const elapsed = Math.min(.25, (now - prev) / 1000); prev = now; time += elapsed;
    if (screen === 'menu') menuInput(); else handleMatchInput();
    accumulator += elapsed;
    while (accumulator >= DT) {
      if (screen === 'play') world.step(DT, input, VENUES[world.state.config.venue]);
      else if (screen === 'penalty') stepPenalty(DT);
      if (screen === 'end' && world.state.screen === 'end' && world.state.config.mode === 1) { /* final screen remains stable */ }
      accumulator -= DT;
    }
    if (world.state.screen === 'end' && screen === 'play') { screen = 'end'; audio.whistle(); announce(world.state.result); }
    if (world.state.phase === 'goal' && world.state.phaseTimer > 0 && world.random() < .012) flash = .6;
    sceneDraw(); input.consume(); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
