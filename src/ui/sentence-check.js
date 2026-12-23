import { NOUNS } from '../data/nouns.js';
import { hasBatchim } from '../engine/hangul.js';
import { PARTICLE_PAIRS, checkSentence } from '../engine/particles.js';
import { h, hasHangul, mixed } from './shared/dom.js';
import { entry } from './shared/games.js';
import { icon } from './shared/icons.js';

const info = entry('sentence-check');

// Built from the word list itself, so each example contains a noun the checker knows: two with a wrong particle, one clean.
function examples() {
  const open = NOUNS.find((noun) => !hasBatchim(noun.word)).word;
  const closed = NOUNS.find((noun) => hasBatchim(noun.word)).word;
  const [afterConsonant, afterVowel] = PARTICLE_PAIRS.object;
  const [, topicAfterVowel] = PARTICLE_PAIRS.topic;
  return [`저는 ${open}${afterConsonant} 좋아해요.`, `${closed}${topicAfterVowel} 여기 있어요.`, `저는 ${open}${afterVowel} 좋아해요.`];
}

// `start` and `end` on an issue cover only the particle; the noun sits right before it.
function marked(sentence, issues) {
  const parts = [];
  let cursor = 0;
  for (const issue of issues) {
    parts.push(
      sentence.slice(cursor, issue.start - issue.noun.length),
      h('mark', {}, issue.noun, h('del', {}, issue.particle), h('ins', {}, issue.expected)),
    );
    cursor = issue.end;
  }
  parts.push(sentence.slice(cursor));
  return parts;
}

function report(sentence, issues) {
  if (issues.length === 0) {
    return [
      h('h2', { class: 'section-title' }, 'No particle mismatches found'),
      h(
        'p',
        { class: 'result__text' },
        'Every particle this tool could check matches its noun. That says nothing about word choice, verb endings, or whether the sentence sounds natural.',
      ),
    ];
  }
  return [
    h('h2', { class: 'section-title' }, issues.length === 1 ? '1 particle to fix' : `${issues.length} particles to fix`),
    h('p', { class: 'checked', lang: 'ko' }, marked(sentence, issues)),
    h(
      'ol',
      { class: 'issues' },
      issues.map((issue) =>
        h(
          'li',
          { class: 'issue' },
          h('p', { class: 'issue__fix', lang: 'ko' }, issue.token, ' → ', h('strong', {}, issue.noun + issue.expected)),
          h('p', {}, mixed(issue.message)),
        ),
      ),
    ),
    h('p', { class: 'hint' }, 'Nothing else in the sentence was checked.'),
  ];
}

export function mount(main) {
  const [first, ...others] = examples();
  const input = h('textarea', {
    class: 'input input--area',
    id: 'sentence',
    lang: 'ko',
    rows: 3,
    placeholder: first,
    autocapitalize: 'off',
    spellcheck: 'false',
    'aria-describedby': 'check-scope',
    onkeydown: (event) => {
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) check();
    },
  });
  const result = h('section', { class: 'result', role: 'status' });

  function check() {
    const sentence = input.value;
    if (!hasHangul(sentence)) {
      const message = sentence.trim() ? 'There is no Korean in that text, so there was nothing to check.' : 'Type or paste a Korean sentence first.';
      result.replaceChildren(h('p', { class: 'field__error' }, icon('info'), message));
      input.focus();
      return;
    }
    result.replaceChildren(...report(sentence, checkSentence(sentence, NOUNS)));
  }

  function tryExample(text) {
    input.value = text;
    check();
  }

  main.append(
    h(
      'div',
      { class: 'screen tool' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, info.title)),
      h(
        'p',
        { class: 'note', id: 'check-scope' },
        icon('info'),
        h(
          'span',
          {},
          `This checks one thing: whether the particle after a noun matches the noun’s final sound. It only knows the ${NOUNS.length} nouns in this app’s word list, and it cannot tell whether a sentence sounds natural.`,
        ),
      ),
      h(
        'form',
        {
          class: 'tool__form',
          onsubmit: (event) => {
            event.preventDefault();
            check();
          },
        },
        h('div', { class: 'field' }, h('label', { class: 'field__label', for: 'sentence' }, 'Your Korean sentence'), input),
        h('div', { class: 'actions' }, h('button', { class: 'btn btn--primary', type: 'submit' }, 'Check particles')),
        h(
          'div',
          { class: 'examples' },
          h('span', { class: 'examples__label' }, 'Or try one:'),
          [first, ...others].map((text) => h('button', { class: 'btn btn--small', type: 'button', lang: 'ko', onclick: () => tryExample(text) }, text)),
        ),
      ),
      result,
    ),
  );

  return { title: info.title };
}
