// Progress is kept in this browser only, under one localStorage key. There is no account and no server.

const KEY = 'hq.v1';
const DEFAULT_DAILY_GOAL = 50;

export const BASE_XP = 10;
export const DAILY_GOALS = [30, 50, 100, 150];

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
  { id: 'particle-pro', name: 'Particle Pro', glyph: '조사', how: 'Get 100 right in Particle Rush.', target: 100, count: correctIn('particle-rush') },
  { id: 'sound-sleuth', name: 'Sound Sleuth', glyph: '소리', how: 'Get 30 right in Sound Detective.', target: 30, count: correctIn('sound-detective') },
  { id: 'polite-pro', name: 'Polite Pro', glyph: '높임', how: 'Get 30 right in Politeness Ladder.', target: 30, count: correctIn('politeness-ladder') },
  { id: 'nuance-ninja', name: 'Nuance Ninja', glyph: '뉘앙스', how: 'Get 20 right in Nuance Cards quizzes.', target: 20, count: correctIn('nuance-cards') },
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

function dayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function yesterdayKey() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return dayKey(date);
}

const whole = (value) => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);
const text = (value) => (typeof value === 'string' ? value : '');
const ids = (value) => (Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []);
const tally = (value) =>
  Object.fromEntries(Object.entries(value && typeof value === 'object' ? value : {}).map(([key, count]) => [key, whole(count)]));

// Stored data can be missing, hand-edited or from an older build, so every field is rebuilt from it.
// Days are local calendar days: today's XP resets at midnight, and a streak survives only if the
// last correct answer was today or yesterday.
function read() {
  let saved;
  try {
    saved = JSON.parse(load());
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
    dailyGoal: DAILY_GOALS.includes(saved.dailyGoal) ? saved.dailyGoal : DEFAULT_DAILY_GOAL,
    todayXp: sameDay ? whole(saved.todayXp) : 0,
    todayDate: today,
    streak: lastActive === today || lastActive === yesterdayKey() ? whole(saved.streak) : 0,
    lastActive,
    maxCombo: whole(saved.maxCombo),
    correct: tally(saved.correct),
    best: tally(saved.best),
    mastered: ids(saved.mastered),
    badges: ids(saved.badges),
  };
}

function commit(change) {
  const state = read();
  const result = change(state);
  state.level = levelForXp(state.xp);
  save(state);
  for (const listener of listeners) listener(state);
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
    state.dailyGoal = goal;
  });
}

// A card counts as mastered once its quiz is answered with no mistakes. The Nuance Cards "best" is how many are.
export function markMastered(cardId) {
  commit((state) => {
    if (!state.mastered.includes(cardId)) state.mastered.push(cardId);
    state.best['nuance-cards'] = state.mastered.length;
  });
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

    answer(correct) {
      if (!correct) {
        combo = 0;
        return { correct, xp: 0, multiplier: 1, leveledTo: null, newBadges: [], goalReached: false };
      }

      combo += 1;
      const multiplier = comboMultiplier(combo);
      const xp = BASE_XP * multiplier;
      totals.xp += xp;
      totals.maxCombo = Math.max(totals.maxCombo, combo);

      return commit((state) => {
        const before = { level: state.level, todayXp: state.todayXp };
        state.xp += xp;
        state.todayXp += xp;
        state.level = levelForXp(state.xp);
        if (state.lastActive !== state.todayDate) {
          state.streak += 1;
          state.lastActive = state.todayDate;
        }
        state.correct[gameId] = (state.correct[gameId] ?? 0) + 1;
        state.maxCombo = Math.max(state.maxCombo, combo);

        const newBadges = BADGES.filter((badge) => !state.badges.includes(badge.id) && badge.count(state) >= badge.target);
        state.badges.push(...newBadges.map((badge) => badge.id));
        totals.badges.push(...newBadges);

        return {
          correct,
          xp,
          multiplier,
          leveledTo: state.level > before.level ? state.level : null,
          newBadges,
          goalReached: before.todayXp < state.dailyGoal && state.todayXp >= state.dailyGoal,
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
