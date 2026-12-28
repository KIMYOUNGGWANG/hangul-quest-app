import { DRAMA_LINES } from '../data/hallyu.js';
import { h, ko } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { listenControl } from './shared/speech.js';

const info = entry('drama-lines');

function question(line) {
  const others = shuffle(DRAMA_LINES.filter((other) => other !== line)).slice(0, 2);
  return {
    key: `${info.id}:${line.id}`,
    prompt: [h('p', { class: 'prompt__from' }, 'You are with a close friend. Speak casually.'), h('p', { class: 'prompt__scene' }, line.scene)],
    options: shuffle([line, ...others]).map((option) => ({ value: option.ko })),
    answer: line.ko,
    answerText: line.ko,
    explain(picked, correct) {
      const other = DRAMA_LINES.find((option) => option.ko === picked);
      return [
        !correct && h('p', {}, ko(picked), ' means “', other.en, '”'),
        h('p', {}, ko(line.ko), ' means “', line.en, '”'),
        h('p', {}, h('span', { class: 'tag' }, 'casual'), ' Only with friends and people younger than you. To anyone else say ', ko(line.polite), '.'),
        listenControl(() => line.ko, { quiet: true }),
      ];
    },
    review: { q: line.scene, a: line.ko },
  };
}

export function recall(id) {
  const line = DRAMA_LINES.find((item) => item.id === id);
  return line ? () => question(line) : null;
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Short lines you hear in every drama. Pick the one that fits the scene.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const deck = shuffle(DRAMA_LINES).slice(0, ROUND_SIZE);
      return { total: deck.length, next: () => (deck.length > 0 ? question(deck.shift()) : null) };
    },
  });
  return { title: info.title, ...game };
}
