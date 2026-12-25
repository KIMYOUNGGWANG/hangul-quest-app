import { STEPS } from '../data/letters.js';
import { NOUNS } from '../data/nouns.js';
import { PRON_ITEMS } from '../data/pronounce-items.js';
import { CARDS } from '../data/similar.js';
import { VERBS } from '../data/verbs.js';
import { conjugate } from '../engine/conjugate.js';
import { PARTICLE_PAIRS, pickParticle } from '../engine/particles.js';
import { pronounce } from '../engine/pronounce.js';
import { dueKeys } from '../engine/review.js';
import { closeTip, getState, isPersistent } from '../store.js';
import { h } from './shared/dom.js';
import { GAMES, LEARN, TOOLS } from './shared/games.js';
import { icon } from './shared/icons.js';
import { mayBeErased, onHomeScreen } from './shared/install.js';
import { pick } from './shared/random.js';
import { count, goalMeter, levelMeter, streakFact, waitingFact } from './shared/widgets.js';

const REVIEW_TILE = {
  id: 'review',
  href: '#/review',
  title: 'Review',
  blurb: 'Questions you missed before are back for another try.',
};

const short = (list, measure, max) => {
  const fits = list.filter((item) => measure(item).length <= max);
  return pick(fits.length > 0 ? fits : list);
};

const ladder = (verb) => ['casual', 'polite', 'formal'].map((form) => conjugate(verb, form)).join(' · ');

// Each tile opens with one real line from its game instead of an icon. Only short items are drawn, so it fits on one line.
const SAMPLES = {
  'first-words': () => [short(NOUNS, (noun) => noun.word, 2).word, ' = ', h('span', { class: 'slot' }, '?')],
  numbers: () => ['3:00 = ', h('span', { class: 'slot' }, '?'), '시'],
  'particle-rush': () => [
    short(NOUNS, (noun) => noun.word, 3).word,
    h('span', { class: 'slot' }, pick(Object.values(PARTICLE_PAIRS)).join(' / ')),
  ],
  sentences: () => '빵을 + 먹어요',
  'sound-detective': () => `${short(PRON_ITEMS, (item) => item.text, 3).text} → [ ? ]`,
  'politeness-ladder': () => ladder(short(VERBS, ladder, 12)),
  'nuance-cards': () => short(CARDS, (card) => card.title, 12).title,
  'sentence-check': () => {
    const { word } = short(NOUNS, (noun) => noun.word, 2);
    const right = pickParticle(word, 'object');
    const wrong = PARTICLE_PAIRS.object.find((particle) => particle !== right);
    return [word, h('del', {}, wrong), ` → ${word}`, h('ins', {}, right)];
  },
  review: () => '다시 한번',
  hangul: () => 'ㄱ + ㅏ = 가',
  'pron-lab': () => {
    const { text } = short(PRON_ITEMS, (item) => item.text, 2);
    return `${text} → [${pronounce(text).output}]`;
  },
};

function tile(item, meta, feature) {
  return h(
    'a',
    { class: feature ? 'tile tile--feature' : 'tile', href: item.href },
    h('span', { class: 'tile__sample', lang: 'ko', 'aria-hidden': 'true' }, SAMPLES[item.id]()),
    h('h3', { class: 'tile__title' }, item.title),
    h('p', { class: 'tile__blurb' }, item.blurb),
    meta.length > 0 && h('p', { class: 'tile__meta' }, meta.map((part) => h('span', {}, part))),
  );
}

const section = (title, tiles) => h('section', {}, h('h2', { class: 'section-title' }, title), h('div', { class: 'tiles' }, tiles));

function keepTip({ xp, tipClosed }) {
  if (tipClosed) return null;
  let text;
  if (xp > 0 && mayBeErased()) text = 'Safari can erase your progress if you stay away for 7 days. Two minutes now keeps it safe.';
  else if (xp === 0 && onHomeScreen()) text = 'Already practiced in your browser? Bring that progress here.';
  else return null;

  const tip = h(
    'div',
    { class: 'note' },
    icon('info'),
    h(
      'div',
      { class: 'note__body' },
      h('p', {}, text),
      h(
        'div',
        { class: 'note__actions' },
        h('a', { class: 'btn btn--small', href: '#/progress/keep' }, 'Show me how'),
        h('button', { class: 'btn btn--small', type: 'button', onclick: dismiss }, 'Not now'),
      ),
    ),
  );
  function dismiss() {
    closeTip();
    tip.remove();
    document.querySelector('h1').focus();
  }
  return tip;
}

export function mount(main) {
  const state = getState();
  const due = dueKeys(state.review, state.todayDate).length;
  const waiting = due === 0 && Object.keys(state.review).length > 0;
  const steps = state.hangul.length;
  // Shown first to newcomers and to anyone partway through; everyone else finds it under Tools.
  const learning = steps < STEPS.length && (state.xp === 0 || (state.correct[LEARN.id] ?? 0) > 0);
  const learnTile = (feature) => tile(LEARN, [`${steps} of ${STEPS.length} steps finished`], feature);
  // Readers fresh from Learn Hangul are pointed to words until they earn that badge; everyone else to Particle Rush.
  const featured = steps === STEPS.length && !state.badges.includes('word-collector') ? 'first-words' : 'particle-rush';
  const gameTiles = GAMES.map((game) => {
    const best = state.best[game.id] ?? 0;
    return tile(game, best > 0 ? [game.format, `Best: ${game.best(best)}`] : [game.format], due === 0 && !learning && game.id === featured);
  });

  main.append(
    h(
      'div',
      { class: 'screen home' },
      h(
        'div',
        { class: 'home__today' },
        h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, 'Today’s practice')),
        h('section', { class: 'panel rows', 'aria-label': 'Your progress today' }, goalMeter(state), streakFact(state), levelMeter(state), waiting && waitingFact(state)),
        keepTip(state),
      ),
      h(
        'div',
        { class: 'home__play' },
        due > 0 && section('Due today', [tile(REVIEW_TILE, [count(due, 'question')], true)]),
        learning && section(steps > 0 ? 'Keep learning to read' : 'Can’t read Hangul yet?', [learnTile(due === 0)]),
        section('Games', gameTiles),
        section('Tools', [...TOOLS.map((tool) => tile(tool, [], false)), !learning && learnTile(false)]),
        h(
          'footer',
          { class: 'home__foot' },
          h('p', { class: 'home__links' }, h('a', { href: '#/progress' }, 'Progress and badges'), h('a', { href: '#/credits' }, 'Credits')),
          h(
            'p',
            {},
            isPersistent()
              ? 'Your progress is saved only in this browser.'
              : 'This browser is blocking storage, so your progress will reset when you close this tab.',
          ),
        ),
      ),
    ),
  );

  return { back: null, layout: 'wide' };
}
