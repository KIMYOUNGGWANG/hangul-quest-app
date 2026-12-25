// Questions for Numbers. Each item is { kind, text, reading, slips, near, why }:
// `slips` are wrong readings of the same number, `near` are other numbers written and read correctly.
import { SINO_MAX, native, nativeBefore, sino } from '../engine/numbers.js';

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const pairs = (left, right) => left.flatMap((a) => right.map((b) => [a, b]));

const price = {
  label: 'Price',
  values: [
    500, 800, 1000, 1500, 2000, 2500, 3000, 3500, 4500, 5500, 6800, 7000, 8900, 9900, 10_000, 12_500, 15_000, 18_000, 23_000, 35_000, 47_000, 59_000, 86_000,
    100_000, 120_000, 250_000, 360_000, 1_000_000, 1_500_000,
  ],
  text: (won) => `₩${won.toLocaleString('en-US')}`,
  reading: (won) => `${sino(won)} 원`,
  slips: () => [],
  near(won) {
    const top = 10 ** (String(won).length - 1);
    const rest = won % top;
    return [won * 10, won * 100, won / 10, won / 100, won - rest + rest / 10].filter((other) => Number.isInteger(other) && other >= 50 && other <= SINO_MAX && other !== won);
  },
  why(won) {
    if (won < 10_000) return 'Prices use Sino-Korean numbers: 일, 이, 삼.';
    const low = won % 10_000;
    const split = `${Math.floor(won / 10_000)}만${low > 0 ? ` + ${low.toLocaleString('en-US')}` : ''}`;
    return `Prices use Sino-Korean numbers (일, 이, 삼), grouped by 만 (10,000). This one is ${split}.`;
  },
};

const time = {
  label: 'Time',
  values: pairs(range(1, 12), [0, 5, 10, 15, 20, 30, 40, 45, 50]),
  text: ([hour, minute]) => `${hour}:${String(minute).padStart(2, '0')}`,
  reading: ([hour, minute]) => clock(nativeBefore(hour), minute && sino(minute)),
  slips: ([hour, minute]) => [
    clock(sino(hour), minute && sino(minute)),
    clock(native(hour), minute && sino(minute)),
    clock(nativeBefore(hour), minute && nativeBefore(minute)),
  ],
  near: ([hour, minute]) => [
    [(hour % 12) + 1, minute],
    [((hour + 10) % 12) + 1, minute],
    [hour, (minute + 10) % 60],
    [hour, (minute + 25) % 60],
  ],
  why: () => 'Hours use native numbers: 한, 두, 세. Minutes use Sino-Korean ones: 일, 이, 삼.',
};
const clock = (hour, minute) => `${hour} 시${minute ? ` ${minute} 분` : ''}`;

// Counts stop at 9, because larger ones are also said with Sino-Korean numbers (이십 명).
const count = {
  label: 'How many',
  values: pairs([['사과', '개'], ['가방', '개'], ['친구', '명'], ['학생', '명'], ['고양이', '마리'], ['새', '마리'], ['커피', '잔'], ['맥주', '병']], range(1, 9)),
  text: ([[noun, counter], number]) => `${noun} ${number}${counter}`,
  reading: ([[noun, counter], number]) => `${noun} ${nativeBefore(number)} ${counter}`,
  slips: ([[noun, counter], number]) => [`${noun} ${sino(number)} ${counter}`, `${noun} ${native(number)} ${counter}`],
  near: ([thing, number]) =>
    [number - 3, number - 2, number - 1, number + 1, number + 2, number + 3].filter((other) => other >= 1 && other <= 9).map((other) => [thing, other]),
  why: ([[, counter], number]) => `Counting uses native numbers (하나, 둘, 셋) before ${counter}.${number <= 4 ? ` ${native(number)} becomes ${nativeBefore(number)}.` : ''}`,
};

const age = {
  label: 'Age',
  values: [1, 3, 5, 8, 10, 13, 17, 19, 20, 21, 24, 28, 30, 35, 42, 56, 64, 70, 83, 99],
  text: (years) => `${years}살`,
  reading: (years) => `${nativeBefore(years)} 살`,
  slips: (years) => [`${sino(years)} 살`, `${native(years)} 살`],
  near: (years) => [years - 10, years - 2, years - 1, years + 1, years + 2, years + 10].filter((other) => other >= 1 && other <= 99),
  why: (years) => `Ages with 살 use native numbers (하나, 둘, 셋).${native(years) === nativeBefore(years) ? '' : ` ${native(years)} becomes ${nativeBefore(years)}.`}`,
};

const MONTH_NAMES = { 6: '유월', 10: '시월' };
const monthName = (month) => MONTH_NAMES[month] ?? `${sino(month)}월`;
const date = {
  label: 'Date',
  values: pairs(range(1, 12), [1, 3, 5, 8, 10, 14, 15, 20, 22, 25]),
  text: ([month, day]) => `${month}월 ${day}일`,
  reading: ([month, day]) => `${monthName(month)} ${sino(day)}일`,
  slips: ([month, day]) => [
    `${sino(month)}월 ${sino(day)}일`,
    `${nativeBefore(month)} 월 ${sino(day)}일`,
    `${monthName(month)} ${nativeBefore(day)} 일`,
  ],
  near: ([month, day]) => [
    [(month % 12) + 1, day],
    [((month + 10) % 12) + 1, day],
    [month, day + 1],
    [month, day > 10 ? day - 10 : day + 10],
  ],
  why: ([month]) => `Dates use Sino-Korean numbers (일, 이, 삼).${month in MONTH_NAMES ? ` ${sino(month)} loses its last sound before 월: ${MONTH_NAMES[month]}.` : ''}`,
};

export const KINDS = { price, time, count, age, date };

export const NUMBER_ITEMS = Object.entries(KINDS).flatMap(([id, kind]) =>
  kind.values.map((value) => {
    const reading = kind.reading(value);
    return {
      kind: id,
      text: kind.text(value),
      reading,
      slips: [...new Set(kind.slips(value))].filter((slip) => slip !== reading),
      near: kind.near(value).map((other) => ({ text: kind.text(other), reading: kind.reading(other) })),
      why: kind.why(value),
    };
  }),
);
