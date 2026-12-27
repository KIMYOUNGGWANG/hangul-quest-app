import { readSentence } from '../engine/sent.js';
import { h } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { sentenceQuestion } from './sentences.js';

const ID = 'sent';
const REPLY = { href: '#/send', label: 'Send a sentence back' };

// The code is the whole sentence, so Review can ask it again without the link.
export function recall(code) {
  const sentence = readSentence(code);
  return sentence ? () => sentenceQuestion(sentence, `${ID}:${code}`) : null;
}

function broken(main) {
  const title = 'This link is not complete';
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, title), h('p', { class: 'lede' }, 'Part of it got lost on the way. Ask your friend to copy the link and send it again.')),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: '#/' }, 'Go to home')),
    ),
  );
  return { title };
}

export function mount(main, [code]) {
  const build = recall(code);
  if (!build) return broken(main);
  const { from } = readSentence(code);
  const title = from ? `A sentence from ${from}` : 'A sentence for you';
  const game = mountGame(main, {
    gameId: ID,
    heading: title,
    lede: 'Someone wrote this for you. Put the Korean words in order.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const deck = [build];
      return { total: 1, next: () => deck.shift()?.() ?? null };
    },
    settle: (score) => ({ line: score > 0 ? 'You got it. Write one back?' : 'It comes back in Review tomorrow. Write one back?' }),
    replay: () => null,
    exits: [REPLY, { href: '#/', label: 'Home' }],
  });
  return { title, ...game };
}
