import { SENTENCES } from '../data/sentences.js';
import { sentenceProblems } from '../engine/sentences.js';
import { h, ko, mixed } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { listenControl } from './shared/speech.js';

const info = entry('sentences');

function praise(text, order) {
  const said = order.join(' ');
  if (said === text) return ko(text);
  if (text.startsWith('저는 ') && !order.includes('저는')) return ['Korean often leaves out ', ko('저는'), ', so yours works. The full sentence is ', ko(text), '.'];
  return ['Parts before the verb can move, so yours works. The usual order is ', ko(text), '.'];
}

export function sentenceQuestion(sentence, key) {
  const { en, text, blocks, traps } = sentence;
  const right = blocks.join(' ');
  return {
    key,
    prompt: h('p', { class: 'prompt__scene' }, en),
    blocks: shuffle([...blocks, ...Object.keys(traps)]),
    board: { spare: Object.keys(traps).length > 0 },
    accepts: (order) => sentenceProblems(sentence, order).length === 0,
    answer: text,
    answerText: text,
    explain: (order, correct) => [
      sentenceProblems(sentence, order).map((problem) => h('p', {}, mixed(problem))),
      correct && h('p', {}, praise(right, order)),
      listenControl(() => text, { quiet: true }),
    ],
    review: { q: en, a: text },
  };
}

const question = (sentence) => sentenceQuestion(sentence, `${info.id}:${sentence.text}`);

export function recall(id) {
  const sentence = SENTENCES.find(({ text }) => text === id);
  return sentence ? () => question(sentence) : null;
}

function createRound() {
  const deck = shuffle(SENTENCES).slice(0, ROUND_SIZE);
  return {
    total: deck.length,
    next() {
      const sentence = deck.shift();
      return sentence ? question(sentence) : null;
    },
  };
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Put the Korean words in order. The verb goes last.',
    unit: (total) => `of ${total} correct`,
    createRound,
  });
  return { title: info.title, ...game };
}
