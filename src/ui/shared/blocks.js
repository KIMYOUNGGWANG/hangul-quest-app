import { h } from './dom.js';
import { icon } from './icons.js';

const MIN_BLOCKS = 2;

// Answers a question by putting word blocks in order. Pressing a block adds it to the line, pressing it again takes it out.
// `onCheck` gets the blocks in the chosen order. `spare` says that some blocks are not needed,
// `large` is for single letters, `hint` replaces the text of the empty line and `onChange` gets the blocks after every press.
export function blockBoard(blocks, onCheck, { spare = true, hint = `Tap the words in order.${spare ? ' You will not need all of them.' : ''}`, label = 'Your sentence', large = false, onChange } = {}) {
  const order = [];
  const look = large ? 'btn block block--large' : 'btn block';
  const line = h('div', { class: 'builder__line', role: 'group', 'aria-label': label, 'aria-live': 'polite' });
  const bank = blocks.map((text, index) =>
    h(
      'button',
      { class: look, type: 'button', 'aria-pressed': 'false', onclick: () => toggle(index) },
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
    const placed = order.map((index) => h('button', { class: look, type: 'button', lang: 'ko', onclick: () => takeOut(index) }, blocks[index]));
    line.replaceChildren(...(placed.length > 0 ? placed : [h('p', { class: 'hint' }, hint)]));
    bank.forEach((button, index) => button.setAttribute('aria-pressed', String(order.includes(index))));
    submit.disabled = order.length < MIN_BLOCKS;
    onChange?.(order.map((index) => blocks[index]));
  }

  function toggle(index) {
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
      line.dataset.state = correct ? 'correct' : 'wrong';
      for (const button of [...line.querySelectorAll('button'), ...bank]) button.disabled = true;
      line.append(h('span', { class: 'builder__mark' }, icon(correct ? 'check' : 'x')));
      submit.remove();
    },
  };
}
