// Celestial weather engine: fronts roll over the floating Sky Palace mid-match.
// Phases shift on a timer; wind bends loose balls, soaked turf makes them skid
// and players slip, fog banks drift through the floodlights, downpours flash.
export const WEATHER_PHASES = [
  { id: 'clear', label: 'CELESTIAL CLEAR', icon: '☾', rain: 0, wind: 0.15, skid: 1, fog: 0 },
  { id: 'drizzle', label: 'DRIZZLE', icon: '☂', rain: 0.35, wind: 0.35, skid: 1.04, fog: 0.1 },
  { id: 'downpour', label: 'MONSOON DOWNPOUR', icon: '⛈', rain: 1, wind: 0.8, skid: 1.12, fog: 0.2 },
  { id: 'fog', label: 'CLOUD SEA FOG', icon: '≋', rain: 0.05, wind: 0.2, skid: 1.02, fog: 1 },
  { id: 'clearing', label: 'SKIES CLEARING', icon: '✦', rain: 0.12, wind: 0.45, skid: 1.06, fog: 0.35 },
  { id: 'ashfall', label: 'ASHFALL', icon: '✧', rain: 0.04, wind: 0.5, skid: 1.03, fog: 0.28 },
];
export function createWeather(venueWeather) {
  const start = venueWeather === 'Monsoon' ? 2 : venueWeather === 'Fog' ? 3 : venueWeather === 'Drizzle' ? 1 : venueWeather === 'Ashfall' ? 5 : 0;
  return {
    phase: start, next: (start + 1) % WEATHER_PHASES.length, timer: 26, blend: 1,
    windAngle: -0.4, windStrength: WEATHER_PHASES[start].wind, lightning: 0, soaked: start === 2 ? 0.8 : 0.1,
  };
}
export function weatherNow(w) { return WEATHER_PHASES[w.phase]; }
export function weatherNext(w) { return WEATHER_PHASES[w.next]; }
export function updateWeather(state, dt, random) {
  const w = state.weather; if (!w) return;
  w.timer -= dt;
  w.blend = Math.min(1, w.blend + dt * 0.25);
  w.lightning = Math.max(0, w.lightning - dt * 2.4);
  const now = weatherNow(w);
  w.soaked = Math.max(0, Math.min(1, w.soaked + (now.rain - 0.18) * dt * 0.05));
  w.windAngle += Math.sin(state.time * 0.11) * dt * 0.05;
  w.windStrength += (now.wind - w.windStrength) * dt * 0.4;
  if (now.id === 'downpour' && random() < dt * 0.22) {
    w.lightning = 1;
    state.commentary = 'LIGHTNING OVER THE SKY PALACE — PLAY ROLLS ON!';
  }
  if (w.timer <= 0) {
    w.phase = w.next;
    w.next = (w.phase + 1 + (random() < 0.3 ? 1 : 0)) % WEATHER_PHASES.length;
    w.timer = 24 + random() * 18; w.blend = 0;
    state.commentary = `WEATHER SHIFT: ${weatherNow(w).label} OVER THE SKY PALACE.`;
    state.toast = { text: `${weatherNow(w).icon} ${weatherNow(w).label}`, icon: '☂', time: 3 };
  }
}
// Loose-ball physics modifiers: wind push + wet skid (less drag when soaked).
export function applyWeatherToBall(state, dt) {
  const w = state.weather, ball = state.ball;
  if (!w || ball.owner) return;
  const push = w.windStrength * 46 * (ball.z > 4 ? 1.6 : 0.55);
  ball.vx += Math.cos(w.windAngle) * push * dt;
  ball.vy += Math.sin(w.windAngle) * push * dt;
  if (w.soaked > 0.55 && ball.z === 0) { ball.vx *= 1 + dt * 0.12; ball.vy *= 1 + dt * 0.12; }
}
export function slipChance(state) {
  const w = state.weather;
  return w && w.soaked > 0.6 ? (w.soaked - 0.6) * 0.012 : 0;
}
