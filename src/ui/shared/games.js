import { STEPS } from '../../data/letters.js';
import { CARDS } from '../../data/similar.js';
import { SPEEDS } from '../../data/speeds.js';

export const ROUND_SIZE = 10;

// Home shows the games under these headings, in this order.
export const GROUPS = ['Word games', 'Sound games', 'Grammar games', 'Talking to people'];

export const GAMES = [
  {
    id: 'first-words',
    href: '#/first-words',
    title: 'First Words',
    group: 'Word games',
    blurb: 'Read or hear an everyday word, then pick what it means.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'loanwords',
    href: '#/loanwords',
    title: 'Loanword Decoder',
    group: 'Word games',
    blurb: 'Read an English word hiding in Hangul.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'numbers',
    href: '#/numbers',
    title: 'Numbers',
    group: 'Word games',
    blurb: 'Say and hear prices, times, counts, ages and dates.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'street',
    href: '#/street',
    title: 'Read the Street',
    group: 'Word games',
    blurb: 'Read a menu, a shop door and other signs you meet on a Korean street.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'particle-rush',
    href: '#/particle-rush',
    title: 'Particle Rush',
    group: 'Grammar games',
    blurb: 'Pick the particle that fits each noun before 60 seconds run out.',
    format: '60 seconds',
    best: (count) => `${count} correct`,
  },
  {
    id: 'sentences',
    href: '#/sentences',
    title: 'Sentence Builder',
    group: 'Grammar games',
    blurb: 'Put Korean words in order to say an English sentence.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'time-machine',
    href: '#/time-machine',
    title: 'Time Machine',
    group: 'Grammar games',
    blurb: 'Turn what happens today into what happened yesterday.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'speed-ears',
    href: '#/speed-ears',
    title: 'Speed Ears',
    group: 'Sound games',
    blurb: 'Hear a sentence and pick what it means. Get it right and the next one is faster.',
    format: `${ROUND_SIZE} questions`,
    best: (level) => SPEEDS[level - 1]?.name ?? 'none yet',
  },
  {
    id: 'sound-twins',
    href: '#/sound-twins',
    title: 'Sound Twins',
    group: 'Sound games',
    blurb: 'Hear a word and pick it from words that sound almost the same.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'dictation',
    href: '#/dictation',
    title: 'Block Dictation',
    group: 'Sound games',
    blurb: 'Hear a word and build it from its letters.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'sound-detective',
    href: '#/sound-detective',
    title: 'Sound Detective',
    group: 'Sound games',
    blurb: 'Pick how a word is really pronounced, then see which sound rules did it.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'politeness-ladder',
    href: '#/politeness-ladder',
    title: 'Politeness Ladder',
    group: 'Talking to people',
    blurb: 'Pick the verb form that fits who you are talking to.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'chat',
    href: '#/chat',
    title: 'Chat Reply',
    group: 'Talking to people',
    blurb: 'Answer friends, family and your boss in the right tone.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'nuance-cards',
    href: '#/nuance-cards',
    title: 'Nuance Cards',
    group: 'Grammar games',
    blurb: 'Compare look-alike grammar side by side, then take a short quiz.',
    format: `${CARDS.length} cards`,
    best: (count) => `${count} of ${CARDS.length} mastered`,
  },
];

// The games of the Hallyu alley. They hang only there, not in the lists on the home screen.
export const HALLYU = [
  {
    id: 'fan-words',
    href: '#/fan-words',
    title: 'Fan Words',
    blurb: 'Read a word fans use, then pick what it means.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'titles',
    href: '#/titles',
    title: 'What Do I Call You?',
    blurb: 'Pick 오빠, 언니, 형, 누나 and the rest by who is speaking.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'drama-lines',
    href: '#/drama-lines',
    title: 'Drama Lines',
    blurb: 'Pick the short line that fits the scene.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'cheers',
    href: '#/cheers',
    title: 'One-line Cheer',
    blurb: 'Put the words in order to cheer for someone.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
  },
  {
    id: 'tickets',
    href: '#/tickets',
    title: 'Read the Ticket',
    blurb: 'Find the date, the time and your seat on a concert ticket.',
    format: `${ROUND_SIZE} questions`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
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

export const LIBRARY = [
  {
    id: 'stories',
    href: '#/stories',
    title: 'Mini Stories',
    blurb: 'Read five short lines. Tap a word to see what it means.',
  },
  {
    id: 'words',
    href: '#/words',
    title: 'Word Book',
    blurb: 'Look up and hear every word, and see which ones you know.',
  },
  {
    id: 'weak',
    href: '#/weak',
    title: 'Weak Spots',
    blurb: 'Practice only the kind of question you miss most.',
  },
];

export const FRIENDS = [
  {
    id: 'challenge',
    href: '#/challenge',
    title: 'Challenge a Friend',
    blurb: `Answer ${ROUND_SIZE} questions, then dare a friend to beat your score.`,
  },
  {
    id: 'send',
    href: '#/send',
    title: 'Send a Sentence',
    blurb: 'Turn your own Korean sentence into a puzzle for a friend.',
  },
  {
    id: 'make-sign',
    href: '#/make-sign',
    title: 'Make a Sign',
    blurb: 'Write a few words for a friend. They become a sign in their alley.',
  },
];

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

// Typing practice. It has stages of its own, so it is not in the list of ten-question games.
export const KEYBOARD = {
  id: 'keyboard',
  href: '#/keyboard',
  title: 'Korean Keyboard',
  blurb: 'Find the letters on a Korean keyboard and type real words.',
  format: `${ROUND_SIZE} words a round`,
};

// Speaking practice: listen, record yourself, compare. Self-rated, so it gives no XP and is not in Review.
export const SPEAK = {
  id: 'speak',
  href: '#/speak',
  title: 'Say It Aloud',
  blurb: 'Listen, record yourself, and hear your voice next to the model.',
  format: '6 sentences a round',
};

export const entry = (id) => [...GAMES, ...HALLYU, KEYBOARD, SPEAK, LEARN, ...LIBRARY, ...FRIENDS, ...TOOLS].find((item) => item.id === id);
