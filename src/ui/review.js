import { dueKeys } from '../engine/review.js';
import { REVIEW, getState } from '../store.js';
import { h } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { dropGone, roundOf } from './shared/recall.js';
import { count, waitingFact } from './shared/widgets.js';

const TITLE = 'Review';

function due() {
  const state = getState();
  return dueKeys(state.review, state.todayDate);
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
  dropGone();
  if (due().length === 0) return nothingDue(main);

  const game = mountGame(main, {
    gameId: REVIEW,
    heading: TITLE,
    lede: 'Questions you missed before. Get one right three times in a row to clear it.',
    unit: (total) => `of ${total} correct`,
    createRound: () => roundOf(shuffle(due().slice(0, ROUND_SIZE))),
    settle() {
      const left = due().length;
      return { line: left > 0 ? `${count(left, 'question')} still due today.` : 'That is everything due today.' };
    },
    replay: () => (due().length > 0 ? 'Keep reviewing' : null),
  });

  return { title: TITLE, ...game };
}
