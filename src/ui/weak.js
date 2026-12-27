import { SKILLS, hasEnoughAnswers, weakSpots } from '../engine/skills.js';
import { WEAK, getState } from '../store.js';
import { h, mixed } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { roundOf } from './shared/recall.js';

const info = entry(WEAK);
const SHOWN = 3;

function empty(state) {
  const text = hasEnoughAnswers(state.skills)
    ? 'You have no weak spot right now. When you miss the same kind of question a few times, it shows up here.'
    : 'Not enough answers yet to find a weak spot. Play a few rounds, then come back.';
  return h('section', { class: 'intro panel' }, h('p', {}, text), h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: '#/daily' }, `Do ${ROUND_SIZE} mixed questions`)));
}

function list(main) {
  const state = getState();
  const spots = weakSpots(state.skills).slice(0, SHOWN);
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, info.title), h('p', { class: 'lede' }, 'The kinds of questions you missed most lately.')),
      spots.length === 0
        ? empty(state)
        : h(
            'ol',
            { class: 'card-list' },
            spots.map((spot) =>
              h(
                'li',
                {},
                h(
                  'a',
                  { class: 'tile', href: `${info.href}/${spot.id}` },
                  h('h2', { class: 'tile__title' }, mixed(spot.label)),
                  h('p', { class: 'tile__blurb' }, `${spot.right} of your last ${spot.total} were right.`),
                  h('p', { class: 'tile__meta' }, h('span', {}, `Practice ${ROUND_SIZE} questions`)),
                ),
              ),
            ),
          ),
    ),
  );
  return { title: info.title };
}

function practice(main, skill) {
  const game = mountGame(main, {
    gameId: WEAK,
    heading: mixed(skill.label),
    lede: 'Only this kind of question. Take your time.',
    unit: (total) => `of ${total} correct`,
    createRound: () => roundOf(shuffle(skill.keys).slice(0, ROUND_SIZE)),
    settle() {
      const marks = getState().skills[skill.id];
      return { line: `${[...marks].filter((mark) => mark === '1').length} of your last ${marks.length} of this kind were right.` };
    },
    exits: [{ href: info.href, label: 'All weak spots' }, { href: '#/', label: 'Home' }],
  });
  return { title: skill.label, back: { href: info.href, label: info.title }, ...game };
}

export function mount(main, [id]) {
  const skill = SKILLS.find((item) => item.id === id);
  return skill ? practice(main, skill) : list(main);
}
