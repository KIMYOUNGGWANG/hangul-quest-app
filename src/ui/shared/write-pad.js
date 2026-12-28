import { describe, judge, toleranceFor } from '../../engine/strokes.js';
import { h } from './dom.js';
import { sfx } from './sfx.js';
import { pathOf, svg } from './stroke-art.js';

const HELP_AFTER = 3;
const WHY = {
  short: 'Draw the whole stroke in one go.',
  start: 'Start at the dot.',
  backwards: 'The other way: start at the dot and follow the arrow.',
  end: 'Keep going to the end of the stroke.',
  shape: 'Stay closer to the line.',
};

const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function arrowHead(stroke, size = 8) {
  const [end, before] = [stroke.at(-1), stroke.at(-2)];
  const angle = Math.atan2(end[1] - before[1], end[0] - before[0]);
  const wing = (turn) => `${(end[0] - size * Math.cos(angle + turn)).toFixed(1)} ${(end[1] - size * Math.sin(angle + turn)).toFixed(1)}`;
  return svg('path', { class: 'pad__arrow', d: `M${wing(0.5)} L${end[0]} ${end[1]} L${wing(-0.5)}` });
}

// A box to write one letter in, stroke by stroke, with a finger, a pen or the mouse.
// `guide` shows the whole letter faintly; without it only the start of the next stroke shows, until a stroke is missed a few times.
// onDone(misses) runs when the last stroke is written.
export function writePad(letter, { strokes, scale }, { guide, onDone }) {
  const tolerance = toleranceFor(scale);
  // Smaller letters get thinner lines and smaller dots, so the parts of a syllable do not run together.
  const thin = Math.max(0.6, scale);
  const ghost = svg('g', { class: 'pad__ghost' }, guide && strokes.map((stroke) => svg('path', { d: pathOf(stroke) })));
  const done = svg('g', { class: 'pad__done' });
  const next = svg('g', { class: 'pad__next' });
  const drawn = svg('polyline', { class: 'pad__drawn', points: '' });
  const box = svg(
    'svg',
    { class: 'pad__box', viewBox: '0 0 100 100', role: 'img', 'aria-label': `Writing box for ${letter}`, style: `--thin: ${thin}` },
    svg('path', { class: 'pad__rule', d: 'M50 4 V96 M4 50 H96' }),
    ghost,
    done,
    next,
    drawn,
  );
  const status = h('p', { class: 'pad__status', role: 'status' });
  const node = h('div', { class: 'pad' }, box, status);

  let at = 0;
  let misses = 0;
  let missedHere = 0;
  let points = null;
  let finished = false;

  function showNext() {
    const stroke = strokes[at];
    const help = guide || missedHere >= HELP_AFTER;
    const trip = !still() && help && svg('circle', { class: 'pad__runner', r: 4.5 * thin }, svg('animateMotion', { path: pathOf(stroke), dur: '1.1s', repeatCount: '2', fill: 'freeze' }));
    next.replaceChildren(
      ...[help && svg('path', { class: 'pad__path', d: pathOf(stroke) }), help && arrowHead(stroke, 8 * thin), svg('circle', { class: 'pad__start', cx: stroke[0][0], cy: stroke[0][1], r: 5.5 * thin }), trip].filter(Boolean),
    );
    status.textContent = `${letter}, stroke ${at + 1} of ${strokes.length}: ${describe(stroke)}.`;
  }

  const spot = (event) => {
    const rect = box.getBoundingClientRect();
    return [((event.clientX - rect.left) / rect.width) * 100, ((event.clientY - rect.top) / rect.height) * 100];
  };

  function down(event) {
    if (finished || points || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault();
    // Capture keeps the stroke going when the finger slides out of the box. A browser that refuses it still draws inside the box.
    try {
      box.setPointerCapture?.(event.pointerId);
    } catch {
      // Nothing to do: the stroke simply ends at the edge.
    }
    points = [spot(event)];
    drawn.removeAttribute('data-wrong');
    drawn.setAttribute('points', points[0].join(','));
  }

  function move(event) {
    if (!points) return;
    points.push(spot(event));
    drawn.setAttribute('points', points.map((point) => point.map((value) => value.toFixed(1)).join(',')).join(' '));
  }

  function up() {
    if (!points) return;
    const line = points;
    points = null;
    const result = judge(line, strokes[at], tolerance);
    if (!result.ok) {
      misses += 1;
      missedHere += 1;
      drawn.setAttribute('data-wrong', '');
      showNext();
      status.textContent = `${WHY[result.why]} ${status.textContent}`;
      return;
    }
    drawn.setAttribute('points', '');
    done.append(svg('path', { d: pathOf(strokes[at]) }));
    sfx.pair();
    at += 1;
    missedHere = 0;
    if (at < strokes.length) {
      showNext();
      return;
    }
    finished = true;
    next.replaceChildren();
    ghost.replaceChildren();
    node.setAttribute('data-done', '');
    status.textContent = `${letter} is written.`;
    onDone(misses);
  }

  box.addEventListener('pointerdown', down);
  box.addEventListener('pointermove', move);
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', () => {
    points = null;
    drawn.setAttribute('points', '');
  });
  showNext();
  return { node };
}
