import { TWINS, howItSounds } from '../data/sound-twins.js';
import { decompose } from '../engine/hangul.js';
import { worstPair } from '../engine/listening.js';
import { h, ko, mixed } from './shared/dom.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { mountListening } from './shared/listening.js';
import { pick, shuffle } from './shared/random.js';
import { heard } from './shared/read-listen.js';
import { listenControl } from './shared/speech.js';

const info = entry('sound-twins');

const compare = ({ word, en }) =>
  h(
    'li',
    { class: 'letter' },
    h('span', { class: 'letter__ko', lang: 'ko' }, word),
    h('div', {}, h('p', { class: 'letter__sound' }, en), h('p', { class: 'letter__hint' }, howItSounds(decompose(word[0]).initial))),
    listenControl(() => word, { quiet: true, label: `Listen to ${word}` }),
  );

function question(twin, set) {
  const { word, en } = twin;
  const clue = h('p', { class: 'prompt__en' });
  const { prompt, show } = heard(word, { onNoVoice: () => clue.replaceChildren(`It means “${en}”.`) });

  return {
    key: `${info.id}:${word}`,
    prompt: [...prompt, clue],
    options: set.map((item) => ({ value: item.word })),
    answer: word,
    answerText: `${word} = ${en}`,
    reveal: show,
    explain: (picked, correct) => [
      h('p', {}, correct ? ['You heard ', ko(word), '. Compare it with its twins:'] : ['You picked ', ko(picked), '. Listen to them side by side:']),
      h('ul', { class: 'rows' }, set.map(compare)),
    ],
    review: { q: set.map((item) => item.word).join(' / '), a: word },
  };
}

export function recall(id) {
  const set = TWINS.find((items) => items.some(({ word }) => word === id));
  return set ? () => question(set.find(({ word }) => word === id), set) : null;
}

export function mount(main) {
  let misses;

  return mountListening(main, {
    info,
    lede: 'Some Korean words differ only in how hard the first sound is.',
    points: ['You hear one word. Pick it from two or three that sound almost the same.', 'After each answer you can play them side by side.'],
    keys: 'Keys: 1 to 3 answer. Enter continues.',
    createRound() {
      const deck = shuffle(TWINS).slice(0, ROUND_SIZE);
      let asked;
      misses = [];
      return {
        total: deck.length,
        next() {
          const set = deck.shift();
          if (!set) return null;
          asked = pick(set);
          return question(asked, set);
        },
        answered(correct, picked) {
          if (!correct) misses.push([asked.word, picked]);
        },
      };
    },
    tally() {
      const worst = worstPair(misses);
      if (!worst) return 'You told every pair apart.';
      const [a, b] = worst.pair;
      return mixed(`You mixed up ${a} and ${b} ${worst.times === 1 ? 'once' : `${worst.times} times`}.`);
    },
  });
}
