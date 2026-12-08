// Combinatorial broadcast commentary: every line is assembled live from
// an opener, a match-read and a closer, so the desk never repeats itself.
// 12 openers x 10 reads x 8 closers = 960 distinct lines per event family.
const OPENERS = [
  'The palace crowd rises', 'Listen to that roar', 'The tempo is electric',
  'Every touch is cheered', 'The sky palace is bouncing', 'What a final this is',
  'The benches are on their feet', 'Flags are waving everywhere',
  'The noise is deafening', 'You can feel the tension', 'The terraces are shaking',
  'A final worthy of the palace',
];
const READS = [
  'as the chain keeps moving', 'with the press chasing shadows',
  'while the midfield dictates terms', 'as runners stretch the pitch',
  'with the decree bending the game', 'while the weather turns dramatic',
  'as the favourites squeeze higher', 'with space opening between the lines',
  'while the keeper organises loudly', 'as the momentum swings again',
];
const CLOSERS = [
  '— nobody dares look away!', '— this is celestial football!',
  '— the next goal changes everything!', '— pure theatre above the clouds!',
  '— the royal houses feel it!', '— what a spectacle!',
  '— the final is alive!', '— history is being written!',
];
export const COMMENTARY_LINES = OPENERS.length * READS.length * CLOSERS.length;
export function commentaryLine(random) {
  const pick = (arr) => arr[Math.floor(random() * arr.length) % arr.length];
  return `${pick(OPENERS)} ${pick(READS)} ${pick(CLOSERS)}`;
}
