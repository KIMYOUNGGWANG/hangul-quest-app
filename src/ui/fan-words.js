import { FAN_WORDS } from '../data/hallyu.js';
import { h, ko } from './shared/dom.js';
import { mountGame, promptSize } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { listenControl } from './shared/speech.js';

const info = entry('fan-words');

function question(item) {
  const { word, en } = item;
  const others = shuffle(FAN_WORDS.filter((other) => other !== item)).slice(0, 2);
  return {
    key: `${info.id}:${word}`,
    prompt: [h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(word.length) }, word), listenControl(() => word, { quiet: true })],
    options: shuffle([item, ...others]).map((option) => ({ value: option.en, label: option.en })),
    answer: en,
    answerText: `${word} = ${en}`,
    explain(picked, correct) {
      const other = FAN_WORDS.find((option) => option.en === picked);
      return correct ? h('p', {}, ko(word), ' means ', h('strong', {}, en), '.') : h('p', {}, 'You picked ', h('strong', {}, picked), '. That is ', ko(other.word), ', not ', ko(word), '.');
    },
    review: { q: word, a: en },
  };
}

export function recall(id) {
  const item = FAN_WORDS.find(({ word }) => word === id);
  return item ? () => question(item) : null;
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Read the word. Pick what it means.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const deck = shuffle(FAN_WORDS).slice(0, ROUND_SIZE);
      return { total: deck.length, next: () => (deck.length > 0 ? question(deck.shift()) : null) };
    },
  });
  return { title: info.title, ...game };
}
