import { dropReviews, getState } from '../../store.js';
import { recall as recallWord } from '../first-words.js';
import { recall as recallLetter } from '../hangul.js';
import { recall as recallCard } from '../nuance-cards.js';
import { recall as recallNumber } from '../numbers.js';
import { recall as recallParticle } from '../particle-rush.js';
import { recall as recallSituation } from '../politeness-ladder.js';
import { recall as recallSentence } from '../sentences.js';
import { recall as recallSent } from '../sent.js';
import { recall as recallSign } from '../sign.js';
import { recall as recallSound } from '../sound-detective.js';
import { recall as recallTwin } from '../sound-twins.js';
import { recall as recallSpeed } from '../speed-ears.js';
import { recall as recallLoanword } from '../loanwords.js';
import { recall as recallPast } from '../time-machine.js';
import { recall as recallChat } from '../chat.js';
import { recall as recallStory } from '../stories.js';
import { recall as recallTale } from '../resident.js';
import { recall as recallDictation } from '../dictation.js';
import { recall as recallFanWord } from '../fan-words.js';
import { recall as recallDramaLine } from '../drama-lines.js';
import { recall as recallCheer } from '../cheers.js';
import { recall as recallTitle } from '../titles.js';
import { recall as recallTicket } from '../tickets.js';
import { recall as recallStreet } from '../street.js';
import { recall as recallKeyboard } from '../keyboard.js';
import { h } from './dom.js';

// Questions from different games are mixed, so each one says what to do. Particle Rush questions already do.
const SOURCES = {
  'first-words': { recall: recallWord, task: 'Pick what this means.' },
  numbers: { recall: recallNumber, task: 'Pick the match.' },
  'particle-rush': { recall: recallParticle },
  sentences: { recall: recallSentence, task: 'Put the words in order.' },
  sent: { recall: recallSent, task: 'Put the words in order.' },
  // A friend's sign asks in several ways, so each of its questions says what to do itself.
  sign: { recall: recallSign },
  'sound-detective': { recall: recallSound, task: 'Pick how this is really pronounced.' },
  'sound-twins': { recall: recallTwin, task: 'Pick the word you hear.' },
  'speed-ears': { recall: recallSpeed, task: 'Pick what this means.' },
  loanwords: { recall: recallLoanword, task: 'Pick what this means.' },
  'time-machine': { recall: recallPast },
  stories: { recall: recallStory, task: 'Read the line, then answer.' },
  resident: { recall: recallTale, task: 'Read the line, then answer.' },
  chat: { recall: recallChat, task: 'Pick the reply that fits the person best.' },
  dictation: { recall: recallDictation, task: 'Build the word you hear.' },
  'fan-words': { recall: recallFanWord, task: 'Pick what this means.' },
  'drama-lines': { recall: recallDramaLine, task: 'Pick the line that fits the scene.' },
  cheers: { recall: recallCheer, task: 'Put the words in order.' },
  titles: { recall: recallTitle },
  tickets: { recall: recallTicket, task: 'Read the ticket, then answer.' },
  street: { recall: recallStreet, task: 'Read the sign, then answer.' },
  keyboard: { recall: recallKeyboard, task: 'Type it on the keyboard.' },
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

export const exists = (key) => restore(key) !== null;

// Forgets saved questions that this version of the app no longer contains.
export function dropGone() {
  const gone = Object.keys(getState().review).filter((key) => !exists(key));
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
