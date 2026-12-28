// The standard Korean keyboard (두벌식): consonants on the left hand, vowels on the right.
// A key is one letter. Double consonants and ㅒ ㅖ sit on Shift; compound vowels and compound finals take two keys.
import { compose, decompose } from './hangul.js';

export const SPACE = ' ';

// Rows of [letter, letter with Shift or null, the Latin key it sits on].
export const ROWS = [
  [['ㅂ', 'ㅃ', 'q'], ['ㅈ', 'ㅉ', 'w'], ['ㄷ', 'ㄸ', 'e'], ['ㄱ', 'ㄲ', 'r'], ['ㅅ', 'ㅆ', 't'], ['ㅛ', null, 'y'], ['ㅕ', null, 'u'], ['ㅑ', null, 'i'], ['ㅐ', 'ㅒ', 'o'], ['ㅔ', 'ㅖ', 'p']],
  [['ㅁ', null, 'a'], ['ㄴ', null, 's'], ['ㅇ', null, 'd'], ['ㄹ', null, 'f'], ['ㅎ', null, 'g'], ['ㅗ', null, 'h'], ['ㅓ', null, 'j'], ['ㅏ', null, 'k'], ['ㅣ', null, 'l']],
  [['ㅋ', null, 'z'], ['ㅌ', null, 'x'], ['ㅊ', null, 'c'], ['ㅍ', null, 'v'], ['ㅠ', null, 'b'], ['ㅜ', null, 'n'], ['ㅡ', null, 'm']],
];

const KEYS = ROWS.flat();
export const SHIFTED = new Set(KEYS.map(([, shifted]) => shifted).filter(Boolean));

// The letter a Latin key types, with or without Shift, or null when the key holds no letter.
export function letterOfKey(latin, shift = false) {
  const key = KEYS.find(([, , at]) => at === latin.toLowerCase());
  if (!key) return null;
  return shift && key[1] ? key[1] : key[0];
}

// Where a letter sits: { latin, shift }.
export function keyOf(letter) {
  const key = KEYS.find(([plain, shifted]) => plain === letter || shifted === letter);
  return key ? { latin: key[2], shift: key[1] === letter } : null;
}

const VOWEL_PAIRS = { ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ' };
const FINAL_PAIRS = { ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' };
const joined = (pairs) => Object.fromEntries(Object.entries(pairs).map(([whole, parts]) => [parts, whole]));
const VOWEL_JOIN = joined(VOWEL_PAIRS);
const FINAL_JOIN = joined(FINAL_PAIRS);
const NO_FINAL = 'ㄸㅃㅉ';

const isVowel = (letter) => letter >= 'ㅏ' && letter <= 'ㅣ';
const split = (letter, pairs) => [...(pairs[letter] ?? letter)];

// The keys that type a text, in order. Anything that is not Hangul or a space is left out.
export function keysOf(text) {
  return [...text].flatMap((char) => {
    if (char === SPACE) return [SPACE];
    const parts = decompose(char);
    if (!parts) return [];
    return [parts.initial, ...split(parts.medial, VOWEL_PAIRS), ...(parts.final ? split(parts.final, FINAL_PAIRS) : [])];
  });
}

// What the keys type, the way a Korean keyboard joins them. Letters that cannot join stay loose.
export function typed(keys) {
  let text = '';
  let open = null;
  const close = () => {
    if (open) text += open.medial ? compose(open) : open.initial;
    open = null;
  };
  for (const key of keys) {
    if (key === SPACE) {
      close();
      text += SPACE;
    } else if (isVowel(key)) {
      if (!open) text += key;
      else if (!open.medial) open.medial = key;
      else if (!open.final) {
        const both = VOWEL_JOIN[open.medial + key];
        if (both) open.medial = both;
        else {
          close();
          text += key;
        }
      } else {
        // The last final moves over to begin the next syllable: 한 + ㅏ → 하나, 닭 + ㅣ → 달기.
        const [kept, moved] = FINAL_PAIRS[open.final] ? [...FINAL_PAIRS[open.final]] : ['', open.final];
        open.final = kept;
        close();
        open = { initial: moved, medial: key };
      }
    } else if (!open) open = { initial: key };
    else if (!open.medial) {
      close();
      open = { initial: key };
    } else if (!open.final && !NO_FINAL.includes(key)) open.final = key;
    else if (open.final && FINAL_JOIN[open.final + key]) open.final = FINAL_JOIN[open.final + key];
    else {
      close();
      open = { initial: key };
    }
  }
  close();
  return text;
}

// What kind of typing a text asks for: 1 no finals, 2 finals, 3 Shift, 4 two-key letters.
export function levelOf(text) {
  const parts = [...text].map(decompose).filter(Boolean);
  if (parts.some(({ medial, final }) => VOWEL_PAIRS[medial] || FINAL_PAIRS[final])) return 4;
  if (parts.some(({ initial, medial, final }) => [initial, medial, final].some((letter) => SHIFTED.has(letter)))) return 3;
  return parts.some(({ final }) => final) ? 2 : 1;
}
