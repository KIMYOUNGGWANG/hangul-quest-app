import { CARDS } from '../data/similar.js';
import { getState, markMastered } from '../store.js';
import { h, mixed } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { entry } from './shared/games.js';
import { icon } from './shared/icons.js';
import { shuffle } from './shared/random.js';

const info = entry('nuance-cards');
const LIST = { href: info.href, label: 'Cards' };
const BLANK = /_{2,}/;

const masteredCount = () => CARDS.filter((card) => getState().mastered.includes(card.id)).length;

function list(main) {
  const { mastered } = getState();
  main.append(
    h(
      'div',
      { class: 'screen' },
      h(
        'header',
        { class: 'screen-head' },
        h('h1', { tabindex: '-1' }, info.title),
        h('p', { class: 'lede' }, `Grammar that looks alike but means something different. Read a card, then take its quiz. ${masteredCount()} of ${CARDS.length} mastered.`),
      ),
      h(
        'ul',
        { class: 'card-list' },
        CARDS.map((card) =>
          h(
            'li',
            {},
            h(
              'a',
              { class: 'tile', href: `${info.href}/${card.id}` },
              h('h2', { class: 'tile__title' }, mixed(card.title)),
              h(
                'p',
                { class: 'tile__meta' },
                h('span', {}, `${card.quiz.length} quiz questions`),
                mastered.includes(card.id) && h('span', { class: 'done' }, icon('check'), 'Mastered'),
              ),
            ),
          ),
        ),
      ),
    ),
  );
  return { title: info.title };
}

function study(main, card) {
  main.append(
    h(
      'div',
      { class: 'screen study' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, mixed(card.title))),
      card.items.map((item) =>
        h(
          'article',
          { class: 'panel study__item' },
          h('h2', { class: 'study__form', lang: 'ko' }, item.form),
          h('p', {}, mixed(item.meaning)),
          h('div', { class: 'example' }, h('p', { class: 'example__ko', lang: 'ko' }, item.example.ko), h('p', { class: 'example__en' }, item.example.en)),
        ),
      ),
      h('div', { class: 'tip' }, h('p', { class: 'subtitle' }, 'How to choose'), h('p', {}, mixed(card.tip))),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: `${info.href}/${card.id}/quiz` }, `Take the quiz (${card.quiz.length} questions)`)),
    ),
  );
  return { title: card.title, back: LIST };
}

function question(item) {
  const [before, after] = item.ko.split(BLANK);
  const blank = h('span', { 'aria-hidden': 'true' }, '?');
  const slot = h('span', { class: 'slot' }, blank, h('span', { class: 'sr-only', lang: 'en' }, 'blank'));

  return {
    key: `${info.id}:${item.ko}`,
    prompt: h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': 's' }, before, slot, after),
    options: shuffle(item.options).map((value) => ({ value })),
    answer: item.answer,
    answerText: item.ko.replace(BLANK, item.answer),
    reveal() {
      slot.replaceChildren(item.answer);
      slot.setAttribute('data-filled', '');
    },
    explain: () => h('p', {}, mixed(item.why)),
    review: { q: item.ko, a: item.answer },
  };
}

export function recall(id) {
  const item = CARDS.flatMap((card) => card.quiz).find(({ ko }) => ko === id);
  return item ? () => question(item) : null;
}

function quiz(main, card) {
  const cardHref = `${info.href}/${card.id}`;
  const game = mountGame(main, {
    gameId: info.id,
    heading: mixed(card.title),
    lede: 'Pick what fits the blank.',
    unit: (total) => `of ${total} correct`,
    exits: [
      { href: cardHref, label: 'Back to the card' },
      { href: info.href, label: 'All cards' },
    ],
    createRound() {
      const deck = shuffle(card.quiz);
      return {
        total: deck.length,
        next() {
          const item = deck.shift();
          return item ? question(item) : null;
        },
      };
    },
    settle(score, total) {
      if (score < total) return { line: 'Get every question right to master this card.' };
      markMastered(card.id);
      return { flag: 'Card mastered', line: `${masteredCount()} of ${CARDS.length} cards mastered.` };
    },
  });

  return { title: `${card.title} quiz`, back: { href: cardHref, label: 'Card' }, ...game };
}

function missing(main) {
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, 'Card not found'), h('p', { class: 'lede' }, 'That card is not in the deck.')),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: info.href }, 'See all cards')),
    ),
  );
  return { title: 'Card not found', back: LIST };
}

export function mount(main, [cardId, mode]) {
  if (!cardId) return list(main);
  const card = CARDS.find((item) => item.id === cardId);
  if (!card) return missing(main);
  return mode === 'quiz' ? quiz(main, card) : study(main, card);
}
