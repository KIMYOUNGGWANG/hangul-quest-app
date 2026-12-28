import { getState } from '../../store.js';
import { keptSigns } from '../sign.js';
import { ALLEYS, LIT, OFF, flickers } from './alleys.js';
import { h } from './dom.js';
import { count } from './widgets.js';

export const fixHref = (signId) => `#/fix/${signId}`;

const alleySigns = () => ALLEYS.flatMap((alley) => alley.signs);

// A friend's sign in the shape of an alley sign: lit once a round of it was finished.
const friendSign = ({ sign, done, href }) => ({ id: `friend:${sign.id}`, title: sign.name, href, light: done ? LIT : OFF });

// The sign with this id, from the alleys or from the friends' alley, with its light as it is now.
export function signById(id, state = getState()) {
  const sign = alleySigns().find((item) => item.id === id);
  if (sign) return { ...sign, light: sign.light(state) };
  const friend = keptSigns(state).find(({ sign: kept }) => `friend:${kept.id}` === id);
  return friend ? friendSign(friend) : null;
}

// For the screen at this path: a button to answer the questions that came back today, when its sign flickers.
export function fixBanner(path) {
  const state = getState();
  const href = `#${path}`;
  const found = alleySigns().find((item) => item.href === href);
  const friend = found ? null : keptSigns(state).find((kept) => kept.href === href);
  const sign = found ? { ...found, light: found.light(state) } : friend ? friendSign(friend) : null;
  if (!sign || sign.light === OFF) return null;
  const due = flickers(state).get(sign.id)?.length ?? 0;
  if (due === 0) return null;
  return h(
    'aside',
    { class: 'fix-banner', 'aria-label': 'Flickering light' },
    h('p', {}, h('strong', {}, 'This sign is flickering. '), `${count(due, 'question')} you missed here ${due === 1 ? 'is' : 'are'} back today.`),
    h('a', { class: 'btn btn--primary', href: fixHref(sign.id) }, `Fix the light: ${count(due, 'question')}`),
  );
}
