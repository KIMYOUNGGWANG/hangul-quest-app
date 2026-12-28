import { pronounce } from './pronounce.js';

// How a sentence is really said. `changed` is false when it sounds the way it is written, and then nothing extra is shown.
export function saidAs(text) {
  const { output, rules } = pronounce(text);
  const ids = [...new Set(rules.map((rule) => rule.id))];
  return { said: output, rules: ids, changed: output !== text };
}

// One round of a set: the lines marked "practice again" last time come first, then the rest in their own order.
export function roundOf(lines, again = []) {
  const back = lines.filter((line) => again.includes(line.ko));
  return [...back, ...lines.filter((line) => !back.includes(line))];
}

// The self-rated result of a round: how many lines sounded close, and which to bring back.
export function tally(marks) {
  return { close: marks.filter(({ close }) => close).length, again: marks.filter(({ close }) => !close).map(({ ko }) => ko) };
}
