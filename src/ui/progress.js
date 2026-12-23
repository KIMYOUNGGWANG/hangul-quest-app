import { DAILY_GOALS, badgeStatus, getState, isPersistent, setDailyGoal } from '../store.js';
import { backupSection } from './backup.js';
import { h } from './shared/dom.js';
import { GAMES } from './shared/games.js';
import { icon } from './shared/icons.js';
import { announce } from './shared/notify.js';
import { goalMeter, levelMeter, stamp, streakFact } from './shared/widgets.js';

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
            h('p', { class: 'seg__legend', id: 'goal-label' }, 'Change your daily goal'),
            h(
              'div',
              { class: 'seg__choices' },
              DAILY_GOALS.map((value) =>
                h(
                  'label',
                  { class: 'seg__choice' },
                  h('input', { type: 'radio', name: 'daily-goal', value, checked: value === state.dailyGoal, onchange: () => chooseGoal(value) }),
                  h('span', { class: 'seg__face' }, icon('check'), `${value} XP`),
                ),
              ),
            ),
          ),
        ),
      ),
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
        h('ul', { class: 'bests' }, GAMES.map((game) => bestItem(game, state.best[game.id] ?? 0))),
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
