import { MAX_CODE, MAX_ITEMS, MIN_ITEMS, SIGN_LIMITS, buildSign, describeItem } from '../engine/sign.js';
import { getState, setSender } from '../store.js';
import { h, hasHangul, ko } from './shared/dom.js';
import { entry } from './shared/games.js';
import { icon } from './shared/icons.js';
import { linkTo, offerLink } from './shared/link.js';

const info = entry('make-sign');

// What is being written stays while the app is open, so a look at another screen does not lose ten lines. Nothing is saved.
const draft = { name: '', items: Array.from({ length: MIN_ITEMS }, () => ({ ko: '', en: '' })) };

const SAMPLES = [
  ['삼겹살', 'pork belly'],
  ['맛있어요', 'It is tasty'],
  ['물 주세요', 'Water, please'],
];

// How a line will be asked, so the writer sees it before sending.
function saidNote(text) {
  const value = text.replace(/\s+/g, ' ').trim();
  if (!hasHangul(value) || value.length > SIGN_LIMITS.ko) return [];
  const { spoken, sentence, isSentence } = describeItem(value, 'x');
  return [
    spoken.output === value ? 'Said as written.' : ['Said ', ko(`[${spoken.output}]`), '.'],
    isSentence && (sentence ? ' Your friend also puts its words in order.' : ' Asked as one line: it is long or uses a word twice.'),
  ]
    .flat()
    .filter(Boolean);
}

export function mount(main) {
  const result = h('div', { class: 'stack', role: 'status' });
  const count = h('p', { class: 'hint sign-count', 'aria-live': 'polite' });
  const list = h('ol', { class: 'sign-rows' });
  const clear = () => result.replaceChildren();

  const name = h('input', { class: 'input', id: 'sign-name', type: 'text', autocomplete: 'off', maxlength: SIGN_LIMITS.name, placeholder: 'Dinner on Friday', value: draft.name, oninput: () => ((draft.name = name.value), clear()) });
  const from = h('input', { class: 'input', id: 'sign-from', type: 'text', autocomplete: 'off', maxlength: SIGN_LIMITS.from, value: getState().sender, oninput: clear });
  const add = h('button', { class: 'btn', type: 'button', onclick: () => addRow(true) }, 'Add another line');
  const problem = h('div', { role: 'alert' });
  let rows = [];

  function tally() {
    const filled = draft.items.filter((item) => item.ko.trim() || item.en.trim()).length;
    const built = buildSign({ name: 'x', from: '', items: draft.items });
    const size = built.code ? ` The link uses ${built.code.length.toLocaleString('en')} of ${MAX_CODE.toLocaleString('en')} letters.` : '';
    count.textContent = `${filled} of ${MAX_ITEMS} lines written.${size}`;
    add.hidden = draft.items.length >= MAX_ITEMS;
    rows.forEach((row, index) => {
      row.title.textContent = `Line ${index + 1}`;
      row.remove.hidden = draft.items.length <= MIN_ITEMS;
      row.remove.setAttribute('aria-label', `Remove line ${index + 1}`);
    });
  }

  function makeRow(item, index) {
    const id = `sign-${Math.random().toString(36).slice(2, 8)}`;
    const said = h('p', { class: 'sign-row__said' }, saidNote(item.ko));
    const error = h('div', {});
    const [sampleKo, sampleEn] = SAMPLES[index] ?? ['', ''];
    const row = { item, error };
    const edited = () => {
      clear();
      error.replaceChildren();
      row.node.removeAttribute('data-error');
      tally();
    };
    row.ko = h('input', {
      class: 'input',
      id: `${id}-ko`,
      type: 'text',
      lang: 'ko',
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      maxlength: SIGN_LIMITS.ko,
      placeholder: sampleKo,
      value: item.ko,
      oninput() {
        item.ko = row.ko.value;
        said.replaceChildren(...saidNote(item.ko));
        edited();
      },
    });
    row.en = h('input', {
      class: 'input',
      id: `${id}-en`,
      type: 'text',
      autocomplete: 'off',
      maxlength: SIGN_LIMITS.en,
      placeholder: sampleEn,
      value: item.en,
      oninput() {
        item.en = row.en.value;
        edited();
      },
    });
    row.title = h('span', {});
    row.remove = h('button', { class: 'btn btn--small', type: 'button', onclick: () => removeRow(row) }, 'Remove');
    row.node = h(
      'li',
      { class: 'sign-row' },
      h('div', { class: 'sign-row__head' }, row.title, row.remove),
      h('div', { class: 'field' }, h('label', { class: 'field__label', for: `${id}-ko` }, 'Korean'), row.ko, said),
      h('div', { class: 'field' }, h('label', { class: 'field__label', for: `${id}-en` }, 'What it means in English'), row.en),
      error,
    );
    return row;
  }

  function addRow(focus) {
    if (draft.items.length >= MAX_ITEMS) return;
    const item = { ko: '', en: '' };
    draft.items.push(item);
    const row = makeRow(item, draft.items.length - 1);
    rows.push(row);
    list.append(row.node);
    tally();
    if (focus) row.ko.focus();
  }

  function removeRow(row) {
    if (draft.items.length <= MIN_ITEMS) return;
    const index = rows.indexOf(row);
    draft.items.splice(index, 1);
    rows.splice(index, 1);
    row.node.remove();
    clear();
    tally();
    (rows[index] ?? rows.at(-1)).ko.focus();
  }

  function show({ error, field, index }) {
    const message = h('p', { class: 'field__error' }, icon('info'), h('span', {}, error));
    if (index !== undefined) {
      const row = rows[index];
      row.error.replaceChildren(message);
      row.node.setAttribute('data-error', '');
      row[field].focus();
      return;
    }
    problem.replaceChildren(message);
    ({ name, from })[field]?.focus();
    if (field === 'items') (rows.find(({ item }) => !item.ko.trim()) ?? rows[0]).ko.focus();
  }

  async function send(event) {
    event.preventDefault();
    problem.replaceChildren();
    rows.forEach((row) => {
      row.error.replaceChildren();
      row.node.removeAttribute('data-error');
    });
    const built = buildSign({ name: name.value, from: from.value, items: draft.items });
    if (built.error) {
      clear();
      show(built);
      return;
    }
    setSender(built.sign.from);
    const lines = built.sign.items.length;
    await offerLink(result, linkTo(`sign/${built.code}`), {
      notes: [h('p', { class: 'hint' }, `"${built.sign.name}" has ${lines} lines. Your friend sees them first, then answers 10 questions made from them.`)],
      actions: [h('a', { class: 'btn', href: `#/sign/${built.code}` }, 'See what your friend gets')],
    });
  }

  rows = draft.items.map(makeRow);
  list.append(...rows.map((row) => row.node));
  tally();

  main.append(
    h(
      'div',
      { class: 'screen tool' },
      h(
        'header',
        { class: 'screen-head' },
        h('h1', { tabindex: '-1' }, info.title),
        h('p', { class: 'lede' }, `Write ${MIN_ITEMS} to ${MAX_ITEMS} Korean words or sentences for a friend. They open your link and the lines become a sign in their alley, with questions made from them.`),
      ),
      h(
        'form',
        { class: 'tool__form', onsubmit: send, novalidate: true },
        h('div', { class: 'field' }, h('label', { class: 'field__label', for: 'sign-name' }, 'Name of the sign'), name),
        h('div', { class: 'field' }, h('label', { class: 'field__label', for: 'sign-from' }, 'Your name (optional)'), from),
        list,
        h('div', { class: 'actions' }, add),
        count,
        problem,
        h('div', { class: 'actions' }, h('button', { class: 'btn btn--primary', type: 'submit' }, 'Make the link')),
        h('p', { class: 'hint' }, 'Everything you write is inside the link, not on a server. Anyone with the link can read it, so leave out private details.'),
      ),
      result,
    ),
  );
  return { title: info.title };
}
