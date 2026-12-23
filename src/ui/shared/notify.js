import { xpForLevel } from '../../store.js';
import { h } from './dom.js';
import { icon } from './icons.js';

const TOAST_MS = 2600;
const XP_TOAST_MS = 1100;
const LEAVE_MS = 200;

const toasts = document.getElementById('toasts');
const announcer = document.getElementById('announcer');
let levelDialog = null;

export function announce(text) {
  announcer.textContent = text;
}

// Toasts are visual only (their container is aria-hidden); anything worth hearing also goes through announce().
// A new XP toast replaces the one on screen, so a fast run of answers never stacks them.
function toast(content, { tone = 'plain', ms = TOAST_MS } = {}) {
  if (tone === 'xp') toasts.querySelector('.toast--xp')?.remove();
  const node = h('div', { class: `toast toast--${tone}` }, content);
  toasts.append(node);
  setTimeout(() => node.classList.add('is-leaving'), ms);
  setTimeout(() => node.remove(), ms + LEAVE_MS);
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

// What one correct answer earned. A timed round passes holdLevelUp and shows the level-up at its end instead.
export function celebrate(result, { holdLevelUp = false } = {}) {
  if (!result.correct) return;
  const bonus = result.multiplier > 1 ? ` ×${result.multiplier}` : '';
  toast([icon('bolt'), `+${result.xp} XP${bonus}`], { tone: 'xp', ms: XP_TOAST_MS });

  const news = [];
  for (const badge of result.newBadges) news.push(`Badge earned: ${badge.name}`);
  if (result.goalReached) news.push('Daily goal reached');
  for (const line of news) toast(line);
  if (news.length > 0) announce(`${news.join('. ')}.`);

  if (result.leveledTo && !holdLevelUp) showLevelUp(result.leveledTo);
}
