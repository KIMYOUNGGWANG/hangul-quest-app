import { TITLES } from '../data/hallyu.js';
import { h, ko } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { listenControl } from './shared/speech.js';

const info = entry('titles');

function question(item) {
  return {
    key: `${info.id}:${item.id}`,
    prompt: [h('p', { class: 'prompt__from' }, 'What do they call that person?'), h('p', { class: 'prompt__scene' }, item.who)],
    options: shuffle([item.answer, ...item.others]).map((value) => ({ value })),
    answer: item.answer,
    answerText: item.answer,
    explain: () => [h('p', {}, ko(item.answer), ': ', item.why), listenControl(() => item.answer, { quiet: true })],
    review: { q: item.who, a: item.answer },
  };
}

export function recall(id) {
  const item = TITLES.find((title) => title.id === id);
  return item ? () => question(item) : null;
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'In Korean the word depends on who is speaking and who is older. Pick the right one.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const deck = shuffle(TITLES).slice(0, ROUND_SIZE);
      return { total: deck.length, next: () => (deck.length > 0 ? question(deck.shift()) : null) };
    },
  });
  return { title: info.title, ...game };
}
