import { LOANWORDS } from '../data/loanwords.js';
import { NOUNS } from '../data/nouns.js';
import { NUMBER_ITEMS } from '../data/numbers.js';
import { SENTENCES } from '../data/sentences.js';
import { VERBS } from '../data/verbs.js';
import { NAME_MAX, challengeCode, readChallenge } from '../engine/challenge.js';
import { PARTICLE_TYPES } from '../engine/particles.js';
import { CHALLENGE, getState, setSender } from '../store.js';
import { h } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { linkTo, offerLink } from './shared/link.js';
import { pick, shuffle } from './shared/random.js';
import { exists, roundOf } from './shared/recall.js';

const info = entry(CHALLENGE);

function draw() {
  const some = (items, size, key) => shuffle(items).slice(0, size).map(key);
  return shuffle([
    ...some(NOUNS, 3, ({ word }) => `first-words:${word}|read`),
    ...some(LOANWORDS, 2, ({ word }) => `loanwords:${word}`),
    ...some(NUMBER_ITEMS, 2, ({ text }) => `numbers:${text}|read`),
    ...some(NOUNS, 1, ({ word }) => `particle-rush:${word}|${pick(PARTICLE_TYPES)}`),
    ...some(VERBS, 1, ({ dict }) => `time-machine:${dict}`),
    ...some(SENTENCES, 1, ({ text }) => `sentences:${text}`),
  ]);
}

function sendForm(score, keys, label) {
  const slot = h('div', { class: 'stack', role: 'status' });
  const name = h('input', { class: 'input', id: 'challenge-name', type: 'text', autocomplete: 'off', maxlength: NAME_MAX, value: getState().sender, oninput: () => slot.replaceChildren() });

  async function send(event) {
    event.preventDefault();
    const from = name.value.trim();
    setSender(from);
    await offerLink(slot, linkTo(`challenge/${challengeCode({ from, score, keys })}`));
  }

  return h(
    'form',
    { class: 'tool__form', onsubmit: send },
    h('div', { class: 'field' }, h('label', { class: 'field__label', for: 'challenge-name' }, 'Your name (optional)'), name),
    h('div', { class: 'actions' }, h('button', { class: 'btn btn--primary', type: 'submit' }, label)),
    slot,
  );
}

function verdict(score, rival) {
  const { from, score: theirs } = rival;
  if (score > theirs) return `You beat ${from || 'your friend'}, ${score} to ${theirs}.`;
  if (score === theirs) return `A tie with ${from || 'your friend'}, ${score} to ${theirs}.`;
  return `${from || 'Your friend'} is still ahead, ${theirs} to ${score}.`;
}

function play(main, rival) {
  const heading = rival ? `${rival.from || 'A friend'} challenges you` : info.title;
  let keys;
  let result;
  const game = mountGame(main, {
    gameId: CHALLENGE,
    heading,
    lede: rival ? `They got ${rival.score} of ${ROUND_SIZE}. You get the same questions.` : `Answer ${ROUND_SIZE} questions, then send the same ones to a friend.`,
    unit: (total) => `of ${total} correct`,
    createRound() {
      keys = rival?.keys ?? draw();
      return roundOf(keys);
    },
    settle(score) {
      result = score;
      return { line: rival ? verdict(score, rival) : 'Can your friend beat that?' };
    },
    extra: () => sendForm(result, keys, rival ? 'Copy a link with my score' : 'Copy the challenge link'),
    replay: () => (rival ? null : 'Try 10 new questions'),
    exits: [...(rival ? [{ href: info.href, label: 'Start my own challenge' }] : []), { href: '#/', label: 'Home' }],
  });
  return { title: heading, ...game };
}

function broken(main) {
  const title = 'This challenge did not arrive whole';
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, title), h('p', { class: 'lede' }, 'Part of the link got lost, or this app is an older version. Reload the page. If that does not help, ask your friend to send the link again.')),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: info.href }, 'Start my own challenge'), h('a', { class: 'btn', href: '#/' }, 'Home')),
    ),
  );
  return { title };
}

export function mount(main, [code]) {
  if (code === undefined) return play(main, null);
  const rival = readChallenge(code, exists);
  return rival ? play(main, rival) : broken(main);
}
