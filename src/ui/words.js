import { NOUNS } from '../data/nouns.js';
import { pronounce } from '../engine/pronounce.js';
import { getState } from '../store.js';
import { h, ko } from './shared/dom.js';
import { entry } from './shared/games.js';
import { icon } from './shared/icons.js';
import { listenControl, stopSpeaking, voiceNote } from './shared/speech.js';
import { count } from './shared/widgets.js';
import { findWords, wordStates } from './shared/words.js';

const info = entry('words');

const FILTERS = [
  ['all', 'All'],
  ['new', 'New'],
  ['known', 'Known'],
  ['review', 'In Review'],
];
const LABELS = { known: ['check', 'Known'], review: ['repeat', 'In Review'] };

function row({ word, en }, state) {
  const { output } = pronounce(word);
  const [mark, label] = LABELS[state] ?? [];
  return h(
    'li',
    { class: 'word' },
    h('div', {}, h('p', { class: 'word__ko' }, ko(word), output !== word && h('span', { class: 'word__sound', lang: 'ko' }, `[${output}]`)), h('p', {}, en)),
    label && h('span', { class: 'word__state', 'data-state': state }, icon(mark), label),
    listenControl(() => word, { quiet: true, label: `Listen to ${word}` }),
  );
}

export function mount(main) {
  const states = wordStates(getState());
  const rows = new Map(NOUNS.map((noun) => [noun, row(noun, states.get(noun.word))]));
  const list = h('ul', { class: 'panel rows' });
  const found = h('p', { class: 'hint num', role: 'status' });
  const input = h('input', { class: 'input', id: 'word-search', type: 'search', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: '학교, school', oninput: show });
  let filter = 'all';

  function show() {
    const nouns = findWords(input.value).filter(({ word }) => filter === 'all' || states.get(word) === filter);
    list.replaceChildren(...nouns.map((noun) => rows.get(noun)));
    list.hidden = nouns.length === 0;
    found.textContent = nouns.length > 0 ? count(nouns.length, 'word') : 'No word here matches. Try fewer letters or another filter.';
  }

  const total = (name) => (name === 'all' ? NOUNS.length : [...states.values()].filter((state) => state === name).length);
  const choice = ([name, label]) =>
    h(
      'label',
      { class: 'seg__choice' },
      h('input', { type: 'radio', name: 'word-filter', value: name, checked: name === filter, onchange: () => { filter = name; show(); } }),
      h('span', { class: 'seg__face' }, icon('check'), `${label} ${total(name)}`),
    );

  main.append(
    h(
      'div',
      { class: 'screen tool' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, info.title), h('p', { class: 'lede' }, `All ${NOUNS.length} words from First Words. Look one up or listen to it.`)),
      h(
        'div',
        { class: 'tool__form' },
        h('div', { class: 'field' }, h('label', { class: 'field__label', for: 'word-search' }, 'Find a word in Korean or English'), input),
        h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Show' }, h('div', { class: 'seg__choices' }, FILTERS.map(choice))),
        voiceNote(),
        found,
      ),
      list,
    ),
  );
  show();
  return { title: info.title, unmount: stopSpeaking };
}
