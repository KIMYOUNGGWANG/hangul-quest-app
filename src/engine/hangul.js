// Syllable = 0xAC00 + (initial * 21 + medial) * 28 + final

const BASE = 0xac00;
const LAST = 0xd7a3;

const INITIALS = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const MEDIALS = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
const FINALS = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

export function isHangulSyllable(ch) {
  if (typeof ch !== 'string' || ch.length === 0) return false;
  const code = ch.charCodeAt(0);
  return code >= BASE && code <= LAST;
}

export function decompose(ch) {
  if (!isHangulSyllable(ch)) return null;
  const offset = ch.charCodeAt(0) - BASE;
  return {
    initial: INITIALS[Math.floor(offset / (21 * 28))],
    medial: MEDIALS[Math.floor((offset % (21 * 28)) / 28)],
    final: FINALS[offset % 28],
  };
}

export function compose({ initial, medial, final = '' }) {
  const i = INITIALS.indexOf(initial);
  const m = MEDIALS.indexOf(medial);
  const f = FINALS.indexOf(final);
  if (i < 0 || m < 0 || f < 0) throw new Error(`Cannot compose ${initial}+${medial}+${final}`);
  return String.fromCharCode(BASE + (i * 21 + m) * 28 + f);
}

// 숫자로 끝나면 한자어 수로 읽은 끝소리를 돌려준다: 3(삼) → ㅁ, 10(십) → ㅂ, 100(백) → ㄱ.
const DIGIT_FINALS = ['ㅇ', 'ㄹ', '', 'ㅁ', '', '', 'ㄱ', 'ㄹ', 'ㄹ', ''];

function numberFinal(digits) {
  const zeros = digits.length - digits.replace(/0+$/, '').length;
  if (zeros === 0) return DIGIT_FINALS[Number(digits.at(-1))];
  if (zeros === digits.length) return 'ㅇ'; // 0은 '영'
  if (zeros === 1) return 'ㅂ'; // 십
  if (zeros === 2) return 'ㄱ'; // 백
  if (zeros < 8) return 'ㄴ'; // 천, 만
  if (zeros < 12) return 'ㄱ'; // 억
  return ''; // 조
}

export function lastFinal(word) {
  for (let k = word.length - 1; k >= 0; k--) {
    if (isHangulSyllable(word[k])) return decompose(word[k]).final;
    if (/[0-9]/.test(word[k])) return numberFinal(word.slice(0, k + 1).match(/[0-9,]+$/)[0].replace(/,/g, ''));
  }
  return '';
}

export function hasBatchim(word) {
  return lastFinal(word) !== '';
}
