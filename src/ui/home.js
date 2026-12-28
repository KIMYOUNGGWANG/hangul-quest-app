import { NOUNS } from '../data/nouns.js';
import { PHRASES } from '../data/phrases.js';
import { PRON_ITEMS } from '../data/pronounce-items.js';
import { CARDS } from '../data/similar.js';
import { VERBS } from '../data/verbs.js';
import { itemOfDay } from '../engine/calendar.js';
import { conjugate } from '../engine/conjugate.js';
import { PARTICLE_PAIRS, pickParticle } from '../engine/particles.js';
import { pronounce } from '../engine/pronounce.js';
import { dueKeys, nextDue } from '../engine/review.js';
import { weakSpots } from '../engine/skills.js';
import { closeTip, getState, isPersistent, setAlley } from '../store.js';
import { ALLEYS, LIT, OFF, SHINING, currentAlley, flickering, flickers, shut, walk } from './shared/alleys.js';
import { h, mixed } from './shared/dom.js';
import { SIGN_ROUND } from '../engine/sign.js';
import { keptSigns } from './sign.js';
import { DAILY_ROUND, FRIENDS, LIBRARY, ROUND_SIZE, TOOLS } from './shared/games.js';
import { icon } from './shared/icons.js';
import { residentHref, residentOf, standing, windowId } from './shared/residents.js';
import { mayBeErased, onHomeScreen } from './shared/install.js';
import { pick } from './shared/random.js';
import { sfx, soundOn, toggleSound } from './shared/sfx.js';
import { listenControl, stopSpeaking } from './shared/speech.js';
import { count, inDays, todayBrief } from './shared/widgets.js';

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
  street: () => '당기세요 · 포장',
  stories: () => '고양이 나비',
  words: () => '가방, 나무, 달',
  weak: () => '은? 는?',
  challenge: () => '8 : ?',
  send: () => '친구에게 한 문장',
  'make-sign': () => '금요일 저녁',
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

// What each sign showed the last time home was open, so a sign that got brighter since then can announce itself.
const seen = new Map();

const LIGHT_NAMES = { [OFF]: 'off', [LIT]: 'lit', [SHINING]: 'shining' };

function signNode(sign, index, { next, before, due }) {
  // Questions missed here that came back today. Only a lit sign flickers: an unlit one has nothing to forget yet.
  const fix = sign.light > OFF ? (due.get(sign.id)?.length ?? 0) : 0;
  const isNext = sign === next;
  const state = !sign.open ? 'locked' : isNext ? 'next' : LIGHT_NAMES[sign.light];
  const label = { locked: 'Locked', next: 'Start here', off: 'Open', lit: 'Lit', shining: 'Shining' }[state];
  const said = !sign.open ? `locked. Finish ${before.title} first.` : sign.light === OFF ? 'not lit yet.' : `${label.toLowerCase()}.`;
  const fresh = seen.has(sign.id) && sign.light > seen.get(sign.id);
  if (fresh) sfx.lit();
  seen.set(sign.id, sign.light);
  // A Learn Hangul step whose letters were all written by hand carries a pencil mark, lit or not.
  const pencil = getState().written.some((id) => sign.id === `hangul/${id}`);
  return h(
    'li',
    { style: `grid-row: ${index + 1} / span 2` },
    h(
      sign.open ? 'a' : 'span',
      {
        class: `tile sign sign--${state}${fresh ? ' sign--fresh' : ''}${fix > 0 ? ' sign--flicker' : ''}`,
        href: sign.open ? sign.href : null,
        'aria-label': `Sign ${index + 1}, ${sign.title}, ${said}${pencil ? ' Its letters were written by hand.' : ''}${fix > 0 ? ` The light flickers: ${count(fix, 'question')} to fix.` : ''}`,
      },
      h('span', { class: 'sign__ko', lang: 'ko', 'aria-hidden': 'true' }, sign.ko),
      h('span', { class: 'sign__title', 'aria-hidden': 'true' }, `${index + 1}. ${sign.title}`),
      h('span', { class: 'sign__state', 'aria-hidden': 'true' }, sign.light === SHINING && '★ ', label),
      pencil && h('span', { class: 'sign__pencil', 'aria-hidden': 'true' }, '✎ Written'),
      fix > 0 && h('span', { class: 'sign__fix', 'aria-hidden': 'true' }, `${fix} to fix`),
    ),
  );
}

// Signs that friends sent, kept under the four alleys. Nothing shows until the first one arrives.
function friendsBlock(state) {
  const kept = keptSigns(state);
  if (kept.length === 0) return null;
  const due = flickers(state);
  return h(
    'section',
    { class: 'friends', 'aria-labelledby': 'friends-title' },
    h('h2', { class: 'section-title', id: 'friends-title' }, 'Friends’ alley'),
    h(
      'ol',
      { class: 'friends__signs' },
      kept.map(({ sign, best, done, shining, href }) => {
        const light = shining ? SHINING : done ? LIT : OFF;
        const id = `friend:${sign.id}`;
        const fresh = seen.has(id) && light > seen.get(id);
        if (fresh) sfx.lit();
        seen.set(id, light);
        const label = { [OFF]: 'Open', [LIT]: `Lit · ${best}/${SIGN_ROUND}`, [SHINING]: `★ Shining · ${best}/${SIGN_ROUND}` }[light];
        const by = sign.from ? ` from ${sign.from}` : '';
        const fix = light > OFF ? (due.get(id)?.length ?? 0) : 0;
        return h(
          'li',
          {},
          h(
            'a',
            {
              class: `tile sign sign--${LIGHT_NAMES[light]}${fresh ? ' sign--fresh' : ''}${fix > 0 ? ' sign--flicker' : ''}`,
              href,
              'aria-label': `${sign.name}${by}, ${light === OFF ? 'not lit yet' : LIGHT_NAMES[light]}.${fix > 0 ? ` The light flickers: ${count(fix, 'question')} to fix.` : ''}`,
            },
            h('span', { class: 'sign__ko', lang: 'ko', 'aria-hidden': 'true' }, sign.items[0].ko),
            h('span', { class: 'sign__title', 'aria-hidden': 'true' }, sign.name),
            h('span', { class: 'sign__state', 'aria-hidden': 'true' }, sign.from ? `${sign.from} · ${label}` : label),
            fix > 0 && h('span', { class: 'sign__fix', 'aria-hidden': 'true' }, `${fix} to fix`),
          ),
        );
      }),
    ),
    h('p', { class: 'hint' }, h('a', { href: '#/make-sign' }, 'Make a sign'), ' for a friend, or open a link they sent to add one here.'),
  );
}

// Flickering lights of an alley: its signs and its resident's window.
const flickerCount = (state, alley, due) => flickering(state, alley, due) + (due.has(windowId(residentOf(alley.id) ?? { id: '' })) ? 1 : 0);

// The window of the alley's resident. It is dark until the first part of their story opens.
function residentWindow(alley, state, due) {
  const resident = residentOf(alley.id);
  if (!resident) return null;
  const fix = due.get(windowId(resident))?.length ?? 0;
  const { open, parts, read, fresh } = standing(resident, state);
  const where = `${resident.place} · ${resident.name}`;
  if (open === 0) {
    return h(
      'p',
      { class: 'resident resident--dark' },
      h('span', { class: 'resident__where', lang: 'ko' }, where),
      h('span', { class: 'resident__note' }, `${resident.en} lives here. Light a sign to hear the story.`),
    );
  }
  return h(
    'a',
    {
      class: `resident${fix > 0 ? ' sign--flicker' : ''}`,
      href: residentHref(resident),
      'aria-label': `${resident.en} at ${resident.placeEn}: ${read} of ${parts.length} parts read${fresh ? ', a new part is open' : ''}.${fix > 0 ? ` The light flickers: ${count(fix, 'question')} to fix.` : ''}`,
    },
    fresh && h('span', { class: 'resident__bubble', lang: 'ko', 'aria-hidden': 'true' }, '새 이야기'),
    h('span', { class: 'resident__where', lang: 'ko', 'aria-hidden': 'true' }, where),
    h('span', { class: 'resident__note', 'aria-hidden': 'true' }, fresh ? `New: ${fresh.story.en}` : `${resident.en}’s story · ${read}/${parts.length} read`),
    fix > 0 && h('span', { class: 'sign__fix', 'aria-hidden': 'true' }, `${fix} to fix`),
  );
}

// The alley block: level buttons, the street with its signs, and the one button that says where to go next.
function alleyBlock(onPick) {
  const state = getState();
  const alley = currentAlley(state);
  const { signs, lit, next, allOpen } = walk(state, alley);
  const due = flickers(state);
  const levels = ALLEYS.filter((item) => !item.bonus);
  const number = ALLEYS.indexOf(alley) + 1;
  // After the last sign the button leads to the next alley that is open.
  const following = [...ALLEYS.slice(number), ...ALLEYS.slice(0, number)].find((item) => !shut(state, item));
  const canSkip = !allOpen && !alley.bonus;

  return h(
    'div',
    { class: 'home__alley' },
    h(
      'header',
      { class: 'screen-head' },
      h('h1', { tabindex: '-1' }, `${alley.title} alley`),
      h('p', { class: 'lede' }, `${alley.bonus ? 'Bonus alley' : `Level ${number} of ${levels.length}`}. ${alley.blurb} Finish a sign to light it.`),
    ),
    h(
      'div',
      { class: 'levels', role: 'group', 'aria-label': 'Levels' },
      ALLEYS.map((item, index) =>
        shut(state, item)
          ? h(
              'button',
              { class: 'btn btn--small level level--bonus', type: 'button', disabled: true },
              h('span', { class: 'level__name' }, `★ ${item.title}`),
              h('span', { class: 'level__lit' }, `Light a ${ALLEYS.find(({ id }) => id === item.needs).title} sign first`),
            )
          : h(
          'button',
          { class: `btn btn--small level${item.bonus ? ' level--bonus' : ''}`, type: 'button', 'aria-pressed': String(item === alley), onclick: () => onPick(item.id) },
          h('span', { class: 'level__name' }, `${item.bonus ? '★' : index + 1} ${item.title}`),
          // The alley on screen shows its own flickering signs, so only the other alleys need the dot.
          item !== alley && flickerCount(state, item, due) > 0 && h('span', { class: 'level__flicker', role: 'img', 'aria-label': `${count(flickerCount(state, item, due), 'light')} flickering` }),
          h('span', { class: 'level__lit num' }, `${walk(state, item).lit}/${item.signs.length}`),
        ),
      ),
    ),
    h(
      'div',
      { class: 'alley', 'data-time': alley.time },
      h('p', { class: 'alley__name', lang: 'ko', 'aria-hidden': 'true' }, `${alley.ko} 골목`),
      h('ol', { class: 'alley__signs' }, signs.map((sign, index) => signNode(sign, index, { next, before: signs[index - 1], due }))),
      residentWindow(alley, state, due),
    ),
    h(
      'div',
      { class: 'actions' },
      next
        ? h('a', { class: 'btn btn--primary', href: next.href }, `Start here: ${next.title}`)
        : h('button', { class: 'btn btn--primary', type: 'button', onclick: () => onPick(following.id) }, `All ${lit} signs lit. Go to ${following.title}`),
      canSkip && h('a', { class: 'btn', href: `#/skip/${alley.id}`, 'data-skip': '' }, 'Know this already? Skip test'),
    ),
    h('p', { class: 'hint' }, `${lit} of ${signs.length} signs lit. Keys: arrows move between signs, L changes level${canSkip ? ', T takes the skip test' : ''}.`),
    friendsBlock(state),
  );
}

const soundLabel = () => `Sound effects: ${soundOn() ? 'on' : 'off'}`;

// Turns the effects on or off. The Korean voice keeps playing either way.
function soundButton() {
  const button = h('button', { class: 'btn btn--small', type: 'button', 'aria-pressed': String(soundOn()), onclick: flip }, soundLabel());
  function flip() {
    button.setAttribute('aria-pressed', String(toggleSound()));
    button.textContent = soundLabel();
  }
  return button;
}

export function mount(main) {
  const state = getState();
  const due = dueKeys(state.review, state.todayDate).length;
  const saved = Object.keys(state.review).length;
  const reviewTile = (feature) => tile(REVIEW_TILE, [count(due, 'question')], feature);
  const [weakest] = weakSpots(state.skills);
  const libraryMeta = { words: [`${NOUNS.length} words`], weak: weakest ? [mixed(weakest.label)] : [] };
  // Mini Stories hangs in the People alley, so it is not listed twice.
  const library = LIBRARY.filter(({ id }) => id !== 'stories');

  let alley = alleyBlock(pick);
  function pick(alleyId) {
    setAlley(alleyId);
    const fresh = alleyBlock(pick);
    alley.replaceWith(fresh);
    alley = fresh;
    alley.querySelector('.level[aria-pressed="true"]').focus();
  }

  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
    const key = event.key.toLowerCase();
    if (key === 'l') {
      const open = ALLEYS.filter((item) => !shut(getState(), item));
      pick(open[(open.indexOf(currentAlley(getState())) + 1) % open.length].id);
    } else if (key === 't') {
      alley.querySelector('[data-skip]')?.click();
    } else if (key.startsWith('arrow')) {
      const signs = [...alley.querySelectorAll('a.sign')];
      const at = signs.indexOf(document.activeElement);
      const to = at < 0 ? signs.findIndex((sign) => sign.classList.contains('sign--next')) : at + (key === 'arrowdown' || key === 'arrowright' ? 1 : -1);
      const target = signs[at < 0 ? Math.max(to, 0) : to];
      if (!target) return;
      event.preventDefault();
      target.focus();
    }
  }
  document.addEventListener('keydown', onKey);

  main.append(
    h(
      'div',
      { class: 'screen home' },
      alley,
      h(
        'div',
        { class: 'home__today' },
        h('h2', { class: 'section-title' }, 'Today’s practice'),
        due > 0 && reviewTile(true),
        dailyTile(state, due, due === 0),
        todayBrief(state),
        phraseOfDay(state.todayDate),
        due === 0 && saved > 0 && h('p', { class: 'hint' }, `${count(saved, 'question')} saved for review. The next one comes back ${inDays(nextDue(state.review))}.`),
        keepTip(state),
      ),
      h(
        'div',
        { class: 'home__play' },
        section('More practice', [...library, ...FRIENDS].map((item) => tile(item, libraryMeta[item.id] ?? [], false)), 'tiles tiles--compact'),
        section('Tools', TOOLS.map((tool) => tile(tool, [], false)), 'tiles tiles--compact'),
        h(
          'footer',
          { class: 'home__foot' },
          h('p', { class: 'home__links' }, h('a', { href: '#/progress' }, 'Progress and badges'), h('a', { href: '#/credits' }, 'Credits'), soundButton()),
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

  return {
    back: null,
    layout: 'wide',
    unmount() {
      document.removeEventListener('keydown', onKey);
      stopSpeaking();
    },
  };
}
