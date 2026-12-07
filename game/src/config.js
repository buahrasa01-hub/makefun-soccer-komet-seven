export const W = 1280;
export const H = 720;
export const DT = 1 / 60;
export const FIELD = { left: 112, right: 1168, top: 192, bottom: 628, midX: 640, midY: 410 };
export const CLUBS = [
  { name: 'Jakarta Comets', short: 'JKT', color: '#f5d547', trim: '#192032', rating: 91 },
  { name: 'Bandung Bloom', short: 'BDG', color: '#f26b8a', trim: '#fff0ec', rating: 84 },
  { name: 'Surabaya Tide', short: 'SBY', color: '#41c7de', trim: '#f3fdff', rating: 87 },
  { name: 'Bali Ember', short: 'BLI', color: '#ff824e', trim: '#281b28', rating: 85 },
  { name: 'Medan Meteors', short: 'MDN', color: '#bb8cff', trim: '#241d3a', rating: 82 },
  { name: 'Makassar Marlins', short: 'MKS', color: '#62d9a2', trim: '#102c2c', rating: 83 },
  { name: 'Yogyakarta Royals', short: 'YKR', color: '#7e9cff', trim: '#f1eeff', rating: 89 },
  { name: 'Semarang Sparks', short: 'SMG', color: '#ffb94d', trim: '#392217', rating: 80 },
];
export const MODES = ['Quick Match', 'Night Market Cup', 'Penalty Shootout'];
export const DIFFICULTIES = ['Street', 'Pro', 'Legend'];
export const FORMATIONS = ['2-3-1', '3-2-1', '2-2-2'];
export const TACTICS = ['High Press', 'Balanced', 'Counter'];
export const VENUES = [
  { name: 'Rooftop Lanterns', weather: 'Clear', sky: '#241d3c', glow: '#ffca71', friction: 0.985, rain: false, tint: '#121523' },
  { name: 'Monsoon Rain', weather: 'Monsoon', sky: '#1c2938', glow: '#87c7ec', friction: 0.996, rain: true, tint: '#10222e' },
  { name: 'Volcano Dusk', weather: 'Ashfall', sky: '#452339', glow: '#ff7b45', friction: 0.982, rain: false, tint: '#251520' },
  { name: 'Harbour Fog', weather: 'Fog', sky: '#293e4a', glow: '#b7dfdf', friction: 0.992, rain: false, tint: '#16252b' },
];
export const FORMATION_POINTS = {
  '2-3-1': [[0.25, .70], [.25, .30], [.47, .82], [.48, .50], [.47, .18], [.69, .52], [.85, .5]],
  '3-2-1': [[.24, .76], [.23, .50], [.24, .24], [.51, .68], [.51, .32], [.76, .50], [.87, .5]],
  '2-2-2': [[.25, .72], [.25, .28], [.50, .68], [.50, .32], [.74, .70], [.74, .30], [.87, .50]],
};
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
