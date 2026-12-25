import { KINDS, NUMBER_ITEMS } from '../data/numbers.js';
import { numberOptions } from './shared/distractors.js';
import { h, ko, mixed } from './shared/dom.js';
import { promptSize } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';
import { heard, mountReadListen } from './shared/read-listen.js';
import { listenControl } from './shared/speech.js';

const info = entry('numbers');

const MODES = {
  read: { title: 'Read', sample: '3:30', blurb: 'See a number and pick how to say it.', lede: 'Pick how to say it in Korean.' },
  listen: { title: 'Listen', sample: '[ ? ]', blurb: 'Hear a number and pick what was said.', lede: 'Listen, then pick the number you heard.' },
};

function question(item, mode) {
  const { text, reading, near, why } = item;
  const listening = mode === 'listen';
  const { prompt, show } = listening ? heard(reading) : { prompt: [h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(text.length) }, text)] };
  const [asked, wanted] = listening ? ['reading', 'text'] : ['text', 'reading'];

  return {
    key: `${info.id}:${text}|${mode}`,
    prompt: [h('p', { class: 'prompt__en' }, KINDS[item.kind].label), ...prompt],
    options: numberOptions(item, wanted).map((value) => ({ value })),
    answer: item[wanted],
    answerText: `${text} = ${reading}`,
    reveal: show,
    explain(picked) {
      const other = near.find((number) => number[wanted] === picked);
      return [
        other && h('p', {}, 'You picked ', ko(picked), '. That is ', ko(other[asked]), '.'),
        h('p', {}, mixed(why)),
        !listening && listenControl(() => reading, { quiet: true }),
      ];
    },
    review: { q: item[asked], a: item[wanted] },
  };
}

export function recall(id) {
  const [text, mode] = id.split('|');
  const item = NUMBER_ITEMS.find((number) => number.text === text);
  return item && Object.hasOwn(MODES, mode) ? () => question(item, mode) : null;
}

// The same share of each kind, so prices, times, counts, ages and dates all come up in every round.
function draw() {
  const kinds = Object.keys(KINDS);
  const items = shuffle(NUMBER_ITEMS);
  return shuffle(kinds.flatMap((kind) => items.filter((item) => item.kind === kind).slice(0, ROUND_SIZE / kinds.length)));
}

export const mount = (main, [mode]) =>
  mountReadListen(main, mode, {
    info,
    lede: 'Korean has two sets of numbers. Learn which one goes with prices, times, counts, ages and dates.',
    modes: MODES,
    draw,
    question,
  });
