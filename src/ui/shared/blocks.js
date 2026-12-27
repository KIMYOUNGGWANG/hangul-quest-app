import { h } from './dom.js';
import { icon } from './icons.js';

const MIN_BLOCKS = 2;
const DRAG_START = 8; // px a press must travel before it is a drag

// Answers a question by putting word blocks in order. Pressing a block adds it to the line, pressing it again takes it out.
// A block can also be dragged: into the line at any place, along the line to reorder, or out of the line to take it out.
// `onCheck` gets the blocks in the chosen order. `spare` says that some blocks are not needed,
// `large` is for single letters, `hint` replaces the text of the empty line and `onChange` gets the blocks after every press.
export function blockBoard(blocks, onCheck, { spare = true, hint = `Tap or drag the words into order.${spare ? ' You will not need all of them.' : ''}`, label = 'Your sentence', large = false, onChange } = {}) {
  const order = [];
  let drag = null;
  let dragged = false;
  const look = large ? 'btn block block--large' : 'btn block';
  const line = h('div', { class: 'builder__line', role: 'group', 'aria-label': label, 'aria-live': 'polite' });
  const bank = blocks.map((text, index) =>
    h(
      'button',
      { class: look, type: 'button', 'aria-pressed': 'false', onclick: () => toggle(index), onpointerdown: (event) => lift(event, index) },
      h('span', { class: 'option__key', 'aria-hidden': 'true' }, index + 1),
      h('span', { lang: 'ko' }, text),
    ),
  );
  const submit = h('button', { class: 'btn btn--primary', type: 'button', onclick: check }, 'Check');

  function takeOut(index) {
    toggle(index);
    bank[index].focus({ preventScroll: true });
  }

  function render() {
    const placed = order.map((index) => h('button', { class: look, type: 'button', lang: 'ko', onclick: () => takeOut(index), onpointerdown: (event) => lift(event, index) }, blocks[index]));
    line.replaceChildren(...(placed.length > 0 ? placed : [h('p', { class: 'hint' }, hint)]));
    bank.forEach((button, index) => button.setAttribute('aria-pressed', String(order.includes(index))));
    submit.disabled = order.length < MIN_BLOCKS;
    onChange?.(order.map((index) => blocks[index]));
  }

  // Where a block dropped at this point goes among the placed ones, the dragged block left out.
  function placeAt(x, y, dragged) {
    const others = order.filter((index) => index !== dragged);
    const nodes = [...line.querySelectorAll('button')].filter((_, place) => order[place] !== dragged);
    const at = nodes.findIndex((node) => {
      const box = node.getBoundingClientRect();
      return y < box.top || (y <= box.bottom && x < box.left + box.width / 2);
    });
    return at === -1 ? others.length : at;
  }

  function lift(event, index) {
    if (drag || event.button > 0) return;
    drag = { index, id: event.pointerId, x: event.clientX, y: event.clientY, source: event.currentTarget, ghost: null };
    window.addEventListener('pointermove', carry);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', letGo);
  }

  function carry(event) {
    if (event.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < DRAG_START) return;
      const box = drag.source.getBoundingClientRect();
      drag.dx = drag.x - box.left;
      drag.dy = drag.y - box.top;
      drag.ghost = drag.source.cloneNode(true);
      drag.ghost.classList.add('block--ghost');
      drag.ghost.style.width = `${box.width}px`;
      drag.ghost.setAttribute('aria-hidden', 'true');
      document.body.append(drag.ghost);
      drag.source.classList.add('block--lifted');
      line.dataset.drop = '';
    }
    event.preventDefault();
    drag.ghost.style.left = `${event.clientX - drag.dx}px`;
    drag.ghost.style.top = `${event.clientY - drag.dy}px`;
  }

  function letGo() {
    window.removeEventListener('pointermove', carry);
    window.removeEventListener('pointerup', drop);
    window.removeEventListener('pointercancel', letGo);
    drag?.ghost?.remove();
    drag?.source.classList.remove('block--lifted');
    delete line.dataset.drop;
    drag = null;
  }

  function drop(event) {
    if (event.pointerId !== drag.id) return;
    const { index, ghost } = drag;
    letGo();
    if (!ghost) return; // a press, not a drag: the click toggles it
    // The click that follows this release must not toggle the block again.
    dragged = true;
    setTimeout(() => { dragged = false; }, 0);
    const box = line.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    const at = inside ? placeAt(event.clientX, event.clientY, index) : -1;
    const place = order.indexOf(index);
    if (place !== -1) order.splice(place, 1);
    if (inside) order.splice(at, 0, index);
    render();
  }

  function toggle(index) {
    if (dragged) return;
    const place = order.indexOf(index);
    if (place === -1) order.push(index);
    else order.splice(place, 1);
    render();
  }

  function check() {
    if (!submit.disabled) onCheck(order.map((index) => blocks[index]));
  }

  render();

  return {
    nodes: [line, h('div', { class: 'builder__bank' }, bank), submit],
    check,

    // Number keys press blocks and Backspace takes out the last one. True when the key was used.
    press(key) {
      if (/^[1-9]$/.test(key) && Number(key) <= blocks.length) toggle(Number(key) - 1);
      else if (key === 'Backspace' && order.length > 0) toggle(order.at(-1));
      else return false;
      return true;
    },

    lock(correct) {
      letGo();
      line.dataset.state = correct ? 'correct' : 'wrong';
      for (const button of [...line.querySelectorAll('button'), ...bank]) button.disabled = true;
      line.append(h('span', { class: 'builder__mark' }, icon(correct ? 'check' : 'x')));
      submit.remove();
    },
  };
}
