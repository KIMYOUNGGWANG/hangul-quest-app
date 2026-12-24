import { NOUNS } from '../data/nouns.js';
import { pronounce } from '../engine/pronounce.js';
import { meaningOptions } from './shared/distractors.js';
import { h, ko } from './shared/dom.js';
import { mountGame, promptSize } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { listenControl, voiceNote } from './shared/speech.js';

const info = entry('first-words');

const MODES = {
  read: { title: 'Read', sample: '사과', blurb: 'See a word and pick what it means.', lede: 'Read the word. Pick what it means.' },
  listen: { title: 'Listen', sample: '[ ? ]', blurb: 'Hear a word and pick what it means.', lede: 'Listen to the word. Pick what it means.' },
};
const hrefOf = (mode) => `${info.href}/${mode}`;

function chooser(main) {
  main.append(
    h(
      'div',
      { class: 'screen' },
      h(
        'header',
        { class: 'screen-head' },
        h('h1', { tabindex: '-1' }, info.title),
        h('p', { class: 'lede' }, `${NOUNS.length} everyday words, ${ROUND_SIZE} at a time. Words you miss come back in Review.`),
      ),
      h(
        'ul',
        { class: 'card-list' },
        Object.entries(MODES).map(([mode, { title, sample, blurb }]) =>
          h(
            'li',
            {},
            h(
              'a',
              { class: 'tile', href: hrefOf(mode) },
              h('span', { class: 'tile__sample', lang: 'ko', 'aria-hidden': 'true' }, sample),
              h('h2', { class: 'tile__title' }, title),
              h('p', { class: 'tile__blurb' }, blurb),
            ),
          ),
        ),
      ),
      voiceNote(),
    ),
  );
  return { title: info.title };
}

// The word stays hidden until the answer, or shows at once on a device that cannot speak it.
function heard(word) {
  const slot = h('span', { class: 'slot' }, '?');
  const show = () => {
    slot.textContent = word;
    slot.setAttribute('data-filled', '');
  };
  return {
    show,
    prompt: [
      h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(word.length) }, slot),
      listenControl(() => word, { autoplay: true, onNoVoice: show }),
    ],
  };
}

const seen = (word) => ({
  prompt: [h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(word.length) }, word), listenControl(() => word, { quiet: true })],
});

function question(noun, mode) {
  const { word, en } = noun;
  const { prompt, show } = mode === 'listen' ? heard(word) : seen(word);
  const { output } = pronounce(word);

  return {
    key: `${info.id}:${word}|${mode}`,
    prompt,
    options: meaningOptions(noun, NOUNS).map((value) => ({ value, label: value })),
    answer: en,
    answerText: `${word} = ${en}`,
    reveal: show,
    explain(picked, correct) {
      const other = NOUNS.find((item) => item.en === picked);
      return [
        correct ? h('p', {}, ko(word), ' means ', h('strong', {}, en), '.') : h('p', {}, 'You picked ', h('strong', {}, picked), '. That is ', ko(other.word), ', not ', ko(word), '.'),
        output !== word && h('p', {}, ko(word), ' is said ', ko(`[${output}]`), '.'),
      ];
    },
    review: { q: word, a: en },
  };
}

export function recall(id) {
  const [word, mode] = id.split('|');
  const noun = NOUNS.find((item) => item.word === word);
  return noun && Object.hasOwn(MODES, mode) ? () => question(noun, mode) : null;
}

function play(main, mode) {
  const other = mode === 'read' ? 'listen' : 'read';
  const title = `${info.title}: ${MODES[mode].title}`;
  const game = mountGame(main, {
    gameId: info.id,
    heading: title,
    lede: MODES[mode].lede,
    unit: (total) => `of ${total} correct`,
    exits: [
      { href: hrefOf(other), label: `Switch to ${MODES[other].title}` },
      { href: '#/', label: 'Home' },
    ],
    createRound() {
      const deck = shuffle(NOUNS).slice(0, ROUND_SIZE);
      return {
        total: deck.length,
        next() {
          const noun = deck.shift();
          return noun ? question(noun, mode) : null;
        },
      };
    },
  });
  return { title, back: { href: info.href, label: info.title }, ...game };
}

export function mount(main, [mode]) {
  return mode ? play(main, mode) : chooser(main);
}
