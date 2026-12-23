import { NOUNS } from '../data/nouns.js';
import { PARTICLE_PAIRS, PARTICLE_TYPES, checkSentence, pickParticle } from '../engine/particles.js';
import { getState } from '../store.js';
import { h, mixed } from './shared/dom.js';
import { mountGame, promptSize } from './shared/game.js';
import { entry } from './shared/games.js';
import { pick } from './shared/random.js';

const SECONDS = 60;
const info = entry('particle-rush');

const TYPE_NAMES = {
  topic: 'topic marker',
  subject: 'subject marker',
  object: 'object marker',
  and: '“and” particle',
  direction: 'direction marker',
};

function question(noun, type) {
  const pair = PARTICLE_PAIRS[type];
  const answer = pickParticle(noun.word, type);
  const slot = h('span', { class: 'slot', 'aria-hidden': 'true' }, '?');

  return {
    key: `${info.id}:${noun.word}|${type}`,
    prompt: [
      h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(noun.word.length + 1) }, noun.word, slot),
      h('p', { class: 'prompt__en' }, noun.en),
      h('p', { class: 'prompt__task' }, 'Add the ', h('strong', {}, TYPE_NAMES[type]), '.'),
    ],
    options: pair.map((value) => ({ value })),
    answer,
    answerText: noun.word + answer,
    reveal() {
      slot.textContent = answer;
      slot.setAttribute('data-filled', '');
    },
    // The reason comes from the engine's sentence checker, so this game and Sentence Check always agree.
    explain: () => h('p', {}, mixed(checkSentence(noun.word + pair.find((value) => value !== answer), [noun])[0].message)),
    review: { q: `${noun.word} + ${pair.join(' / ')}`, a: noun.word + answer },
  };
}

// Each game's `recall` turns the id part of a question's key into a function that builds it again, or null if it is gone.
export function recall(id) {
  const [word, type] = id.split('|');
  const noun = NOUNS.find((item) => item.word === word);
  return noun && PARTICLE_TYPES.includes(type) ? () => question(noun, type) : null;
}

function createRound() {
  let previous = null;
  return {
    next() {
      let noun = pick(NOUNS);
      while (noun === previous) noun = pick(NOUNS);
      previous = noun;
      return question(noun, pick(PARTICLE_TYPES));
    },
  };
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Pick the particle that fits the noun’s last sound.',
    seconds: SECONDS,
    pair: true,
    autoAdvance: true,
    unit: () => `correct in ${SECONDS} seconds`,
    createRound,
    intro: {
      points: [
        'You get a noun and two particles. One goes after a consonant, the other after a vowel.',
        `The clock runs for ${SECONDS} seconds. It stops while you read a correction.`,
        'Three right in a row doubles your XP. Six in a row triples it.',
      ],
      note() {
        const best = getState().best[info.id] ?? 0;
        return best > 0 ? `Your best: ${info.best(best)}.` : null;
      },
      start: 'Start the clock',
      keys: 'Keys: 1 and 2 answer. Enter starts the round and continues after a correction.',
    },
  });

  return { title: info.title, ...game };
}
