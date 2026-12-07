import { CLUBS, DIFFICULTIES, FORMATIONS, MODES, TACTICS, VENUES, clamp } from './config.js';
function panel(ctx, x, y, w, h, fill = '#10151eea', stroke = '#ffffff22') { ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
function label(ctx, text, x, y, size = 13, color = '#f2eee3', weight = 700, align = 'left') { ctx.font = `${weight} ${size}px Inter, system-ui, sans-serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y); }
function button(ctx, x, y, w, h, title, value, active = false) {
  panel(ctx, x, y, w, h, active ? '#bf9250e8' : '#19222bdc', active ? '#ffe1a4aa' : '#ffffff17');
  label(ctx, title.toUpperCase(), x + 14, y + 14, 9, active ? '#2b2620' : '#9eafb1', 800);
  label(ctx, value, x + 14, y + 35, 14, active ? '#211e1b' : '#f8f0dc', 800);
}
export function drawMenu(ctx, world, time) {
  const s = world.state, selected = s.config.club, club = CLUBS[selected], enemy = CLUBS[s.config.opponent];
  ctx.fillStyle = '#0c1018a8'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 35, 25, 1210, 650, '#10151be8', '#f2d69b44');
  label(ctx, 'KOMET', 73, 73, 47, '#fff4cf', 950); label(ctx, 'SEVEN', 248, 73, 47, '#f3ce5a', 950);
  label(ctx, 'NIGHT MARKET CUP', 77, 112, 13, '#f0bd72', 850); label(ctx, 'ROOFTOP LEAGUE  •  JAKARTA, INDONESIA', 77, 135, 10, '#aab6b4', 700);
  // Animated lantern motif.
  for (let i = 0; i < 7; i += 1) { const x = 740 + i * 61; const bob = Math.sin(time * 2 + i) * 3; ctx.strokeStyle = '#d6b773'; ctx.beginPath(); ctx.moveTo(x, 47); ctx.lineTo(x, 66 + bob); ctx.stroke(); ctx.fillStyle = ['#ffb258', '#ff6d60', '#f4d66d'][i % 3]; ctx.beginPath(); ctx.ellipse(x, 76 + bob, 7, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 18; ctx.shadowColor = ctx.fillStyle; ctx.fill(); ctx.shadowBlur = 0; }
  label(ctx, 'PICK YOUR CLUB', 77, 177, 11, '#9aaeb1', 850);
  for (let i = 0; i < CLUBS.length; i += 1) {
    const col = i % 4, row = Math.floor(i / 4), x = 77 + col * 162, y = 196 + row * 57;
    const c = CLUBS[i]; panel(ctx, x, y, 151, 47, i === selected ? '#f0ce74' : '#202a31', i === selected ? '#fff5c3' : '#ffffff17');
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(x + 18, y + 23, 8, 0, Math.PI * 2); ctx.fill();
    label(ctx, c.short, x + 34, y + 17, 12, i === selected ? '#29251d' : '#f5efe2', 850); label(ctx, `★ ${c.rating}`, x + 34, y + 34, 9, i === selected ? '#64512a' : '#9ba9a9', 700);
  }
  panel(ctx, 752, 170, 424, 128, '#172127', '#ffffff16');
  label(ctx, 'CLUB SCOUT REPORT', 775, 192, 10, '#b1c0bb', 850);
  ctx.fillStyle = club.color; ctx.beginPath(); ctx.arc(799, 235, 22, 0, Math.PI * 2); ctx.fill();
  label(ctx, club.name.toUpperCase(), 836, 223, 17, '#fff3d6', 900); label(ctx, `OVERALL ${club.rating}  •  CAPTAIN: ${['Raka', 'Ayu', 'Dimas', 'Putri', 'Bima', 'Nadia', 'Arif', 'Sari'][selected]}`, 836, 250, 10, '#aebdb9', 750);
  label(ctx, `${club.rating > 87 ? 'A rooftop favorite: sharp transitions and fearless finishing.' : 'An ambitious underdog with quick feet and local heart.'}`, 775, 279, 10, '#e0d8c4', 650);
  label(ctx, 'MATCH SETUP', 77, 330, 11, '#9aaeb1', 850);
  const setupX = 77, setupGap = 10, setupWidth = 214;
  const setupY = 347;
  button(ctx, setupX, setupY, setupWidth, 59, 'Mode', MODES[s.config.mode], true);
  button(ctx, setupX + (setupWidth + setupGap), setupY, setupWidth, 59, 'Difficulty', DIFFICULTIES[s.config.difficulty]);
  button(ctx, setupX + 2 * (setupWidth + setupGap), setupY, setupWidth, 59, 'Formation', FORMATIONS[s.config.formation]);
  button(ctx, setupX + 3 * (setupWidth + setupGap), setupY, setupWidth, 59, 'Tactics', TACTICS[s.config.tactic]);
  button(ctx, setupX + 4 * (setupWidth + setupGap), setupY, setupWidth, 59, 'Venue / Weather', `${VENUES[s.config.venue].name} · ${VENUES[s.config.venue].weather}`);
  // Opponent matchup card.
  panel(ctx, 752, 423, 424, 97, '#1a2429', '#ffffff19');
  label(ctx, 'TONIGHT’S FIXTURE', 775, 445, 10, '#aebcb7', 850);
  ctx.fillStyle = club.color; ctx.beginPath(); ctx.arc(803, 482, 15, 0, Math.PI * 2); ctx.fill();
  label(ctx, club.short, 835, 483, 14, '#fff', 900); label(ctx, 'VS', 963, 483, 11, '#859595', 800, 'center');
  ctx.fillStyle = enemy.color; ctx.beginPath(); ctx.arc(1010, 482, 15, 0, Math.PI * 2); ctx.fill();
  label(ctx, enemy.short, 1042, 483, 14, '#fff', 900); label(ctx, `${enemy.name}  ·  ${enemy.rating} rating`, 775, 507, 9, '#a0afad', 650);
  label(ctx, 'CUP BRACKET', 77, 449, 11, '#9aaeb1', 850);
  const bracketY = 468; const teams = [club, enemy, CLUBS[(selected + 2) % 8], CLUBS[(selected + 5) % 8]];
  teams.forEach((c, i) => { const x = 77 + (i % 2) * 196, y = bracketY + Math.floor(i / 2) * 48; panel(ctx, x, y, 180, 37, '#1b252a', '#ffffff11'); ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(x + 14, y + 18, 5, 0, Math.PI * 2); ctx.fill(); label(ctx, c.short, x + 28, y + 18, 10, '#f1ecdb', 800); });
  ctx.strokeStyle = '#786744'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(464, 486); ctx.lineTo(478, 486); ctx.lineTo(478, 511); ctx.lineTo(493, 511); ctx.stroke(); ctx.beginPath(); ctx.moveTo(464, 534); ctx.lineTo(478, 534); ctx.lineTo(478, 511); ctx.stroke();
  panel(ctx, 493, 492, 180, 37, '#9c7545', '#f6d89355'); label(ctx, 'NIGHT MARKET FINAL', 583, 510, 10, '#fff0cb', 900, 'center');
  label(ctx, 'CUP MODE: WIN 3 KNOCKOUT ROUNDS  •  TIES GO TO EXTRA TIME, THEN PENALTIES', 77, 582, 9, '#9eadaa', 700);
  panel(ctx, 752, 524, 424, 92, '#131a20', '#ffffff13');
  label(ctx, 'MATCH CONTROLS', 774, 545, 10, '#bdc4b3', 850);
  label(ctx, 'WASD MOVE  ·  SHIFT SPRINT  ·  J PASS  ·  L THROUGH BALL', 774, 567, 9, '#e3e4d9', 650);
  label(ctx, 'HOLD K SHOT  ·  SPACE TACKLE / SWITCH  ·  P PAUSE  ·  M MUTE', 774, 589, 9, '#e3e4d9', 650);
  panel(ctx, 77, 604, 596, 46, '#f0cf77', '#fff2c099');
  label(ctx, 'ENTER  •  TAKE THE PITCH', 375, 627, 14, '#242119', 900, 'center');
  label(ctx, '← → CLUB   ↑ ↓ MODE   D DIFFICULTY   F FORMATION   T TACTICS   V VENUE', 77, 661, 9, '#b5c1bd', 700);
  if (s.config.mode === 2) label(ctx, 'SHOOTOUT: AIM WITH MOUSE / A-D, HOLD SPACE TO SET POWER, RELEASE TO SHOOT', 640, 693, 9, '#f1d68e', 800, 'center');
}
export function drawPause(ctx, world) {
  ctx.fillStyle = '#070a10aa'; ctx.fillRect(0, 0, 1280, 720); panel(ctx, 390, 226, 500, 255, '#111922f2', '#f1d99955');
  label(ctx, 'HALF-TIME HUDDLE', 640, 274, 26, '#fff0c4', 900, 'center'); label(ctx, 'PITCH IS YOURS. TAKE A BREATH, THEN GET BACK OUT THERE.', 640, 317, 11, '#c5d0c7', 650, 'center');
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
  panel(ctx, 307, 505, 676, 57, '#1a2429', '#ffffff18'); label(ctx, `“${s.commentary || s.result}”`, 645, 534, 11, '#f2e7c6', 650, 'center');
  panel(ctx, 400, 581, 480, 45, '#ebcb70', '#fff4c499'); label(ctx, 'ENTER  •  PLAY AGAIN', 640, 603, 13, '#242119', 900, 'center');
}
