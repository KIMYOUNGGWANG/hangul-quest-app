import { h } from './dom.js';
import { icon } from './icons.js';
import { shuffle } from './random.js';
import { sfx } from './sfx.js';

const PAIRS = 4;
const WRONG_MS = 520;

// Answers a question by pairing cards: press one on the left, then its match on the right (or the other way round).
// A right pair stays lit. A wrong pair shakes and lets go, and the question then counts as missed.
// `onDone` gets the wrong tries, each [left, right], once every pair is found.
export function matchBoard(pairs, onDone) {
  const tries = [];
  const sides = {
    left: pairs.map(({ left }, id) => ({ id, text: left, lang: 'ko' })),
    right: shuffle(pairs.map(({ right }, id) => ({ id, text: right }))),
  };
  const held = { left: null, right: null };
  let found = 0;
  let busy = false;
  let key = 0;

  const card = (side, item) => {
    item.side = side;
    item.node = h(
      'button',
      { class: 'option match__card', type: 'button', 'aria-pressed': 'false', onclick: () => press(item) },
      h('span', { class: 'option__key', 'aria-hidden': 'true' }, (key += 1)),
      h('span', { lang: item.lang ?? null }, item.text),
      h('span', { class: 'option__mark' }),
    );
    return item.node;
  };
  const column = (side, label) => h('div', { class: 'match__side', role: 'group', 'aria-label': label }, sides[side].map((item) => card(side, item)));
  const board = h('div', { class: 'match' }, column('left', 'Korean'), column('right', 'Meanings'));
  const cards = [...sides.left, ...sides.right];

  function hold(side, item) {
    if (held[side]) held[side].node.setAttribute('aria-pressed', 'false');
    held[side] = item;
    item?.node.setAttribute('aria-pressed', 'true');
  }

  function settle(left, right, state, label) {
    for (const item of [left, right]) {
      item.node.setAttribute('aria-pressed', 'false');
      item.node.dataset.state = state;
      item.node.lastChild.replaceChildren(icon(state === 'correct' ? 'check' : 'x'), h('span', { class: 'sr-only' }, label));
    }
    held.left = null;
    held.right = null;
  }

  function press(item) {
    if (busy || item.node.disabled) return;
    if (held[item.side] === item) {
      hold(item.side, null);
      return;
    }
    hold(item.side, item);
    const { left, right } = held;
    if (!left || !right) return;

    if (left.id === right.id) {
      settle(left, right, 'correct', 'matched');
      left.node.disabled = true;
      right.node.disabled = true;
      found += 1;
      // The last pair is left to the sound of the whole question.
      if (found < pairs.length) sfx.pair();
      if (found === pairs.length) onDone(tries);
      else cards.find(({ node }) => !node.disabled)?.node.focus({ preventScroll: true });
      return;
    }

    tries.push([left.text, right.text]);
    sfx.wrong();
    settle(left, right, 'wrong', 'not a match');
    busy = true;
    setTimeout(() => {
      busy = false;
      for (const { node } of [left, right]) {
        delete node.dataset.state;
        node.lastChild.replaceChildren();
      }
    }, WRONG_MS);
  }

  // Arrow keys walk the cards: up and down inside a column, left and right across.
  board.addEventListener('keydown', (event) => {
    const at = cards.find(({ node }) => node === document.activeElement);
    if (!at || !event.key.startsWith('Arrow')) return;
    const own = sides[at.side];
    const row = own.indexOf(at);
    let to;
    if (event.key === 'ArrowUp') to = own[row - 1];
    else if (event.key === 'ArrowDown') to = own[row + 1];
    else to = sides[event.key === 'ArrowLeft' ? 'left' : 'right'][row];
    if (!to || to === at) return;
    event.preventDefault();
    to.node.focus();
  });

  return {
    nodes: [board],
    // Number keys press cards, left column first. True when the key was used.
    press(pressed) {
      if (!/^[1-9]$/.test(pressed) || Number(pressed) > cards.length) return false;
      press(cards[Number(pressed) - 1]);
      return true;
    },
  };
}

// One question that pairs up what several plain questions ask. Each part needs { key, review: { q, a }, answerText }.
// It stands for the first part until a pair is missed; then it stands for that one, so Review asks it again by itself.
export function matchQuestion(parts) {
  return {
    key: parts[0].key,
    pairs: parts.map(({ key, review, answerText }) => ({ key, left: review.q, right: review.a, answerText })),
    prompt: h('p', { class: 'prompt__task' }, 'Match the pairs. Tap one on the left, then its match on the right.'),
    answerText: parts[0].answerText,
    review: parts[0].review,
    explain(tries, correct) {
      if (correct) return h('p', {}, 'All four matched on the first try.');
      const [left, right] = tries[0];
      return h('p', {}, 'You paired ', h('span', { lang: 'ko' }, left), ' with ', h('strong', {}, right), `. ${tries.length > 1 ? `${tries.length} pairs missed in all.` : ''}`);
    },
  };
}

// Turns every fourth question of a round into a match of the last four, as long as their answers all differ.
// The round keeps its length: the fourth question is asked inside the match instead of by itself.
export function withMatches(round) {
  const recent = [];
  return {
    ...round,
    next() {
      const question = round.next();
      if (!question) return null;
      recent.push(question);
      if (recent.length < PAIRS) return question;
      const parts = recent.splice(0);
      const plain = parts.every((part) => part.options && part.review);
      const distinct = new Set(parts.flatMap(({ review }) => [review?.q, review?.a])).size === PAIRS * 2;
      return plain && distinct ? matchQuestion(parts) : question;
    },
  };
}
