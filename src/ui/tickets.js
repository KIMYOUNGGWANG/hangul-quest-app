import { TICKETS } from '../data/hallyu.js';
import { h, ko } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { entry } from './shared/games.js';
import { shuffle } from './shared/random.js';

const info = entry('tickets');

// The ticket as it is printed: Korean only. What each row means comes after the answer.
const ticketNode = (ticket) =>
  h(
    'div',
    { class: 'ticket', lang: 'ko' },
    h('p', { class: 'ticket__title' }, ticket.title),
    h('dl', { class: 'ticket__rows' }, ticket.rows.map(([label, , printed]) => h('div', {}, h('dt', {}, label), h('dd', {}, printed)))),
  );

function question(ticket, index) {
  const [ask, row, answer, ...wrong] = ticket.quiz[index];
  return {
    key: `${info.id}:${ticket.id}|${index}`,
    prompt: [ticketNode(ticket), h('p', { class: 'prompt__scene' }, ask)],
    options: shuffle([answer, ...wrong]).map((value) => ({ value, label: value })),
    answer,
    answerText: answer,
    explain() {
      if (row === null) return h('p', {}, ko(ticket.title), ' means ', h('strong', {}, ticket.en), '.');
      const [label, labelEn, printed, meaning] = ticket.rows[row];
      return h('p', {}, ko(label), ` (${labelEn}): `, ko(printed), ' means ', h('strong', {}, meaning), meaning.endsWith('.') ? '' : '.');
    },
    review: { q: `${ticket.title}: ${ask}`, a: answer },
  };
}

export function recall(id) {
  const [ticketId, index] = id.split('|');
  const ticket = TICKETS.find((item) => item.id === ticketId);
  return ticket && ticket.quiz.some((_, number) => String(number) === index) ? () => question(ticket, Number(index)) : null;
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Three made-up tickets. Read the ticket, then answer.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      // One ticket at a time, so the reader stays with it.
      const deck = shuffle(TICKETS).flatMap((ticket) => shuffle(ticket.quiz.map((_, index) => [ticket, index])));
      return { total: deck.length, next: () => (deck.length > 0 ? question(...deck.shift()) : null) };
    },
  });
  return { title: info.title, ...game };
}
