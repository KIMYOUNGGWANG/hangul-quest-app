import { levelProgress, practicedToday } from '../../store.js';
import { h } from './dom.js';
import { icon } from './icons.js';

export function setFill(trackNode, share) {
  trackNode.firstChild.style.setProperty('--fill', Math.max(0, Math.min(1, share)));
}

// The bar is decoration: every meter also states its value in text.
export function track(share) {
  const node = h('span', { class: 'track', 'aria-hidden': 'true' }, h('span', { class: 'track__fill' }));
  setFill(node, share);
  return node;
}

function meter({ label, value, share, note, done = false }) {
  return h(
    'div',
    { class: 'meter', 'data-done': done },
    h('div', { class: 'meter__head' }, h('span', { class: 'meter__label' }, done && icon('check'), label), h('span', { class: 'meter__value num' }, value)),
    track(share),
    h('p', { class: 'meter__note' }, note),
  );
}

export function goalMeter(state) {
  const left = state.dailyGoal - state.todayXp;
  return meter({
    label: 'Daily goal',
    value: `${state.todayXp} / ${state.dailyGoal} XP`,
    share: state.todayXp / state.dailyGoal,
    done: left <= 0,
    note: left > 0 ? `${left} XP to go today.` : 'Goal reached. Anything more today is a bonus.',
  });
}

export function levelMeter(state) {
  const { level, into, span } = levelProgress(state.xp);
  return meter({
    label: `Level ${level}`,
    value: `${into} / ${span} XP`,
    share: into / span,
    note: `${span - into} XP to level ${level + 1}.`,
  });
}

export function streakFact(state) {
  let note = 'One correct answer starts it.';
  if (state.streak > 0) {
    note = practicedToday(state) ? 'Today is counted. Come back tomorrow to keep it going.' : 'Answer one question today to keep it.';
  }
  return h(
    'div',
    { class: 'fact' },
    icon('flame'),
    h('div', {}, h('p', { class: 'fact__main' }, state.streak > 0 ? `${state.streak}-day streak` : 'No streak yet'), h('p', { class: 'fact__note' }, note)),
  );
}

export function stamp(glyph, { locked = false } = {}) {
  return h('span', { class: locked ? 'stamp stamp--locked' : 'stamp', lang: 'ko', 'aria-hidden': 'true' }, glyph);
}
