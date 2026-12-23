// Revised Romanization of single letters and single syllables, for people who cannot read Hangul yet.
import { decompose } from './hangul.js';

export const INITIAL_SOUNDS = {
  'ㄱ': 'g', 'ㄲ': 'kk', 'ㄴ': 'n', 'ㄷ': 'd', 'ㄸ': 'tt', 'ㄹ': 'r', 'ㅁ': 'm', 'ㅂ': 'b', 'ㅃ': 'pp', 'ㅅ': 's',
  'ㅆ': 'ss', 'ㅇ': '', 'ㅈ': 'j', 'ㅉ': 'jj', 'ㅊ': 'ch', 'ㅋ': 'k', 'ㅌ': 't', 'ㅍ': 'p', 'ㅎ': 'h',
};

export const VOWEL_SOUNDS = {
  'ㅏ': 'a', 'ㅐ': 'ae', 'ㅑ': 'ya', 'ㅒ': 'yae', 'ㅓ': 'eo', 'ㅔ': 'e', 'ㅕ': 'yeo', 'ㅖ': 'ye', 'ㅗ': 'o', 'ㅘ': 'wa', 'ㅙ': 'wae',
  'ㅚ': 'oe', 'ㅛ': 'yo', 'ㅜ': 'u', 'ㅝ': 'wo', 'ㅞ': 'we', 'ㅟ': 'wi', 'ㅠ': 'yu', 'ㅡ': 'eu', 'ㅢ': 'ui', 'ㅣ': 'i',
};

// Single final consonants only: however they are written, they come out as one of seven sounds.
export const FINAL_SOUNDS = {
  'ㄱ': 'k', 'ㄲ': 'k', 'ㅋ': 'k', 'ㄴ': 'n', 'ㄷ': 't', 'ㅅ': 't', 'ㅆ': 't', 'ㅈ': 't', 'ㅊ': 't', 'ㅌ': 't', 'ㅎ': 't',
  'ㄹ': 'l', 'ㅁ': 'm', 'ㅂ': 'p', 'ㅍ': 'p', 'ㅇ': 'ng',
};

const SILENT = 'silent';

export function soundOf(text) {
  const parts = decompose(text);
  if (!parts) return VOWEL_SOUNDS[text] ?? (INITIAL_SOUNDS[text] || SILENT);
  return INITIAL_SOUNDS[parts.initial] + VOWEL_SOUNDS[parts.medial] + (parts.final && FINAL_SOUNDS[parts.final]);
}

// 옷 → "ㅇ (silent) + ㅗ (o) + ㅅ (t)"
export function breakdown(syllable) {
  const { initial, medial, final } = decompose(syllable);
  const parts = [
    [initial, INITIAL_SOUNDS[initial] || SILENT],
    [medial, VOWEL_SOUNDS[medial]],
  ];
  if (final) parts.push([final, FINAL_SOUNDS[final]]);
  return parts.map(([letter, sound]) => `${letter} (${sound})`).join(' + ');
}
