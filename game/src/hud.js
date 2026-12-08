import { CLUBS, DIFFICULTIES, DIVISIONS, FORMATIONS, MODES, TACTICS, VENUES, clamp } from './config.js';
import { SCENARIOS, DRILLS } from './challenges.js';
function panel(ctx, x, y, w, h, fill = '#10151eea', stroke = '#ffffff22') { ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
function label(ctx, text, x, y, size = 13, color = '#f2eee3', weight = 700, align = 'left') { ctx.font = `${weight} ${size}px Inter, system-ui, sans-serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y); }
function button(ctx, x, y, w, h, title, value, active = false) {
  panel(ctx, x, y, w, h, active ? '#bf9250e8' : '#19222bdc', active ? '#ffe1a4aa' : '#ffffff17');
  label(ctx, title.toUpperCase(), x + 14, y + 14, 9, active ? '#2b2620' : '#9eafb1', 800);
  label(ctx, value, x + 14, y + 35, 14, active ? '#211e1b' : '#f8f0dc', 800);
}
export function drawMenu(ctx, world, time) {
  const s = world.state, selected = s.config.club, club = CLUBS[selected], enemy = CLUBS[s.config.opponent];
  ctx.fillStyle = '#0c101866'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 35, 25, 1210, 650, '#10151bd9', '#f2d69b44');
  label(ctx, '♛ AURELIA', 73, 73, 47, '#fff4cf', 950);
  label(ctx, `3 DIVISIONS + CUP  •  11v11  •  ${CLUBS.length} CLUBS  •  ${(s.league?.playerCount ?? 1380).toLocaleString('en-US')} PLAYERS  •  38 MATCHDAYS  •  ${FORMATIONS.length} FORMATIONS`, 77, 112, 13, '#f0bd72', 850); label(ctx, `${SCENARIOS.length} SCENARIOS  •  ${DRILLS.length} DRILLS  •  ROYAL DECREES  •  PRESTIGE  •  WEATHER  •  VAR OFFSIDE  •  9-MAN BENCH  •  5 SUBS`, 77, 135, 10, '#cbb8e8', 700);
  // Animated lantern motif.
  for (let i = 0; i < 7; i += 1) { const x = 740 + i * 61; const bob = Math.sin(time * 2 + i) * 3; ctx.strokeStyle = '#d6b773'; ctx.beginPath(); ctx.moveTo(x, 47); ctx.lineTo(x, 66 + bob); ctx.stroke(); ctx.fillStyle = ['#ffb258', '#ff6d60', '#f4d66d'][i % 3]; ctx.beginPath(); ctx.ellipse(x, 76 + bob, 7, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 18; ctx.shadowColor = ctx.fillStyle; ctx.fill(); ctx.shadowBlur = 0; }
  label(ctx, `PICK YOUR ROYAL HOUSE — ${DIVISIONS[club.division].toUpperCase()}  (LEFT/RIGHT BROWSE ALL ${CLUBS.length})`, 77, 177, 11, '#9aaeb1', 850);
  const divisionClubs = CLUBS.map((c, i) => ({ c, i })).filter(({ c }) => c.division === club.division);
  divisionClubs.forEach(({ c, i }, slot) => {
    const col = slot % 5, row = Math.floor(slot / 5), x = 77 + col * 130, y = 192 + row * 40;
    panel(ctx, x, y, 121, 34, i === selected ? '#f0ce74' : '#202a31', i === selected ? '#fff5c3' : '#ffffff17');
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(x + 15, y + 18, 7, 0, Math.PI * 2); ctx.fill();
    label(ctx, c.short, x + 28, y + 13, 11, i === selected ? '#29251d' : '#f5efe2', 850); label(ctx, `★ ${c.rating}`, x + 28, y + 27, 8.5, i === selected ? '#64512a' : '#9ba9a9', 700);
  });
  panel(ctx, 752, 170, 424, 128, '#172127', '#ffffff16');
  label(ctx, 'ROYAL HOUSE SCOUT REPORT', 775, 192, 10, '#b1c0bb', 850);
  ctx.fillStyle = club.color; ctx.beginPath(); ctx.arc(799, 235, 22, 0, Math.PI * 2); ctx.fill();
  label(ctx, club.name.toUpperCase(), 836, 223, 17, '#fff3d6', 900); label(ctx, `OVERALL ${club.rating}  •  23-MAN SQUAD  •  ${DIVISIONS[club.division].toUpperCase()}  •  MD ${s.league ? Math.min(s.league.matchday, s.league.totalMatchdays) : 24}/${s.league?.totalMatchdays ?? 38}`, 836, 250, 9.5, '#aebdb9', 750);
  label(ctx, `${club.rating > 87 ? 'Palace favorites: sharp transitions and fearless finishing.' : 'An ambitious house with quick feet and royal heart.'}`, 775, 279, 10, '#e0d8c4', 650);
  label(ctx, 'MATCH SETUP', 77, 362, 11, '#9aaeb1', 850);
  const setupX = 77, setupGap = 10, setupWidth = 214;
  const setupY = 376;
  button(ctx, setupX, setupY, setupWidth, 59, 'Mode', MODES[s.config.mode], true);
  button(ctx, setupX + (setupWidth + setupGap), setupY, setupWidth, 59, 'Difficulty', DIFFICULTIES[s.config.difficulty]);
  button(ctx, setupX + 2 * (setupWidth + setupGap), setupY, setupWidth, 59, 'Formation', FORMATIONS[s.config.formation]);
  button(ctx, setupX + 3 * (setupWidth + setupGap), setupY, setupWidth, 59, 'Tactics', TACTICS[s.config.tactic]);
  button(ctx, setupX + 4 * (setupWidth + setupGap), setupY, setupWidth, 59, 'Venue / Weather', `${VENUES[s.config.venue].name} · ${VENUES[s.config.venue].weather}`);
  // Opponent matchup card.
  panel(ctx, 752, 423, 424, 97, '#1a2429', '#ffffff19');
  label(ctx, 'CELESTIAL FIXTURE', 775, 445, 10, '#aebcb7', 850);
  ctx.fillStyle = club.color; ctx.beginPath(); ctx.arc(803, 482, 15, 0, Math.PI * 2); ctx.fill();
  label(ctx, club.short, 835, 483, 14, '#fff', 900); label(ctx, 'VS', 963, 483, 11, '#859595', 800, 'center');
  ctx.fillStyle = enemy.color; ctx.beginPath(); ctx.arc(1010, 482, 15, 0, Math.PI * 2); ctx.fill();
  label(ctx, enemy.short, 1042, 483, 14, '#fff', 900); label(ctx, `${enemy.name}  ·  ${enemy.rating} rating`, 775, 507, 9, '#a0afad', 650);
  label(ctx, `${DIVISIONS[club.division].toUpperCase()} TABLE`, 77, 452, 11, '#9aaeb1', 850);
  if (s.league) s.league.sortedTable(club.division).slice(0, 6).forEach((row, i) => {
    const c = CLUBS[row.club], x = 77 + (i % 2) * 330, y = 468 + Math.floor(i / 2) * 36;
    panel(ctx, x, y, 318, 30, row.club === selected ? '#9c7545' : '#1b252a', '#ffffff11');
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(x + 16, y + 16, 6, 0, Math.PI * 2); ctx.fill();
    label(ctx, `${i + 1}. ${c.name}`, x + 30, y + 16, 10.5, '#f1ecdb', 800);
    label(ctx, `${row.pts} PTS`, x + 302, y + 16, 10.5, '#ffe9a8', 900, 'right');
  });
  label(ctx, `SCENARIO ${s.config.scenario + 1}/${SCENARIOS.length}: ${SCENARIOS[s.config.scenario].name.toUpperCase()}  •  DRILL ${s.config.drill + 1}/${DRILLS.length}: ${DRILLS[s.config.drill].name.toUpperCase()} (${DRILLS[s.config.drill].objective.toUpperCase()})`, 77, 592, 8.5, '#f1d68e', 750);
  panel(ctx, 752, 524, 424, 92, '#131a20', '#ffffff13');
  label(ctx, 'MATCH CONTROLS', 774, 545, 10, '#bdc4b3', 850);
  label(ctx, 'WASD MOVE  ·  SHIFT SPRINT  ·  LMB/J PASS  ·  L THROUGH  ·  V CAMERA', 774, 567, 9, '#e3e4d9', 650);
  label(ctx, 'RMB / HOLD K SHOT  ·  SPACE TACKLE  ·  B SUB  ·  G TALK  ·  O TRAP', 774, 589, 9, '#e3e4d9', 650);
  panel(ctx, 77, 604, 596, 46, '#f0cf77', '#fff2c099');
  label(ctx, 'ENTER  •  ENTER THE SKY PALACE', 375, 627, 14, '#242119', 900, 'center');
  label(ctx, 'LEFT/RIGHT CLUB   UP/DOWN SETUP   D DIFFICULTY   F FORMATION   T TACTICS   V VENUE   C SCENARIO   X DRILL', 77, 661, 9, '#b5c1bd', 700);
  if (s.config.mode === 2) label(ctx, 'SHOOTOUT: AIM WITH MOUSE / A-D, HOLD SPACE TO SET POWER, RELEASE TO SHOOT', 640, 693, 9, '#f1d68e', 800, 'center');
}
export function drawPause(ctx, world) {
  ctx.fillStyle = '#070a10aa'; ctx.fillRect(0, 0, 1280, 720); panel(ctx, 390, 226, 500, 255, '#111922f2', '#f1d99955');
  label(ctx, 'PALACE INTERVAL', 640, 274, 26, '#fff0c4', 900, 'center'); label(ctx, 'PITCH IS YOURS. TAKE A BREATH, THEN GET BACK OUT THERE.', 640, 317, 11, '#c5d0c7', 650, 'center');
  label(ctx, 'P  RESUME', 640, 378, 13, '#f4d16e', 850, 'center'); label(ctx, 'R  RESTART MATCH', 640, 413, 11, '#d4ddd4', 750, 'center'); label(ctx, 'M  TOGGLE SOUND', 640, 444, 10, '#a9b6b5', 650, 'center');
}
export function drawEnd(ctx, world, time) {
  ctx.fillStyle = '#070a10bb'; ctx.fillRect(0, 0, 1280, 720); const s = world.state, a = CLUBS[s.config.club], b = CLUBS[s.config.opponent];
  panel(ctx, 255, 70, 770, 581, '#111820f2', '#f1d99966');
  label(ctx, s.config.mode === 2 ? 'SHOOTOUT COMPLETE' : 'FULL TIME', 640, 110, 11, '#ddbd73', 850, 'center');
  label(ctx, `${s.score[0]}   —   ${s.score[1]}`, 640, 159, 44, '#fff3d5', 950, 'center');
  label(ctx, `${a.short}  ${a.name}`, 470, 160, 15, a.color, 850, 'right'); label(ctx, `${b.name}  ${b.short}`, 810, 160, 15, b.color, 850);
  label(ctx, s.result, 640, 198, 12, '#f1d17b', 850, 'center');
  const stats = s.stats;
  label(ctx, 'MATCH STATISTICS', 307, 241, 10, '#a9b7b7', 850);
  const rows = [['SHOTS', stats[0].shots, stats[1].shots], ['ON TARGET', stats[0].onTarget, stats[1].onTarget], ['PASSES', stats[0].passes, stats[1].passes], ['TACKLES', stats[0].tackles, stats[1].tackles], ['SAVES', stats[0].saves, stats[1].saves], ['POSSESSION', `${Math.round(s.possession[0])}%`, `${Math.round(s.possession[1])}%`], ['EXPECTED GOALS', stats[0].xg.toFixed(2), stats[1].xg.toFixed(2)]];
  rows.forEach((r, i) => { const y = 272 + i * 28; label(ctx, r[0], 310, y, 9, '#abb7b6', 750); label(ctx, String(r[1]), 468, y, 11, '#f2ebda', 800, 'right'); label(ctx, String(r[2]), 810, y, 11, '#f2ebda', 800); ctx.fillStyle = '#ffffff11'; ctx.fillRect(480, y - 4, 74, 8); ctx.fillRect(566, y - 4, 74, 8); ctx.fillStyle = a.color; ctx.fillRect(480, y - 4, 74 * clamp(Number(r[1]) / Math.max(1, Number(r[1]) + Number(r[2])), .05, .95), 8); ctx.fillStyle = b.color; ctx.fillRect(566, y - 4, 74 * clamp(Number(r[2]) / Math.max(1, Number(r[1]) + Number(r[2])), .05, .95), 8); });
  label(ctx, 'SHOT MAP', 708, 241, 10, '#a9b7b7', 850);
  panel(ctx, 690, 258, 296, 192, '#1c6256', '#d8ead255');
  ctx.strokeStyle = '#e3f2d7aa'; ctx.lineWidth = 1; ctx.strokeRect(700, 268, 276, 172); ctx.beginPath(); ctx.moveTo(838, 268); ctx.lineTo(838, 440); ctx.stroke(); ctx.beginPath(); ctx.arc(838, 354, 25, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeRect(700, 312, 40, 84); ctx.strokeRect(936, 312, 40, 84);
  s.shots.forEach(shot => { const x = 700 + (shot.x - 112) / 1056 * 276, y = 268 + (shot.y - 192) / 436 * 172; ctx.fillStyle = shot.team ? b.color : a.color; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = shot.goal ? '#fff' : '#15221d'; ctx.lineWidth = 1.5; ctx.stroke(); }); ctx.globalAlpha = 1;
  label(ctx, `${a.short} SHOTS`, 711, 463, 8, a.color, 800); label(ctx, `${b.short} SHOTS`, 820, 463, 8, b.color, 800);
  panel(ctx, 307, 505, 676, 57, '#1a2429', '#ffffff18'); label(ctx, `“${s.commentary || s.result}”`, 645, 524, 11, '#f2e7c6', 650, 'center');
  if (s.subsUsed && s.morale) label(ctx, `SUBS USED ${s.subsUsed[0]}–${s.subsUsed[1]}   •   FINAL MORALE ${Math.round(s.morale.level[0] * 100)}%–${Math.round(s.morale.level[1] * 100)}%   •   WEATHER: ${s.weather ? 'SHIFTED LIVE' : '—'}`, 645, 546, 9.5, '#b9c8c4', 800, 'center');
  panel(ctx, 400, 581, 480, 45, '#ebcb70', '#fff4c499'); label(ctx, 'ENTER  •  PLAY AGAIN', 640, 603, 13, '#242119', 900, 'center');
}
