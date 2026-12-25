import { dueKeys } from '../engine/review.js';
import { REVIEW, dropReviews, getState } from '../store.js';
import { recall as recallWord } from './first-words.js';
import { recall as recallLetter } from './hangul.js';
import { recall as recallCard } from './nuance-cards.js';
import { recall as recallNumber } from './numbers.js';
import { recall as recallParticle } from './particle-rush.js';
import { recall as recallSituation } from './politeness-ladder.js';
import { recall as recallSentence } from './sentences.js';
import { recall as recallSound } from './sound-detective.js';
import { h } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { count, waitingFact } from './shared/widgets.js';

const TITLE = 'Review';

// Questions from different games are mixed, so each one says what to do. Particle Rush questions already do.
const SOURCES = {
  'first-words': { recall: recallWord, task: 'Pick what this means.' },
  numbers: { recall: recallNumber, task: 'Pick the match.' },
  'particle-rush': { recall: recallParticle },
  sentences: { recall: recallSentence, task: 'Put the words in order.' },
  'sound-detective': { recall: recallSound, task: 'Pick how this is really pronounced.' },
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

function due() {
  const state = getState();
  return dueKeys(state.review, state.todayDate);
}

function createRound() {
  const deck = shuffle(due().slice(0, ROUND_SIZE)).map(restore);
  return {
    total: deck.length,
    next: () => deck.shift()?.() ?? null,
  };
}

function nothingDue(main) {
  const state = getState();
  const waiting = Object.keys(state.review).length > 0;
  main.append(
    h(
      'div',
      { class: 'screen' },
      h(
        'header',
        { class: 'screen-head' },
        h('h1', { tabindex: '-1' }, TITLE),
        h('p', { class: 'lede' }, waiting ? 'Nothing is due today.' : 'Nothing to review yet.'),
      ),
      h(
        'section',
        { class: 'intro panel' },
        waiting && waitingFact(state),
        h('p', {}, 'Questions you miss in the games come back here the next day. Get one right and it waits 3 days, then 7. Three in a row and it is learned.'),
        h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: '#/' }, 'Pick a game')),
      ),
    ),
  );
  return { title: TITLE };
}

export function mount(main) {
  const gone = Object.keys(getState().review).filter((key) => !restore(key));
  if (gone.length > 0) dropReviews(gone);
  if (due().length === 0) return nothingDue(main);

  const game = mountGame(main, {
    gameId: REVIEW,
    heading: TITLE,
    lede: 'Questions you missed before. Get one right three times in a row to clear it.',
    unit: (total) => `of ${total} correct`,
    createRound,
    settle() {
      const left = due().length;
      return { line: left > 0 ? `${count(left, 'question')} still due today.` : 'That is everything due today.' };
    },
    replay: () => (due().length > 0 ? 'Keep reviewing' : null),
  });

  return { title: TITLE, ...game };
}
