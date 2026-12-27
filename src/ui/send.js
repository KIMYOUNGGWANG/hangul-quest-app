import { NOUNS } from '../data/nouns.js';
import { checkSentence } from '../engine/particles.js';
import { LIMITS, buildSentence } from '../engine/sent.js';
import { getState, setSender } from '../store.js';
import { h, mixed } from './shared/dom.js';
import { entry } from './shared/games.js';
import { icon } from './shared/icons.js';
import { linkTo, offerLink } from './shared/link.js';

const info = entry('send');

export function mount(main) {
  const text = (id, props) => h('input', { class: 'input', id, type: 'text', autocomplete: 'off', maxlength: LIMITS[id], oninput: () => result.replaceChildren(), ...props });
  const result = h('div', { class: 'stack', role: 'status' });
  const fields = {
    ko: text('ko', { lang: 'ko', placeholder: '오늘 저녁에 뭐 먹어요?', autocapitalize: 'off', spellcheck: 'false' }),
    en: text('en', { placeholder: 'What are you eating tonight?' }),
    from: text('from', { value: getState().sender }),
  };
  const field = (id, label) => h('div', { class: 'field' }, h('label', { class: 'field__label', for: id }, label), fields[id]);

  async function send(event) {
    event.preventDefault();
    const built = buildSentence({ ko: fields.ko.value, en: fields.en.value, from: fields.from.value });
    if (built.error) {
      result.replaceChildren(h('p', { class: 'field__error' }, icon('info'), built.error));
      fields[built.field].focus();
      return;
    }
    const { sentence, code } = built;
    setSender(sentence.from);
    await offerLink(result, linkTo(`sent/${code}`), {
      notes: checkSentence(sentence.text, NOUNS).map(({ message }) => h('p', { class: 'field__error' }, icon('info'), h('span', {}, 'Check this before you send it: ', mixed(message)))),
      actions: [h('a', { class: 'btn', href: `#/sent/${code}` }, 'Try it yourself')],
    });
  }

  main.append(
    h(
      'div',
      { class: 'screen tool' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, info.title), h('p', { class: 'lede' }, 'Write a Korean sentence. Your friend opens the link and puts the words in order.')),
      h(
        'form',
        { class: 'tool__form', onsubmit: send },
        field('ko', 'Korean sentence, 3 to 9 words'),
        field('en', 'What it means in English'),
        field('from', 'Your name (optional)'),
        h('div', { class: 'actions' }, h('button', { class: 'btn btn--primary', type: 'submit' }, 'Copy the link')),
        h('p', { class: 'hint' }, 'The sentence is inside the link, not on a server. Anyone with the link can read it.'),
      ),
      result,
    ),
  );
  return { title: info.title };
}
