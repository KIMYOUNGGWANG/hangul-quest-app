const SVG = 'http://www.w3.org/2000/svg';

// One icon set: 24px grid, 2px round strokes (the stroke itself is set by `.icon` in styles.css).
const SHAPES = {
  'arrow-left': [['path', { d: 'M19 12H5m6 6-6-6 6-6' }]],
  check: [['path', { d: 'm5 12.5 4.5 4.5L19 7.5' }]],
  x: [['path', { d: 'm6.5 6.5 11 11m0-11-11 11' }]],
  bolt: [['path', { d: 'M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z' }]],
  flame: [['path', { d: 'M12 2.5c.6 3.4 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.2 1-3.6 2.2-4.8.2 1.6 1 2.4 1.9 2.6C10 8.4 10.7 5 12 2.5Z' }]],
  repeat: [['path', { d: 'M4.5 11.5a7.5 7.5 0 0 1 13.3-4L20 9.5m0-5v5h-5m4.5 3a7.5 7.5 0 0 1-13.3 4L4 14.5m0 5v-5h5' }]],
  speaker: [
    ['path', { d: 'M4 9.5v5h3.5l4.5 4v-13l-4.5 4H4Z' }],
    ['path', { d: 'M15.5 9a4.2 4.2 0 0 1 0 6m2.5-8.5a8 8 0 0 1 0 11' }],
  ],
  info: [
    ['circle', { cx: 12, cy: 12, r: 9 }],
    ['path', { d: 'M12 11v5.5m0-9v.1' }],
  ],
  lock: [
    ['rect', { x: 5.5, y: 10.5, width: 13, height: 9.5, rx: 2 }],
    ['path', { d: 'M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5' }],
  ],
};

function draw(parent, shapes) {
  for (const [tag, attributes] of shapes) {
    const node = document.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent.append(node);
  }
  return parent;
}

function canvas(viewBox, className) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  return svg;
}

export const icon = (name) => draw(canvas('0 0 24 24', 'icon'), SHAPES[name]);

// The letter ㅎ (for 한글) on a rounded square. The same drawing is the favicon in index.html.
export const brandMark = () =>
  draw(canvas('0 0 32 32', 'brand__mark'), [
    ['rect', { width: 32, height: 32, rx: 8 }],
    ['path', { d: 'M12.5 8h7M8 12.5h16' }],
    ['circle', { cx: 16, cy: 20.5, r: 4.5 }],
  ]);
