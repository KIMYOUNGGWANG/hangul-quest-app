import { calendarWeeks, weeksInRow } from '../engine/calendar.js';
import { DAILY_GOALS, badgeStatus, getState, isPersistent, setDailyGoal } from '../store.js';
import { backupSection } from './backup.js';
import { h } from './shared/dom.js';
import { STAGES } from '../data/keyboard.js';
import { SETS } from '../data/speak.js';
import { GAMES, HALLYU, KEYBOARD, ROUND_SIZE, SPEAK } from './shared/games.js';
import { icon } from './shared/icons.js';
import { announce } from './shared/notify.js';
import { count, goalMeter, levelMeter, stamp, streakFact } from './shared/widgets.js';

const WEEKS = 6;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function dayCell({ day, count: answered }, state) {
  if (answered === null) return h('td', {});
  const date = new Date(`${day}T12:00`);
  const level = answered >= state.goal ? 'goal' : answered > 0 ? 'some' : 'none';
  return h(
    'td',
    {},
    h(
      'span',
      { class: 'day', 'data-level': level, 'data-today': day === state.todayDate },
      h('span', { 'aria-hidden': 'true' }, date.getDate()),
      h('span', { class: 'sr-only' }, `${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}: ${count(answered, 'question')}`),
    ),
  );
}

function calendar(state) {
  const weeks = calendarWeeks(state.days, state.todayDate, WEEKS);
  const practiced = weeks.flat().filter((day) => day.count > 0).length;
  const row = weeksInRow(state.days, state.todayDate);
  const summary = practiced === 0 ? 'Days you practice show up here.' : `${count(practiced, 'day')} of practice in the last ${WEEKS} weeks.${row > 1 ? ` That is ${row} weeks in a row.` : ''}`;
  return h(
    'section',
    { class: 'section' },
    h('h2', { class: 'section-title' }, 'Practice calendar'),
    h(
      'div',
      { class: 'panel stack' },
      h('p', { class: 'calendar__summary' }, summary),
      h(
        'table',
        { class: 'calendar' },
        h('caption', { class: 'sr-only' }, `Questions answered each day in the last ${WEEKS} weeks`),
        h('thead', {}, h('tr', {}, WEEKDAYS.map((name) => h('th', { scope: 'col' }, name)))),
        h('tbody', {}, weeks.map((week) => h('tr', {}, week.map((day) => dayCell(day, state))))),
      ),
      h(
        'p',
        { class: 'calendar__key', 'aria-hidden': 'true' },
        h('span', {}, h('span', { class: 'day', 'data-level': 'some' }), 'Practiced'),
        h('span', {}, h('span', { class: 'day', 'data-level': 'goal' }), 'Daily goal reached'),
      ),
    ),
  );
}

function badgeItem(badge) {
  return h(
    'li',
    { class: 'badge' },
    stamp(badge.glyph, { locked: !badge.earned }),
    h('p', { class: 'badge__name' }, badge.name),
    h('p', { class: 'badge__how' }, badge.how),
    badge.earned
      ? h('p', { class: 'badge__state', 'data-earned': true }, icon('check'), 'Earned')
      : h('p', { class: 'badge__state' }, icon('lock'), `Locked · ${badge.progress} / ${badge.target}`),
  );
}

// Each typing stage keeps a best of its own.
const TYPING = STAGES.map((stage) => ({
  id: `${KEYBOARD.id}/${stage.id}`,
  title: `${KEYBOARD.title}: ${stage.title}`,
  href: `${KEYBOARD.href}/${stage.id}`,
  best: (count) => `${count} of ${ROUND_SIZE}`,
}));

// Speaking is self-rated, so it shows the sets practiced, not a score.
const SPEAKING = { ...SPEAK, best: (count) => `${count} of ${SETS.length} sets practiced` };
const setsPracticed = (state) => SETS.filter((set) => state.done.includes(`${SPEAK.id}/${set.id}`)).length;

function bestItem(game, best) {
  return h(
    'li',
    {},
    h('span', { class: 'bests__name' }, game.title),
    h('span', { class: 'bests__value' }, best > 0 ? game.best(best) : 'Not played yet'),
    h('a', { href: game.href, 'aria-label': `Play ${game.title}` }, 'Play'),
  );
}

export function mount(main, [part] = []) {
  const state = getState();
  const badges = badgeStatus(state);
  const goal = h('div', {}, goalMeter(state));

  function chooseGoal(value) {
    setDailyGoal(value);
    goal.replaceChildren(goalMeter(getState()));
  }

  function restored() {
    main.replaceChildren();
    mount(main);
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.querySelector('h1').focus();
    announce('Your progress was replaced.');
  }

  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, 'Progress')),
      !isPersistent() &&
        h('p', { class: 'note' }, icon('info'), h('span', {}, 'This browser is blocking storage, so this progress will reset when you close the tab.')),
      h(
        'div',
        { class: 'progress__top' },
        h(
          'section',
          { class: 'panel rows', 'aria-label': 'Level and streak' },
          h(
            'div',
            { class: 'level' },
            h('span', { class: 'stamp stamp--lg', 'aria-hidden': 'true' }, h('span', { class: 'stamp__small' }, 'Lv'), state.level),
            h('div', { class: 'level__body' }, levelMeter(state), h('p', { class: 'hint num' }, `${state.xp} XP in total`)),
          ),
          streakFact(state),
        ),
        h(
          'section',
          { class: 'panel rows', 'aria-label': 'Today' },
          goal,
          h(
            'div',
            { class: 'seg', role: 'radiogroup', 'aria-labelledby': 'goal-label' },
            h('p', { class: 'seg__legend', id: 'goal-label' }, 'Questions a day'),
            h(
              'div',
              { class: 'seg__choices' },
              DAILY_GOALS.map((value) =>
                h(
                  'label',
                  { class: 'seg__choice' },
                  h('input', { type: 'radio', name: 'daily-goal', value, checked: value === state.goal, onchange: () => chooseGoal(value) }),
                  h('span', { class: 'seg__face' }, icon('check'), value),
                ),
              ),
            ),
          ),
        ),
      ),
      calendar(state),
      h(
        'section',
        { class: 'section' },
        h(
          'div',
          { class: 'section__head' },
          h('h2', { class: 'section-title' }, 'Badges'),
          h('p', { class: 'hint num' }, `${badges.filter((badge) => badge.earned).length} of ${badges.length} earned`),
        ),
        h('ul', { class: 'badge-grid' }, badges.map(badgeItem)),
      ),
      h(
        'section',
        { class: 'section' },
        h('h2', { class: 'section-title' }, 'Best scores'),
        h('ul', { class: 'bests' }, [...[...GAMES, ...HALLYU, ...TYPING].map((game) => bestItem(game, state.best[game.id] ?? 0)), bestItem(SPEAKING, setsPracticed(state))]),
      ),
      backupSection(restored),
    ),
  );

  // After the router has scrolled to the top and focused the page title.
  if (part === 'keep') {
    setTimeout(() => {
      const heading = document.getElementById('keep');
      heading?.scrollIntoView({ block: 'start', behavior: 'instant' });
      heading?.focus({ preventScroll: true });
    });
  }

  return { title: 'Progress', layout: 'wide' };
}
