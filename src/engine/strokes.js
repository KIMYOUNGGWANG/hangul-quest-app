import { DOUBLES, STROKES, UNDER } from '../data/strokes.js';
import { decompose, isHangulSyllable } from './hangul.js';

// Tells whether a line someone drew is the stroke that was asked for. Points are [x, y] in the letter's 100 by 100 box.
// Writing with a finger is rough, so only four things count: where the line starts, where it ends,
// that it runs the right way along the whole stroke, and that it does not wander far from it.
export const TOLERANCE = { ends: 22, along: 22, away: 30, step: 10, longest: 2.6, shortest: 0.6, grain: 3 };

const dist = ([ax, ay], [bx, by]) => Math.hypot(ax - bx, ay - by);
export const lengthOf = (line) => line.slice(1).reduce((sum, point, index) => sum + dist(line[index], point), 0);

// Points spaced evenly along a line, its first and last included.
export function spaced(line, step) {
  const total = lengthOf(line);
  const count = Math.max(1, Math.round(total / step));
  const out = [line[0]];
  let at = 0;
  let walked = 0;
  for (let k = 1; k < count; k += 1) {
    const target = (total * k) / count;
    while (at < line.length - 2 && walked + dist(line[at], line[at + 1]) < target) {
      walked += dist(line[at], line[at + 1]);
      at += 1;
    }
    const span = dist(line[at], line[at + 1]) || 1;
    const part = (target - walked) / span;
    out.push([line[at][0] + (line[at + 1][0] - line[at][0]) * part, line[at][1] + (line[at + 1][1] - line[at][1]) * part]);
  }
  out.push(line.at(-1));
  return out;
}

function toSegment(point, a, b) {
  const span = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
  const part = span === 0 ? 0 : Math.max(0, Math.min(1, ((point[0] - a[0]) * (b[0] - a[0]) + (point[1] - a[1]) * (b[1] - a[1])) / span));
  return dist(point, [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part]);
}
const toLine = (point, line) => Math.min(...line.slice(1).map((end, index) => toSegment(point, line[index], end)));

// A touch screen reports a trembling line: many points a hair apart. Left in, the tremble would count as length,
// so points closer than `grain` to the last one kept are dropped. The last point always stays.
function thin(line, grain) {
  const kept = [line[0]];
  for (const point of line.slice(1, -1)) if (dist(point, kept.at(-1)) >= grain) kept.push(point);
  kept.push(line.at(-1));
  return kept;
}

// A circle ends where it starts. A short tick does too, nearly, so the number of points tells them apart.
const isLoop = (stroke) => stroke.length > 4 && dist(stroke[0], stroke.at(-1)) < 12;

// { ok } or { ok: false, why } with why one of: short, start, backwards, end, shape.
export function judge(raw, stroke, tolerance = TOLERANCE) {
  const fail = (why) => ({ ok: false, why });
  if (!Array.isArray(raw) || raw.length < 2) return fail('short');
  const drawn = thin(raw, tolerance.grain);
  const wanted = lengthOf(stroke);
  const got = lengthOf(drawn);
  if (got < wanted * tolerance.shortest) return fail('short');

  const [first, last] = [drawn[0], drawn.at(-1)];
  const closed = isLoop(stroke);
  if (dist(first, stroke[0]) > tolerance.ends) return fail(!closed && dist(first, stroke.at(-1)) <= tolerance.ends && dist(last, stroke[0]) <= tolerance.ends ? 'backwards' : 'start');

  // A short tick starts and ends inside the same circle, so its direction is checked by itself.
  const along = (last[0] - first[0]) * (stroke.at(-1)[0] - stroke[0][0]) + (last[1] - first[1]) * (stroke.at(-1)[1] - stroke[0][1]);
  if (!closed && along <= 0) return fail('backwards');

  // Walking the stroke from its start, each part must be met by the drawn line in the same order.
  let from = 0;
  for (const mark of spaced(stroke, tolerance.step)) {
    const found = drawn.findIndex((point, index) => index >= from && dist(point, mark) <= tolerance.along);
    if (found < 0) return fail(dist(last, stroke.at(-1)) > tolerance.ends ? 'end' : closed ? 'backwards' : 'shape');
    from = found;
  }
  if (dist(last, stroke.at(-1)) > tolerance.ends) return fail('end');
  if (got > wanted * tolerance.longest || drawn.some((point) => toLine(point, stroke) > tolerance.away)) return fail('shape');
  return { ok: true };
}

// In words, for a screen reader and for the hint under the box: "down, then right".
export function describe(stroke) {
  if (isLoop(stroke)) return 'a circle: from the top, round to the left and back up';
  const turns = [];
  for (let i = 1; i < stroke.length; i += 1) {
    const [dx, dy] = [stroke[i][0] - stroke[i - 1][0], stroke[i][1] - stroke[i - 1][1]];
    const slanted = Math.min(Math.abs(dx), Math.abs(dy)) > Math.max(Math.abs(dx), Math.abs(dy)) * 0.4;
    const way = slanted ? `down to the ${dx < 0 ? 'left' : 'right'}` : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'left to right' : 'right to left') : dy > 0 ? 'top to bottom' : 'bottom to top';
    if (turns.at(-1) !== way) turns.push(way);
  }
  return turns.join(', then ');
}

// Puts a letter's strokes into a smaller box [x, y, width, height] of the 100 by 100 square.
const into = (strokes, [x, y, w, h]) => strokes.map((stroke) => stroke.map(([px, py]) => [x + (px * w) / 100, y + (py * h) / 100]));

// One letter: a basic one from the data, or a double one made of two halves.
function letter(text) {
  if (text in STROKES) return STROKES[text];
  const single = DOUBLES[text];
  return single ? [...into(STROKES[single], [0, 0, 54, 100]), ...into(STROKES[single], [46, 0, 54, 100])] : null;
}

// Where the parts of a syllable block go: [first consonant, vowel, final consonant].
const LAYOUT = {
  side: [[0, 10, 62, 80], [45, 0, 55, 100]],
  sideFinal: [[0, 0, 62, 60], [45, -2, 55, 62], [15, 52, 70, 50]],
  under: [[15, 0, 70, 48], [0, 30, 100, 70]],
  underFinal: [[20, 0, 60, 38], [0, 22, 100, 45], [20, 56, 60, 44]],
};

// The strokes of a letter or of a whole syllable block, in writing order, with how much smaller than a lone
// letter its smallest part is drawn. null for anything there is no stroke data for.
export function strokesFor(text) {
  if (!isHangulSyllable(text)) {
    const strokes = letter(text);
    return strokes && { strokes, scale: text in DOUBLES ? 0.54 : 1 };
  }
  const { initial, medial, final } = decompose(text);
  const parts = [initial, medial, final].filter(Boolean).map(letter);
  if (parts.some((part) => !part)) return null;
  const boxes = LAYOUT[(UNDER.has(medial) ? 'under' : 'side') + (final ? 'Final' : '')];
  const scales = parts.map((_, index) => Math.min(boxes[index][2], boxes[index][3]) / 100 * ([initial, medial, final].filter(Boolean)[index] in DOUBLES ? 0.54 : 1));
  return { strokes: parts.flatMap((part, index) => into(part, boxes[index])), scale: Math.min(...scales) };
}

// A small letter needs a finer judge, but a finger is no finer, so the judge never tightens past a little over half.
export function toleranceFor(scale) {
  const by = Math.max(0.55, Math.min(1, scale));
  return { ...TOLERANCE, ends: TOLERANCE.ends * by, along: TOLERANCE.along * by, away: TOLERANCE.away * by, step: TOLERANCE.step * by, grain: TOLERANCE.grain * by };
}
