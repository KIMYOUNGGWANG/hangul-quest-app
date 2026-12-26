import { dropReviews, getState } from '../../store.js';
import { recall as recallWord } from '../first-words.js';
import { recall as recallLetter } from '../hangul.js';
import { recall as recallCard } from '../nuance-cards.js';
import { recall as recallNumber } from '../numbers.js';
import { recall as recallParticle } from '../particle-rush.js';
import { recall as recallSituation } from '../politeness-ladder.js';
import { recall as recallSentence } from '../sentences.js';
import { recall as recallSound } from '../sound-detective.js';
import { recall as recallTwin } from '../sound-twins.js';
import { recall as recallSpeed } from '../speed-ears.js';
import { h } from './dom.js';

// Questions from different games are mixed, so each one says what to do. Particle Rush questions already do.
const SOURCES = {
  'first-words': { recall: recallWord, task: 'Pick what this means.' },
  numbers: { recall: recallNumber, task: 'Pick the match.' },
  'particle-rush': { recall: recallParticle },
  sentences: { recall: recallSentence, task: 'Put the words in order.' },
  'sound-detective': { recall: recallSound, task: 'Pick how this is really pronounced.' },
  'sound-twins': { recall: recallTwin, task: 'Pick the word you hear.' },
  'speed-ears': { recall: recallSpeed, task: 'Pick what this means.' },
  'politeness-ladder': { recall: recallSituation, task: 'Pick the form that fits the situation.' },
  hangul: { recall: recallLetter, task: 'Pick how this is read.' },
  'nuance-cards': { recall: recallCard, task: 'Pick what fits the blank.' },
};

function restore(key) {
  const split = key.indexOf(':');
  const source = SOURCES[key.slice(0, split)];
  const build = source?.recall(key.slice(split + 1));
  if (!build) return null;
  return () => {
    const question = build();
    return { ...question, prompt: [source.task && h('p', { class: 'prompt__task' }, source.task), question.prompt].flat().filter(Boolean) };
  };
}

// Forgets saved questions that this version of the app no longer contains.
export function dropGone() {
  const gone = Object.keys(getState().review).filter((key) => !restore(key));
  if (gone.length > 0) dropReviews(gone);
}

// One round that asks the questions with these keys, in this order.
export function roundOf(keys) {
  const deck = keys.map(restore);
  return {
    total: deck.length,
    next: () => deck.shift()?.() ?? null,
  };
}
