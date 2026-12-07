import { CLUBS, FIELD, FORMATION_POINTS, clamp, dist } from './config.js';

export const makePlayer = (team, index, x, y, keeper = false) => ({ team, index, x, y, homeX: x, homeY: y, vx: 0, vy: 0, keeper, stamina: 1, anim: index * .79 + team * 1.4, flash: 0, tackle: 0, run: 0 });
function createTeam(team, club, flip, formation) {
  const points = FORMATION_POINTS[formation];
  return points.map((point, index) => makePlayer(team, index, FIELD.left + (FIELD.right - FIELD.left) * (flip ? 1 - point[0] : point[0]), FIELD.top + (FIELD.bottom - FIELD.top) * point[1], index === 0));
}
export function createWorld(seed = 1) {
  const state = {
    screen: 'menu', config: { club: 0, opponent: 3, mode: 0, difficulty: 1, formation: 0, tactic: 1, venue: 0 },
    teams: [[], []], ball: { x: FIELD.midX, y: FIELD.midY, vx: 0, vy: 0, z: 0, vz: 0, owner: null, lastTouch: 0 },
    score: [0, 0], time: 0, half: 1, phase: 'kickoff', phaseTimer: 0, banner: 'KICK OFF', commentary: 'The rooftop lights are on. Let the night begin!', possession: [50, 50], stats: [null, null], selected: 6, stamina: 1,
    shots: [], events: [], toast: null, goals: 0, goalScorers: [0, 0], target: null, charge: 0, celebration: 0, paused: false, cupRound: 1, cupScores: [], penalty: { turn: 0, score: [0, 0], timer: 0, phase: 'aim', aim: 0, keeper: 0, attempts: [0, 0] }, matchSeconds: 90, added: 0, seed, rng: seed >>> 0, rain: [], crowdPulse: 0, result: '', shotMode: false, pendingRestart: null, postScored: false,
  };
  function random() { state.rng = (state.rng * 1664525 + 1013904223) >>> 0; return state.rng / 4294967296; }
  function freshStats() { return { shots: 0, onTarget: 0, passes: 0, tackles: 0, saves: 0, fouls: 0, possession: 0, touches: 0, xg: 0 }; }
  function buildTeams() {
    state.teams = [createTeam(0, CLUBS[state.config.club], false, ['2-3-1', '3-2-1', '2-2-2'][state.config.formation]), createTeam(1, CLUBS[state.config.opponent], true, ['2-3-1', '3-2-1', '2-2-2'][state.config.formation])];
  }
  function kickoff(team = 0) {
    state.ball = { x: FIELD.midX, y: FIELD.midY, vx: 0, vy: 0, z: 0, vz: 0, owner: null, lastTouch: team };
    state.teams.forEach((side, ti) => side.forEach((p, i) => {
      p.x = p.homeX; p.y = p.homeY; p.vx = 0; p.vy = 0;
      if (i === 6 && ti === team) { p.x = FIELD.midX - (team ? 25 : -25); p.y = FIELD.midY; }
    }));
    state.phase = 'kickoff'; state.phaseTimer = 1.25; state.banner = 'KICK OFF';
  }
  function resetMatch() {
    state.score = [0, 0]; state.time = 0; state.half = 1; state.matchSeconds = 90; state.added = 0; state.phase = 'play'; state.phaseTimer = 0; state.banner = 'KICK OFF'; state.goals = 0; state.goalScorers = [0, 0]; state.shots = []; state.events = []; state.selected = 6; state.stamina = 1; state.toast = null; state.cupScores = []; state.penalty = { turn: 0, score: [0, 0], timer: 0, phase: 'aim', aim: 0, keeper: 0, attempts: [0, 0] }; state.result = ''; state.teams = [[], []]; state.stats = [freshStats(), freshStats()]; state.pendingRestart = null; state.postScored = false;
    buildTeams(); kickoff(0);
    state.screen = state.config.mode === 2 ? 'penalty' : 'play';
    if (state.screen === 'penalty') { state.banner = 'BEST OF FIVE • SHOOTOUT'; state.penalty.phase = 'aim'; }
  }
  function closest(team, x = state.ball.x, y = state.ball.y, excludeKeeper = false) {
    return state.teams[team].filter(p => !excludeKeeper || !p.keeper).sort((a, b) => dist(a, { x, y }) - dist(b, { x, y }))[0];
  }
  function bestMate(team, player) {
    const attackDir = team === 0 ? 1 : -1;
    return state.teams[team].filter(p => p !== player && !p.keeper).sort((a, b) => (b.x - a.x) * attackDir + Math.abs(b.y - state.ball.y) * -.18 - ((a.x - a.x) * attackDir + Math.abs(a.y - state.ball.y) * -.18))[0];
  }
  function announce(text, event) {
    state.commentary = text; state.events.push(event); state.events = state.events.slice(-10);
  }
  function toast(text, icon = '✦') { state.toast = { text, icon, time: 3.2 }; }
  function goal(team) {
    state.score[team] += 1; state.goals += 1; state.goalScorers[team] += 1;
    state.stats[team].onTarget += 1;
    state.celebration = 4.4; state.phase = 'goal'; state.phaseTimer = 3.6; state.banner = 'GOAL!'; state.crowdPulse = 1;
    announce(`${CLUBS[team === 0 ? state.config.club : state.config.opponent].name.toUpperCase()} • WHAT A FINISH!`, 'goal');
    state.toast = { text: state.goalScorers[team] >= 3 ? 'HAT-TRICK HERO' : state.goals === 1 ? 'FIRST GOAL' : 'ROOFTOP ROCKET', icon: '★', time: 3.5 };
    if (state.postScored) { toast('POSTAGE STAMP', '◉'); state.postScored = false; }
  }
  function finish() {
    state.screen = 'end'; state.phase = 'end'; state.banner = 'FULL TIME';
    state.result = state.score[0] === state.score[1] ? 'LEVEL AT FULL TIME' : state.score[0] > state.score[1] ? 'COMETS TAKE THE NIGHT' : 'A ROOFTOP HEARTBREAKER';
    if (state.score[1] === 0) toast('CLEAN SHEET', '✦');
    announce(`${state.result} • ${state.score[0]}–${state.score[1]}`, 'fulltime');
  }
  function moveToward(p, tx, ty, speed, dt) {
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
    const pace = Math.min(speed, d * 5);
    p.vx += (dx / d * pace - p.vx) * Math.min(1, dt * 5);
    p.vy += (dy / d * pace - p.vy) * Math.min(1, dt * 5);
    p.x = clamp(p.x + p.vx * dt, FIELD.left + 14, FIELD.right - 14);
    p.y = clamp(p.y + p.vy * dt, FIELD.top + 14, FIELD.bottom - 14);
    p.anim += (Math.hypot(p.vx, p.vy) / 125 + .3) * dt * 7;
    p.flash = Math.max(0, p.flash - dt); p.tackle = Math.max(0, p.tackle - dt);
  }
  function shoot(team, power, aimY, isAI = false) {
    const player = state.ball.owner ?? closest(team);
    const dir = team === 0 ? 1 : -1;
    const goalX = dir === 1 ? FIELD.right + 18 : FIELD.left - 18;
    const accuracy = state.config.difficulty === 2 ? .9 : .72;
    const spread = isAI ? (random() - .5) * 100 : (aimY - state.ball.y) * .35;
    const targetY = clamp(FIELD.midY + spread * accuracy, FIELD.top + 30, FIELD.bottom - 30);
    const aim = Math.atan2(targetY - state.ball.y, goalX - state.ball.x);
    state.ball.owner = null; state.ball.lastTouch = team; state.ball.vx = Math.cos(aim) * (480 + power * 440) * dir; state.ball.vy = Math.sin(aim) * (480 + power * 440); state.ball.vz = 190 + power * 160; state.ball.z = 8;
    state.stats[team].shots += 1; state.stats[team].xg += Math.max(.03, .42 - Math.abs(state.ball.x - (team ? FIELD.left : FIELD.right)) / 2300);
    state.shots.push({ x: state.ball.x, y: state.ball.y, team, goal: false }); state.shots = state.shots.slice(-18); state.phase = 'shot'; state.phaseTimer = .1;
    announce(power > .83 ? 'HE LETS FLY FROM DISTANCE!' : 'SHOT ON THE WAY!', 'shot');
  }
  function pass(team, through = false, human = false) {
    const player = state.ball.owner;
    if (!player) return;
    const mate = human && state.target ? state.teams[team].filter(p => p !== player && !p.keeper).sort((a, b) => dist(a, state.target) - dist(b, state.target))[0] : bestMate(team, player);
    if (!mate) return;
    const dir = team === 0 ? 1 : -1;
    const tx = clamp(mate.x + (through ? dir * 95 : 0), FIELD.left + 10, FIELD.right - 10);
    const ty = clamp(mate.y + (through ? mate.vy * .3 : 0), FIELD.top + 10, FIELD.bottom - 10);
    const dx = tx - state.ball.x, dy = ty - state.ball.y, d = Math.hypot(dx, dy) || 1;
    state.ball.owner = null; state.ball.lastTouch = team; state.ball.vx = dx / d * (through ? 440 : 360); state.ball.vy = dy / d * (through ? 440 : 360); state.ball.vz = 18;
    state.stats[team].passes += 1; announce(through ? 'THREADING IT THROUGH!' : 'A QUICK ONE-TWO!', 'pass');
  }
  function attemptTackle(player, team) {
    const opponents = state.teams[1 - team];
    const rival = opponents.filter(p => !p.keeper).sort((a, b) => dist(a, state.ball) - dist(b, state.ball))[0];
    player.tackle = .42; state.stats[team].tackles += 1;
    if (rival && dist(player, rival) < 44 && state.ball.owner?.team !== team) {
      if (player.tackle > .28 && dist(player, rival) < 24 && random() < .23) {
        state.stats[team].fouls += 1; state.phase = 'free'; state.phaseTimer = 1.4; state.banner = 'FREE KICK'; state.ball.owner = null; state.ball.vx = 0; state.ball.vy = 0; state.ball.x = (player.x + rival.x) / 2; state.ball.y = (player.y + rival.y) / 2; announce('WHISTLE! A FREE KICK IN A DANGEROUS SPOT.', 'foul');
      } else if (state.ball.owner?.team !== team) { state.ball.owner = player; player.flash = .5; announce('CLEAN WIN — BALL TAKEN!', 'tackle'); }
    } else {
      const dx = state.ball.x - player.x, dy = state.ball.y - player.y, d = Math.hypot(dx, dy) || 1;
      if (d < 55 && !state.ball.owner) { state.ball.vx += dx / d * 115; state.ball.vy += dy / d * 115; }
    }
  }
  function updateBall(dt, venue) {
    const ball = state.ball;
    if (ball.owner) {
      const p = ball.owner; const direction = p.team === 0 ? 1 : -1;
      ball.x = p.x + direction * 16; ball.y = p.y - 8 + Math.sin(p.anim * 2) * 2; ball.z = Math.max(0, Math.sin(p.anim * 2) * 2);
      return;
    }
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    ball.z += ball.vz * dt; ball.vz -= 390 * dt;
    if (ball.z < 0) { ball.z = 0; ball.vz *= -.32; if (Math.abs(ball.vz) < 20) ball.vz = 0; }
    const drag = Math.pow(venue.friction, dt * 60);
    ball.vx *= drag; ball.vy *= drag;
    if (Math.abs(ball.vx) + Math.abs(ball.vy) < 3 && !ball.z) { ball.vx = 0; ball.vy = 0; }
    const goalYTop = FIELD.midY - 68, goalYBot = FIELD.midY + 68;
    if (ball.x > FIELD.right - 7 && ball.y > goalYTop - 5 && ball.y < goalYBot + 5 && ball.z < 72) {
      if (ball.y > goalYTop && ball.y < goalYBot && ball.x > FIELD.right + 10) goal(0);
      else { ball.x = FIELD.right - 9; ball.vx *= -.72; state.postScored = true; announce('OFF THE POST!', 'post'); }
    } else if (ball.x < FIELD.left + 7 && ball.y > goalYTop - 5 && ball.y < goalYBot + 5 && ball.z < 72) {
      if (ball.y > goalYTop && ball.y < goalYBot && ball.x < FIELD.left - 10) goal(1);
      else { ball.x = FIELD.left + 9; ball.vx *= -.72; state.postScored = true; announce('WOODWORK! THE FRAME SAVES THEM.', 'post'); }
    }
    if (ball.x < FIELD.left + 8 || ball.x > FIELD.right - 8) { ball.x = clamp(ball.x, FIELD.left + 8, FIELD.right - 8); ball.vx *= -.68; }
    if (ball.y < FIELD.top + 7 || ball.y > FIELD.bottom - 7) {
      const exitSide = ball.x > FIELD.midX ? 1 : 0;
      const isCorner = ball.lastTouch === exitSide;
      const restartTeam = isCorner ? 1 - exitSide : exitSide;
      ball.x = clamp(ball.x, FIELD.left + 18, FIELD.right - 18); ball.y = clamp(ball.y, FIELD.top + 18, FIELD.bottom - 18);
      state.phase = 'restart'; state.phaseTimer = 1.1; state.banner = isCorner ? 'CORNER KICK' : ball.x === FIELD.midX ? 'THROW IN' : 'GOAL KICK'; ball.owner = null; ball.vx = 0; ball.vy = 0;
      announce(isCorner ? 'CORNER! CROWD ON ITS FEET.' : 'OUT OF PLAY — RESETTING.', isCorner ? 'corner' : 'out');
      state.pendingRestart = { team: restartTeam, x: ball.x, y: ball.y };
    }
    for (const team of [0, 1]) {
      const keeper = state.teams[team][0];
      const goalX = team === 0 ? FIELD.left + 27 : FIELD.right - 27;
      if (Math.abs(ball.x - goalX) < 22 && ball.y > FIELD.midY - 62 && ball.y < FIELD.midY + 62 && ball.z < 90 && ball.lastTouch !== team) {
        if (dist(keeper, ball) < 37) {
          ball.owner = keeper; ball.vx = 0; ball.vy = 0; keeper.flash = .8; state.stats[team].saves += 1; state.stats[1 - team].onTarget += 1; announce('WHAT A SAVE! THE KEEPER GETS DOWN.', 'save');
        } else {
          const targetY = clamp(ball.y + (ball.y < keeper.y ? 34 : -34), FIELD.midY - 48, FIELD.midY + 48);
          moveToward(keeper, goalX, targetY, 380, dt);
        }
      }
    }
    let near = null, nearDistance = 30;
    state.teams.forEach((side, team) => side.forEach(p => {
      if (p.keeper && Math.abs(p.x - ball.x) > 65) return;
      const d = dist(p, ball);
      if (d < nearDistance && ball.z < 24) { near = p; nearDistance = d; }
    }));
    if (near && state.phase !== 'goal') {
      if (!ball.owner) { ball.owner = near; ball.vx = 0; ball.vy = 0; near.flash = .15; state.stats[near.team].touches += 1; }
      else if (ball.owner.team !== near.team && dist(near, ball.owner) < 20 && near.tackle > 0) ball.owner = near;
    }
  }
  function updateAI(dt) {
    const ball = state.ball;
    for (let team = 0; team < 2; team += 1) {
      const own = state.teams[team], enemy = state.teams[1 - team];
      const direction = team === 0 ? 1 : -1;
      const carrier = ball.owner?.team === team;
      const rivalHas = ball.owner?.team === 1 - team;
      for (const p of own) {
        let tx = p.homeX + (ball.x - FIELD.midX) * .15, ty = p.homeY + (ball.y - FIELD.midY) * .13;
        if (p.keeper) { tx = team ? FIELD.right - 25 : FIELD.left + 25; ty = clamp(ball.y, FIELD.midY - 48, FIELD.midY + 48); }
        else if (!carrier && !rivalHas) {
          const chaser = closest(team, ball.x, ball.y, true);
          if (chaser === p) { tx = ball.x - direction * 12; ty = ball.y; }
        } else if (rivalHas) {
          const chaser = closest(team, ball.x, ball.y, true);
          if (chaser === p) { tx = ball.x; ty = ball.y; }
        } else if (carrier && p !== ball.owner) {
          const forward = p.index === 6 ? 75 : p.index >= 4 ? 26 : -14;
          tx = p.homeX + direction * forward + (ball.x - FIELD.midX) * .12;
          ty = p.homeY + (ball.y - FIELD.midY) * .27;
        }
        if (p === ball.owner) {
          const goalX = team === 0 ? FIELD.right : FIELD.left;
          if (Math.abs(goalX - p.x) < 270 && random() < dt * (state.config.difficulty === 2 ? .9 : .58)) shoot(team, .7 + random() * .25, FIELD.midY + (random() - .5) * 90, true);
          else if (random() < dt * .55) pass(team, random() < .3);
          else { tx = p.x + direction * 88; ty = clamp(p.y + (FIELD.midY - p.y) * .08, FIELD.top + 20, FIELD.bottom - 20); }
        }
        const speed = (p === ball.owner ? 125 : p === closest(team, ball.x, ball.y) ? 180 : 108) * (state.config.difficulty === 2 && team === 1 ? 1.2 : 1);
        moveToward(p, tx, ty, speed, dt);
      }
    }
  }
  function step(dt, input, venue) {
    if (state.screen !== 'play' || state.paused) return;
    if (state.toast) { state.toast.time -= dt; if (state.toast.time <= 0) state.toast = null; }
    state.celebration = Math.max(0, state.celebration - dt); state.crowdPulse = Math.max(0, state.crowdPulse - dt * .25);
    state.time += dt;
    if (state.phaseTimer > 0) {
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) {
        if (state.phase === 'goal') { kickoff(1 - state.ball.lastTouch); state.phase = 'play'; }
        else if (state.phase === 'restart' || state.phase === 'free') {
          const restart = state.pendingRestart ?? { team: 1 - state.ball.lastTouch, x: state.ball.x, y: state.ball.y };
          state.ball.x = restart.x; state.ball.y = restart.y; state.ball.owner = closest(restart.team, restart.x, restart.y); state.ball.lastTouch = restart.team; state.pendingRestart = null; state.phase = 'play'; state.phaseTimer = 0;
        }
        else if (state.phase === 'kickoff') { state.phase = 'play'; state.banner = ''; }
      }
    }
    if (state.half === 1 && state.time >= state.matchSeconds / 2) { state.half = 2; state.phase = 'half'; state.phaseTimer = 3; state.banner = 'HALF TIME'; state.ball.owner = null; announce('HALF TIME ON THE ROOFTOP. CATCH YOUR BREATH.', 'halftime'); }
    if (state.half === 2 && state.time >= state.matchSeconds) {
      if (state.config.mode === 1 && state.score[0] === state.score[1] && state.added < 18) { state.added = 18; state.matchSeconds += 18; state.banner = 'EXTRA TIME'; state.phaseTimer = 2; announce('EXTRA TIME! SOMEONE HAS TO WIN THIS CUP.', 'extratime'); }
      else { finish(); return; }
    }
    if (state.phase === 'half' && state.phaseTimer <= 0) kickoff(1);
    if (state.phase === 'play' || state.phase === 'kickoff') {
      updateAI(dt);
      const user = state.teams[0][state.selected];
      const mx = (input.held('d', 'arrowright') ? 1 : 0) - (input.held('a', 'arrowleft') ? 1 : 0);
      const my = (input.held('s', 'arrowdown') ? 1 : 0) - (input.held('w', 'arrowup') ? 1 : 0);
      const sprint = input.held('shift') && state.stamina > 0;
      if (sprint) state.stamina = Math.max(0, state.stamina - dt * .25); else state.stamina = Math.min(1, state.stamina + dt * .12);
      const userSpeed = (sprint ? 260 : 190) * (state.config.difficulty === 2 ? .97 : 1);
      if (mx || my) {
        const mag = Math.hypot(mx, my); moveToward(user, user.x + mx / mag * 100, user.y + my / mag * 100, userSpeed, dt);
      } else { moveToward(user, user.homeX + (state.ball.x - FIELD.midX) * .08, user.homeY + (state.ball.y - FIELD.midY) * .08, 95, dt); }
      if (state.ball.owner === user && input.held('k', 'x')) state.charge = Math.min(1, state.charge + dt * .75); else if (state.charge > 0) { shoot(0, state.charge, input.pointer?.y ?? state.ball.y, false); state.charge = 0; }
      if (input.just('j', 'z')) pass(0, false, true);
      if (input.just('l', 'c')) pass(0, true, true);
      if (input.just(' ')) {
        if (state.ball.owner?.team === 0) { state.selected = (state.selected + 1) % 7; }
        else attemptTackle(user, 0);
      }
      if (input.just('t')) state.selected = (state.selected + 1) % 7;
      if (input.target) { state.target = input.target; }
      updateBall(dt, venue);
      const total = state.stats[0].touches + state.stats[1].touches;
      if (total > 0 && random() < dt) state.possession[0] = clamp(50 + (state.stats[0].touches - state.stats[1].touches) * 2, 20, 80), state.possession[1] = 100 - state.possession[0];
    }
  }
  buildTeams(); kickoff(0);
  return { state, resetMatch, step, random, shoot, pass, goal, finish, attemptTackle, moveToward, closest, buildTeams };
}
