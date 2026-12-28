import { STEPS } from '../data/letters.js';
import { describe, strokesFor } from '../engine/strokes.js';
import { h } from './shared/dom.js';
import { strokeChart } from './shared/stroke-art.js';

const TITLE = 'Stroke order';

// Every letter that has stroke data, grouped by the Learn Hangul step it belongs to.
export function mount(main) {
  const groups = STEPS.map((step) => ({ step, letters: step.items.map((item) => item.text).filter((text) => strokesFor(text)) })).filter(({ letters }) => letters.length > 0);
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, TITLE), h('p', { class: 'lede' }, 'How each letter is written. The number marks where a stroke starts and the arrow shows where it ends.')),
      groups.map(({ step, letters }) =>
        h(
          'section',
          { class: 'stack' },
          h('h2', { class: 'section-title' }, step.title),
          h(
            'ul',
            { class: 'stroke-grid' },
            letters.map((letter) =>
              h(
                'li',
                { class: 'stroke-card' },
                h('div', { class: 'stroke-card__box' }, strokeChart(letter, strokesFor(letter).strokes, Math.max(0.5, strokesFor(letter).scale))),
                h('p', { class: 'stroke-card__name', lang: 'ko' }, letter),
                h('ol', { class: 'stroke-card__steps' }, strokesFor(letter).strokes.map((stroke) => h('li', {}, describe(stroke)))),
              ),
            ),
          ),
        ),
      ),
    ),
  );
  return { title: TITLE };
}
