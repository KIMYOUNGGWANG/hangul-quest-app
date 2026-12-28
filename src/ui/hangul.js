import { STEPS } from '../data/letters.js';
import { compose, isHangulSyllable } from '../engine/hangul.js';
import { strokesFor } from '../engine/strokes.js';
import { VOWEL_SOUNDS, breakdown, soundOf } from '../engine/romanize.js';
import { finishStep, finishWriting, getState, keepBest, wroteLetter } from '../store.js';
import { readingOptions } from './shared/distractors.js';
import { h, ko, mixed } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { withMatches } from './shared/match.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { icon } from './shared/icons.js';
import { shuffle } from './shared/random.js';
import { listenControl, say, stopSpeaking, voiceNote } from './shared/speech.js';
import { writePad } from './shared/write-pad.js';

const info = entry('hangul');
const LIST = { href: info.href, label: 'Steps' };
const PASS = 0.8;

const NEXT_LETTER_MS = 900;
const HARD_MISSES = 3;
// The letters of a step that can be written by hand, and the ones that went badly the last time, for the quiz to ask first.
const writable = (step) => step.items.filter((item) => strokesFor(item.text));
const hard = new Map();

const finishedCount = () => STEPS.filter((step) => getState().hangul.includes(step.id)).length;
const about = (item) => item.hint ?? `${breakdown(item.text)}.`;

// Voices name a bare letter or skip it, so a letter is played inside the simplest syllable: ㅏ as 아, ㄱ as 가.
function playable(text) {
  if (isHangulSyllable(text)) return text;
  return text in VOWEL_SOUNDS ? compose({ initial: 'ㅇ', medial: text }) : compose({ initial: text, medial: 'ㅏ' });
}

function list(main) {
  const { hangul, written } = getState();
  main.append(
    h(
      'div',
      { class: 'screen' },
      h(
        'header',
        { class: 'screen-head' },
        h('h1', { tabindex: '-1' }, info.title),
        h('p', { class: 'lede' }, `Korean letters from zero. Skip any step you already know. ${finishedCount()} of ${STEPS.length} finished.`),
      ),
      h(
        'ol',
        { class: 'card-list' },
        STEPS.map((step, index) =>
          h(
            'li',
            {},
            h(
              'a',
              { class: 'tile', href: `${info.href}/${step.id}` },
              h('span', { class: 'tile__sample', lang: 'ko', 'aria-hidden': 'true' }, step.sample),
              h('h2', { class: 'tile__title' }, `${index + 1}. ${step.title}`),
              h(
                'p',
                { class: 'tile__meta' },
                h('span', {}, `${step.items.length} to learn`),
                hangul.includes(step.id) && h('span', { class: 'done' }, icon('check'), 'Finished'),
                written.includes(step.id) && h('span', { class: 'done done--pencil' }, h('span', { 'aria-hidden': 'true' }, '✎'), 'Written by hand'),
              ),
            ),
          ),
        ),
      ),
    ),
  );
  return { title: info.title };
}

function lesson(main, step) {
  main.append(
    h(
      'div',
      { class: 'screen study' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, step.title)),
      h('div', { class: 'tip' }, h('p', { class: 'subtitle' }, 'How it works'), h('p', {}, mixed(step.intro))),
      voiceNote(),
      h(
        'ul',
        { class: 'panel rows' },
        step.items.map((item) =>
          h(
            'li',
            { class: 'letter' },
            h('span', { class: 'letter__ko', lang: 'ko' }, item.text),
            h('div', {}, h('p', { class: 'letter__sound' }, soundOf(item.text)), h('p', { class: 'letter__hint' }, mixed(about(item)))),
            listenControl(() => playable(item.text), { quiet: true, label: `Listen to ${item.text}` }),
          ),
        ),
      ),
      writable(step).length > 0
        ? h(
            'div',
            { class: 'actions' },
            h('a', { class: 'btn btn--primary', href: `${info.href}/${step.id}/write` }, 'Practice writing'),
            h('a', { class: 'btn', href: `${info.href}/${step.id}/quiz` }, 'Skip to the quiz'),
          )
        : h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: `${info.href}/${step.id}/quiz` }, 'Take the quiz')),
    ),
  );
  return { title: step.title, back: LIST, unmount: stopSpeaking };
}

// Writing a step's letters by hand: once over the faint letter, then once with only the starting dots.
function writing(main, step) {
  const lessonHref = `${info.href}/${step.id}`;
  const quizHref = `${lessonHref}/quiz`;
  const letters = writable(step);
  if (letters.length === 0) return lesson(main, step);

  const laps = [true, false].flatMap((guide) => letters.map((item) => ({ item, guide })));
  const missed = new Map();
  const stage = h('div', { class: 'writing__stage' });
  const progress = h('p', { class: 'writing__progress', 'aria-live': 'polite' });
  let timer = null;

  function show(index) {
    const { item, guide } = laps[index];
    const lap = guide ? 'With the guide' : 'From memory';
    progress.textContent = `${lap}: letter ${(index % letters.length) + 1} of ${letters.length}`;
    const result = h('p', { class: 'writing__result' });
    const pad = writePad(item.text, strokesFor(item.text), {
      guide,
      onDone(misses) {
        wroteLetter();
        if (!guide) missed.set(item.text, misses);
        say(playable(item.text));
        result.replaceChildren(ko(item.text), ' is read ', h('strong', {}, soundOf(item.text)), '.');
        timer = setTimeout(() => (index + 1 < laps.length ? show(index + 1) : finish()), NEXT_LETTER_MS);
      },
    });
    stage.replaceChildren(
      h('p', { class: 'writing__task' }, guide ? 'Trace each stroke. Start at the dot and follow the arrow.' : 'Now without the letter. Each stroke starts at the dot.'),
      h('p', { class: 'writing__letter' }, ko(item.text), h('span', { class: 'writing__sound' }, soundOf(item.text))),
      pad.node,
      result,
    );
  }

  function finish() {
    finishWriting(step.id);
    const tricky = [...missed].filter(([, misses]) => misses >= HARD_MISSES).map(([text]) => text);
    hard.set(step.id, tricky);
    const again = h('button', { class: 'btn', type: 'button', onclick: () => (skip.hidden = false, show(0)) }, 'Write them again');
    progress.textContent = '';
    skip.hidden = true;
    const heading = h('h2', { class: 'section-title', tabindex: '-1' }, 'All written');
    stage.replaceChildren(
      h(
        'section',
        { class: 'summary panel' },
        heading,
        h('p', {}, `You wrote all ${letters.length} twice, the second time from memory. This step now carries a pencil mark.`),
        tricky.length > 0 && h('p', { class: 'hint' }, 'The quiz starts with the ones that took a few tries: ', ko(tricky.join(' ')), '.'),
        h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: quizHref }, 'Take the quiz'), again, h('a', { class: 'btn', href: lessonHref }, 'Back to the letters')),
      ),
    );
    heading.focus();
  }

  const skip = h('p', { class: 'hint' }, 'Writing needs a finger, a pen or a mouse. It is optional: ', h('a', { href: quizHref }, 'skip to the quiz'), ' any time.');
  main.append(h('div', { class: 'screen writing' }, h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, `Write: ${step.title}`), progress), stage, skip));
  show(0);
  return {
    title: `Write ${step.title}`,
    back: { href: lessonHref, label: 'Letters' },
    unmount() {
      clearTimeout(timer);
      stopSpeaking();
    },
  };
}

function question(item, step) {
  const sound = soundOf(item.text);
  return {
    key: `${info.id}:${item.text}`,
    prompt: h('p', { class: 'prompt__ko', lang: 'ko' }, item.text),
    options: readingOptions(item.text, step.items.map(({ text }) => text)).map((value) => ({ value, label: value })),
    answer: sound,
    answerText: `${item.text} = ${sound}`,
    explain: () => [h('p', {}, ko(item.text), ' is read ', h('strong', {}, sound), '. ', mixed(about(item))), listenControl(() => playable(item.text), { quiet: true })],
    review: { q: item.text, a: sound },
  };
}

export function recall(id) {
  const step = STEPS.find(({ items }) => items.some(({ text }) => text === id));
  return step ? () => question(step.items.find(({ text }) => text === id), step) : null;
}

function quiz(main, step) {
  const lessonHref = `${info.href}/${step.id}`;
  const following = STEPS[STEPS.indexOf(step) + 1];
  let passed = false;

  const game = mountGame(main, {
    gameId: info.id,
    heading: step.title,
    lede: 'Pick how this is read.',
    unit: (total) => `of ${total} correct`,
    exits: [
      following ? { href: `${info.href}/${following.id}`, label: `Next: ${following.title}` } : { href: entry('loanwords').href, label: 'Next: Loanword Decoder' },
      { href: '#/', label: 'Back to the alley' },
      { href: lessonHref, label: 'Back to the letters' },
    ],
    createRound() {
      // Letters that took several tries to write come first.
      const tricky = hard.get(step.id) ?? [];
      const deck = shuffle(step.items).sort((a, b) => tricky.includes(b.text) - tricky.includes(a.text)).slice(0, ROUND_SIZE);
      return withMatches({
        total: deck.length,
        next() {
          const item = deck.shift();
          return item ? question(item, step) : null;
        },
      });
    },
    settle(score, total) {
      passed = score >= total * PASS;
      keepBest(`${info.id}/${step.id}`, score);
      if (!passed) return { line: `Get ${Math.ceil(total * PASS)} right to finish this step.` };
      finishStep(step.id);
      return { flag: 'Step finished', line: `${finishedCount()} of ${STEPS.length} steps finished.` };
    },
    replay: () => (passed ? null : 'Try again'),
  });

  return { title: `${step.title} quiz`, back: { href: lessonHref, label: 'Letters' }, ...game };
}

function missing(main) {
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, 'Step not found'), h('p', { class: 'lede' }, 'That step is not in Learn Hangul.')),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: info.href }, 'See all steps')),
    ),
  );
  return { title: 'Step not found', back: LIST };
}

export function mount(main, [stepId, mode]) {
  if (!stepId) return list(main);
  const step = STEPS.find((item) => item.id === stepId);
  if (!step) return missing(main);
  if (mode === 'write') return writing(main, step);
  return mode === 'quiz' ? quiz(main, step) : lesson(main, step);
}
