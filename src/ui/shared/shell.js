import { getState, levelProgress, subscribe } from '../../store.js';
import { h } from './dom.js';
import { brandMark, icon } from './icons.js';
import { setFill, track } from './widgets.js';

const HOME = { href: '#/', label: 'Home' };

const lead = h('div', { class: 'topbar__lead' });
const streak = h('span', {});
const level = h('span', {});
const xp = h('span', { class: 'status__xp' });
const bar = track(0);
const status = h(
  'a',
  { class: 'status', href: '#/progress' },
  h('span', { class: 'status__part' }, icon('flame'), streak),
  h('span', { class: 'status__part' }, level, bar, xp),
);

function renderStatus(state) {
  const progress = levelProgress(state.xp);
  streak.textContent = state.streak;
  level.textContent = `Lv ${progress.level}`;
  xp.textContent = `${state.xp} XP`;
  setFill(bar, progress.into / progress.span);
  status.setAttribute('aria-label', `Level ${progress.level}, ${state.xp} XP, ${state.streak}-day streak. Open your progress.`);
}

export function mountTopbar() {
  document.getElementById('topbar').append(h('div', { class: 'topbar__inner' }, lead, status));
  subscribe(renderStatus);
  renderStatus(getState());
}

// Called by the router after each screen mounts: `back: null` shows the brand instead of a back link (home only).
export function setChrome({ title = null, back = HOME, layout = 'column' }) {
  document.title = title ? `${title} · Hangul Quest` : 'Hangul Quest';
  document.body.dataset.layout = layout;
  lead.replaceChildren(
    back
      ? h('a', { class: 'backlink', href: back.href }, icon('arrow-left'), back.label)
      : h('span', { class: 'brand' }, brandMark(), h('span', { class: 'brand__name' }, 'Hangul Quest')),
  );
}
