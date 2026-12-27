import { STEPS } from '../data/letters.js';
import { compose, isHangulSyllable } from '../engine/hangul.js';
import { VOWEL_SOUNDS, breakdown, soundOf } from '../engine/romanize.js';
import { finishStep, getState, keepBest } from '../store.js';
import { readingOptions } from './shared/distractors.js';
import { h, ko, mixed } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { withMatches } from './shared/match.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { icon } from './shared/icons.js';
import { shuffle } from './shared/random.js';
import { listenControl, stopSpeaking, voiceNote } from './shared/speech.js';

const info = entry('hangul');
const LIST = { href: info.href, label: 'Steps' };
const PASS = 0.8;

const finishedCount = () => STEPS.filter((step) => getState().hangul.includes(step.id)).length;
const about = (item) => item.hint ?? `${breakdown(item.text)}.`;

// Voices name a bare letter or skip it, so a letter is played inside the simplest syllable: ㅏ as 아, ㄱ as 가.
function playable(text) {
  if (isHangulSyllable(text)) return text;
  return text in VOWEL_SOUNDS ? compose({ initial: 'ㅇ', medial: text }) : compose({ initial: text, medial: 'ㅏ' });
}

function list(main) {
  const { hangul } = getState();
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
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: `${info.href}/${step.id}/quiz` }, 'Take the quiz')),
    ),
  );
  return { title: step.title, back: LIST, unmount: stopSpeaking };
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
      const deck = shuffle(step.items).slice(0, ROUND_SIZE);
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
  return mode === 'quiz' ? quiz(main, step) : lesson(main, step);
}
