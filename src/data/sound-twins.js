// Words that differ only in the strength of the first consonant, always in the order plain, tense, aspirated.
// Only sets that a Korean system voice says clearly apart are here. ㅉ is left out: the voice says 짜다 almost like 자다.
const LIST = [
  { 기: 'energy', 끼: 'talent for performing', 키: 'height' },
  { 굴: 'oyster', 꿀: 'honey' },
  { 개: 'dog', 깨: 'sesame' },
  { 공: 'ball', 콩: 'bean' },
  { 끄다: 'to turn off', 크다: 'to be big' },
  { 가다: 'to go', 까다: 'to peel' },
  { 달: 'moon', 딸: 'daughter', 탈: 'mask' },
  { 떡: 'rice cake', 턱: 'chin' },
  { 담: 'wall', 땀: 'sweat', 탐: 'greed' },
  { 들: 'field', 뜰: 'yard', 틀: 'frame' },
  { 불: 'fire', 뿔: 'horn', 풀: 'grass' },
  { 방: 'room', 빵: 'bread' },
  { 발: 'foot', 팔: 'arm' },
  { 비: 'rain', 피: 'blood' },
  { 부리: 'beak', 뿌리: 'root' },
  { 자다: 'to sleep', 차다: 'to kick' },
  { 지다: 'to lose', 치다: 'to hit' },
  { 종: 'bell', 총: 'gun' },
  { 살: 'flesh', 쌀: 'uncooked rice' },
  { 사다: 'to buy', 싸다: 'to be cheap' },
];

export const TWINS = LIST.map((set) => Object.entries(set).map(([word, en]) => ({ word, en })));

const HOW = [
  ['ㄱㄷㅂㅈ', 'Relaxed, with a small puff of air.'],
  ['ㄲㄸㅃ', 'Tight throat, no puff of air.'],
  ['ㅋㅌㅍㅊ', 'A strong puff of air.'],
  ['ㅅ', 'Soft and breathy.'],
  ['ㅆ', 'Tight and sharp.'],
];

export const howItSounds = (consonant) => HOW.find(([group]) => group.includes(consonant))[1];
