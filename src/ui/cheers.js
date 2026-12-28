import { CHEERS } from '../data/hallyu.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { sentenceQuestion } from './sentences.js';

const info = entry('cheers');

const question = (cheer) => sentenceQuestion(cheer, `${info.id}:${cheer.text}`);

export function recall(id) {
  const cheer = CHEERS.find(({ text }) => text === id);
  return cheer ? () => question(cheer) : null;
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Put the Korean words in order to cheer for someone. The verb goes last.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const deck = shuffle(CHEERS).slice(0, ROUND_SIZE);
      return { total: deck.length, next: () => (deck.length > 0 ? question(deck.shift()) : null) };
    },
  });
  return { title: info.title, ...game };
}
