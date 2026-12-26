// Progress is kept in this browser only, under one localStorage key. There is no account and no server.

import { addDays, dayKey, isEntry, missed, recalled } from './engine/review.js';

const KEY = 'hq.v1';
export const REVIEW = 'review';
export const DAILY = 'daily';

export const BASE_XP = 10;

// Questions to answer in a day, right or wrong. One round of most games is 10.
export const DAILY_GOALS = [10, 20, 30, 50];
const DEFAULT_DAILY_GOAL = 20;
// Up to v4 the goal was in XP, saved as `dailyGoal`. Each old choice becomes the one in the same place.
const GOAL_FROM_XP = new Map([[30, 10], [50, 20], [100, 30], [150, 50]]);

// Level curve: going from level n to n + 1 costs 100 × n XP, so each level takes a little longer.
// Total XP at which level L starts = 100 × (1 + 2 + … + (L − 1)) = 50 × L × (L − 1):
// level 1 at 0, level 2 at 100, level 3 at 300, level 4 at 600, level 5 at 1000, level 6 at 1500.
export function xpForLevel(level) {
  return 50 * level * (level - 1);
}

export function levelForXp(xp) {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level += 1;
  return level;
}

export function levelProgress(xp) {
  const level = levelForXp(xp);
  const start = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, into: xp - start, span: next - start, next };
}

export function comboMultiplier(combo) {
  if (combo >= 6) return 3;
  return combo >= 3 ? 2 : 1;
}

const totalCorrect = (state) => Object.values(state.correct).reduce((sum, count) => sum + count, 0);
const correctIn = (gameId) => (state) => state.correct[gameId] ?? 0;

export const BADGES = [
  { id: 'first-step', name: 'First Step', glyph: '첫걸음', how: 'Get one answer right.', target: 1, count: totalCorrect },
  { id: 'combo-5', name: '5-Combo', glyph: '5연속', how: 'Get 5 right in a row.', target: 5, count: (state) => state.maxCombo },
  { id: 'combo-10', name: '10-Combo', glyph: '10연속', how: 'Get 10 right in a row.', target: 10, count: (state) => state.maxCombo },
  { id: 'streak-3', name: 'Streak 3', glyph: '3일', how: 'Practice 3 days in a row.', target: 3, count: (state) => state.streak },
  { id: 'streak-7', name: 'Streak 7', glyph: '7일', how: 'Practice 7 days in a row.', target: 7, count: (state) => state.streak },
  { id: 'word-collector', name: 'Word Collector', glyph: '단어', how: 'Get 50 right in First Words.', target: 50, count: correctIn('first-words') },
  { id: 'number-sense', name: 'Number Sense', glyph: '숫자', how: 'Get 50 right in Numbers.', target: 50, count: correctIn('numbers') },
  { id: 'particle-pro', name: 'Particle Pro', glyph: '조사', how: 'Get 100 right in Particle Rush.', target: 100, count: correctIn('particle-rush') },
  { id: 'sentence-maker', name: 'Sentence Maker', glyph: '문장', how: 'Get 30 right in Sentence Builder.', target: 30, count: correctIn('sentences') },
  { id: 'sound-sleuth', name: 'Sound Sleuth', glyph: '소리', how: 'Get 30 right in Sound Detective.', target: 30, count: correctIn('sound-detective') },
  { id: 'polite-pro', name: 'Polite Pro', glyph: '높임', how: 'Get 30 right in Politeness Ladder.', target: 30, count: correctIn('politeness-ladder') },
  { id: 'nuance-ninja', name: 'Nuance Ninja', glyph: '뉘앙스', how: 'Get 20 right in Nuance Cards quizzes.', target: 20, count: correctIn('nuance-cards') },
  { id: 'hangul-reader', name: 'Hangul Reader', glyph: '한글', how: 'Get 40 right in Learn Hangul.', target: 40, count: correctIn('hangul') },
  { id: 'second-try', name: 'Second Try', glyph: '복습', how: 'Get 20 right in Review.', target: 20, count: correctIn(REVIEW) },
  { id: 'level-5', name: 'Level 5', glyph: '레벨5', how: 'Reach level 5.', target: 5, count: (state) => state.level },
];

export function badgeStatus(state) {
  return BADGES.map((badge) => ({
    ...badge,
    earned: state.badges.includes(badge.id),
    progress: Math.min(badge.count(state), badge.target),
  }));
}

function openStorage() {
  try {
    const probe = `${KEY}.probe`;
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

let storage = openStorage();
let memory = null;
const listeners = new Set();

// False when the browser blocks storage (some private modes) or it is full: play continues from memory
// and the screens say that progress is not being saved.
export const isPersistent = () => storage !== null;

function load() {
  if (!storage) return memory;
  try {
    return storage.getItem(KEY);
  } catch {
    storage = null;
    return memory;
  }
}

function save(state) {
  memory = JSON.stringify(state);
  if (!storage) return;
  try {
    storage.setItem(KEY, memory);
  } catch {
    storage = null;
  }
}

const whole = (value) => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);
const text = (value) => (typeof value === 'string' ? value : '');
const ids = (value) => (Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []);
const tally = (value) =>
  Object.fromEntries(Object.entries(value && typeof value === 'object' ? value : {}).map(([key, count]) => [key, whole(count)]));
const schedule = (value) => Object.fromEntries(Object.entries(value && typeof value === 'object' ? value : {}).filter(([, item]) => isEntry(item)));

// Stored data can be missing, hand-edited or from an older build, so every field is rebuilt from it.
// Days are local calendar days: today's count resets at midnight, and a streak survives only if the
// last correct answer was today or yesterday.
function parse(json) {
  let saved;
  try {
    saved = JSON.parse(json);
  } catch {
    saved = null;
  }
  if (!saved || typeof saved !== 'object') saved = {};

  const today = dayKey(new Date());
  const xp = whole(saved.xp);
  const lastActive = text(saved.lastActive);
  const sameDay = saved.todayDate === today;

  return {
    xp,
    level: levelForXp(xp),
    goal: DAILY_GOALS.includes(saved.goal) ? saved.goal : (GOAL_FROM_XP.get(saved.dailyGoal) ?? DEFAULT_DAILY_GOAL),
    todayAnswered: sameDay ? whole(saved.todayAnswered) : 0,
    todayDate: today,
    streak: lastActive === today || lastActive === addDays(today, -1) ? whole(saved.streak) : 0,
    lastActive,
    maxCombo: whole(saved.maxCombo),
    correct: tally(saved.correct),
    best: tally(saved.best),
    mastered: ids(saved.mastered),
    hangul: ids(saved.hangul),
    words: ids(saved.words),
    badges: ids(saved.badges),
    review: schedule(saved.review),
    tipClosed: saved.tipClosed === true,
  };
}

const read = () => parse(load());

function publish(state) {
  save(state);
  for (const listener of listeners) listener(state);
}

function commit(change) {
  const state = read();
  const result = change(state);
  state.level = levelForXp(state.xp);
  publish(state);
  return result;
}

export const getState = read;

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const practicedToday = (state) => state.lastActive === state.todayDate;

export function setDailyGoal(goal) {
  commit((state) => {
    state.goal = goal;
  });
}

export function closeTip() {
  commit((state) => {
    state.tipClosed = true;
  });
}

const CODE_PREFIX = 'HQ1-';

// All progress as one line of plain letters, so it survives being pasted through notes and messengers.
export function progressCode() {
  const bytes = new TextEncoder().encode(JSON.stringify(read()));
  return CODE_PREFIX + btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

// The progress inside a code, or null when the text is not a whole code.
export function readCode(input) {
  const code = input.replace(/\s+/g, '');
  if (!code.startsWith(CODE_PREFIX)) return null;
  try {
    const binary = atob(code.slice(CODE_PREFIX.length).replaceAll('-', '+').replaceAll('_', '/'));
    const json = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
    return Number.isFinite(JSON.parse(json)?.xp) ? parse(json) : null;
  } catch {
    return null;
  }
}

export const replaceProgress = publish;

// A card counts as mastered once its quiz is answered with no mistakes. The Nuance Cards "best" is how many are.
export function markMastered(cardId) {
  commit((state) => {
    if (!state.mastered.includes(cardId)) state.mastered.push(cardId);
    state.best['nuance-cards'] = state.mastered.length;
  });
}

export function finishStep(stepId) {
  commit((state) => {
    if (!state.hangul.includes(stepId)) state.hangul.push(stepId);
  });
}

// Questions that later versions of the app no longer contain.
export function dropReviews(keys) {
  commit((state) => {
    for (const key of keys) delete state.review[key];
  });
}

// Counts one answered question, and says whether it is the one that reaches today's goal.
function countToday(state) {
  state.todayAnswered += 1;
  return state.todayAnswered === state.goal;
}

// One play-through of a game. The combo belongs to the session, so leaving a game ends the run.
export function startSession(gameId) {
  const totals = { xp: 0, maxCombo: 0, badges: [] };
  let combo = 0;

  return {
    totals,
    get combo() {
      return combo;
    },

    // `key` names the question. A miss in any game schedules it for review; only a right answer to a review moves it on.
    // Daily practice mixes games, so each right answer counts for Review when the question was due, else for its own game.
    // `review` in the result is its new schedule: an entry, null when it was just learned, undefined when nothing changed.
    answer(correct, key) {
      if (!correct) {
        combo = 0;
        return commit((state) => {
          state.review[key] = missed(state.todayDate);
          return { correct, xp: 0, multiplier: 1, leveledTo: null, newBadges: [], goalReached: countToday(state), review: state.review[key] };
        });
      }

      combo += 1;
      const multiplier = comboMultiplier(combo);
      const xp = BASE_XP * multiplier;
      totals.xp += xp;
      totals.maxCombo = Math.max(totals.maxCombo, combo);

      return commit((state) => {
        const isDue = state.review[key]?.due <= state.todayDate;
        const source = gameId !== DAILY ? gameId : isDue ? REVIEW : key.slice(0, key.indexOf(':'));
        const levelBefore = state.level;
        state.xp += xp;
        state.level = levelForXp(state.xp);
        if (state.lastActive !== state.todayDate) {
          state.streak += 1;
          state.lastActive = state.todayDate;
        }
        state.correct[source] = (state.correct[source] ?? 0) + 1;
        const [, word] = key.match(/^first-words:([^|]+)/) ?? [];
        if (word && !state.words.includes(word)) state.words.push(word);
        state.maxCombo = Math.max(state.maxCombo, combo);

        const newBadges = BADGES.filter((badge) => !state.badges.includes(badge.id) && badge.count(state) >= badge.target);
        state.badges.push(...newBadges.map((badge) => badge.id));
        totals.badges.push(...newBadges);

        let review;
        if (source === REVIEW && state.review[key]) {
          review = recalled(state.review[key], state.todayDate);
          if (review) state.review[key] = review;
          else delete state.review[key];
        }

        return {
          correct,
          review,
          xp,
          multiplier,
          leveledTo: state.level > levelBefore ? state.level : null,
          newBadges,
          goalReached: countToday(state),
        };
      });
    },

    finish(score) {
      return commit((state) => {
        const previous = state.best[gameId] ?? 0;
        if (score > previous) state.best[gameId] = score;
        return { best: Math.max(previous, score), isNewBest: score > previous };
      });
    },
  };
}
