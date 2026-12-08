export const W = 1280;
export const H = 720;
export const DT = 1 / 60;
export const FIELD = { left: 112, right: 1168, top: 192, bottom: 628, midX: 640, midY: 410 };
export const DIVISIONS = ['Imperial Division', 'Celestial Division', 'Palace Division'];
const TOP_FLIGHT = [
  { name: 'Jakarta Aurelia', short: 'AUR', color: '#f6c945', trim: '#3b1454', rating: 93 },
  { name: 'Bandung Orchid', short: 'ORC', color: '#e7549c', trim: '#fff0f6', rating: 86 },
  { name: 'Surabaya Sapphire', short: 'SAP', color: '#2fb9e8', trim: '#eafcff', rating: 88 },
  { name: 'Bali Phoenix', short: 'PHX', color: '#e83a5e', trim: '#2b0f2e', rating: 89 },
  { name: 'Medan Amethyst', short: 'AMT', color: '#a678ff', trim: '#f3eaff', rating: 84 },
  { name: 'Makassar Emerald', short: 'EMR', color: '#2fd68f', trim: '#eafff3', rating: 85 },
  { name: 'Yogyakarta Crown', short: 'CRN', color: '#6f8dff', trim: '#f1eeff', rating: 91 },
  { name: 'Semarang Topaz', short: 'TPZ', color: '#ffb02e', trim: '#33180a', rating: 82 },
  { name: 'Palembang Ruby', short: 'RBY', color: '#c62f45', trim: '#ffe9ec', rating: 84 },
  { name: 'Pontianak Jade', short: 'JDE', color: '#1f9d63', trim: '#eafff3', rating: 81 },
  { name: 'Balikpapan Onyx', short: 'ONX', color: '#3a4152', trim: '#ffd94d', rating: 87 },
  { name: 'Manado Coral', short: 'CRL', color: '#ff7a59', trim: '#fff0e8', rating: 83 },
  { name: 'Jayapura Aurora', short: 'JAY', color: '#5ef2c0', trim: '#0a2e26', rating: 80 },
  { name: 'Ambon Pearl', short: 'PRL', color: '#f2ead8', trim: '#7a5a96', rating: 79 },
  { name: 'Kupang Solar', short: 'SOL', color: '#ffd94d', trim: '#5a3a08', rating: 78 },
  { name: 'Banjarmasin River', short: 'RVR', color: '#2e7fd6', trim: '#eaf6ff', rating: 82 },
  { name: 'Padang Garnet', short: 'GRN', color: '#8e244d', trim: '#ffe9f2', rating: 85 },
  { name: 'Aceh Emerald', short: 'ACE', color: '#0e7a5f', trim: '#eafff3', rating: 83 },
  { name: 'Malang Volcano', short: 'VOL', color: '#e85d2a', trim: '#2b1408', rating: 86 },
  { name: 'Solo Batik', short: 'BTK', color: '#9c5a2e', trim: '#ffe9d2', rating: 84 },
];
// 40 more royal houses complete three 20-club divisions (60 clubs total).
const EXTRA_CITIES = ['Bogor','Depok','Tangerang','Bekasi','Cirebon','Tegal','Pekalongan','Purwokerto','Magelang','Kediri','Blitar','Madiun','Mojokerto','Pasuruan','Probolinggo','Jember','Banyuwangi','Denpasar','Mataram','Gorontalo','Palu','Kendari','Mamuju','Sampit','Samarinda','Tarakan','Jambi','Bengkulu','Lampung','Pangkalpinang','Bintan','Dumai','Pekanbaru','Batam','Lhokseumawe','Sibolga','Bukittinggi','Sorong','Manokwari','Timika'];
const EXTRA_EMBLEMS = ['Falcon','Comet','Titan','Viper','Knight','Tempest','Monarch','Sentinel','Oracle','Cyclone','Griffin','Kraken','Lynx','Panther','Cobra','Eagle','Shark','Wolf','Tiger','Lion','Dragon','Serpent','Stallion','Raven','Hornet','Scorpion','Jaguar','Leopard','Rhino','Buffalo','Garuda','Condor','Osprey','Harrier','Mustang','Bronco','Raptor','Mantis','Badger','Otter'];
const EXTRA_COLORS = ['#ffcf3f','#ff5d8f','#35c4ff','#7c5cff','#2ee6a8','#ff8a3d','#f45b69','#4dd0e1','#a3e635','#facc15','#fb7185','#38bdf8','#c084fc','#34d399','#f97316','#e879f9','#22d3ee','#84cc16','#f43f5e','#60a5fa'];
const SHORT_EXCEPTIONS = { Samarinda: 'SMR', Pekanbaru: 'PKB' };
const EXTRA_CLUBS = EXTRA_CITIES.map((city, i) => ({
  name: `${city} ${EXTRA_EMBLEMS[i]}`,
  short: SHORT_EXCEPTIONS[city] ?? city.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase(),
  color: EXTRA_COLORS[i % EXTRA_COLORS.length],
  trim: i % 3 === 0 ? '#101828' : '#ffffff',
  rating: i < 20 ? 76 + ((i * 7) % 11) : 70 + ((i * 5) % 13),
  division: i < 20 ? 1 : 2,
}));
export const CLUBS = [
  ...TOP_FLIGHT.map(club => ({ ...club, division: 0 })),
  ...EXTRA_CLUBS,
];
export const MODES = ['Imperial League', 'Celestial Cup', 'Penalty Duel'];
export const DIFFICULTIES = ['Street', 'Pro', 'Legend', 'Immortal'];
export const FORMATIONS = ['4-3-3', '4-4-2', '3-5-2', '4-2-3-1', '4-1-4-1', '4-3-2-1', '4-2-2-2', '3-4-3', '3-4-2-1', '3-1-4-2', '5-3-2', '5-4-1', '4-5-1', '4-4-1-1', '3-5-1-1', '4-1-3-2'];
export const TACTICS = ['High Press', 'Balanced', 'Counter', 'Wing Overload', 'Park the Palace', 'Tempo Chain', 'False Nine', 'Direct Flare'];
export const VENUES = [
  { name: 'Sky Palace Dawn', weather: 'Clear', sky: '#2a1450', glow: '#ffd166', friction: 0.985, rain: false, tint: '#160b30' },
  { name: 'Monsoon Clouds', weather: 'Monsoon', sky: '#1d2440', glow: '#8fd8ff', friction: 0.996, rain: true, tint: '#101830' },
  { name: 'Aurora Terrace', weather: 'Ashfall', sky: '#123a3a', glow: '#5ef2c0', friction: 0.982, rain: false, tint: '#0a2426' },
  { name: 'Eclipse Dome', weather: 'Fog', sky: '#1a1033', glow: '#c9a7ff', friction: 0.992, rain: false, tint: '#120a26' },
  { name: 'Volcano Observatory', weather: 'Ashfall', sky: '#2e1408', glow: '#ff8a5e', friction: 0.98, rain: false, tint: '#200e06' },
  { name: 'Coral Reef Dome', weather: 'Drizzle', sky: '#0a2e3a', glow: '#5ee2f2', friction: 0.99, rain: true, tint: '#07222e' },
  { name: 'Flareline Bowl', weather: 'Clear', sky: '#2b1608', glow: '#ffb347', friction: 0.984, rain: false, tint: '#1c0e06' },
  { name: 'Tempo Chain Arena', weather: 'Drizzle', sky: '#0b2a1e', glow: '#7dffb2', friction: 0.99, rain: true, tint: '#071c14' },
];
// Build an 11-man shape from outfield lines, e.g. shape(4,2,3,1).
function shape(...lines) {
  const points = [[.07, .50]];
  lines.forEach((count, line) => {
    const x = .22 + line * (.62 / Math.max(1, lines.length - 1 || 1));
    for (let i = 0; i < count; i += 1) {
      const y = count === 1 ? .50 : .14 + i * (.72 / (count - 1));
      points.push([Math.min(.88, x + (i % 2 ? .025 : -.015)), y]);
    }
  });
  return points;
}
export const FORMATION_POINTS = {
  '4-3-3': [[.07,.50],[.24,.82],[.24,.18],[.20,.62],[.20,.38],[.42,.50],[.68,.84],[.50,.66],[.84,.50],[.58,.50],[.68,.16]],
  '4-4-2': [[.07,.50],[.24,.82],[.24,.18],[.20,.62],[.20,.38],[.46,.50],[.52,.84],[.52,.66],[.82,.62],[.62,.34],[.52,.16]],
  '3-5-2': [[.07,.50],[.28,.80],[.28,.20],[.20,.50],[.24,.68],[.44,.50],[.56,.86],[.52,.64],[.84,.60],[.60,.36],[.56,.14]],
  '4-2-3-1': [[.07,.50],[.24,.82],[.24,.18],[.20,.62],[.20,.38],[.40,.62],[.72,.84],[.44,.38],[.86,.50],[.60,.50],[.72,.16]],
  '4-1-4-1': shape(4, 1, 4, 1),
  '4-3-2-1': shape(4, 3, 2, 1),
  '4-2-2-2': shape(4, 2, 2, 2),
  '3-4-3': shape(3, 4, 3),
  '3-4-2-1': shape(3, 4, 2, 1),
  '3-1-4-2': shape(3, 1, 4, 2),
  '5-3-2': shape(5, 3, 2),
  '5-4-1': shape(5, 4, 1),
  '4-5-1': shape(4, 5, 1),
  '4-4-1-1': shape(4, 4, 1, 1),
  '3-5-1-1': shape(3, 5, 1, 1),
  '4-1-3-2': shape(4, 1, 3, 2),
};
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
