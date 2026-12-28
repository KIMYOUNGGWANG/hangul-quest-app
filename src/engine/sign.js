import { fromCode, toCode } from './code.js';
import { pronounce } from './pronounce.js';
import { buildSentence } from './sent.js';

// A sign is a small set of words and sentences one person writes for another. The whole sign travels inside a link.
export const SIGN_LIMITS = { name: 20, from: 20, ko: 40, en: 60 };
export const MIN_ITEMS = 3;
export const MAX_ITEMS = 10;
// Messengers cut very long links, so the code inside one stays under this.
export const MAX_CODE = 1700;
export const SIGN_ROUND = 10;
const MATCH_SIZE = 4;
const SENTENCE_WORDS = 3;
const VERSION = 1;

const HANGUL = /[가-힣]/;
// Control characters never belong in a word, and some of them reorder the text around them.
const UNSAFE = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
const clean = (value) => (typeof value === 'string' ? value.replace(UNSAFE, ' ').replace(/\s+/g, ' ').trim() : '');
const same = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const words = (ko) => ko.split(' ').filter((word) => HANGUL.test(word));

// A short name for a sign, the same on every device, so saved progress can point at it.
function idOf(code) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < code.length; i += 1) hash = Math.imul(hash ^ code.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(36);
}

// What the app works out about one line: how it is said, and whether it can be asked as word blocks.
export function describeItem(ko, en) {
  const spoken = pronounce(ko);
  // Only a sentence with one right order can be asked as blocks. buildSentence says which ones are.
  const sentence = words(ko).length >= SENTENCE_WORDS ? (buildSentence({ ko, en, from: '' }).sentence ?? null) : null;
  return { ko, en, spoken, sentence, isSentence: words(ko).length >= SENTENCE_WORDS };
}

// { sign, code } from what someone typed, or { error, field, index } that says what to change.
// `items` is a list of { ko, en }. Rows left fully empty are skipped.
export function buildSign(input) {
  const name = clean(input.name);
  const from = clean(input.from);
  const rows = (Array.isArray(input.items) ? input.items : []).map((row, index) => ({ ko: clean(row?.ko), en: clean(row?.en), index })).filter(({ ko, en }) => ko || en);
  const fail = (field, error, index) => ({ field, error, ...(index === undefined ? {} : { index }) });

  if (!name) return fail('name', 'Give the sign a name.');
  if (name.length > SIGN_LIMITS.name) return fail('name', `Keep the name under ${SIGN_LIMITS.name} letters.`);
  if (from.length > SIGN_LIMITS.from) return fail('from', `Keep your name under ${SIGN_LIMITS.from} letters.`);
  if (rows.length < MIN_ITEMS) return fail('items', `Write at least ${MIN_ITEMS} words or sentences. This has ${rows.length}.`);
  if (rows.length > MAX_ITEMS) return fail('items', `A sign holds up to ${MAX_ITEMS}. This has ${rows.length}.`);

  const seen = { ko: new Map(), en: new Map() };
  for (const { ko, en, index } of rows) {
    if (!HANGUL.test(ko)) return fail('ko', 'Write this one in Korean.', index);
    if (ko.length > SIGN_LIMITS.ko) return fail('ko', `Keep the Korean under ${SIGN_LIMITS.ko} letters.`, index);
    if (!en) return fail('en', 'Write what it means in English.', index);
    if (en.length > SIGN_LIMITS.en) return fail('en', `Keep the English under ${SIGN_LIMITS.en} letters.`, index);
    for (const [field, text] of [['ko', ko], ['en', en]]) {
      if (seen[field].has(same(text))) return fail(field, 'This is on the sign twice. Each one needs its own Korean and its own meaning.', index);
      seen[field].set(same(text), index);
    }
  }

  const code = toCode([VERSION, name, from, rows.flatMap(({ ko, en }) => [ko, en])]);
  if (code.length > MAX_CODE) return fail('items', 'The link would be too long to send safely. Shorten a few lines or take one out.');
  return { sign: { id: idOf(code), name, from, items: rows.map(({ ko, en }) => describeItem(ko, en)) }, code };
}

// The sign inside a link, or null when the link was cut short or changed.
export function readSign(code) {
  if (typeof code !== 'string') return null;
  const tidy = code.replace(/[^\w-]/g, '');
  if (tidy.length > MAX_CODE) return null;
  const value = fromCode(tidy);
  if (!Array.isArray(value) || value[0] !== VERSION || !Array.isArray(value[3]) || value[3].length % 2 !== 0) return null;
  const [, name, from, flat] = value;
  const items = [];
  for (let i = 0; i < flat.length; i += 2) items.push({ ko: flat[i], en: flat[i + 1] });
  const built = buildSign({ name, from, items });
  // A link that was changed by hand may still parse. Only the exact code this app would make counts.
  return built.sign && built.code === tidy ? built.sign : null;
}

// The ways one item can be asked. `voice` is whether the device can say Korean.
export function kindsFor(item, { voice = false } = {}) {
  return ['meaning', 'korean', voice && 'listen', item.spoken.output !== item.ko && 'sound', item.sentence && 'order'].filter(Boolean);
}

function shuffled(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// One round: a list of { kind, item } with item as an index, plus one { kind: 'match', items } when there is room for it.
// Every line is asked once before any is asked twice, each time in a way it has not been asked yet while one is left,
// so a round mixes meaning, listening, sound and word order instead of asking ten meanings.
export function planRound(sign, { voice = false, random = Math.random, size = SIGN_ROUND } = {}) {
  const count = sign.items.length;
  const kinds = sign.items.map((item) => shuffled(kindsFor(item, { voice }), random));

  // The four shortest lines fit the cards best.
  const matched = count >= MATCH_SIZE ? sign.items.map((item, index) => ({ index, length: item.ko.length })).sort((a, b) => a.length - b.length || a.index - b.index).slice(0, MATCH_SIZE).map(({ index }) => index) : null;
  const room = size - (matched ? 1 : 0);

  const plan = [];
  for (let pass = 0; plan.length < room; pass += 1) {
    let order = shuffled([...Array(count).keys()], random);
    // When the round has no room for every line, the ones left out are ones the match already asks.
    if (pass === 0 && matched) order = [...order.filter((item) => !matched.includes(item)), ...order.filter((item) => matched.includes(item))];
    // The same line twice in a row teaches nothing.
    if (plan.length > 0 && order[0] === plan.at(-1).item && count > 1) order = [...order.slice(1), order[0]];
    for (const item of order) {
      if (plan.length === room) break;
      plan.push({ kind: kinds[item][pass % kinds[item].length], item });
    }
  }
  if (matched) plan.splice(Math.min(count, plan.length), 0, { kind: 'match', items: shuffled(matched, random) });
  return plan;
}

// The right answer and the wrong ones for a meaning, korean or listen question, taken from the same sign.
export function choices(sign, index, kind, random = Math.random) {
  const field = kind === 'meaning' ? 'en' : 'ko';
  const others = shuffled(sign.items.filter((_, other) => other !== index), random).slice(0, 3);
  return { answer: sign.items[index][field], options: shuffled([sign.items[index], ...others], random).map((item) => item[field]) };
}
