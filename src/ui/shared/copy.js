import { h } from './dom.js';
import { icon } from './icons.js';

// Copies `text` and says so in `slot`. When the browser refuses, the text itself appears there, ready to copy by hand.
export async function copyText(text, slot, { done, what }) {
  try {
    await navigator.clipboard.writeText(text);
    slot.replaceChildren(h('p', { class: 'done' }, icon('check'), done));
  } catch {
    const props = { readonly: true, 'aria-label': `Your ${what}` };
    const field = text.includes('\n')
      ? h('textarea', { ...props, class: 'input input--area', rows: 7 }, text)
      : h('input', { ...props, class: 'input', type: 'text', value: text });
    slot.replaceChildren(h('p', { class: 'hint' }, `This browser did not allow copying. Select the ${what} and copy it yourself.`), field);
    field.select();
  }
}
