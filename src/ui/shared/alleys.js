import { STAGES } from '../../data/keyboard.js';
import { STEPS } from '../../data/letters.js';
import { CARDS } from '../../data/similar.js';
import { SETS } from '../../data/speak.js';
import { SPEEDS } from '../../data/speeds.js';
import { STORIES } from '../../data/stories.js';
import { dueBySign } from '../../engine/flicker.js';
import { GAMES, HALLYU, KEYBOARD, LEARN, LIBRARY, SPEAK } from './games.js';

// Home is four alleys, one per level. Each sign is a game that already exists; finishing it lights the sign.
// A sign's light: 0 off, 1 lit (finished once), 2 shining (played well).
export const OFF = 0;
export const LIT = 1;
export const SHINING = 2;

const SHINE_AT = 9; // of 10 questions
const RUSH_SHINE_AT = 15; // right answers in Particle Rush's 60 seconds

const scored = (id, shineAt) => (state) => {
  const best = state.best[id] ?? 0;
  if (best >= shineAt) return SHINING;
  return best > 0 || state.done.includes(id) ? LIT : OFF;
};

const share = (have, all) => (have >= all ? SHINING : have > 0 ? LIT : OFF);

function game(id, ko, light = scored(id, SHINE_AT)) {
  const { href, title } = [...GAMES, ...HALLYU, ...LIBRARY].find((item) => item.id === id);
  return { id, href, title, ko, light };
}

const step = ({ id, title, sample }) => ({
  id: `${LEARN.id}/${id}`,
  href: `${LEARN.href}/${id}`,
  title,
  ko: sample,
  light: (state) => (!state.hangul.includes(id) ? OFF : (state.best[`${LEARN.id}/${id}`] ?? 0) >= SHINE_AT ? SHINING : LIT),
});

// The keyboard sign lights when all five typing stages were played, and shines when each was typed well.
const keyboard = {
  id: KEYBOARD.id,
  href: KEYBOARD.href,
  title: KEYBOARD.title,
  ko: 'ㅂ ㅈ ㄷ ㄱ ㅅ',
  light(state) {
    const ids = STAGES.map((stage) => `${KEYBOARD.id}/${stage.id}`);
    if (!ids.every((id) => state.done.includes(id))) return OFF;
    return ids.every((id) => (state.best[id] ?? 0) >= SHINE_AT) ? SHINING : LIT;
  },
};

// The speaking sign lights after one set was practiced and shines when all five were. The score is self-rated, so it is not used.
const speak = {
  id: SPEAK.id,
  href: SPEAK.href,
  title: SPEAK.title,
  ko: '따라 말해요',
  light: (state) => share(SETS.filter((set) => state.done.includes(`${SPEAK.id}/${set.id}`)).length, SETS.length),
};

export const ALLEYS = [
  {
    id: 'hangul',
    title: 'Hangul',
    ko: '한글',
    time: 'dusk',
    blurb: 'Read Korean letters from zero.',
    signs: [...STEPS.map(step), game('loanwords', '햄버거'), keyboard],
  },
  {
    id: 'words',
    title: 'Words',
    ko: '낱말',
    time: 'night',
    blurb: 'Everyday words and numbers, by eye and by ear.',
    signs: [game('first-words', '엄마'), game('numbers', '하나 둘 셋'), game('sound-twins', '달 · 딸 · 탈'), game('dictation', 'ㅁ + ㅜ + ㄹ'), game('street', '당기세요')],
  },
  {
    id: 'sentences',
    title: 'Sentences',
    ko: '문장',
    time: 'dawn',
    blurb: 'Particles, word order and tense.',
    signs: [
      game('particle-rush', '은 / 는', scored('particle-rush', RUSH_SHINE_AT)),
      game('sentences', '빵을 먹어요'),
      game('time-machine', '갔어요'),
      game('speed-ears', '빨리', scored('speed-ears', SPEEDS.length)),
      speak,
    ],
  },
  {
    id: 'people',
    title: 'People',
    ko: '사람',
    time: 'day',
    blurb: 'Say it the right way to the right person.',
    signs: [
      game('politeness-ladder', '써요 · 씁니다'),
      game('chat', '응! / 네!'),
      game('sound-detective', '[실래]'),
      game('nuance-cards', '-지만', (state) => share(state.mastered.length, CARDS.length)),
      game('stories', '고양이 나비', (state) => share(state.stories.length, STORIES.length)),
    ],
  },
  // A bonus alley beside the four levels. It opens once Hangul is under way and has no skip test.
  {
    id: 'hallyu',
    title: 'Hallyu',
    ko: '한류',
    time: 'neon',
    blurb: 'Words and lines for fans of Korean music and dramas.',
    bonus: true,
    needs: 'hangul',
    signs: [game('fan-words', '최애'), game('titles', '오빠 · 언니'), game('drama-lines', '괜찮아?'), game('cheers', '응원할게요'), game('tickets', '3층 12열')],
  },
];

// Every sign of an alley with its light and whether it can be opened: the first one always can, the others once the
// sign before them is lit, and all of them after the alley's skip test. `next` is the sign to play now.
export function walk(state, alley) {
  const skipped = !alley.bonus && state.skipped.includes(alley.id);
  const lights = alley.signs.map((sign) => sign.light(state));
  const signs = alley.signs.map((sign, index) => ({
    ...sign,
    light: lights[index],
    open: skipped || index === 0 || lights[index] > OFF || lights[index - 1] > OFF,
  }));
  return {
    signs,
    lit: lights.filter((light) => light > OFF).length,
    next: signs.find((sign) => sign.open && sign.light === OFF) ?? null,
    allOpen: signs.every((sign) => sign.open),
  };
}

// An alley that needs another one stays shut until that alley has a lit sign or its skip test was passed.
export function shut(state, alley) {
  if (!alley.needs) return false;
  const needed = ALLEYS.find(({ id }) => id === alley.needs);
  return !state.skipped.includes(needed.id) && walk(state, needed).lit === 0;
}

// The alley to show: the one chosen last, else the first open one with a sign still off.
export function currentAlley(state) {
  const open = ALLEYS.filter((alley) => !shut(state, alley));
  return open.find((alley) => alley.id === state.alley) ?? open.find((alley) => walk(state, alley).lit < alley.signs.length) ?? ALLEYS[0];
}

const stepOf = (letter) => STEPS.find(({ items }) => items.some(({ text }) => text === letter))?.id ?? null;

// The review questions that came back today, by the id of the sign they belong to. A sign with any flickers.
export const flickers = (state) => dueBySign(state.review, state.todayDate, stepOf);

// How many signs of an alley flicker: only a sign that is lit can.
export function flickering(state, alley, due = flickers(state)) {
  return walk(state, alley).signs.filter((sign) => sign.light > OFF && due.has(sign.id)).length;
}
