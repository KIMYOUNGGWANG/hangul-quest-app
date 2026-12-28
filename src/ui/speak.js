import { SETS } from '../data/speak.js';
import { RULE_INFO } from '../engine/pronounce.js';
import { roundOf, saidAs, tally } from '../engine/speak.js';
import { getState, startSession } from '../store.js';
import { h, mixed } from './shared/dom.js';
import { entry } from './shared/games.js';
import { canRecord, createRecorder } from './shared/recorder.js';
import { ruleName } from './shared/rules.js';
import { listenControl, sayThen, stopSpeaking } from './shared/speech.js';

const info = entry('speak');
const SLOW = 0.6;
const PRIVATE = 'Your recording stays on this screen. It is never saved or sent anywhere.';

export const setGame = (set) => `${info.id}/${set.id}`;

// Lines marked "Practice again" open the next round of their set, while the app stays open.
const again = new Map();

function play(main, set, index) {
  const following = SETS[index + 1];
  const body = h('div', { class: 'speak' });
  const heading = h('h1', { tabindex: '-1' }, `${info.title}: ${set.title}`);
  const recorder = createRecorder((state) => onRecorder?.(state));
  let onRecorder = null;
  let turn = 0; // Raised when the line changes, so a comparison still playing does not carry on.

  function round() {
    const lines = roundOf(set.lines, again.get(set.id));
    const marks = [];

    function show(at) {
      const line = lines[at];
      const { said, rules, changed } = saidAs(line.ko);
      const mine = ++turn;
      recorder.reset();
      stopSpeaking();

      const status = h('p', { class: 'hint', 'aria-live': 'polite' }, canRecord() ? `Record yourself saying it. ${PRIVATE}` : 'This browser cannot record here. Say it aloud a few times instead.');
      const record = h('button', { class: 'btn btn--primary speak__rec', type: 'button', onclick: () => (recorder.recording ? recorder.stop() : (stopSpeaking(), recorder.start())) }, 'Record');
      const compare = h('button', { class: 'btn', type: 'button', hidden: true, onclick: () => sayThen(line.ko).then(() => mine === turn && recorder.play()) }, 'Model, then me');
      const self = h('button', { class: 'btn', type: 'button', hidden: true, onclick: () => (stopSpeaking(), recorder.play()) }, 'My voice');

      onRecorder = (state) => {
        const on = state === 'recording';
        record.toggleAttribute('data-on', on);
        record.textContent = on ? 'Stop' : recorder.hasTake ? 'Record again' : 'Record';
        compare.hidden = self.hidden = !recorder.hasTake;
        if (on) status.textContent = 'Recording… say it, then press Stop. It stops by itself after 8 seconds.';
        else if (state === 'ready') status.textContent = `Now compare. ${PRIVATE}`;
        else if (state === 'denied') status.textContent = 'The microphone is blocked for this site. You can allow it in your browser settings, or just say it aloud.';
        else if (state === 'failed') status.textContent = 'No microphone was found. Say it aloud a few times instead.';
      };

      const rate = (close) => {
        marks.push({ ko: line.ko, close });
        if (at + 1 < lines.length) show(at + 1);
        else finish();
      };

      body.replaceChildren(
        h('p', { class: 'speak__count' }, `Sentence ${at + 1} of ${lines.length}`),
        h(
          'div',
          { class: 'panel speak__line' },
          h('p', { class: 'speak__ko', lang: 'ko' }, line.ko),
          h('p', { class: 'prompt__en' }, line.en),
          changed && h('p', { class: 'speak__said' }, h('span', { class: 'sr-only' }, 'Sounds like '), h('span', { lang: 'ko' }, `[${said}]`)),
          changed &&
            h(
              'details',
              { class: 'speak__why' },
              h('summary', {}, 'Why does it sound different?'),
              h('dl', { class: 'glossary' }, rules.map((id) => [h('dt', {}, ruleName(id)), h('dd', {}, mixed(RULE_INFO[id].en))])),
            ),
        ),
        h(
          'div',
          { class: 'speak__step' },
          h('h2', { class: 'speak__label' }, '1. Listen'),
          h('div', { class: 'speak__row' }, listenControl(() => line.ko), listenControl(() => line.ko, { quiet: true, rate: SLOW, text: 'Slow' })),
        ),
        h(
          'div',
          { class: 'speak__step' },
          h('h2', { class: 'speak__label' }, '2. Say it'),
          canRecord() && h('div', { class: 'speak__row' }, record, compare, self),
          status,
        ),
        h(
          'div',
          { class: 'speak__step' },
          h('h2', { class: 'speak__label' }, '3. How did it sound to you?'),
          h(
            'div',
            { class: 'speak__rate' },
            h('button', { class: 'btn', type: 'button', onclick: () => rate(false) }, 'Practice again'),
            h('button', { class: 'btn btn--primary', type: 'button', onclick: () => rate(true) }, 'Sounds close'),
          ),
        ),
      );
      if (at > 0) body.querySelector('.speak__ko').scrollIntoView({ block: 'nearest' });
    }

    function finish() {
      turn += 1;
      recorder.reset();
      stopSpeaking();
      onRecorder = null;
      const result = tally(marks);
      again.set(set.id, result.again);
      // Only the finished round is kept. There is no XP here: the learner rated it themselves.
      startSession(setGame(set)).finish(result.close);
      body.replaceChildren(
        h(
          'section',
          { class: 'summary panel' },
          h('h2', { class: 'section-title' }, 'Round complete'),
          h('p', { class: 'summary__score' }, h('span', { class: 'summary__num num' }, result.close), h('span', { class: 'summary__unit' }, `of ${marks.length} sounded close to you`)),
          h('p', { class: 'summary__best' }, 'You rated these yourself. The app does not listen to or judge your voice.'),
          result.again.length > 0 && h('p', { class: 'hint' }, 'To practice again: ', h('span', { lang: 'ko' }, result.again.join(', ')), '. They come first next round.'),
          h(
            'div',
            { class: 'actions' },
            h('button', { class: 'btn btn--primary', type: 'button', onclick: () => (round(), heading.focus()) }, 'Play again'),
            following && h('a', { class: 'btn', href: `${info.href}/${following.id}` }, `Next: ${following.title}`),
            h('a', { class: 'btn', href: info.href }, 'All sets'),
          ),
        ),
      );
    }

    show(0);
  }

  main.append(h('div', { class: 'screen' }, h('header', { class: 'screen-head' }, heading, h('p', { class: 'lede' }, 'Listen, say it, then hear yourself next to the model.')), body));
  round();

  return {
    title: `${set.title} · ${info.title}`,
    back: { href: info.href, label: info.title },
    unmount() {
      turn += 1;
      onRecorder = null;
      recorder.reset();
      stopSpeaking();
    },
  };
}

function list(main) {
  const state = getState();
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, info.title), h('p', { class: 'lede' }, `Five sets of six sentences. Listen, record yourself, and compare. ${PRIVATE}`)),
      h(
        'div',
        { class: 'tiles' },
        SETS.map((set, index) =>
          h(
            'a',
            { class: 'tile', href: `${info.href}/${set.id}` },
            h('h2', { class: 'tile__sample', lang: 'ko' }, set.ko),
            h('p', { class: 'tile__title' }, `${index + 1}. ${set.title}`),
            h('p', { class: 'tile__meta' }, state.done.includes(setGame(set)) ? 'Practiced' : 'Start'),
          ),
        ),
      ),
    ),
  );
  return { title: info.title };
}

export function mount(main, [id]) {
  const index = SETS.findIndex((set) => set.id === id);
  return index < 0 ? list(main) : play(main, SETS[index], index);
}
