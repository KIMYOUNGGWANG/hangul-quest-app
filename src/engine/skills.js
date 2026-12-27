import { SITUATIONS } from '../data/honorifics.js';
import { LOANWORDS } from '../data/loanwords.js';
import { NOUNS } from '../data/nouns.js';
import { KINDS, NUMBER_ITEMS } from '../data/numbers.js';
import { PRON_ITEMS } from '../data/pronounce-items.js';
import { SENTENCES } from '../data/sentences.js';
import { VERBS } from '../data/verbs.js';
import { FORM_INFO } from './conjugate.js';
import { PARTICLE_PAIRS } from './particles.js';

export const RECENT = 10;
const ENOUGH_ANSWERS = 6;
const WEAK_MISSES = 3;

// What a question practices, finer than the game it is in. Questions that need sound are left out, so any device can ask them.
export const SKILLS = [
  { id: 'words', label: 'Everyday words', keys: NOUNS.map(({ word }) => `first-words:${word}|read`) },
  { id: 'loanwords', label: 'Loanwords', keys: LOANWORDS.map(({ word }) => `loanwords:${word}`) },
  ...Object.entries(KINDS).map(([kind, { label }]) => ({
    id: `numbers-${kind}`,
    label: `Numbers: ${label.toLowerCase()}`,
    keys: NUMBER_ITEMS.filter((item) => item.kind === kind).map(({ text }) => `numbers:${text}|read`),
  })),
  ...Object.entries(PARTICLE_PAIRS).map(([type, pair]) => ({
    id: `particle-${type}`,
    label: `Particles: ${pair.join(' / ')}`,
    keys: NOUNS.map(({ word }) => `particle-rush:${word}|${type}`),
  })),
  { id: 'past-regular', label: 'Past tense: regular verbs', keys: VERBS.filter(({ irregular }) => !irregular).map(({ dict }) => `time-machine:${dict}`) },
  { id: 'past-irregular', label: 'Past tense: irregular verbs', keys: VERBS.filter(({ irregular }) => irregular).map(({ dict }) => `time-machine:${dict}`) },
  ...[...new Set(SITUATIONS.map(({ form }) => form))].map((form) => ({
    id: `politeness-${form}`,
    label: `Politeness: ${FORM_INFO[form].en.toLowerCase()}`,
    keys: SITUATIONS.filter((item) => item.form === form).map(({ id }) => `politeness-ladder:${id}`),
  })),
  { id: 'sentences', label: 'Building sentences', keys: SENTENCES.map(({ text }) => `sentences:${text}`) },
  { id: 'sounds', label: 'Pronunciation rules', keys: PRON_ITEMS.map(({ text }) => `sound-detective:${text}`) },
];

const BY_KEY = new Map(SKILLS.flatMap(({ id, keys }) => keys.map((key) => [key, id])));

export const skillOf = (key) => BY_KEY.get(key) ?? null;

// Skills missed often lately, weakest first. `results` holds the last answers of each skill, 1 for right and 0 for wrong.
export function weakSpots(results) {
  return SKILLS.flatMap(({ id, label }) => {
    const total = results[id]?.length ?? 0;
    const right = [...(results[id] ?? '')].filter((mark) => mark === '1').length;
    return total >= ENOUGH_ANSWERS && total - right >= WEAK_MISSES ? [{ id, label, right, total }] : [];
  }).sort((a, b) => a.right / a.total - b.right / b.total);
}

export const hasEnoughAnswers = (results) => Object.values(results).some((marks) => marks.length >= ENOUGH_ANSWERS);
