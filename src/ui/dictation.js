import { NOUNS } from '../data/nouns.js';
import { assemble, canDictate, lettersOf, wrongLetters } from '../engine/dictation.js';
import { h, ko } from './shared/dom.js';
import { promptSize } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { mountListening } from './shared/listening.js';
import { shuffle } from './shared/random.js';
import { listenControl } from './shared/speech.js';

const info = entry('dictation');
const WORDS = NOUNS.filter(({ word }) => canDictate(word));
const WRONG_LETTERS = 2;

function question({ word, en }) {
  const letters = lettersOf(word);
  const slot = h('span', { class: 'slot' }, '?');

  return {
    key: `${info.id}:${word}`,
    prompt: [h('p', { class: 'prompt__en' }, en), h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(word.length) }, slot), listenControl(() => word, { autoplay: true })],
    blocks: shuffle([...letters, ...shuffle(wrongLetters(word)).slice(0, WRONG_LETTERS)]),
    board: {
      hint: 'Tap the letters in the order you would write them. You will not need all of them.',
      label: 'Your letters',
      large: true,
      onChange(order) {
        slot.textContent = assemble(order) || '?';
      },
    },
    accepts: (order) => assemble(order) === word,
    answer: word,
    answerText: `${word} = ${en}`,
    reveal() {
      slot.textContent = word;
      slot.setAttribute('data-filled', '');
    },
    explain(order, correct) {
      const built = assemble(order);
      return [
        !correct && h('p', {}, 'You built ', ko(built), '.'),
        h('p', {}, ko(letters.join(' + ')), ' = ', ko(word)),
        !correct && /^[가-힣]+$/.test(built) && listenControl(() => built, { quiet: true, text: 'Hear yours' }),
      ];
    },
    review: { q: en, a: word },
  };
}

export function recall(id) {
  const noun = WORDS.find(({ word }) => word === id);
  return noun ? () => question(noun) : null;
}

export const mount = (main) =>
  mountListening(main, {
    info,
    lede: 'Hear a word and build it, letter by letter.',
    points: ['You hear a word and see what it means.', 'Tap its letters in the order you would write them. They join into syllables as you go.'],
    keys: 'Keys: 1 to 9 place a letter, Backspace takes one out, Enter checks.',
    createRound() {
      const deck = shuffle(WORDS).slice(0, ROUND_SIZE);
      return {
        total: deck.length,
        next() {
          const noun = deck.shift();
          return noun ? question(noun) : null;
        },
      };
    },
  });
