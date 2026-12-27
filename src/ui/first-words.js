import { NOUNS } from '../data/nouns.js';
import { pronounce } from '../engine/pronounce.js';
import { getState } from '../store.js';
import { meaningOptions } from './shared/distractors.js';
import { h, ko } from './shared/dom.js';
import { promptSize } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { heard, mountReadListen } from './shared/read-listen.js';
import { listenControl } from './shared/speech.js';
import { wordMeter } from './shared/widgets.js';
import { knownCount, nextWords } from './shared/words.js';

const info = entry('first-words');

const MODES = {
  read: { title: 'Read', sample: '사과', blurb: 'See a word and pick what it means.', lede: 'Read the word. Pick what it means.' },
  listen: { title: 'Listen', sample: '[ ? ]', blurb: 'Hear a word and pick what it means.', lede: 'Listen to the word. Pick what it means.' },
};

const seen = (word) => ({
  prompt: [h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(word.length) }, word), listenControl(() => word, { quiet: true })],
});

function question(noun, mode) {
  const { word, en } = noun;
  const { prompt, show } = mode === 'listen' ? heard(word) : seen(word);
  const { output } = pronounce(word);

  return {
    key: `${info.id}:${word}|${mode}`,
    prompt,
    options: meaningOptions(noun, NOUNS).map((value) => ({ value, label: value })),
    answer: en,
    answerText: `${word} = ${en}`,
    reveal: show,
    explain(picked, correct) {
      const other = NOUNS.find((item) => item.en === picked);
      return [
        correct ? h('p', {}, ko(word), ' means ', h('strong', {}, en), '.') : h('p', {}, 'You picked ', h('strong', {}, picked), '. That is ', ko(other.word), ', not ', ko(word), '.'),
        output !== word && h('p', {}, ko(word), ' is said ', ko(`[${output}]`), '.'),
      ];
    },
    review: { q: word, a: en },
  };
}

export function recall(id) {
  const [word, mode] = id.split('|');
  const noun = NOUNS.find((item) => item.word === word);
  return noun && Object.hasOwn(MODES, mode) ? () => question(noun, mode) : null;
}

export const mount = (main, [mode]) =>
  mountReadListen(main, mode, {
    info,
    lede: `${NOUNS.length} everyday words, ${ROUND_SIZE} at a time. Words you miss come back in Review.`,
    modes: MODES,
    matches: true,
    draw: () => nextWords(getState()).slice(0, ROUND_SIZE),
    meter: () => wordMeter(getState()),
    tally: () => `You know ${knownCount(getState())} of ${NOUNS.length} words.`,
    question,
  });
