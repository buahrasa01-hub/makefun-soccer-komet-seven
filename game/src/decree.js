// Royal Decrees of the Celestial Sky Palace. Every ~24 seconds the palace
// herald proclaims a new decree and the match rules genuinely bend with it:
// prestige is earned for goals, saves and flair, and the decree in force
// changes ball physics, pace, pressing and what a goal is worth in prestige.
export const DECREES = [
  { id: 'gilded', icon: '♛', label: 'GILDED GOAL', line: 'Next goal earns double prestige', prestigeGoal: 36, pace: 1, press: 1, curve: 0, regen: 0 },
  { id: 'aurora', icon: '✦', label: 'AURORA SURGE', line: 'Celestial light restores stamina', prestigeGoal: 18, pace: 1.07, press: 1, curve: 0, regen: 0.012 },
  { id: 'gravity', icon: '◉', label: 'GRAVITY TIDE', line: 'Loose balls curve toward the crown', prestigeGoal: 18, pace: 1, press: 1, curve: 1, regen: 0 },
  { id: 'crown', icon: '⚜', label: 'CROWN PRESS', line: 'Both houses press like royalty', prestigeGoal: 18, pace: 1.03, press: 1.28, curve: 0, regen: 0 },
  { id: 'silk', icon: '❧', label: 'SILK PASSAGE', line: 'Passes glide, first touch is velvet', prestigeGoal: 18, pace: 1, press: 0.94, curve: 0, regen: 0.004 },
];
export function createDecree() {
  return { index: 0, timer: 24, prestige: [50, 50], proclaimed: 1 };
}
export function decreeNow(state) { return DECREES[state.decree.index % DECREES.length]; }
export function decreeEffects(state) { return decreeNow(state); }
export function awardPrestige(state, team, amount, why) {
  if (!state.decree) return;
  state.decree.prestige[team] = Math.max(0, Math.min(100, state.decree.prestige[team] + amount));
  state.decree.lastAward = { team, amount, why };
}
export function updateDecree(state, dt, random, announce) {
  const d = state.decree; if (!d) return;
  const fx = decreeNow(state);
  if (fx.regen > 0) {
    for (const side of state.teams) for (const p of side) p.stamina = Math.min(1, p.stamina + fx.regen * dt);
    state.stamina = Math.min(1, state.stamina + fx.regen * dt * 2);
  }
  d.timer -= dt;
  if (d.timer <= 0) {
    d.index = (d.index + 1 + (random() < 0.25 ? 1 : 0)) % DECREES.length;
    d.timer = 22 + random() * 8; d.proclaimed += 1;
    const now = decreeNow(state);
    if (announce) announce(`♛ ROYAL DECREE — ${now.label}: ${now.line.toUpperCase()}!`, 'decree');
    state.toast = { text: `${now.icon} ${now.label}`, icon: '♛', time: 3.2 };
    state.crowdPulse = Math.min(1, state.crowdPulse + 0.45);
  }
}
// Gravity Tide: a loose ball bends in a slow celestial arc toward midfield.
export function applyDecreeToBall(state, dt) {
  const ball = state.ball;
  if (!state.decree || ball.owner) return;
  if (decreeNow(state).curve > 0) {
    ball.vy += Math.sign(410 - ball.y) * 26 * dt;
    ball.vx *= 1 + dt * 0.05;
  }
}
