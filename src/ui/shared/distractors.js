import { compose, decompose, isHangulSyllable } from '../../engine/hangul.js';
import { FINAL_SOUNDS, VOWEL_SOUNDS, soundOf } from '../../engine/romanize.js';
import { shuffle } from './random.js';

const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

// Consonants learners mix up: nasals and stops at the end of a syllable, plain / tense / aspirated at the start.
const NEIGHBOURS = {
  final: { 'ㅇ': 'ㄴㅁ', 'ㄴ': 'ㅇㅁㄹ', 'ㅁ': 'ㄴㅇ', 'ㄹ': 'ㄴ', 'ㄱ': 'ㅇㄷ', 'ㄷ': 'ㅅㄴㄱ', 'ㅂ': 'ㅁㄱ' },
  initial: {
    'ㄱ': 'ㄲㅋ',
    'ㄲ': 'ㄱㅋ',
    'ㅋ': 'ㄱㄲ',
    'ㄷ': 'ㄸㅌ',
    'ㄸ': 'ㄷㅌ',
    'ㅌ': 'ㄷㅊ',
    'ㅂ': 'ㅃㅍ',
    'ㅃ': 'ㅂㅍ',
    'ㅍ': 'ㅂㅃ',
    'ㅈ': 'ㅉㅊ',
    'ㅉ': 'ㅈㅊ',
    'ㅊ': 'ㅈㅌ',
    'ㅅ': 'ㅆ',
    'ㅆ': 'ㅅ',
    'ㄴ': 'ㄹ',
    'ㄹ': 'ㄴ',
    'ㅁ': 'ㄴ',
    'ㅎ': 'ㅇ',
    'ㅇ': 'ㅎ',
  },
};

const DOUBLE_FINALS = {
  'ㄳ': 'ㄱㅅ',
  'ㄵ': 'ㄴㅈ',
  'ㄶ': 'ㄴㅎ',
  'ㄺ': 'ㄹㄱ',
  'ㄻ': 'ㄹㅁ',
  'ㄼ': 'ㄹㅂ',
  'ㄽ': 'ㄹㅅ',
  'ㄾ': 'ㄹㅌ',
  'ㄿ': 'ㄹㅍ',
  'ㅀ': 'ㄹㅎ',
  'ㅄ': 'ㅂㅅ',
};

const replaceAt = (chars, index, char) => chars.map((current, i) => (i === index ? char : current)).join('');

// Pronunciation rules never add or drop a syllable, so the two forms line up one to one.
function changedPositions(written, spoken) {
  if (written.length !== spoken.length) return [];
  return spoken.flatMap((char, index) => (char === written[index] ? [] : [index]));
}

// The engine reports its rules as a chain of steps (읽다 → 익다 → 익따). Stopping part-way, or applying a
// single step on its own, gives the pronunciations of someone who knows only some of the rules.
function partialRules(text, rules) {
  const variants = [];
  let current = text;
  for (const rule of rules) {
    if (text.includes(rule.from)) variants.push(text.replace(rule.from, rule.to));
    if (!current.includes(rule.from)) break;
    current = current.replace(rule.from, rule.to);
    variants.push(current);
  }
  return variants;
}

// The final consonant carried over to a following ㅇ syllable and nothing else (같이 → 가티, not 가치).
function plainLiaison(text) {
  const chars = [...text];
  for (let i = 0; i < chars.length - 1; i += 1) {
    if (!isHangulSyllable(chars[i]) || !isHangulSyllable(chars[i + 1])) continue;
    const here = decompose(chars[i]);
    const next = decompose(chars[i + 1]);
    if (next.initial !== 'ㅇ' || here.final === '' || here.final === 'ㅇ' || !INITIALS.includes(here.final)) continue;
    chars[i] = compose({ ...here, final: '' });
    chars[i + 1] = compose({ ...next, initial: here.final });
  }
  return chars.join('');
}

// A double final keeps only one of its two consonants. This keeps the other one (닭 → 달, not 닥).
function otherHalfOfDoubleFinal(written, spoken) {
  return changedPositions(written, spoken).flatMap((index) => {
    const pair = DOUBLE_FINALS[decompose(written[index]).final];
    const parts = decompose(spoken[index]);
    if (!pair || parts.final === '' || !pair.includes(parts.final)) return [];
    return [replaceAt(spoken, index, compose({ ...parts, final: pair.replace(parts.final, '') }))];
  });
}

// Mixes of the written and spoken forms, one syllable at a time (좋다 / 조타 → 조다, 좋타).
function hybrids(written, spoken) {
  const changed = changedPositions(written, spoken);
  if (changed.length < 2) return [];
  return changed.flatMap((index) => [replaceAt(spoken, index, written[index]), replaceAt(written, index, spoken[index])]);
}

// Near-miss consonants in the spoken form. The sound that actually changed is swapped first (국물 → 군물, 굼물),
// then the syllables next to it, then anything else.
function lookalikes(written, spoken) {
  const changed = changedPositions(written, spoken);
  const isChanged = (index) => changed.includes(index);
  const isBeside = (index) => !isChanged(index) && (isChanged(index - 1) || isChanged(index + 1));
  const moved = ({ index, slot }) => isChanged(index) && decompose(written[index])[slot] !== decompose(spoken[index])[slot];

  const slots = spoken
    .map((_, index) => index)
    .filter((index) => isHangulSyllable(spoken[index]))
    .flatMap((index) => [
      { index, slot: 'final' },
      { index, slot: 'initial' },
    ]);
  const tiers = [
    slots.filter(moved),
    slots.filter(({ index }) => isBeside(index)),
    slots.filter((target) => isChanged(target.index) && !moved(target)),
    slots.filter(({ index }) => !isChanged(index) && !isBeside(index)),
  ];

  return tiers.flatMap((tier) =>
    shuffle(
      tier.flatMap(({ index, slot }) => {
        const parts = decompose(spoken[index]);
        return [...(NEIGHBOURS[slot][parts[slot]] ?? '')].map((jamo) => replaceAt(spoken, index, compose({ ...parts, [slot]: jamo })));
      }),
    ),
  );
}

// The correct pronunciation plus up to three tempting wrong ones, shuffled. Wrong answers are taken in this
// order: the spelling as written, half-applied sound rules, then near-miss consonants.
export function soundOptions(text, { output, rules }) {
  const written = [...text];
  const spoken = [...output];
  const candidates = [
    text,
    ...partialRules(text, rules),
    plainLiaison(text),
    ...otherHalfOfDoubleFinal(written, spoken),
    ...shuffle(hybrids(written, spoken)),
    ...lookalikes(written, spoken),
  ];

  const wrong = [];
  for (const candidate of candidates) {
    if (candidate !== output && !wrong.includes(candidate)) wrong.push(candidate);
    if (wrong.length === 3) break;
  }
  return shuffle([output, ...wrong]);
}

// The English of a loanword plus three wrong ones, shuffled. Words that share the most syllables come first.
export function loanwordOptions(item, items) {
  const shared = ({ word }) => [...new Set(word)].filter((syllable) => item.word.includes(syllable)).length;
  const others = shuffle(items.filter((other) => other !== item)).sort((a, b) => shared(b) - shared(a));
  return shuffle([item, ...others.slice(0, 3)].map(({ en }) => en));
}

// What a sentence means plus three wrong meanings, shuffled. Sentences that share the most words come first,
// so catching a single word is not enough.
export function sentenceOptions(sentence, sentences) {
  const shared = ({ blocks }) => blocks.filter((block) => block !== '저는' && sentence.blocks.includes(block)).length;
  const others = shuffle(sentences.filter((item) => item !== sentence)).sort((a, b) => shared(b) - shared(a));
  return shuffle([sentence, ...others.slice(0, 3)].map(({ en }) => en));
}

// Words whose English could pass for each other's, beyond the ones that share an English word.
const NEAR_MEANINGS = [
  ['엄마', '어머니'],
  ['아빠', '아버지'],
  ['아이', '아기'],
  ['밥', '음식'],
  ['고기', '불고기'],
  ['술', '맥주'],
  ['차', '녹차'], // 차 is also tea
  ['시장', '가게'],
  ['마을', '시골'],
  ['회사', '일'],
  ['점심', '오후'],
  ['저녁', '밤'],
  ['여행', '휴가', '방학'],
  ['문제', '시험', '숙제'],
  ['노래', '음악'],
];

const englishWords = ({ en }) => en.toLowerCase().match(/[a-z]{3,}/g) ?? [];
const overlaps = (a, b) =>
  englishWords(a).some((word) => englishWords(b).includes(word)) || NEAR_MEANINGS.some((group) => group.includes(a.word) && group.includes(b.word));

// The meaning of a noun plus three wrong ones, shuffled. One comes from a word that shares a syllable when there is one,
// so reading only part of the word is not enough. No two options overlap in meaning.
export function meaningOptions(noun, nouns) {
  const pool = shuffle(nouns.filter((item) => item !== noun));
  const chosen = [noun];
  const take = (candidates, size) => {
    for (const item of candidates) {
      if (chosen.length === size) return;
      if (!chosen.some((other) => overlaps(item, other))) chosen.push(item);
    }
  };
  take(pool.filter(({ word }) => [...word].some((syllable) => noun.word.includes(syllable))), 2);
  take(pool.filter((item) => !chosen.includes(item)), 4);
  return shuffle(chosen.map(({ en }) => en));
}

// The answer to a Numbers question plus three wrong ones, shuffled. `field` is what the options show: 'reading' or 'text'.
// Readings mix wrong ways to say the same number with right ways to say another one.
export function numberOptions(item, field) {
  const slips = field === 'reading' ? shuffle(item.slips).slice(0, 2) : [];
  const others = shuffle(item.near.map((number) => number[field]));
  return shuffle([item[field], ...new Set([...slips, ...others])].slice(0, 4));
}

const BASIC = { initial: 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ', medial: 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ', final: 'ㄱㄴㄷㄹㅁㅂㅇ' };

// Vowels that most speakers no longer tell apart, so neither may be offered as a wrong answer for the other.
const MERGED = ['ㅐㅔ', 'ㅒㅖ', 'ㅙㅚㅞ'];

const isVowel = (letter) => letter in VOWEL_SOUNDS;
const merged = (a, b) => MERGED.some((group) => group.includes(a) && group.includes(b));

// The syllable with one part swapped, so every letter in it has to be read.
function swapped(parts, slot) {
  const same = (jamo) => (slot === 'final' ? FINAL_SOUNDS[jamo] === FINAL_SOUNDS[parts.final] : jamo === parts[slot]);
  return shuffle([...BASIC[slot]].filter((jamo) => !same(jamo)).map((jamo) => compose({ ...parts, [slot]: jamo })));
}

// How a letter or syllable is read, plus three wrong readings, shuffled. `letters` are the ones taught in the same step.
export function readingOptions(text, letters) {
  const parts = decompose(text);
  const wrong = parts
    ? parts.final
      ? [...swapped(parts, 'final').slice(0, 2), swapped(parts, 'medial')[0]]
      : [...swapped(parts, 'medial').slice(0, 2), swapped(parts, 'initial')[0]]
    : shuffle(letters.filter((letter) => letter !== text && isVowel(letter) === isVowel(text) && !merged(letter, text))).slice(0, 3);
  return shuffle([text, ...wrong].map(soundOf));
}
