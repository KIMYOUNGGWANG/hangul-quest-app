import { NOUNS } from '../../data/nouns.js';
import { NUMBER_ITEMS } from '../../data/numbers.js';
import { SENTENCES } from '../../data/sentences.js';
import { VERBS } from '../../data/verbs.js';
import { PARTICLE_TYPES } from '../../engine/particles.js';
import { dueKeys } from '../../engine/review.js';
import { ROUND_SIZE } from './games.js';
import { shuffle } from './random.js';
import { nextWords } from './words.js';

// Where new questions come from, easiest first. `keys` lists them in the order to ask.
// A game joins once `after` answers were right in any game but Learn Hangul.
const POOLS = [
  { after: 0, keys: (state) => nextWords(state).map(({ word }) => `first-words:${word}|read`) },
  { after: 0, keys: () => shuffle(NUMBER_ITEMS).map(({ text }) => `numbers:${text}|read`) },
  { after: 20, keys: () => shuffle(NOUNS.flatMap(({ word }) => PARTICLE_TYPES.map((type) => `particle-rush:${word}|${type}`))) },
  { after: 50, keys: () => shuffle(SENTENCES).map(({ text }) => `sentences:${text}`) },
  { after: 80, keys: () => shuffle(VERBS).map(({ dict }) => `time-machine:${dict}`) },
];

// The keys of one round: what is due for review, longest overdue first, then new questions taking turns between the games.
// Questions still waiting for their review day are left out, and so is a game with too few others left to fill a round.
export function dailyKeys(state) {
  const { review, correct, todayDate } = state;
  const due = dueKeys(review, todayDate).slice(0, ROUND_SIZE);
  const right = Object.entries(correct).reduce((sum, [game, count]) => (game === 'hangul' ? sum : sum + count), 0);
  const decks = POOLS.filter(({ after }) => right >= after)
    .map(({ keys }) => keys(state).filter((key) => !Object.hasOwn(review, key)))
    .filter((deck) => deck.length >= ROUND_SIZE);
  const fresh = Array.from({ length: ROUND_SIZE - due.length }, (_, turn) => decks[turn % decks.length].shift());
  return [...due, ...fresh];
}
