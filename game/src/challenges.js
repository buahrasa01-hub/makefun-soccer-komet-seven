// 60 playable match scenarios and 24 training drills.
// A scenario sets the score, clock, weather, decree and prestige race;
// a drill sets a measurable team-stat objective checked at full time.
const BASES = [
  { name: 'Opening Day', score: [0, 0], minute: 0, decree: 0, prestige: [50, 50] },
  { name: 'Protect the Lead', score: [1, 0], minute: 68, decree: 3, prestige: [62, 44] },
  { name: 'Comeback Crown', score: [0, 2], minute: 55, decree: 0, prestige: [38, 66] },
  { name: 'Derby Deadlock', score: [1, 1], minute: 72, decree: 4, prestige: [55, 55] },
  { name: 'Golden Goal Chase', score: [2, 2], minute: 82, decree: 0, prestige: [74, 70] },
  { name: 'Ten-Minute Siege', score: [0, 1], minute: 80, decree: 3, prestige: [48, 58] },
  { name: 'Palace Fortress', score: [2, 0], minute: 60, decree: 1, prestige: [70, 40] },
  { name: 'Underdog Ambush', score: [0, 0], minute: 30, decree: 2, prestige: [35, 65] },
  { name: 'Prestige Duel', score: [1, 1], minute: 45, decree: 0, prestige: [80, 78] },
  { name: 'Last-Legs Lottery', score: [1, 2], minute: 76, decree: 1, prestige: [44, 60] },
  { name: 'Clean-Sheet Lock', score: [1, 0], minute: 84, decree: 4, prestige: [66, 42] },
  { name: 'Shootout Shadow', score: [2, 2], minute: 88, decree: 2, prestige: [72, 72] },
];
const CONDITIONS = [
  { name: 'Clear Palace', weather: 'Clear', prestigeSwing: 0 },
  { name: 'Monsoon', weather: 'Monsoon', prestigeSwing: 4 },
  { name: 'Cloud Fog', weather: 'Fog', prestigeSwing: -3 },
  { name: 'Ashfall', weather: 'Ashfall', prestigeSwing: 2 },
  { name: 'Drizzle', weather: 'Drizzle', prestigeSwing: -2 },
];
export const SCENARIOS = BASES.flatMap(base => CONDITIONS.map(condition => ({
  name: `${base.name} — ${condition.name}`,
  score: [...base.score],
  minute: base.minute,
  decree: base.decree,
  weather: condition.weather,
  prestige: [base.prestige[0] + condition.prestigeSwing, base.prestige[1] - condition.prestigeSwing],
})));

const DRILL_SKILLS = [
  { name: 'Tempo Passing', stat: 'passes', unit: 'passes' },
  { name: 'On-Target Finishing', stat: 'onTarget', unit: 'shots on target' },
  { name: 'Shot Volume', stat: 'shots', unit: 'shots' },
  { name: 'Ball Winning', stat: 'tackles', unit: 'tackles' },
  { name: 'Keeper Wall', stat: 'saves', unit: 'saves' },
  { name: 'Expected Threat', stat: 'xg', unit: 'xG' },
];
const DRILL_LEVELS = [
  { name: 'Bronze', factor: 1 },
  { name: 'Silver', factor: 1.6 },
  { name: 'Gold', factor: 2.3 },
  { name: 'Immortal', factor: 3.1 },
];
const DRILL_BASE = { passes: 18, onTarget: 3, shots: 5, tackles: 6, saves: 2, xg: 0.8 };
export const DRILLS = DRILL_SKILLS.flatMap(skill => DRILL_LEVELS.map(level => {
  const raw = DRILL_BASE[skill.stat] * level.factor;
  const target = skill.stat === 'xg' ? Math.round(raw * 10) / 10 : Math.ceil(raw);
  return {
    name: `${skill.name} ${level.name}`,
    stat: skill.stat,
    target,
    objective: `${target} ${skill.unit}`,
  };
}));

export function drillProgress(drill, stats) {
  const value = stats?.[drill.stat] ?? 0;
  return { value, target: drill.target, complete: value >= drill.target };
}
