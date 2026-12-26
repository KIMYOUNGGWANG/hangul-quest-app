import { SPEEDS } from '../data/speeds.js';
import { decompose } from './hangul.js';

// Apple devices list several Korean voices. Yuna says plain, tense and aspirated consonants the most clearly apart.
export function pickVoice(voices) {
  const korean = voices.filter(({ lang }) => /^ko([-_]|$)/i.test(lang));
  return korean.find(({ name }) => /yuna|유나/i.test(name)) ?? korean[0] ?? null;
}

const RIGHT_TO_KEEP_UP = 2;

// One step faster after a right answer, one step slower after a miss.
export const nextLevel = (level, correct) => Math.min(SPEEDS.length, Math.max(1, level + (correct ? 1 : -1)));

// The fastest level answered right often enough to not be a guess, or 0. `tries` is a list of { level, correct }.
export function levelReached(tries) {
  const levels = SPEEDS.map((_, index) => index + 1);
  return levels.findLast((level) => tries.filter((item) => item.correct && item.level === level).length >= RIGHT_TO_KEEP_UP) ?? 0;
}

// The two first consonants confused most often, in either direction, or null. `misses` is a list of [answer, picked].
export function worstPair(misses) {
  const counts = new Map();
  for (const words of misses) {
    const pair = words.map((word) => decompose(word[0]).initial).sort().join('');
    counts.set(pair, (counts.get(pair) ?? 0) + 1);
  }
  const [worst] = [...counts].sort((a, b) => b[1] - a[1]);
  return worst ? { pair: [...worst[0]], times: worst[1] } : null;
}
