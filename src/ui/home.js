import { STEPS } from '../data/letters.js';
import { NOUNS } from '../data/nouns.js';
import { PHRASES } from '../data/phrases.js';
import { PRON_ITEMS } from '../data/pronounce-items.js';
import { CARDS } from '../data/similar.js';
import { STORIES } from '../data/stories.js';
import { VERBS } from '../data/verbs.js';
import { itemOfDay } from '../engine/calendar.js';
import { conjugate } from '../engine/conjugate.js';
import { PARTICLE_PAIRS, pickParticle } from '../engine/particles.js';
import { pronounce } from '../engine/pronounce.js';
import { dueKeys, nextDue } from '../engine/review.js';
import { weakSpots } from '../engine/skills.js';
import { closeTip, getState, isPersistent } from '../store.js';
import { h, mixed } from './shared/dom.js';
import { DAILY_ROUND, FRIENDS, GAMES, GROUPS, LEARN, LIBRARY, ROUND_SIZE, TOOLS } from './shared/games.js';
import { icon } from './shared/icons.js';
import { mayBeErased, onHomeScreen } from './shared/install.js';
import { pick } from './shared/random.js';
import { listenControl, stopSpeaking } from './shared/speech.js';
import { count, inDays, todayBrief } from './shared/widgets.js';
import { knownCount } from './shared/words.js';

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
  'speed-ears': () => '천천히 → 빨리',
  'sound-twins': () => '달 · 딸 · 탈',
  'sound-detective': () => `${short(PRON_ITEMS, (item) => item.text, 3).text} → [ ? ]`,
  'politeness-ladder': () => ladder(short(VERBS, ladder, 12)),
  'nuance-cards': () => short(CARDS, (card) => card.title, 12).title,
  loanwords: () => ['햄버거 = ', h('span', { class: 'slot' }, '?')],
  'time-machine': () => '가요 → 갔어요',
  chat: () => '응! / 네!',
  dictation: () => 'ㅁ + ㅜ + ㄹ',
  stories: () => '고양이 나비',
  words: () => '가방, 나무, 달',
  weak: () => '은? 는?',
  challenge: () => '8 : ?',
  send: () => '친구에게 한 문장',
  'sentence-check': () => {
    const { word } = short(NOUNS, (noun) => noun.word, 2);
    const right = pickParticle(word, 'object');
    const wrong = PARTICLE_PAIRS.object.find((particle) => particle !== right);
    return [word, h('del', {}, wrong), ` → ${word}`, h('ins', {}, right)];
  },
  daily: () => '하루 열 문제',
  review: () => '다시 한번',
  hangul: () => 'ㄱ + ㅏ = 가',
  'pron-lab': () => {
    const { text } = short(PRON_ITEMS, (item) => item.text, 2);
    return `${text} → [${pronounce(text).output}]`;
  },
};

function tile(item, meta, feature, heading = 'h3') {
  return h(
    'a',
    { class: feature ? 'tile tile--feature' : 'tile', href: item.href },
    h('span', { class: 'tile__sample', lang: 'ko', 'aria-hidden': 'true' }, SAMPLES[item.id]()),
    h(heading, { class: 'tile__title' }, item.title),
    h('p', { class: 'tile__blurb' }, item.blurb),
    meta.length > 0 && h('p', { class: 'tile__meta' }, meta.map((part) => h('span', {}, part))),
  );
}

const section = (title, tiles, kind = 'tiles') => h('section', {}, h('h2', { class: 'section-title' }, title), h('div', { class: kind }, tiles));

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

// The one button to press today. It says what is inside, so nobody has to choose a game first.
function dailyTile(state, due, feature) {
  const reviews = Math.min(due, ROUND_SIZE);
  const mix = [reviews > 0 && count(reviews, 'review'), reviews < ROUND_SIZE && `${ROUND_SIZE - reviews} new`].filter(Boolean);
  const title = state.todayAnswered > 0 ? `Do ${ROUND_SIZE} more questions` : `Start ${DAILY_ROUND.title.toLowerCase()}`;
  return tile({ ...DAILY_ROUND, title, blurb: 'No need to choose a game. Takes a few minutes.' }, mix, feature, 'h2');
}

function phraseOfDay(day) {
  const { ko, en, when } = itemOfDay(PHRASES, day);
  return h(
    'section',
    { class: 'panel phrase', 'aria-labelledby': 'phrase-title' },
    h('div', {}, h('h2', { class: 'phrase__label', id: 'phrase-title' }, 'Phrase of the day'), h('p', { class: 'phrase__ko', lang: 'ko' }, ko), h('p', { class: 'phrase__en' }, en)),
    listenControl(() => ko, { quiet: true, label: 'Listen to the phrase of the day' }),
    h('p', { class: 'phrase__when' }, mixed(when)),
  );
}

export function mount(main) {
  const state = getState();
  const due = dueKeys(state.review, state.todayDate).length;
  const saved = Object.keys(state.review).length;
  const steps = state.hangul.length;
  // Learn Hangul leads for newcomers and for anyone partway through; everyone else starts with today's questions.
  const learning = steps < STEPS.length && (state.xp === 0 || (state.correct[LEARN.id] ?? 0) > 0);
  const learnTile = (feature) => tile(LEARN, [`${steps} of ${STEPS.length} steps finished`], feature);
  const reviewTile = (feature) => tile(REVIEW_TILE, [count(due, 'question')], feature);
  const known = knownCount(state);
  const gameTile = (game) => {
    const best = state.best[game.id] ?? 0;
    const record = game.id === 'first-words' ? known > 0 && `${known} of ${NOUNS.length} words known` : best > 0 && `Best: ${game.best(best)}`;
    return tile(game, [game.format, record].filter(Boolean), false);
  };

  const [weakest] = weakSpots(state.skills);
  const libraryMeta = { stories: [`${STORIES.filter(({ id }) => state.stories.includes(id)).length} of ${STORIES.length} read`], words: [`${NOUNS.length} words`], weak: weakest ? [mixed(weakest.label)] : [] };

  main.append(
    h(
      'div',
      { class: 'screen home' },
      h(
        'div',
        { class: 'home__today' },
        h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, 'Today’s practice')),
        learning && due > 0 && section('Due today', [reviewTile(true)]),
        learning && section(steps > 0 ? 'Keep learning to read' : 'Can’t read Hangul yet?', [learnTile(due === 0)]),
        learning ? state.xp === 0 && section('Already reading Hangul?', [dailyTile(state, due, false)]) : dailyTile(state, due, true),
        todayBrief(state),
        !learning && phraseOfDay(state.todayDate),
        due === 0 && saved > 0 && h('p', { class: 'hint' }, `${count(saved, 'question')} saved for review. The next one comes back ${inDays(nextDue(state.review))}.`),
        keepTip(state),
      ),
      h(
        'div',
        { class: 'home__play' },
        GROUPS.map((group) => section(group, GAMES.filter((game) => game.group === group).map(gameTile), 'tiles tiles--compact')),
        section('At your own pace', LIBRARY.map((item) => tile(item, libraryMeta[item.id], false))),
        section('With friends', FRIENDS.map((item) => tile(item, [], false))),
        section('Tools', [!learning && due > 0 && reviewTile(false), ...TOOLS.map((tool) => tile(tool, [], false)), !learning && learnTile(false)]),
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

  return { back: null, layout: 'wide', unmount: stopSpeaking };
}
