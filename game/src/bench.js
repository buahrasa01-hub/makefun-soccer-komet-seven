// Bench & substitutions: nine named impact subs per club, per-player stamina
// drain, a fourth-official board graphic, fresh-legs pace, max five changes.
// The AI manager makes its own late changes when legs go.
import { squadFor } from './league.js';
export function createBench(clubIndex, clubRating = 85) {
  // Nine-man bench drawn from the club's 23-man named squad (numbers 12-20).
  return squadFor(clubIndex, clubRating).slice(11, 20).map(p => ({ ...p, used: false }));
}
export function drainStamina(state, dt) {
  for (const side of state.teams) for (const p of side) {
    const effort = Math.min(1, Math.hypot(p.vx, p.vy) / 200);
    p.stamina = Math.max(0.15, p.stamina - dt * 0.006 * (0.4 + effort));
    if (p.fresh > 0) p.fresh = Math.max(0, p.fresh - dt);
  }
}
// Swap the most exhausted outfielder of `team` for the best unused sub.
// Returns { off, on } or null when no changes remain.
export function makeSubstitution(state, team) {
  const bench = state.benches[team];
  if (state.subsUsed[team] >= 5) return null;
  const sub = bench.filter(s => !s.used).sort((a, b) => b.rating - a.rating)[0];
  if (!sub) return null;
  const off = state.teams[team].filter(p => !p.keeper).sort((a, b) => a.stamina - b.stamina)[0];
  sub.used = true; state.subsUsed[team] += 1;
  const on = { ...off, stamina: 1, fresh: 18, name: sub.name, shortName: sub.shortName, role: sub.role, number: sub.number, rating: sub.rating, subName: sub.name, subNumber: sub.number, flash: 1 };
  state.teams[team][off.index] = on;
  if (state.ball.owner === off) state.ball.owner = on;
  if (team === 0 && state.selected === off.index) state.selected = on.index;
  state.subBoard = { team, offNumber: off.number || off.index + 1, onNumber: sub.number, name: sub.name, role: sub.role, time: 4 };
  return { off, on, sub };
}
export function aiBenchCheck(state, random) {
  if (state.half === 2 && state.subsUsed[1] < 5 && random() < 0.004) {
    const tired = state.teams[1].filter(p => !p.keeper).sort((a, b) => a.stamina - b.stamina)[0];
    if (tired && tired.stamina < 0.62) return makeSubstitution(state, 1);
  }
  return null;
}
