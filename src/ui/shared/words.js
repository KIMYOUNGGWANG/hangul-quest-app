import { NOUNS } from '../../data/nouns.js';
import { shuffle } from './random.js';

const inReview = (review) => new Set(Object.keys(review).map((key) => key.match(/^first-words:([^|]+)/)?.[1]));

// Words answered right before and not waiting in Review.
export function knownCount({ words, review }) {
  const missed = inReview(review);
  return NOUNS.filter(({ word }) => words.includes(word) && !missed.has(word)).length;
}

// Every word in the order to ask it: never seen, then known, then waiting in Review. Shuffled within each group.
export function nextWords({ words, review }) {
  const missed = inReview(review);
  const rank = ({ word }) => (missed.has(word) ? 2 : words.includes(word) ? 1 : 0);
  return shuffle(NOUNS).sort((a, b) => rank(a) - rank(b));
}
