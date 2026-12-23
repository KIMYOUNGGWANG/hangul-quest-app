import { SITUATIONS } from '../data/honorifics.js';
import { VERBS } from '../data/verbs.js';
import { FORM_INFO, conjugate, explain as formSteps } from '../engine/conjugate.js';
import { h, ko, mixed } from './shared/dom.js';
import { mountGame, promptSize } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';

const info = entry('politeness-ladder');
const LADDER = ['casual', 'polite', 'formal', 'honorificPolite'];
const VERB_BY_DICT = new Map(VERBS.map((verb) => [verb.dict, verb]));

function question(situation) {
  const verb = VERB_BY_DICT.get(situation.verb);
  const answer = conjugate(verb, situation.form);
  const wanted = FORM_INFO[situation.form];

  // Four rungs, always including the one the situation calls for. Two forms that come out identical share one button.
  const formOf = new Map();
  for (const form of [...new Set([situation.form, ...LADDER])].slice(0, 4)) {
    const text = conjugate(verb, form);
    if (!formOf.has(text)) formOf.set(text, form);
  }

  return {
    key: `${info.id}:${situation.id}`,
    prompt: [
      h('p', { class: 'prompt__scene' }, situation.en),
      h(
        'p',
        { class: 'prompt__verb' },
        h('span', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(verb.dict.length + 4) }, verb.dict),
        h('span', { class: 'prompt__en' }, verb.en),
      ),
    ],
    options: shuffle([...formOf.keys()]).map((value) => ({ value })),
    answer,
    answerText: answer,
    explain(picked, correct) {
      const chosen = FORM_INFO[formOf.get(picked)];
      return [
        h('p', {}, h('strong', {}, wanted.en), ' (', ko(wanted.label), '): ', wanted.when),
        h('p', {}, mixed(situation.why)),
        !correct && h('p', {}, 'You picked ', ko(picked), `, the ${chosen.en.toLowerCase()} form. `, chosen.when),
        h(
          'details',
          { class: 'steps' },
          h('summary', {}, 'How ', ko(verb.dict), ' becomes ', ko(answer)),
          h('ol', {}, formSteps(verb, situation.form).steps.map((step) => h('li', {}, mixed(step)))),
        ),
      ];
    },
    review: { q: `${situation.en}: ${verb.dict}`, a: answer },
  };
}

export function recall(id) {
  const situation = SITUATIONS.find((item) => item.id === id);
  return situation ? () => question(situation) : null;
}

function createRound() {
  const deck = shuffle(SITUATIONS).slice(0, ROUND_SIZE);
  return {
    total: deck.length,
    next() {
      const situation = deck.shift();
      return situation ? question(situation) : null;
    },
  };
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Who you are talking to decides the verb ending. Pick the form that fits the situation.',
    unit: (total) => `of ${total} correct`,
    createRound,
  });

  return { title: info.title, ...game };
}
