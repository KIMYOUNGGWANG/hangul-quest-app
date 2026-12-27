import { VERBS } from '../data/verbs.js';
import { conjugate, explain as formSteps, pastMistakes } from '../engine/conjugate.js';
import { h, ko, mixed } from './shared/dom.js';
import { mountGame, promptSize } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { listenControl } from './shared/speech.js';

const info = entry('time-machine');

function question(verb) {
  const now = conjugate(verb, 'polite');
  const { result: past, steps } = formSteps(verb, 'pastPolite');
  const slot = h('span', { class: 'slot', 'aria-hidden': 'true' }, '?');

  return {
    key: `${info.id}:${verb.dict}`,
    prompt: [
      h('p', { class: 'prompt__en' }, verb.en),
      h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(now.length + past.length) }, `${now} → `, slot),
      h('p', { class: 'prompt__task' }, 'Say that it happened ', ko('어제'), ', yesterday.'),
    ],
    options: shuffle([past, ...pastMistakes(verb).slice(0, 3)]).map((value) => ({ value })),
    answer: past,
    answerText: past,
    reveal() {
      slot.textContent = past;
      slot.setAttribute('data-filled', '');
    },
    explain: (picked, correct) => [
      !correct && h('p', {}, picked === now ? ['You picked ', ko(picked), '. That is the present.'] : [ko(picked), ' is not the past of ', ko(verb.dict), '. Follow the steps below.']),
      h('details', { class: 'steps', open: !correct }, h('summary', {}, 'How ', ko(verb.dict), ' becomes ', ko(past)), h('ol', {}, steps.map((step) => h('li', {}, mixed(step))))),
      listenControl(() => past, { quiet: true }),
    ],
    review: { q: now, a: past },
  };
}

export function recall(id) {
  const verb = VERBS.find(({ dict }) => dict === id);
  return verb ? () => question(verb) : null;
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Send each verb back to yesterday. Pick the past form.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const deck = shuffle(VERBS).slice(0, ROUND_SIZE);
      return {
        total: deck.length,
        next() {
          const verb = deck.shift();
          return verb ? question(verb) : null;
        },
      };
    },
  });
  return { title: info.title, ...game };
}
