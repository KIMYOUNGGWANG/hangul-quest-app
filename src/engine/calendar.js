import { addDays, daysBetween } from './review.js';

const START = '2026-01-01';
const MONDAY = '2026-01-05';
export const KEEP_DAYS = 84;

// The item for a day. Each day moves one on, and the list starts over at the end.
export function itemOfDay(items, day) {
  const index = daysBetween(START, day) % items.length;
  return items[(index + items.length) % items.length];
}

// The Monday of the week a day is in.
const weekStart = (day) => addDays(day, -(((daysBetween(MONDAY, day) % 7) + 7) % 7));

// The last `weeks` weeks, oldest first, each with seven days from Monday. A day after today has no count.
export function calendarWeeks(days, today, weeks) {
  const first = addDays(weekStart(today), -7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = addDays(first, week * 7 + weekday);
      return { day, count: day > today ? null : (days[day] ?? 0) };
    }),
  );
}

// Weeks in a row with at least one day of practice. This week counts once it has one, and does not break the row before that.
export function weeksInRow(days, today) {
  const practiced = new Set(Object.keys(days).map(weekStart));
  let week = weekStart(today);
  if (!practiced.has(week)) week = addDays(week, -7);
  let row = 0;
  while (practiced.has(week)) {
    row += 1;
    week = addDays(week, -7);
  }
  return row;
}

// Only recent days are kept, so the progress code stays short.
export const recentDays = (days, today) => Object.fromEntries(Object.entries(days).filter(([day]) => day <= today && daysBetween(day, today) < KEEP_DAYS));
