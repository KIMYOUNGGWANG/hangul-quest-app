import { PRON_ITEMS } from '../data/pronounce-items.js';
import { RULE_INFO, pronounce } from '../engine/pronounce.js';
import { h, hasHangul, mixed } from './shared/dom.js';
import { entry } from './shared/games.js';
import { announce } from './shared/notify.js';
import { shuffle } from './shared/random.js';
import { ruleName, ruleSteps } from './shared/rules.js';
import { listenControl, stopSpeaking } from './shared/speech.js';

const info = entry('pron-lab');
const ANNOUNCE_AFTER_MS = 700;
const EXAMPLES = 4;

function changes(rules) {
  if (rules.length === 0) return [h('p', { class: 'result__text' }, 'No sound change found, so it is most likely said the way it is written.')];
  const used = [...new Set(rules.map((rule) => rule.id))];
  return [
    h('h2', { class: 'section-title' }, rules.length === 1 ? '1 sound change' : `${rules.length} sound changes`),
    ruleSteps(rules),
    h('h2', { class: 'section-title' }, 'What the rules mean'),
    h('dl', { class: 'glossary' }, used.map((id) => [h('dt', {}, ruleName(id)), h('dd', {}, mixed(RULE_INFO[id].en))])),
  ];
}

export function mount(main) {
  const input = h('input', {
    class: 'input',
    id: 'pron-text',
    type: 'text',
    lang: 'ko',
    placeholder: '국물',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    oninput: () => show(input.value),
  });
  const listen = listenControl(() => input.value);
  const result = h('section', { class: 'result', 'aria-label': 'Pronunciation' });
  let announcing = null;

  // The result follows every keystroke, so a screen reader hears it only once typing pauses.
  function show(text) {
    clearTimeout(announcing);
    if (!hasHangul(text)) {
      const message = text.trim() ? 'There is no Hangul in that yet. Try a word like 국물.' : 'Type a Korean word or sentence to see how it is really said.';
      result.replaceChildren(h('p', { class: 'hint' }, mixed(message)));
      return;
    }
    const { output, rules } = pronounce(text);
    result.replaceChildren(
      h(
        'div',
        { class: 'sound panel' },
        h('div', { class: 'sound__body' }, h('p', { class: 'hud__label' }, 'Sounds like'), h('p', { class: 'sound__out', lang: 'ko' }, `[${output}]`)),
        listen,
      ),
      ...changes(rules),
      h('p', { class: 'hint' }, 'This follows spelling rules and a list of common exceptions. A rarer word can still be said differently, so check a dictionary when it matters.'),
    );
    announcing = setTimeout(() => announce(`Sounds like ${output}.`), ANNOUNCE_AFTER_MS);
  }

  function tryExample(text) {
    input.value = text;
    show(text);
  }

  main.append(
    h(
      'div',
      { class: 'screen tool' },
      h(
        'header',
        { class: 'screen-head' },
        h('h1', { tabindex: '-1' }, info.title),
        h('p', { class: 'lede' }, 'Type any Korean text to see how it is really pronounced, and which sound rules change it.'),
      ),
      h(
        'div',
        { class: 'tool__form' },
        h('div', { class: 'field' }, h('label', { class: 'field__label', for: 'pron-text' }, 'Korean text'), input),
        h(
          'div',
          { class: 'examples' },
          h('span', { class: 'examples__label' }, 'Try one:'),
          shuffle(PRON_ITEMS)
            .slice(0, EXAMPLES)
            .map(({ text }) => h('button', { class: 'btn btn--small', type: 'button', lang: 'ko', onclick: () => tryExample(text) }, text)),
        ),
      ),
      result,
    ),
  );
  show('');

  return {
    title: info.title,
    unmount() {
      clearTimeout(announcing);
      stopSpeaking();
    },
  };
}
