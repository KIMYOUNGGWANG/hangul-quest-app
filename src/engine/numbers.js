// Korean has two sets of numbers: Sino-Korean (일, 이, 삼) and native (하나, 둘, 셋).

const DIGITS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const PLACES = ['', '십', '백', '천'];
const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const ONES = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
const SHORT_ONES = ['', '한', '두', '세', '네', ...ONES.slice(5)];

// Up to 9,999. A one is not said before 십, 백 or 천.
function group(number) {
  return [...String(number)]
    .map((char, index, all) => {
      const digit = Number(char);
      const place = PLACES[all.length - 1 - index];
      if (digit === 0) return '';
      return (digit === 1 && place ? '' : DIGITS[digit]) + place;
    })
    .join('');
}

export const SINO_MAX = 99_999_999;

// Sino-Korean, 0 to SINO_MAX. Large numbers are split at 만 (10,000), and 10,000 itself is just 만.
export function sino(number) {
  if (number === 0) return '영';
  const high = Math.floor(number / 10_000);
  const low = number % 10_000;
  const head = high === 0 ? '' : `${high === 1 ? '' : group(high)}만`;
  return [head, low > 0 && group(low)].filter(Boolean).join(' ');
}

// Native, 1 to 99, as said on its own: 하나, 스물.
export const native = (number) => TENS[Math.floor(number / 10)] + ONES[number % 10];

// Native, 1 to 99, as said right before a counter: 한 개, 스무 살.
export const nativeBefore = (number) => (number === 20 ? '스무' : TENS[Math.floor(number / 10)] + SHORT_ONES[number % 10]);
