import { ROWS, SHIFTED, SPACE, keyOf, keysOf, letterOfKey, typed } from '../../engine/keyboard.js';
import { h } from './dom.js';

const WRONG_MS = 400;
const isLetter = (key) => key === SPACE || keyOf(key) !== null;

// The practice keyboard for one text. Only the right next key goes in; a wrong one shakes and counts as a slip.
// `onDone(slips, clean)` runs when the text is typed: `slips` are the wrong keys pressed, `clean` is true when there were none.
// With `guide` the next key is lit from the start; otherwise it lights up after a slip.
export function typingBoard(target, onDone, { guide = false } = {}) {
  const wanted = keysOf(target);
  const done = [];
  const slips = [];
  let shift = false;
  let help = guide;
  let locked = false;

  const out = h('p', { class: 'typing__out', lang: 'ko', 'aria-live': 'polite' });
  const said = h('p', { class: 'sr-only', 'aria-live': 'assertive' });
  const buttons = [];

  const letterKey = ([plain, shifted, latin]) => {
    const face = h('span', { class: 'kbd__letter', lang: 'ko' }, plain);
    const node = h('button', { class: 'kbd__key', type: 'button', onclick: () => press(shift && shifted ? shifted : plain) }, face, h('span', { class: 'kbd__latin', 'aria-hidden': 'true' }, latin.toUpperCase()));
    buttons.push({ node, face, plain, shifted });
    return node;
  };
  const shiftKey = h('button', { class: 'kbd__key kbd__key--wide', type: 'button', 'aria-pressed': 'false', onclick: () => setShift(!shift) }, 'Shift');
  const spaceKey = h('button', { class: 'kbd__key kbd__key--space', type: 'button', 'aria-label': 'Space', onclick: () => press(SPACE) }, 'space');
  const board = h(
    'div',
    { class: 'kbd', role: 'group', 'aria-label': 'Korean keyboard' },
    h('div', { class: 'kbd__row' }, ROWS[0].map(letterKey)),
    h('div', { class: 'kbd__row' }, ROWS[1].map(letterKey)),
    h('div', { class: 'kbd__row' }, shiftKey, ROWS[2].map(letterKey), h('span', { class: 'kbd__gap' })),
    h('div', { class: 'kbd__row' }, spaceKey),
  );

  const nodeOf = (letter) => (letter === SPACE ? spaceKey : buttons.find(({ plain, shifted }) => plain === letter || shifted === letter)?.node);

  function setShift(on) {
    shift = on;
    shiftKey.setAttribute('aria-pressed', String(on));
    for (const { face, plain, shifted } of buttons) face.textContent = on && shifted ? shifted : plain;
    render();
  }

  function render() {
    out.replaceChildren(typed(done), h('span', { class: 'typing__caret', 'aria-hidden': 'true' }));
    const next = wanted[done.length];
    const needsShift = next !== undefined && SHIFTED.has(next);
    for (const { node } of buttons) node.classList.remove('is-next');
    spaceKey.classList.remove('is-next');
    shiftKey.classList.remove('is-next');
    if (!help || locked || next === undefined) return;
    if (needsShift && !shift) shiftKey.classList.add('is-next');
    else nodeOf(next)?.classList.add('is-next');
  }

  function press(letter) {
    if (locked) return;
    const next = wanted[done.length];
    if (letter === next) {
      done.push(letter);
      said.textContent = '';
      if (shift) setShift(false);
      if (done.length === wanted.length) {
        locked = true;
        render();
        onDone(slips, slips.length === 0);
        return;
      }
    } else {
      slips.push(letter);
      help = true;
      const node = nodeOf(letter);
      if (node) {
        node.classList.add('is-wrong');
        setTimeout(() => node.classList.remove('is-wrong'), WRONG_MS);
      }
      const name = (key) => (key === SPACE ? 'the space bar' : key);
      said.textContent = `Not ${name(letter)}. The next key is ${name(next)}${SHIFTED.has(next) ? ', with Shift' : ''}.`;
      if (shift && !SHIFTED.has(next)) setShift(false);
    }
    render();
  }

  render();

  return {
    nodes: [out, said, board],
    // A real keyboard types too. The key's place decides the letter, so it works whatever language the computer is set to.
    press(key, event) {
      if (locked) return false;
      if (key === 'Shift') return false;
      const place = /^Key([A-Z])$/.exec(event?.code ?? '');
      const letter = key === SPACE ? SPACE : place ? letterOfKey(place[1], event.shiftKey) : isLetter(key) ? key : null;
      if (letter === null) return false;
      // A key of the drawn keyboard that still has focus would be pressed again by the space bar.
      if (document.activeElement instanceof HTMLElement && board.contains(document.activeElement)) document.activeElement.blur();
      press(letter);
      return true;
    },
  };
}
