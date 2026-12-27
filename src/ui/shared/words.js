import { NOUNS } from '../../data/nouns.js';
import { shuffle } from './random.js';

const inReview = (review) => new Set(Object.keys(review).map((key) => key.match(/^first-words:([^|]+)/)?.[1]));

// Words answered right before and not waiting in Review.
export function knownCount({ words, review }) {
  const missed = inReview(review);
  return NOUNS.filter(({ word }) => words.includes(word) && !missed.has(word)).length;
}

// 'review' while a miss waits in Review, 'known' once answered right, else 'new'.
export function wordStates({ words, review }) {
  const missed = inReview(review);
  return new Map(NOUNS.map(({ word }) => [word, missed.has(word) ? 'review' : words.includes(word) ? 'known' : 'new']));
}

// Words whose Korean or English contains the text. Korean also matches while a syllable is half typed (하 finds 학교).
export function findWords(text) {
  const wanted = text.trim().toLowerCase().normalize('NFD');
  return NOUNS.filter(({ word, en }) => word.normalize('NFD').includes(wanted) || en.toLowerCase().includes(wanted));
}

// Every word in the order to ask it: never seen, then known, then waiting in Review. Shuffled within each group.
export function nextWords({ words, review }) {
  const missed = inReview(review);
  const rank = ({ word }) => (missed.has(word) ? 2 : words.includes(word) ? 1 : 0);
  return shuffle(NOUNS).sort((a, b) => rank(a) - rank(b));
}
