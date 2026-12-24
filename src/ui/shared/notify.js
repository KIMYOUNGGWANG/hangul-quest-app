import { xpForLevel } from '../../store.js';
import { h } from './dom.js';
import { icon } from './icons.js';

const TOAST_MS = 1100;
const LEAVE_MS = 200;

const toasts = document.getElementById('toasts');
const announcer = document.getElementById('announcer');
let levelDialog = null;

export function announce(text) {
  announcer.textContent = text;
}

// Visual only (the container is aria-hidden). A new toast replaces the one on screen, so a fast run of answers never stacks them.
function toast(...content) {
  const node = h('div', { class: 'toast' }, content);
  toasts.replaceChildren(node);
  setTimeout(() => node.classList.add('is-leaving'), TOAST_MS);
  setTimeout(() => node.remove(), TOAST_MS + LEAVE_MS);
}

export function closeLevelUp() {
  levelDialog?.close();
}

export function showLevelUp(level) {
  closeLevelUp();
  const dialog = h(
    'dialog',
    { class: 'levelup', 'aria-labelledby': 'levelup-title' },
    h(
      'div',
      { class: 'levelup__art', 'aria-hidden': 'true' },
      h('span', { class: 'levelup__ring' }),
      h('span', { class: 'stamp stamp--lg' }, h('span', { class: 'stamp__small' }, 'Lv'), level),
    ),
    h('h2', { class: 'levelup__title', id: 'levelup-title' }, `Level ${level}`),
    h('p', { class: 'levelup__text' }, `Level ${level + 1} starts at ${xpForLevel(level + 1)} XP.`),
    h('form', { method: 'dialog' }, h('button', { class: 'btn btn--primary', autofocus: true }, 'Keep going')),
  );
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (levelDialog === dialog) levelDialog = null;
  });
  document.body.append(dialog);
  dialog.showModal();
  levelDialog = dialog;
  announce(`Level up. You reached level ${level}.`);
}

// Badges and the daily goal, one line each. The game shows them in the page, where they cover nothing.
export function newsFrom(result) {
  const news = result.newBadges.map((badge) => `Badge earned: ${badge.name}`);
  if (result.goalReached) news.push('Daily goal reached');
  return news;
}

// What one answer earned. The feedback panel already states the XP, so only a round that skips the panel (`quick`) gets the toast.
// A timed round passes holdLevelUp and shows the level-up at its end instead.
export function celebrate(result, { holdLevelUp = false, quick = false } = {}) {
  const news = newsFrom(result);
  if (news.length > 0) announce(`${news.join('. ')}.`);
  if (!result.correct) return;

  if (quick) toast(icon('bolt'), `+${result.xp} XP`, result.multiplier > 1 && ` ×${result.multiplier}`);

  if (result.leveledTo && !holdLevelUp) showLevelUp(result.leveledTo);
}
