import { BOARDS } from '../data/street.js';
import { h, ko } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';

const info = entry('street');

// The sign as it hangs there: Korean only. What a row means comes after the answer.
const boardNode = (board) =>
  h(
    'div',
    { class: 'board', lang: 'ko' },
    h('p', { class: 'board__title' }, board.title),
    h('ul', { class: 'board__rows' }, board.rows.map(([printed, beside]) => h('li', {}, h('span', {}, printed), beside && h('span', { class: 'board__beside' }, beside)))),
  );

function question(board, index) {
  const [ask, row, answer, ...wrong] = board.quiz[index];
  const [printed, beside, meaning] = board.rows[row];
  return {
    key: `${info.id}:${board.id}|${index}`,
    prompt: [h('p', { class: 'prompt__from' }, board.where), boardNode(board), h('p', { class: 'prompt__scene' }, ask)],
    options: shuffle([answer, ...wrong]).map((value) => ({ value, label: value })),
    answer,
    answerText: answer,
    explain: () => h('p', {}, ko([printed, beside].filter(Boolean).join(' ')), ' means ', h('strong', {}, meaning), '.'),
    review: { q: `${board.title}: ${ask}`, a: answer },
  };
}

export function recall(id) {
  const [boardId, index] = id.split('|');
  const board = BOARDS.find((item) => item.id === boardId);
  return board && board.quiz.some((_, number) => String(number) === index) ? () => question(board, Number(index)) : null;
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Made-up signs from a Korean street. Read the sign, then answer.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      // One sign at a time, so the reader stays with it. A round is the first ten questions.
      const deck = shuffle(BOARDS)
        .flatMap((board) => shuffle(board.quiz.map((_, index) => [board, index])))
        .slice(0, ROUND_SIZE);
      return { total: deck.length, next: () => (deck.length > 0 ? question(...deck.shift()) : null) };
    },
  });
  return { title: info.title, ...game };
}
