import { h } from './dom.js';
import { mountGame, promptSize } from './game.js';
import { withMatches } from './match.js';
import { listenControl, voiceNote } from './speech.js';

// The prompt of a Listen question. The Korean stays hidden until `show`, or appears at once on a device that cannot speak it.
// `rate` is the speed. `onNoVoice` replaces showing the Korean on such a device, for when that would give the answer away.
export function heard(text, { rate, onNoVoice } = {}) {
  const slot = h('span', { class: 'slot' }, '?');
  const show = () => {
    slot.textContent = text;
    slot.setAttribute('data-filled', '');
  };
  return {
    show,
    prompt: [
      h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(text.length) }, slot),
      listenControl(() => text, { autoplay: true, rate, onNoVoice: onNoVoice ?? show }),
    ],
  };
}

function chooser(main, { info, lede, modes, meter }) {
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, info.title), h('p', { class: 'lede' }, lede)),
      meter && h('section', { class: 'panel', 'aria-label': 'Your progress' }, meter()),
      h(
        'ul',
        { class: 'card-list' },
        Object.entries(modes).map(([mode, { title, sample, blurb }]) =>
          h(
            'li',
            {},
            h(
              'a',
              { class: 'tile', href: `${info.href}/${mode}` },
              h('span', { class: 'tile__sample', lang: 'ko', 'aria-hidden': 'true' }, sample),
              h('h2', { class: 'tile__title' }, title),
              h('p', { class: 'tile__blurb' }, blurb),
            ),
          ),
        ),
      ),
      voiceNote(),
    ),
  );
  return { title: info.title };
}

function play(main, mode, game) {
  const { info, modes, draw, question, tally } = game;
  const other = mode === 'read' ? 'listen' : 'read';
  const title = `${info.title}: ${modes[mode].title}`;
  const mounted = mountGame(main, {
    gameId: info.id,
    heading: title,
    lede: modes[mode].lede,
    unit: (total) => `of ${total} correct`,
    tally,
    exits: [
      { href: `${info.href}/${other}`, label: `Switch to ${modes[other].title}` },
      { href: '#/', label: 'Home' },
    ],
    createRound() {
      const deck = draw();
      const round = {
        total: deck.length,
        next() {
          const item = deck.shift();
          return item ? question(item, mode) : null;
        },
      };
      // Matching shows the Korean, which would give a Listen question away.
      return mode === 'read' && game.matches ? withMatches(round) : round;
    },
  });
  return { title, back: { href: info.href, label: info.title }, ...mounted };
}

// A game played by reading or by listening: a screen to choose, then a round. The game supplies
// { info, lede, modes: { read, listen }, draw() -> items of one round, question(item, mode) },
// `matches: true` to mix in matching questions when reading,
// and to show lasting progress, meter() -> a node for the first screen and tally() -> a line for the summary.
export const mountReadListen = (main, mode, game) => (mode ? play(main, mode, game) : chooser(main, game));
