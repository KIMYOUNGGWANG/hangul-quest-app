import { h } from './dom.js';
import { mountGame } from './game.js';
import { ROUND_SIZE } from './games.js';
import { koreanVoice } from './speech.js';

function noVoice(main, title) {
  const heading = h('h1', { tabindex: '-1' }, title);
  main.replaceChildren(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, heading, h('p', { class: 'lede' }, 'This game needs a Korean voice, and this device does not have one.')),
      h(
        'section',
        { class: 'intro panel' },
        h('p', {}, 'Try it in another browser or on your phone. You can play the reading games here.'),
        h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: '#/' }, 'Pick another game')),
      ),
    ),
  );
  heading.focus();
}

// A game that cannot be played without sound. It says so before the round when there is no Korean voice.
export function mountListening(main, { info, points, keys, ...config }) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    unit: (total) => `of ${total} correct`,
    best: info.best,
    intro: { points: [...points, 'Turn your sound on. You can listen again as often as you like.'], note: () => null, start: `Start ${ROUND_SIZE} questions`, keys },
    ...config,
  });
  let open = true;
  const unmount = () => {
    open = false;
    game.unmount();
  };
  koreanVoice().then((voice) => {
    if (voice || !open) return;
    unmount();
    noVoice(main, info.title);
  });
  return { title: info.title, unmount };
}
