import { copyText } from './copy.js';
import { h } from './dom.js';

export const linkTo = (route) => `${location.href.split('#')[0]}#/${route}`;

async function share(url) {
  try {
    await navigator.share({ url });
  } catch (error) {
    if (error.name !== 'AbortError') throw error;
  }
}

// Copies the link and shows the result in `slot`, with a Share button where the device has one. `notes` and `actions` are extra nodes.
export async function offerLink(slot, link, { notes = [], actions = [] } = {}) {
  const copied = h('div', { class: 'stack' });
  const buttons = ['share' in navigator && h('button', { class: 'btn', type: 'button', onclick: () => share(link) }, 'Share'), ...actions].filter(Boolean);
  slot.replaceChildren(copied, ...notes, ...(buttons.length > 0 ? [h('div', { class: 'actions' }, buttons)] : []));
  await copyText(link, copied, { done: 'Link copied. Paste it in a message to your friend.', what: 'link' });
}
