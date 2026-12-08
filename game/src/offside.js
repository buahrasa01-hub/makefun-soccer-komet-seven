// Offside law + trap: the line is the second-last defender (keeper counts).
// A forward pass to a teammate beyond that line, ahead of the ball, is flagged:
// assistant referee raises the flag, a VAR-style freeze line is drawn, and play
// restarts with an indirect free kick. Pressing O springs the trap: the whole
// defensive line steps up together to catch runners.
import { FIELD } from './config.js';
export function offsideLineX(state, attackingTeam) {
  const defenders = state.teams[1 - attackingTeam].map(p => p.x).sort((a, b) => attackingTeam === 0 ? b - a : a - b);
  return defenders[1] ?? (attackingTeam === 0 ? FIELD.right : FIELD.left);
}
export function isOffside(state, team, receiver, ballX) {
  const dir = team === 0 ? 1 : -1;
  const line = offsideLineX(state, team);
  const beyondLine = (receiver.x - line) * dir > 6;
  const aheadOfBall = (receiver.x - ballX) * dir > 6;
  const inAttackingHalf = dir === 1 ? receiver.x > FIELD.midX : receiver.x < FIELD.midX;
  return beyondLine && aheadOfBall && inAttackingHalf;
}
export function springTrap(state, team) {
  const dir = team === 0 ? 1 : -1;
  for (const p of state.teams[team]) {
    if (!p.keeper && p.index <= 3) { p.x += dir * 46; p.homeX += dir * 18; }
  }
  state.trapFlash = 2.2;
}
