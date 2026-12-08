// Imperial League engine: 60 clubs in three 20-club divisions, 23-man
// named squads (1,380 unique players), a 38-matchday double round-robin in
// every division (1,140 league fixtures), promotion/relegation zones, a
// 60-club Celestial Cup draw, live tables, form and top scorers.
const FIRST = ['Raka','Ayu','Dimas','Putri','Bima','Sari','Eko','Laras','Fajar','Intan','Galih','Maya','Rizky','Dewi','Agus','Nadia','Bayu','Sinta','Yoga','Rina','Hendra','Tania','Ilham','Wulan','Rudi','Fitri','Dodi','Alya','Bambang','Nita','Arif','Ratna','Joko','Lestari','Ferry','Dedi','Ratih','Anton','Mira','Bagas','Citra','Dian','Erlangga','Fani','Gilang','Hana','Irfan','Jihan','Krisna','Lukman','Meli','Nanda','Oscar','Pandu','Qori','Rian','Salsa','Teguh','Utami','Vino','Wahyu'];
const LAST = ['Pratama','Saputra','Wijaya','Nugroho','Hartono','Santoso','Rahman','Firmansyah','Gunawan','Hidayat','Purnama','Anggraini','Maharani','Kusuma','Nugraha','Prasetyo','Wibowo','Setiawan','Halim','Salim','Yusuf','Hakim','Fauzi','Ramadhan','Maulana','Akbar','Fikri','Aziz','Rizki','Anwar','Siregar','Nasution','Pangestu','Utama','Cahyono','Lesmana','Permana','Suharto','Wahyudi','Kurniawan','Aditya','Baskara','Cahyadi','Darmadi','Effendi','Fadilah','Gunardi','Hakimah','Irawan','Jatmiko','Kartika','Laksana','Mahendra','Nugraheni','Oktavia','Prameswari','Qomar','Rahmawati','Saputri','Tirtayasa','Utomo','Wardhana'];
const SQUAD_ROLES = ['GK','RB','LB','CB','CB','DM','RW','CM','ST','AM','LW','GK','CB','FB','DM','CM','AM','WINGER','ST','ST','WINGER','CM','GK'];
export const SQUAD_SIZE = 23;
export function squadFor(clubIndex, clubRating = 85) {
  return SQUAD_ROLES.map((role, i) => {
    // Global index -> unique first/last pairing for all 1,380 players.
    const g = clubIndex * SQUAD_SIZE + i;
    const a = g % FIRST.length, b = Math.floor(g / FIRST.length);
    const first = FIRST[a];
    const last = LAST[(a + 13 * b) % LAST.length];
    return {
      name: `${first} ${last}`,
      shortName: first,
      role, number: i + 1,
      rating: Math.max(62, Math.min(97, clubRating + ((clubIndex * 13 + i * 7) % 11) - 5 + (i === 8 || i === 9 ? 3 : 0))),
      pace: 62 + ((clubIndex * 17 + i * 9) % 36),
      goals: 0, assists: 0, apps: 0,
    };
  });
}
function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Circle method over an explicit list of club indices: 38 rounds for 20 clubs.
export function buildFixtures(clubIndices) {
  const indices = Array.isArray(clubIndices) ? [...clubIndices] : Array.from({ length: clubIndices }, (_, i) => i);
  const rounds = [];
  const ring = [...indices];
  for (let r = 0; r < indices.length - 1; r += 1) {
    const round = [];
    for (let i = 0; i < indices.length / 2; i += 1) {
      const a = ring[i], b = ring[indices.length - 1 - i];
      round.push(r % 2 ? { home: b, away: a, hg: null, ag: null } : { home: a, away: b, hg: null, ag: null });
    }
    rounds.push(round);
    ring.splice(1, 0, ring.pop());
  }
  const second = rounds.map(round => round.map(m => ({ home: m.away, away: m.home, hg: null, ag: null })));
  return [...rounds, ...second];
}
export function createLeague(clubs, seed = 1207, startMatchday = 24) {
  const rng = mulberry(seed * 7919 + 13);
  const divisionIndices = [0, 1, 2].map(d => clubs.map((c, i) => ({ c, i })).filter(({ c }) => (c.division ?? 0) === d).map(({ i }) => i));
  const fixturesByDivision = divisionIndices.map(indices => buildFixtures(indices));
  const totalMatchdays = Math.max(...fixturesByDivision.map(f => f.length));
  // One combined round list: every division plays on the same matchday.
  const fixtures = Array.from({ length: totalMatchdays }, (_, r) => fixturesByDivision.flatMap(f => f[r] ?? []));
  // 60-club cup: top four seeds get byes, the other 56 play 28 preliminary ties.
  const seeded = clubs.map((c, i) => i).sort((a, b) => clubs[b].rating - clubs[a].rating);
  const cup = {
    totalClubs: clubs.length,
    byes: seeded.slice(0, 4),
    preliminary: Array.from({ length: 28 }, (_, i) => ({ home: seeded[4 + i], away: seeded[seeded.length - 1 - i], hg: null, ag: null })),
    rounds: ['Preliminary', 'Round of 32', 'Round of 16', 'Quarter-final', 'Semi-final', 'Final'],
  };
  const league = {
    clubs, matchday: 1, totalMatchdays,
    divisions: divisionIndices,
    fixtures, fixturesByDivision, cup,
    table: clubs.map((c, i) => ({ club: i, division: c.division ?? 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, form: [] })),
    squads: clubs.map((c, i) => squadFor(i, c.rating)),
    scorers: [], applied: false,
  };
  league.playerCount = league.squads.reduce((n, s) => n + s.length, 0);
  league.fixtureCount = fixtures.reduce((n, round) => n + round.length, 0);
  const goalsFor = (rating, opp, home) => {
    const lambda = Math.max(.25, 1.35 + (rating - opp) * .035 + (home ? .28 : -.12));
    let g = 0, p = Math.exp(-lambda), cum = p, u = rng();
    while (u > cum && g < 7) { g += 1; p *= lambda / g; cum += p; }
    return g;
  };
  function record(m) {
    const H = league.table[m.home], A = league.table[m.away];
    H.p += 1; A.p += 1; H.gf += m.hg; H.ga += m.ag; A.gf += m.ag; A.ga += m.hg;
    if (m.hg > m.ag) { H.w += 1; A.l += 1; H.pts += 3; H.form.push('W'); A.form.push('L'); }
    else if (m.hg < m.ag) { A.w += 1; H.l += 1; A.pts += 3; A.form.push('W'); H.form.push('L'); }
    else { H.d += 1; A.d += 1; H.pts += 1; A.pts += 1; H.form.push('D'); A.form.push('D'); }
    H.form = H.form.slice(-5); A.form = A.form.slice(-5);
    for (const [clubIdx, goals] of [[m.home, m.hg], [m.away, m.ag]]) {
      for (let g = 0; g < goals; g += 1) {
        const pool = league.squads[clubIdx].filter(p => ['ST','AM','RW','LW','WINGER','CM'].includes(p.role));
        const scorer = pool[Math.floor(Math.pow(rng(), 1.6) * pool.length)];
        scorer.goals += 1;
      }
    }
  }
  league.simulateRound = (roundIdx, userClub = -1, userScore = null) => {
    for (const m of league.fixtures[roundIdx]) {
      if (m.hg !== null) continue;
      if (userScore && (m.home === userClub || m.away === userClub)) {
        m.hg = m.home === userClub ? userScore[0] : userScore[1];
        m.ag = m.home === userClub ? userScore[1] : userScore[0];
      } else {
        m.hg = goalsFor(clubs[m.home].rating, clubs[m.away].rating, true);
        m.ag = goalsFor(clubs[m.away].rating, clubs[m.home].rating, false);
      }
      record(m);
    }
  };
  // Play the season up to the current matchday so every table is real.
  const target = Math.min(startMatchday, league.totalMatchdays);
  while (league.matchday < target) { league.simulateRound(league.matchday - 1); league.matchday += 1; }
  league.sortedTable = (division = null) => league.table
    .filter(row => division === null || row.division === division)
    .sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf);
  league.zones = (division) => {
    const rows = league.sortedTable(division);
    return { promotion: rows.slice(0, 3).map(r => r.club), relegation: rows.slice(-3).map(r => r.club) };
  };
  league.topScorers = (n = 5) => league.squads.flatMap((s, ci) => s.map(p => ({ ...p, club: ci }))).sort((a, b) => b.goals - a.goals).slice(0, n);
  league.advance = (userClub, userScore) => {
    if (league.applied || league.matchday > league.totalMatchdays) return null;
    league.simulateRound(league.matchday - 1, userClub, userScore);
    league.applied = true;
    const pos = league.sortedTable(clubs[userClub].division ?? 0).findIndex(r => r.club === userClub) + 1;
    league.matchday += 1;
    return pos;
  };
  return league;
}
