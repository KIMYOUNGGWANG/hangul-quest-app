// When a missed question comes back. Days are local calendar days written as 'YYYY-MM-DD', which also sort as text.

// Days until the next try, by how many reviews in a row were right. One more right answer after the last gap clears it.
const GAPS = [1, 3, 7];

export function dayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function toDate(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(key, days) {
  const date = toDate(key);
  date.setDate(date.getDate() + days);
  return dayKey(date);
}

// Rounded, because a day with a clock change is 23 or 25 hours long.
export const daysBetween = (from, to) => Math.round((toDate(to) - toDate(from)) / 86_400_000);

const entry = (step, today) => ({ step, due: addDays(today, GAPS[step]) });

export const missed = (today) => entry(0, today);

// The next entry after a right answer, or null when the question is learned.
export const recalled = ({ step }, today) => (step + 1 < GAPS.length ? entry(step + 1, today) : null);

export const isEntry = (value) =>
  value !== null &&
  typeof value === 'object' &&
  Number.isInteger(value.step) &&
  value.step >= 0 &&
  value.step < GAPS.length &&
  typeof value.due === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value.due) &&
  addDays(value.due, 0) === value.due;

// Keys that are due, longest overdue first.
export const dueKeys = (review, today) =>
  Object.keys(review)
    .filter((key) => review[key].due <= today)
    .sort((a, b) => review[a].due.localeCompare(review[b].due));

export const nextDue = (review) => Object.values(review).map(({ due }) => due).sort()[0] ?? null;
