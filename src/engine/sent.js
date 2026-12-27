import { NOUNS } from '../data/nouns.js';
import { fromCode, toCode } from './code.js';
import { PARTICLE_PAIRS, pickParticle } from './particles.js';

export const LIMITS = { ko: 60, en: 100, from: 20 };
const MIN_WORDS = 3;
const MAX_WORDS = 9;
const MAX_TRAPS = 2;

const KNOWN = new Set([...NOUNS.map(({ word }) => word), '저', '나', '너', '우리']);
const clean = (value) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '');
const bare = (word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

// [noun, particle, type] when a word is a noun this app knows plus a particle that depends on its last sound.
function split(word) {
  for (const [type, pair] of Object.entries(PARTICLE_PAIRS)) {
    for (const particle of pair) {
      const noun = word.slice(0, -particle.length);
      if (word.endsWith(particle) && KNOWN.has(noun)) return [noun, particle, type];
    }
  }
  return null;
}

// Only words that surely carry a particle may change places. 작은 and 먹을 end like one, so other words stay before the next word.
const canMove = (word) => /.(를|에|에서|에게|한테)$/.test(word) || ['topic', 'subject', 'object'].includes(split(word)?.[2]);

function group(blocks) {
  const parts = [[]];
  blocks.forEach((block, index) => {
    parts.at(-1).push(block);
    if (canMove(block) && index < blocks.length - 1) parts.push([]);
  });
  return parts;
}

function trapsFor(blocks) {
  const found = blocks.flatMap((block) => {
    const [noun, particle, type] = split(block) ?? [];
    if (!noun || particle !== pickParticle(noun, type)) return [];
    return [[noun + PARTICLE_PAIRS[type].find((other) => other !== particle), 'batchim']];
  });
  const room = Math.min(MAX_TRAPS, MAX_WORDS - blocks.length);
  // No prototype, so a word like "constructor" is not taken for a trap.
  return Object.assign(Object.create(null), Object.fromEntries(found.filter(([trap]) => !blocks.includes(trap)).slice(0, room)));
}

// Someone's own sentence as a Sentence Builder question, or { error, field } that says what to change.
export function buildSentence(input) {
  const ko = clean(input.ko);
  const en = clean(input.en);
  const from = clean(input.from);
  const blocks = ko.split(' ').map(bare).filter(Boolean);
  const fail = (field, error) => ({ field, error });

  if (!/[가-힣]/.test(ko)) return fail('ko', 'Write a Korean sentence first.');
  if (ko.length > LIMITS.ko) return fail('ko', `Keep the Korean under ${LIMITS.ko} letters.`);
  if (blocks.length < MIN_WORDS || blocks.length > MAX_WORDS) return fail('ko', `Use ${MIN_WORDS} to ${MAX_WORDS} words with spaces between them. This has ${blocks.length}.`);
  if (new Set(blocks).size < blocks.length) return fail('ko', 'Use each word only once, so there is one right order.');
  if (!en) return fail('en', 'Write what it means in English.');
  if (en.length > LIMITS.en) return fail('en', `Keep the English under ${LIMITS.en} letters.`);
  if (from.length > LIMITS.from) return fail('from', `Keep the name under ${LIMITS.from} letters.`);

  return { sentence: { en, from, text: ko, blocks, parts: group(blocks), traps: trapsFor(blocks), lastRule: 'This sentence ends with' }, code: toCode([ko, en, from]) };
}

// The sentence inside a link, or null when the link was cut short or changed.
export function readSentence(code) {
  const value = fromCode(code.replace(/[^\w-]/g, ''));
  if (!Array.isArray(value)) return null;
  const [ko, en, from] = value;
  return buildSentence({ ko, en, from }).sentence ?? null;
}
