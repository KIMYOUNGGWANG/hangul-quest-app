import { SENTENCES } from '../data/sentences.js';
import { SPEEDS } from '../data/speeds.js';
import { levelReached, nextLevel } from '../engine/listening.js';
import { pronounce } from '../engine/pronounce.js';
import { getState } from '../store.js';
import { sentenceOptions } from './shared/distractors.js';
import { h, ko } from './shared/dom.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { mountListening } from './shared/listening.js';
import { shuffle } from './shared/random.js';
import { heard } from './shared/read-listen.js';
import { listenControl } from './shared/speech.js';

const info = entry('speed-ears');

function question(sentence, level) {
  const { en, text } = sentence;
  const { name, rate } = SPEEDS[level - 1];
  const { output } = pronounce(text);
  const { prompt, show } = heard(text, { rate });

  return {
    key: `${info.id}:${text}|${level}`,
    prompt: [h('p', { class: 'prompt__en' }, `Speed: ${name}`), ...prompt],
    options: sentenceOptions(sentence, SENTENCES).map((value) => ({ value, label: value })),
    answer: en,
    answerText: en,
    reveal: show,
    explain: () => [
      output !== text && h('p', {}, 'It sounds like ', ko(`[${output}]`), '.'),
      h(
        'div',
        { class: 'actions' },
        level > 1 && listenControl(() => text, { quiet: true, rate: SPEEDS[0].rate, text: 'Slowly' }),
        listenControl(() => text, { quiet: true, rate, text: level > 1 ? 'Same speed' : 'Hear it again' }),
      ),
    ],
    review: { q: text, a: en },
  };
}

export function recall(id) {
  const [text, level] = id.split('|');
  const sentence = SENTENCES.find((item) => item.text === text);
  return sentence && SPEEDS.some((_, index) => String(index + 1) === level) ? () => question(sentence, Number(level)) : null;
}

export function mount(main) {
  let tries;

  return mountListening(main, {
    info,
    lede: 'Find out how fast Korean can get before you lose it.',
    points: [
      'You hear a sentence. Pick what it means.',
      'A right answer makes the next one faster. A miss makes it slower.',
      'Your result is the fastest speed you got right twice.',
    ],
    keys: 'Keys: 1 to 4 answer. Enter continues.',
    createRound() {
      const deck = shuffle(SENTENCES).slice(0, ROUND_SIZE);
      let level = Math.max(1, (getState().best[info.id] ?? 0) - 1);
      tries = [];
      return {
        total: deck.length,
        next() {
          const sentence = deck.shift();
          return sentence ? question(sentence, level) : null;
        },
        answered(correct) {
          tries.push({ level, correct });
          level = nextLevel(level, correct);
        },
      };
    },
    result: () => levelReached(tries),
    tally() {
      const reached = levelReached(tries);
      return reached > 0 ? `You kept up at this speed: ${info.best(reached)}.` : 'Get two right at the same speed to set a result.';
    },
  });
}
