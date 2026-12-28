import { STAGES } from '../data/keyboard.js';
import { keysOf } from '../engine/keyboard.js';
import { getState } from '../store.js';
import { h, ko } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';

const info = entry('keyboard');
const GUIDED = 3;

export const stageGame = (stage) => `${info.id}/${stage.id}`;
// A stage opens once the one before it was played to the end.
export const stageOpen = (index, state = getState()) => index === 0 || state.done.includes(stageGame(STAGES[index - 1]));

const shown = (key) => (key === ' ' ? 'space' : key);

function question(item, guide = false) {
  const keys = keysOf(item.ko);
  return {
    key: `${info.id}:${item.ko}`,
    prompt: [h('p', { class: 'prompt__from' }, 'Type this:'), h('p', { class: 'prompt__ko', lang: 'ko' }, item.ko), h('p', { class: 'prompt__en' }, item.en)],
    typing: { target: item.ko, guide },
    answer: item.ko,
    answerText: `${item.ko} = ${item.en}`,
    explain: (slips) => [
      h('p', {}, ko(item.ko), ' is ', ko(keys.map(shown).join(' ')), '.'),
      slips.length > 0 && h('p', {}, 'You also pressed ', ko([...new Set(slips)].map(shown).join(' ')), '.'),
    ],
    review: { q: `Type: ${item.en}`, a: item.ko },
  };
}

export function recall(id) {
  const item = STAGES.flatMap((stage) => stage.items).find(({ ko: text }) => text === id);
  return item ? () => question(item) : null;
}

// Words not typed cleanly come back at the start of the next round of that stage, while the app stays open.
const again = new Map();

function play(main, stage, index) {
  const following = STAGES[index + 1];
  const game = mountGame(main, {
    gameId: stageGame(stage),
    heading: `${info.title}: ${stage.title}`,
    lede: stage.tip,
    autoAdvance: true,
    unit: (total) => `of ${total} typed without a slip`,
    best: (count) => `${count} of ${ROUND_SIZE}`,
    exits: [...(following ? [{ href: `${info.href}/${following.id}`, label: `Next: ${following.title}` }] : []), { href: info.href, label: 'All stages' }],
    createRound() {
      const back = (again.get(stage.id) ?? []).filter((item) => stage.items.includes(item));
      const deck = [...back, ...shuffle(stage.items.filter((item) => !back.includes(item)))].slice(0, ROUND_SIZE);
      const missed = [];
      again.set(stage.id, missed);
      let asked = 0;
      let current = null;
      return {
        total: deck.length,
        next() {
          current = deck.shift() ?? null;
          asked += 1;
          return current && question(current, index < STAGES.length - 1 && asked <= GUIDED);
        },
        answered(correct) {
          if (!correct) missed.push(current);
        },
      };
    },
  });
  return { title: `${stage.title} · ${info.title}`, back: { href: info.href, label: info.title }, ...game };
}

function list(main) {
  const state = getState();
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, info.title), h('p', { class: 'lede' }, 'The keyboard Koreans use on phones and computers. Five short stages, ten words a round.')),
      h(
        'div',
        { class: 'tiles' },
        STAGES.map((stage, index) => {
          const best = state.best[stageGame(stage)];
          return stageOpen(index, state)
            ? h(
                'a',
                { class: 'tile', href: `${info.href}/${stage.id}` },
                h('h2', { class: 'tile__sample', lang: 'ko' }, stage.ko),
                h('p', { class: 'tile__title' }, `${index + 1}. ${stage.title}`),
                h('p', { class: 'tile__meta' }, state.done.includes(stageGame(stage)) ? `Best: ${best ?? 0} of ${ROUND_SIZE}` : 'Start'),
              )
            : h(
                'div',
                { class: 'tile tile--locked' },
                h('h2', { class: 'tile__sample', lang: 'ko' }, stage.ko),
                h('p', { class: 'tile__title' }, `${index + 1}. Locked`),
                h('p', { class: 'tile__meta' }, `Finish ${STAGES[index - 1].title} first.`),
              );
        }),
      ),
    ),
  );
  return { title: info.title };
}

export function mount(main, [id]) {
  const index = STAGES.findIndex((stage) => stage.id === id);
  // A locked stage cannot be opened by typing its address.
  if (index < 0 || !stageOpen(index)) return list(main);
  return play(main, STAGES[index], index);
}
