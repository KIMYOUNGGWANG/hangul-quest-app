import { daysBetween, nextDue } from '../../engine/review.js';
import { NOUNS } from '../../data/nouns.js';
import { getState, levelProgress, practicedToday } from '../../store.js';
import { h } from './dom.js';
import { icon } from './icons.js';
import { knownCount } from './words.js';

export function setFill(trackNode, share) {
  trackNode.firstChild.style.setProperty('--fill', Math.max(0, Math.min(1, share)));
}

// The bar is decoration: every meter also states its value in text.
export function track(share) {
  const node = h('span', { class: 'track', 'aria-hidden': 'true' }, h('span', { class: 'track__fill' }));
  setFill(node, share);
  return node;
}

function meter({ label, value, share, note = null, done = false }) {
  return h(
    'div',
    { class: 'meter', 'data-done': done },
    h('div', { class: 'meter__head' }, h('span', { class: 'meter__label' }, done && icon('check'), label), h('span', { class: 'meter__value num' }, value)),
    track(share),
    note && h('p', { class: 'meter__note' }, note),
  );
}

export function goalMeter(state, { brief = false } = {}) {
  const left = state.goal - state.todayAnswered;
  return meter({
    label: left > 0 || !brief ? 'Daily goal' : 'Daily goal reached',
    value: `${state.todayAnswered} / ${state.goal} questions`,
    share: state.todayAnswered / state.goal,
    done: left <= 0,
    note: brief ? null : left > 0 ? `${count(left, 'question')} to go today. Right or wrong, each one counts.` : 'Goal reached. Anything more today is a bonus.',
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

export function wordMeter(state) {
  const known = knownCount(state);
  const total = NOUNS.length;
  return meter({
    label: 'Words you know',
    value: `${known} / ${total}`,
    share: known / total,
    done: known === total,
    note: known < total ? 'New words come first. Missed ones count once Review clears them.' : 'Every word done. Rounds now repeat them in random order.',
  });
}

const fact = (iconName, main, note) =>
  h('div', { class: 'fact' }, icon(iconName), h('div', {}, h('p', { class: 'fact__main' }, main), h('p', { class: 'fact__note' }, note)));

export const count = (number, noun) => `${number} ${noun}${number === 1 ? '' : 's'}`;

export function inDays(due) {
  const days = daysBetween(getState().todayDate, due);
  return days === 1 ? 'tomorrow' : `in ${days} days`;
}

// For when questions are saved but none is due yet.
export const waitingFact = ({ review }) =>
  fact('repeat', `${count(Object.keys(review).length, 'question')} saved for review`, `The next one comes back ${inDays(nextDue(review))}.`);

const streakText = ({ streak }) => (streak > 0 ? `${streak}-day streak` : 'No streak yet');

// Today in two lines for Home. Progress explains each number.
export function todayBrief(state) {
  const { level, into, span } = levelProgress(state.xp);
  return h(
    'section',
    { class: 'panel brief', 'aria-label': 'Your progress today' },
    goalMeter(state, { brief: true }),
    h('p', { class: 'brief__facts num' }, h('span', {}, icon('flame'), streakText(state)), h('span', {}, `Lv ${level} · ${into} / ${span} XP`)),
  );
}

export function streakFact(state) {
  let note = 'One correct answer starts it.';
  if (state.streak > 0) {
    note = practicedToday(state) ? 'Today is counted. Come back tomorrow to keep it going.' : 'Answer one question today to keep it.';
  }
  return fact('flame', streakText(state), note);
}

export function stamp(glyph, { locked = false } = {}) {
  return h('span', { class: locked ? 'stamp stamp--locked' : 'stamp', lang: 'ko', 'aria-hidden': 'true' }, glyph);
}
