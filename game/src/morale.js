// Team talks & morale: three dressing-room tones with real, different effects.
// Fire them up = pressing + pace but looser passing; stay calm = accuracy and
// stamina recovery; tactical focus = shape discipline and offside-trap timing.
// Morale swings with goals and chances and feeds speed, crowd noise and HUD.
export const TEAM_TALKS = [
  { id: 'fire', label: 'FIRE THEM UP', line: '“Win every duel. The palace is watching!”', morale: 0.22, press: 1.25, accuracy: 0.92 },
  { id: 'calm', label: 'STAY CALM', line: '“Breathe. Keep the ball, pick the moment.”', morale: 0.12, press: 0.95, accuracy: 1.12 },
  { id: 'tactical', label: 'TACTICAL FOCUS', line: '“Hold the line. Spring the trap together.”', morale: 0.16, press: 1.08, accuracy: 1.04 },
];
export function createMorale() {
  return { level: [0.55, 0.55], talk: [null, null], talkTimer: [0, 0], momentum: 0 };
}
export function applyTeamTalk(state, team, talkIndex) {
  const talk = TEAM_TALKS[talkIndex % TEAM_TALKS.length];
  state.morale.talk[team] = talk; state.morale.talkTimer[team] = 30;
  state.morale.level[team] = Math.min(1, state.morale.level[team] + talk.morale);
  if (team === 0) state.crowdPulse = Math.min(1, state.crowdPulse + 0.5);
  return talk;
}
export function moraleEffects(state, team) {
  const m = state.morale;
  const talk = m.talkTimer[team] > 0 ? m.talk[team] : null;
  return {
    pace: 0.92 + m.level[team] * 0.16,
    press: talk ? talk.press : 1,
    accuracy: talk ? talk.accuracy : 1,
  };
}
export function updateMorale(state, dt) {
  const m = state.morale;
  for (let team = 0; team < 2; team += 1) {
    m.talkTimer[team] = Math.max(0, m.talkTimer[team] - dt);
    m.level[team] += (0.55 - m.level[team]) * dt * 0.01;
  }
  // Momentum: recent shots and territory swing the meter toward either club.
  const territory = (state.ball.x - 640) / 640;
  m.momentum += (territory * 0.6 - m.momentum) * dt * 0.25;
  m.momentum = Math.max(-1, Math.min(1, m.momentum));
}
export function moraleEvent(state, team, kind) {
  const m = state.morale;
  if (kind === 'goal') { m.level[team] = Math.min(1, m.level[team] + 0.3); m.level[1 - team] = Math.max(0.1, m.level[1 - team] - 0.22); m.momentum = team === 0 ? 1 : -1; }
  if (kind === 'shot') m.momentum = Math.max(-1, Math.min(1, m.momentum + (team === 0 ? 0.35 : -0.35)));
  if (kind === 'save') m.level[team] = Math.min(1, m.level[team] + 0.12);
}
