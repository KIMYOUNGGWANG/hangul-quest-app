import { compose, decompose, isHangulSyllable } from './hangul.js';
import { pronounce } from './pronounce.js';

export const MAX_LETTERS = 7;
const MIN_LETTERS = 3;
const NO_FINAL = 'ㄸㅃㅉ';

// Letters a listener could take for each other.
const NEAR = {
  ㄱ: 'ㄲㅋ', ㄲ: 'ㄱㅋ', ㅋ: 'ㄱㄲ', ㄷ: 'ㄸㅌ', ㄸ: 'ㄷㅌ', ㅌ: 'ㄷㄸ', ㅂ: 'ㅃㅍ', ㅃ: 'ㅂㅍ', ㅍ: 'ㅂㅃ', ㅈ: 'ㅊ', ㅊ: 'ㅈ', ㅅ: 'ㅆ', ㅆ: 'ㅅ',
  ㄴ: 'ㅁㅇ', ㅁ: 'ㄴㅇ', ㅇ: 'ㄴㅁ', ㄹ: 'ㄴ',
  ㅏ: 'ㅓ', ㅓ: 'ㅗㅏ', ㅗ: 'ㅓㅜ', ㅜ: 'ㅡㅗ', ㅡ: 'ㅜㅓ', ㅣ: 'ㅡ', ㅕ: 'ㅛㅓ', ㅛ: 'ㅕㅠ', ㅠ: 'ㅛㅜ',
};

const isVowel = (letter) => letter >= 'ㅏ' && letter <= 'ㅣ';

export const lettersOf = (word) => [...word].flatMap((syllable) => Object.values(decompose(syllable))).filter(Boolean);

// Letters typed one after another, joined into syllables the way a Korean keyboard does. Letters that do not fit stay loose.
export function assemble(letters) {
  let text = '';
  let open = null;
  const close = () => {
    if (open) text += open.medial ? compose(open) : open.initial;
    open = null;
  };
  letters.forEach((letter, index) => {
    if (isVowel(letter)) {
      if (open && !open.medial) open.medial = letter;
      else {
        close();
        text += letter;
      }
      return;
    }
    const startsNext = index + 1 < letters.length && isVowel(letters[index + 1]);
    if (!startsNext && open?.medial && !open.final && !NO_FINAL.includes(letter)) open.final = letter;
    else {
      close();
      open = { initial: letter };
    }
  });
  close();
  return text;
}

// Only words written the way they sound, short enough to build.
export function canDictate(word) {
  const { length } = lettersOf(word);
  return length >= MIN_LETTERS && length <= MAX_LETTERS && pronounce(word).output === word;
}

// Wrong letters to offer. One that would only spell another word with the same sound is left out.
export function wrongLetters(word) {
  const letters = lettersOf(word);
  const near = [...new Set(letters.flatMap((letter) => [...(NEAR[letter] ?? '')]))].filter((letter) => !letters.includes(letter));
  return near.filter((letter) =>
    letters.every((old, index) => {
      if (isVowel(old) !== isVowel(letter)) return true;
      const other = assemble(letters.with(index, letter));
      return ![...other].every(isHangulSyllable) || pronounce(other).output !== word;
    }),
  );
}
