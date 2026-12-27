import { LOANWORDS } from '../data/loanwords.js';
import { loanwordOptions } from './shared/distractors.js';
import { h, ko, mixed } from './shared/dom.js';
import { mountGame, promptSize } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { withMatches } from './shared/match.js';
import { shuffle } from './shared/random.js';
import { listenControl } from './shared/speech.js';

const info = entry('loanwords');
const TWISTS_PER_ROUND = 3;

function question(item) {
  const { word, en, why } = item;
  return {
    key: `${info.id}:${word}`,
    prompt: h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(word.length) }, word),
    options: loanwordOptions(item, LOANWORDS).map((value) => ({ value, label: value })),
    answer: en,
    answerText: `${word} = ${en}`,
    explain(picked, correct) {
      const other = LOANWORDS.find((loanword) => loanword.en === picked);
      return [
        !correct && h('p', {}, 'You picked ', h('strong', {}, picked), '. That is ', ko(other.word), '.'),
        h('p', {}, mixed(why)),
        listenControl(() => word, { quiet: true }),
      ];
    },
    review: { q: word, a: en },
  };
}

export function recall(id) {
  const item = LOANWORDS.find(({ word }) => word === id);
  return item ? () => question(item) : null;
}

function draw() {
  const items = shuffle(LOANWORDS);
  const twists = items.filter(({ twist }) => twist).slice(0, TWISTS_PER_ROUND);
  const plain = items.filter(({ twist }) => !twist).slice(0, ROUND_SIZE - twists.length);
  return shuffle([...plain, ...twists]);
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'These words came into Korean from other languages, mostly English. Read them out loud. A few changed meaning on the way.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const deck = draw();
      return withMatches({
        total: deck.length,
        next() {
          const item = deck.shift();
          return item ? question(item) : null;
        },
      });
    },
  });
  return { title: info.title, ...game };
}
