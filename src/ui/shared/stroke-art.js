// Draws a letter's strokes as SVG. SVG nodes need their own namespace, so they are not made with h().
const NS = 'http://www.w3.org/2000/svg';

export function svg(tag, props, ...children) {
  const node = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(props ?? {})) if (value != null && value !== false) node.setAttribute(name, value);
  node.append(...children.flat(Infinity).filter((child) => child != null && child !== false));
  return node;
}

export const pathOf = (stroke) => stroke.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');

// A small arrowhead at the end of a stroke, pointing the way the pen was going.
function arrowHead(stroke, size) {
  const [end, before] = [stroke.at(-1), stroke.at(-2)];
  const angle = Math.atan2(end[1] - before[1], end[0] - before[0]);
  const wing = (turn) => `${(end[0] - size * Math.cos(angle + turn)).toFixed(1)} ${(end[1] - size * Math.sin(angle + turn)).toFixed(1)}`;
  return svg('path', { class: 'stroke-art__head', d: `M${wing(0.5)} L${end[0]} ${end[1]} L${wing(-0.5)}` });
}

// Where a stroke's number goes: at its start, or a little way along it when another stroke starts at the same place.
function numberSpots(strokes, size) {
  const spots = [];
  for (const stroke of strokes) {
    let [x, y] = stroke[0];
    if (spots.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 12 * size)) {
      const [nx, ny] = stroke[1];
      const span = Math.hypot(nx - x, ny - y) || 1;
      [x, y] = [x + ((nx - x) / span) * 15 * size, y + ((ny - y) / span) * 15 * size];
    }
    spots.push([x, y]);
  }
  return spots;
}

// Every stroke of a letter with its number at the start and an arrow at the end.
export function strokeChart(letter, strokes, size = 1) {
  const spots = numberSpots(strokes, size);
  return svg(
    'svg',
    { class: 'stroke-art', viewBox: '0 0 100 100', style: `--thin: ${size}`, role: 'img', 'aria-label': `${letter}: ${strokes.length} ${strokes.length === 1 ? 'stroke' : 'strokes'}` },
    strokes.map((stroke, index) =>
      svg(
        'g',
        { class: 'stroke-art__stroke', 'data-n': (index % 4) + 1 },
        svg('path', { class: 'stroke-art__line', d: pathOf(stroke) }),
        arrowHead(stroke, 7 * size),
        svg('circle', { class: 'stroke-art__dot', cx: spots[index][0], cy: spots[index][1], r: 6.5 * size }),
        svg('text', { class: 'stroke-art__num', x: spots[index][0], y: spots[index][1] + 3.2 * size, 'text-anchor': 'middle', 'font-size': 9 * size }, String(index + 1)),
      ),
    ),
  );
}
