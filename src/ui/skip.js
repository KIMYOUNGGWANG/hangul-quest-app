import { STEPS } from '../data/letters.js';
import { CHATS } from '../data/chats.js';
import { SITUATIONS } from '../data/honorifics.js';
import { LOANWORDS } from '../data/loanwords.js';
import { NOUNS } from '../data/nouns.js';
import { NUMBER_ITEMS } from '../data/numbers.js';
import { PRON_ITEMS } from '../data/pronounce-items.js';
import { SENTENCES } from '../data/sentences.js';
import { CARDS } from '../data/similar.js';
import { STORIES } from '../data/stories.js';
import { VERBS } from '../data/verbs.js';
import { PARTICLE_TYPES } from '../engine/particles.js';
import { SKIP, openAlley } from '../store.js';
import { ALLEYS } from './shared/alleys.js';
import { h } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { exists, roundOf } from './shared/recall.js';

const PASS = 8;

// Where each alley's test questions come from. Only games that need no sound, so the test is the same on every device.
// A number is how many turns that game gets for each turn of the others.
const POOLS = {
  hangul: [
    [4, () => STEPS.flatMap(({ items }) => items.map(({ text }) => `hangul:${text}`))],
    [1, () => LOANWORDS.map(({ word }) => `loanwords:${word}`)],
  ],
  words: [
    [1, () => NOUNS.map(({ word }) => `first-words:${word}|read`)],
    [1, () => NUMBER_ITEMS.map(({ text }) => `numbers:${text}|read`)],
  ],
  sentences: [
    [1, () => NOUNS.flatMap(({ word }) => PARTICLE_TYPES.map((type) => `particle-rush:${word}|${type}`))],
    [1, () => SENTENCES.map(({ text }) => `sentences:${text}`)],
    [1, () => VERBS.map(({ dict }) => `time-machine:${dict}`)],
  ],
  people: [
    [1, () => SITUATIONS.map(({ id }) => `politeness-ladder:${id}`)],
    [1, () => CHATS.map(({ id }) => `chat:${id}`)],
    [1, () => PRON_ITEMS.map(({ text }) => `sound-detective:${text}`)],
    [1, () => CARDS.flatMap(({ quiz }) => quiz.map(({ ko }) => `nuance-cards:${ko}`))],
    [1, () => STORIES.flatMap(({ id, quiz }) => quiz.map((_, index) => `stories:${id}|${index}`))],
  ],
};

// Ten different questions, the games taking turns.
export function skipKeys(alleyId) {
  const decks = POOLS[alleyId].flatMap(([turns, keys]) => {
    const deck = shuffle(keys().filter(exists));
    return Array.from({ length: turns }, () => deck);
  });
  const keys = [];
  for (let turn = 0; keys.length < ROUND_SIZE && decks.some((deck) => deck.length > 0); turn += 1) {
    const key = decks[turn % decks.length].shift();
    if (key) keys.push(key);
  }
  return keys;
}

function missing(main) {
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, 'Test not found'), h('p', { class: 'lede' }, 'That alley is not in Hangul Quest.')),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: '#/' }, 'Go to home')),
    ),
  );
  return { title: 'Test not found' };
}

export function mount(main, [alleyId]) {
  const alley = ALLEYS.find(({ id }) => id === alleyId);
  if (!alley) return missing(main);
  const title = `${alley.title} skip test`;
  let passed = false;

  const game = mountGame(main, {
    gameId: SKIP,
    heading: title,
    lede: `Get ${PASS} of ${ROUND_SIZE} right to open every sign in this alley. Nothing is lost if you miss.`,
    unit: (total) => `of ${total} correct`,
    createRound: () => roundOf(skipKeys(alley.id)),
    settle(score) {
      passed = score >= PASS;
      if (!passed) return { line: `Get ${PASS} right to open the alley. You can try again any time.` };
      openAlley(alley.id);
      return { flag: 'Alley open', line: `Every sign in ${alley.title} is open. Signs light up when you finish them.` };
    },
    replay: () => (passed ? null : 'Try again'),
    exits: [{ href: '#/', label: 'Back to the alley' }],
  });
  return { title, ...game };
}
