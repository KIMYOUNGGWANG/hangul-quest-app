import { PRON_ITEMS } from '../data/pronounce-items.js';
import { pronounce } from '../engine/pronounce.js';
import { h, ko } from './shared/dom.js';
import { soundOptions } from './shared/distractors.js';
import { mountGame, promptSize } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { ruleSteps } from './shared/rules.js';
import { listenControl } from './shared/speech.js';

const info = entry('sound-detective');

const bracket = (mark) => h('span', { class: 'option__bracket', 'aria-hidden': 'true' }, mark);

function question(item) {
  const spoken = pronounce(item.text);
  return {
    key: `${info.id}:${item.text}`,
    prompt: [
      h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(item.text.length) }, item.text),
      h('p', { class: 'prompt__en' }, item.en),
      listenControl(() => item.text),
    ],
    options: soundOptions(item.text, spoken).map((value) => ({ value, label: [bracket('['), ko(value), bracket(']')] })),
    answer: spoken.output,
    answerText: `[${spoken.output}]`,
    explain: () => [h('p', { class: 'feedback__lead' }, 'Sound rules at work:'), ruleSteps(spoken.rules)],
    review: { q: item.text, a: `[${spoken.output}]` },
  };
}

export function recall(id) {
  const item = PRON_ITEMS.find(({ text }) => text === id);
  return item ? () => question(item) : null;
}

function createRound() {
  const deck = shuffle(PRON_ITEMS).slice(0, ROUND_SIZE);
  return {
    total: deck.length,
    next() {
      const item = deck.shift();
      return item ? question(item) : null;
    },
  };
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Korean is not always said the way it is spelled. Pick how this is really pronounced.',
    unit: (total) => `of ${total} correct`,
    createRound,
  });

  return { title: info.title, ...game };
}
