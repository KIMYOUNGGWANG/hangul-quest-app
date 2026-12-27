import { fromCode, toCode } from './code.js';

export const NAME_MAX = 20;
export const CHALLENGE_SIZE = 10;

// Games whose questions need no sound and mean the same on every device.
const FAIR = ['first-words', 'loanwords', 'numbers', 'particle-rush', 'sentences', 'time-machine'];

export const challengeCode = ({ from, score, keys }) => toCode([from, score, keys]);

// The challenge inside a link, or null when the link was cut short, changed, or asks something this version does not have.
export function readChallenge(code, exists) {
  const value = fromCode(code.replace(/[^\w-]/g, ''));
  if (!Array.isArray(value)) return null;
  const [from, score, keys] = value;
  if (typeof from !== 'string' || from.length > NAME_MAX) return null;
  if (!Number.isInteger(score) || score < 0 || score > CHALLENGE_SIZE) return null;
  if (!Array.isArray(keys) || keys.length !== CHALLENGE_SIZE || new Set(keys).size !== CHALLENGE_SIZE) return null;
  if (!keys.every((key) => typeof key === 'string' && FAIR.includes(key.slice(0, key.indexOf(':'))) && exists(key))) return null;
  return { from, score, keys };
}
