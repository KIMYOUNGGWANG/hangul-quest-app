// Progress is kept in this browser only, under one localStorage key. There is no account and no server.

import { recentDays } from './engine/calendar.js';
import { fromCode, toCode } from './engine/code.js';
import { RECENT, skillOf } from './engine/skills.js';
import { addDays, dayKey, isEntry, missed, recalled } from './engine/review.js';

const KEY = 'hq.v1';
export const REVIEW = 'review';
export const DAILY = 'daily';
export const CHALLENGE = 'challenge';
export const WEAK = 'weak';
export const SKIP = 'skip';
const MIXED = [DAILY, CHALLENGE, WEAK, SKIP];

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
const marks = (value) => Object.fromEntries(Object.entries(value && typeof value === 'object' ? value : {}).filter(([, item]) => typeof item === 'string' && /^[01]{1,10}$/.test(item)));
const isDay = (day) => /^\d{4}-\d{2}-\d{2}$/.test(day) && addDays(day, 0) === day;
const history = (value, today) => recentDays(Object.fromEntries(Object.entries(tally(value)).filter(([day, count]) => isDay(day) && count > 0)), today);
// Signs friends sent: the code inside each link, the best score on it and whether a round was ever finished.
export const SIGN_ROOM = 20;
function signList(value) {
  const kept = new Map();
  for (const item of Array.isArray(value) ? value : []) {
    if (item && typeof item.code === 'string' && /^[\w-]{1,1700}$/.test(item.code)) kept.set(item.code, { code: item.code, best: whole(item.best), done: item.done === true });
  }
  return [...kept.values()].slice(-SIGN_ROOM);
}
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
  const todayAnswered = sameDay ? whole(saved.todayAnswered) : 0;
  // Versions before the calendar saved only the last day they were used.
  const lastDay = whole(saved.todayAnswered) > 0 ? { [text(saved.todayDate)]: saved.todayAnswered } : {};

  return {
    xp,
    level: levelForXp(xp),
    goal: DAILY_GOALS.includes(saved.goal) ? saved.goal : (GOAL_FROM_XP.get(saved.dailyGoal) ?? DEFAULT_DAILY_GOAL),
    todayAnswered,
    todayDate: today,
    streak: lastActive === today || lastActive === addDays(today, -1) ? whole(saved.streak) : 0,
    lastActive,
    maxCombo: whole(saved.maxCombo),
    correct: tally(saved.correct),
    best: tally(saved.best),
    mastered: ids(saved.mastered),
    hangul: ids(saved.hangul),
    words: ids(saved.words),
    stories: ids(saved.stories),
    tales: ids(saved.tales),
    done: ids(saved.done),
    skipped: ids(saved.skipped),
    written: ids(saved.written),
    alley: text(saved.alley),
    signs: signList(saved.signs),
    sound: saved.sound !== false,
    badges: ids(saved.badges),
    review: schedule(saved.review),
    skills: marks(saved.skills),
    days: history({ ...lastDay, ...saved.days }, today),
    tipClosed: saved.tipClosed === true,
    sender: text(saved.sender),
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

// The name put on sentences sent to friends.
export function setSender(name) {
  commit((state) => {
    state.sender = name;
  });
}

export function closeTip() {
  commit((state) => {
    state.tipClosed = true;
  });
}

const CODE_PREFIX = 'HQ1-';

// All progress as one line of plain letters.
export const progressCode = () => CODE_PREFIX + toCode(read());

// The progress inside a code, or null when the text is not a whole code.
export function readCode(input) {
  const code = input.replace(/\s+/g, '');
  if (!code.startsWith(CODE_PREFIX)) return null;
  const saved = fromCode(code.slice(CODE_PREFIX.length));
  return Number.isFinite(saved?.xp) ? parse(JSON.stringify(saved)) : null;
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

// One letter written by hand counts toward today's goal. It earns no XP and does not touch the streak.
export function wroteLetter() {
  commit((state) => {
    countToday(state);
  });
}

// Every letter of a Learn Hangul step was written by hand.
export function finishWriting(stepId) {
  commit((state) => {
    if (!state.written.includes(stepId)) state.written.push(stepId);
  });
}

// One part of a resident's story was read and its questions answered.
export function finishTale(taleId) {
  commit((state) => {
    if (!state.tales.includes(taleId)) state.tales.push(taleId);
  });
}

// Sound effects on or off. The Korean voice is not part of this.
export function setSound(on) {
  commit((state) => {
    state.sound = on;
  });
}

// The alley the home screen shows.
export function setAlley(alleyId) {
  commit((state) => {
    state.alley = alleyId;
  });
}

// Passing an alley's skip test opens all its signs. It lights none of them.
export function openAlley(alleyId) {
  commit((state) => {
    if (!state.skipped.includes(alleyId)) state.skipped.push(alleyId);
  });
}

// A best score kept under any name, for rounds that settle themselves (a Learn Hangul step).
export function keepBest(name, score) {
  commit((state) => {
    if (score > (state.best[name] ?? 0)) state.best[name] = score;
  });
}

// Keeps a friend's sign. False when there is no room left for a new one.
export function keepSign(code) {
  return commit((state) => {
    if (state.signs.some((sign) => sign.code === code)) return true;
    if (state.signs.length >= SIGN_ROOM) return false;
    state.signs.push({ code, best: 0, done: false });
    return true;
  });
}

// Takes a sign away, with the questions from it that were waiting in Review. `id` is the sign's short name in their keys.
export function removeSign(code, id) {
  commit((state) => {
    state.signs = state.signs.filter((sign) => sign.code !== code);
    for (const key of Object.keys(state.review)) if (key.startsWith(`sign:${id}|`)) delete state.review[key];
  });
}

// A finished round on a friend's sign lights it. Says the best score so far and whether this one beat it.
export function signResult(code, score) {
  return commit((state) => {
    const sign = state.signs.find((item) => item.code === code);
    if (!sign) return { best: score, isNewBest: false };
    const previous = sign.best;
    const isNewBest = !sign.done || score > previous;
    sign.done = true;
    sign.best = Math.max(previous, score);
    return { best: sign.best, isNewBest };
  });
}

export function finishStory(storyId) {
  commit((state) => {
    if (!state.stories.includes(storyId)) state.stories.push(storyId);
  });
}

// Questions that later versions of the app no longer contain.
export function dropReviews(keys) {
  commit((state) => {
    for (const key of keys) delete state.review[key];
  });
}

// Remembers how the last questions of the same skill went.
function countSkill(state, key, correct) {
  const skill = skillOf(key);
  if (skill) state.skills[skill] = ((state.skills[skill] ?? '') + (correct ? '1' : '0')).slice(-RECENT);
}

function learnWord(state, key) {
  const [, word] = key.match(/^first-words:([^|]+)/) ?? [];
  if (word && !state.words.includes(word)) state.words.push(word);
}

// Counts one answered question, and says whether it is the one that reaches today's goal.
function countToday(state) {
  state.todayAnswered += 1;
  state.days[state.todayDate] = state.todayAnswered;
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
    // Daily practice, challenges and Weak Spots mix games, so each right answer counts for Review when the question was due, else for its own game.
    // `review` in the result is its new schedule: an entry, null when it was just learned, undefined when nothing changed.
    answer(correct, key) {
      if (!correct) {
        combo = 0;
        return commit((state) => {
          state.review[key] = missed(state.todayDate);
          countSkill(state, key, false);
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
        const source = !MIXED.includes(gameId) ? gameId : isDue ? REVIEW : key.slice(0, key.indexOf(':'));
        const levelBefore = state.level;
        countSkill(state, key, true);
        state.xp += xp;
        state.level = levelForXp(state.xp);
        if (state.lastActive !== state.todayDate) {
          state.streak += 1;
          state.lastActive = state.todayDate;
        }
        state.correct[source] = (state.correct[source] ?? 0) + 1;
        learnWord(state, key);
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

    // The other questions a matching question answered along with its own: their words count as known too.
    alsoRight(keys) {
      commit((state) => {
        for (const key of keys) learnWord(state, key);
      });
    },

    finish(score) {
      return commit((state) => {
        const previous = state.best[gameId] ?? 0;
        // A round played to the end lights the game's sign on the home screen, whatever the score.
        if (!state.done.includes(gameId)) state.done.push(gameId);
        if (score > previous) state.best[gameId] = score;
        return { best: Math.max(previous, score), isNewBest: score > previous };
      });
    },
  };
}
