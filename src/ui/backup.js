import { getState, progressCode, readCode, replaceProgress } from '../store.js';
import { h } from './shared/dom.js';
import { icon } from './shared/icons.js';
import { mayBeErased } from './shared/install.js';

const IOS_STEPS = [
  'Copy your progress code below.',
  'Tap Share, then Add to Home Screen.',
  'Open Hangul Quest from your Home Screen, come back to this page and paste the code.',
];

const summary = ({ xp, level, streak }) => `${xp} XP, level ${level} and a ${streak}-day streak`;

// The "Keep your progress" part of the Progress screen. `onRestored` runs after a pasted code replaced the progress.
export function backupSection(onRestored) {
  const copied = h('div', { class: 'stack', role: 'status' });
  const result = h('div', { class: 'stack', role: 'status' });
  const input = h('input', { class: 'input', id: 'progress-code', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'HQ1-…' });

  async function copy() {
    const code = progressCode();
    try {
      await navigator.clipboard.writeText(code);
      copied.replaceChildren(h('p', { class: 'done' }, icon('check'), 'Copied. Keep it somewhere safe, like your notes.'));
    } catch {
      const field = h('input', { class: 'input', type: 'text', readonly: true, value: code, 'aria-label': 'Your progress code' });
      copied.replaceChildren(h('p', { class: 'hint' }, 'This browser did not allow copying. Select the code and copy it yourself.'), field);
      field.select();
    }
  }

  function check(event) {
    event.preventDefault();
    const found = readCode(input.value);
    if (!found) {
      const message = input.value.trim() ? 'That is not a complete progress code. Copy the whole code and try again.' : 'Paste a progress code first.';
      result.replaceChildren(h('p', { class: 'field__error' }, icon('info'), message));
      input.focus();
      return;
    }
    const replace = h('button', { class: 'btn btn--primary', type: 'button', onclick: () => restore(found) }, 'Replace my progress');
    result.replaceChildren(
      h('p', {}, `This code has ${summary(found)}. It will replace what is here now: ${summary(getState())}.`),
      h('div', { class: 'actions' }, replace, h('button', { class: 'btn', type: 'button', onclick: cancel }, 'Cancel')),
    );
    replace.focus();
  }

  function cancel() {
    result.replaceChildren();
    input.focus();
  }

  function restore(found) {
    replaceProgress(found);
    onRestored();
  }

  return h(
    'section',
    { class: 'section' },
    h('h2', { class: 'section-title', id: 'keep', tabindex: '-1' }, 'Keep your progress'),
    h(
      'div',
      { class: 'panel intro' },
      mayBeErased()
        ? [
            h('p', {}, 'Safari can erase your progress if you stay away for 7 days. Hangul Quest on your Home Screen keeps it, but it starts empty, so bring your progress along.'),
            h('ol', { class: 'intro__points intro__points--steps' }, IOS_STEPS.map((step) => h('li', {}, step))),
          ]
        : h('p', {}, 'Your progress is saved only in this browser. Use a progress code to move it to another browser or device, or to keep a spare.'),
      h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: copy }, 'Copy my progress code')),
      copied,
      h(
        'form',
        { class: 'field', onsubmit: check },
        h('label', { class: 'field__label', for: 'progress-code' }, 'Have a code? Paste it here'),
        input,
        h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'submit' }, 'Check the code')),
      ),
      result,
    ),
  );
}
