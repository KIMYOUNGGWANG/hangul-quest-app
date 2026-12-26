import { STEPS } from '../../data/letters.js';
import { CARDS } from '../../data/similar.js';
import { SPEEDS } from '../../data/speeds.js';

export const ROUND_SIZE = 10;

export const GAMES = [
  {
    id: 'first-words',
    href: '#/first-words',
    title: 'First Words',
    blurb: 'Read or hear an everyday word, then pick what it means.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'numbers',
    href: '#/numbers',
    title: 'Numbers',
    blurb: 'Say and hear prices, times, counts, ages and dates.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'particle-rush',
    href: '#/particle-rush',
    title: 'Particle Rush',
    blurb: 'Pick the particle that fits each noun before 60 seconds run out.',
    format: '60 seconds',
    best: (count) => `${count} correct`,
  },
  {
    id: 'sentences',
    href: '#/sentences',
    title: 'Sentence Builder',
    blurb: 'Put Korean words in order to say an English sentence.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'speed-ears',
    href: '#/speed-ears',
    title: 'Speed Ears',
    blurb: 'Hear a sentence and pick what it means. Get it right and the next one is faster.',
    format: `${ROUND_SIZE} questions`,
    best: (level) => SPEEDS[level - 1]?.name ?? 'none yet',
  },
  {
    id: 'sound-twins',
    href: '#/sound-twins',
    title: 'Sound Twins',
    blurb: 'Hear a word and pick it from words that sound almost the same.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'sound-detective',
    href: '#/sound-detective',
    title: 'Sound Detective',
    blurb: 'Pick how a word is really pronounced, then see which sound rules did it.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'politeness-ladder',
    href: '#/politeness-ladder',
    title: 'Politeness Ladder',
    blurb: 'Pick the verb form that fits who you are talking to.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'nuance-cards',
    href: '#/nuance-cards',
    title: 'Nuance Cards',
    blurb: 'Compare look-alike grammar side by side, then take a short quiz.',
    format: `${CARDS.length} cards`,
    best: (count) => `${count} of ${CARDS.length} mastered`,
  },
];

export const DAILY_ROUND = {
  id: 'daily',
  href: '#/daily',
  title: `Today’s ${ROUND_SIZE} questions`,
};

export const LEARN = {
  id: 'hangul',
  href: '#/hangul',
  title: 'Learn Hangul',
  blurb: `Learn to read Korean letters from zero, in ${STEPS.length} short steps.`,
};

export const TOOLS = [
  {
    id: 'sentence-check',
    href: '#/sentence-check',
    title: 'Sentence Check',
    blurb: 'Check the particles in a sentence you wrote.',
  },
  {
    id: 'pron-lab',
    href: '#/pron-lab',
    title: 'Pronunciation Lab',
    blurb: 'See how any Korean text is really pronounced, and why.',
  },
];

export const entry = (id) => [...GAMES, LEARN, ...TOOLS].find((item) => item.id === id);
