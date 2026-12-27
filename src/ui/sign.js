import { SIGN_ROUND, choices, planRound, readSign } from '../engine/sign.js';
import { SIGN_ROOM, getState, keepSign, removeSign, signResult } from '../store.js';
import { soundOptions } from './shared/distractors.js';
import { h, ko } from './shared/dom.js';
import { mountGame, promptSize } from './shared/game.js';
import { matchQuestion } from './shared/match.js';
import { heard } from './shared/read-listen.js';
import { ruleSteps } from './shared/rules.js';
import { koreanVoice, listenControl } from './shared/speech.js';
import { sentenceQuestion } from './sentences.js';

const ID = 'sign';
const SHINE_AT = 9;
const MAKE = { href: '#/make-sign', label: 'Make a sign back' };

// Reading a link checks every line, so each code is read once.
const read = new Map();
export function signOf(code) {
  if (!read.has(code)) read.set(code, readSign(code));
  return read.get(code);
}

// The signs kept on this device, oldest first, each with what the home screen needs to show it.
export function keptSigns(state = getState()) {
  return state.signs.flatMap(({ code, best, done }) => {
    const sign = signOf(code);
    return sign ? [{ sign, code, best, done, shining: done && best >= SHINE_AT, href: `#/sign/${code}` }] : [];
  });
}

const task = (text) => h('p', { class: 'prompt__task' }, text);
const shown = (text) => h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': promptSize(text.length) }, text);
const said = ({ ko: text, spoken }) => spoken.output !== text && h('p', {}, ko(text), ' is said ', ko(`[${spoken.output}]`), '.');
const bracket = (mark) => h('span', { class: 'option__bracket', 'aria-hidden': 'true' }, mark);

const ASKS = {
  meaning(sign, index, item) {
    const { answer, options } = choices(sign, index, 'meaning');
    return {
      prompt: [task('Pick what this means.'), shown(item.ko), listenControl(() => item.ko, { quiet: true })],
      options: options.map((value) => ({ value, label: value })),
      answer,
      explain: (picked, correct) => [h('p', {}, ko(item.ko), ' means ', h('strong', {}, item.en), '.'), !correct && wrongOne(sign, 'en', picked), said(item)],
      review: { q: item.ko, a: item.en },
    };
  },
  korean(sign, index, item) {
    const { answer, options } = choices(sign, index, 'korean');
    return {
      prompt: [task('Pick the Korean for this.'), h('p', { class: 'prompt__scene' }, item.en)],
      options: options.map((value) => ({ value, label: ko(value) })),
      answer,
      explain: (picked, correct) => [h('p', {}, h('strong', {}, item.en), ' is ', ko(item.ko), '.'), !correct && wrongOne(sign, 'ko', picked), said(item), listenControl(() => item.ko, { quiet: true })],
      review: { q: item.en, a: item.ko },
    };
  },
  // On a device with no Korean voice the word appears instead, and this becomes a meaning question.
  listen(sign, index, item) {
    const { answer, options } = choices(sign, index, 'meaning');
    const { prompt, show } = heard(item.ko);
    return {
      prompt: [task('Listen. Pick what it means.'), ...prompt],
      options: options.map((value) => ({ value, label: value })),
      answer,
      reveal: show,
      explain: (picked, correct) => [h('p', {}, ko(item.ko), ' means ', h('strong', {}, item.en), '.'), !correct && wrongOne(sign, 'en', picked), said(item)],
      review: { q: item.ko, a: item.en },
    };
  },
  sound(sign, index, item) {
    return {
      prompt: [task('Pick how this is really pronounced.'), shown(item.ko), h('p', { class: 'prompt__en' }, item.en), listenControl(() => item.ko)],
      options: soundOptions(item.ko, item.spoken).map((value) => ({ value, label: [bracket('['), ko(value), bracket(']')] })),
      answer: item.spoken.output,
      answerText: `[${item.spoken.output}]`,
      explain: () => [h('p', { class: 'feedback__lead' }, 'Sound rules at work:'), ruleSteps(item.spoken.rules)],
      review: { q: item.ko, a: `[${item.spoken.output}]` },
    };
  },
  order(sign, index, item) {
    const question = sentenceQuestion(item.sentence, '');
    return { ...question, prompt: [task('Put the words in order.'), question.prompt] };
  },
};

function wrongOne(sign, field, picked) {
  const other = sign.items.find((item) => item[field] === picked);
  return other && h('p', {}, 'You picked ', field === 'en' ? h('strong', {}, picked) : ko(picked), '. That is ', field === 'en' ? ko(other.ko) : h('strong', {}, other.en), '.');
}

const keyOf = (sign, index, kind) => `${ID}:${sign.id}|${index}|${kind}`;

function ask(sign, index, kind) {
  const item = sign.items[index];
  const question = ASKS[kind](sign, index, item);
  return { answerText: `${item.ko} = ${item.en}`, ...question, key: keyOf(sign, index, kind) };
}

// Review asks a missed line again by its key, as long as the sign is still kept on this device.
export function recall(id) {
  const [signId, at, kind] = id.split('|');
  const sign = keptSigns().find((kept) => kept.sign.id === signId)?.sign;
  const index = Number(at);
  const item = sign?.items[index];
  if (!item || !Object.hasOwn(ASKS, kind) || (kind === 'order' && !item.sentence) || (kind === 'sound' && item.spoken.output === item.ko)) return null;
  return () => ask(sign, index, kind);
}

function broken(main) {
  const title = 'This link is not complete';
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, title), h('p', { class: 'lede' }, 'Part of it got lost on the way. Ask your friend to copy the link and send it again.')),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: '#/' }, 'Go to home')),
    ),
  );
  return { title };
}

const headingOf = ({ from }) => (from ? `A sign from ${from}` : 'A sign for you');

// Whether this device can say Korean, found out while the lines are on screen so the round can use it.
let voice = false;

function preview(main, sign, code) {
  koreanVoice().then((found) => {
    voice = Boolean(found);
  });
  const kept = () => getState().signs.find((item) => item.code === code);
  const full = () => !kept() && getState().signs.length >= SIGN_ROOM;
  const foot = h('div', { class: 'stack' });

  function start() {
    if (!keepSign(code)) return;
    location.hash = `#/sign/${code}/play`;
  }

  function makeRoom() {
    const [oldest] = keptSigns();
    // A saved code this version cannot read holds a place too.
    const first = getState().signs[0];
    removeSign(first.code, oldest?.code === first.code ? oldest.sign.id : '');
    draw();
  }

  function draw() {
    const mine = kept();
    const [oldest] = keptSigns();
    const parts = [
      mine?.done && h('p', { class: 'done' }, `Your best: ${mine.best} of ${SIGN_ROUND}.${mine.best >= SHINE_AT ? ' This sign is shining.' : ''}`),
      full() &&
        h(
          'div',
          { class: 'note' },
          h('span', {}, `Your alley holds ${SIGN_ROOM} signs from friends and it is full. Take one down to keep this one.`),
          h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: makeRoom }, oldest ? `Take down the oldest: ${oldest.sign.name}` : 'Take down the oldest')),
        ),
      h(
        'div',
        { class: 'actions' },
        !full() && h('button', { class: 'btn btn--primary', type: 'button', onclick: start }, mine?.done ? 'Play again' : `Start: ${SIGN_ROUND} questions`),
        h('a', { class: 'btn', href: MAKE.href }, MAKE.label),
        mine && h('button', { class: 'btn btn--small', type: 'button', onclick: askRemove }, 'Take this sign down'),
      ),
      !mine && !full() && h('p', { class: 'hint' }, 'Starting puts this sign in your Friends’ alley on this device. Lines you miss come back in Review.'),
    ];
    foot.replaceChildren(...parts.filter(Boolean));
  }

  function askRemove() {
    const sure = h('button', { class: 'btn', type: 'button', onclick: remove }, 'Yes, take it down');
    foot.replaceChildren(
      h('p', {}, `Take down "${sign.name}"? Its score and its questions in Review go with it. The link still works if you want it back.`),
      h('div', { class: 'actions' }, sure, h('button', { class: 'btn btn--primary', type: 'button', onclick: draw }, 'Keep it')),
    );
    sure.focus();
  }

  function remove() {
    removeSign(code, sign.id);
    location.hash = '#/';
  }

  draw();
  const title = headingOf(sign);
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, title), h('p', { class: 'lede' }, `"${sign.name}". Look through the ${sign.items.length} lines first. The questions are made from them.`)),
      h(
        'ul',
        { class: 'sign-lines' },
        sign.items.map((item) =>
          h(
            'li',
            { class: 'sign-line' },
            h('div', { class: 'sign-line__text' }, h('p', { class: 'sign-line__ko', lang: 'ko' }, item.ko), item.spoken.output !== item.ko && h('p', { class: 'sign-line__said', lang: 'ko' }, `[${item.spoken.output}]`), h('p', { class: 'sign-line__en' }, item.en)),
            listenControl(() => item.ko, { quiet: true, label: `Listen to ${item.ko}` }),
          ),
        ),
      ),
      foot,
    ),
  );
  return { title };
}

function play(main, sign, code) {
  // Opened straight on the round, with the sign not kept: show the lines first.
  if (!getState().signs.some((item) => item.code === code)) {
    // The address becomes the preview's, so Start has somewhere to go.
    history.replaceState(null, '', `#/sign/${code}`);
    return preview(main, sign, code);
  }
  const title = `${headingOf(sign)}: ${sign.name}`;
  const game = mountGame(main, {
    gameId: ID,
    heading: title,
    lede: 'Each question says what to do. Lines you miss come back in Review.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const plan = planRound(sign, { voice });
      return {
        total: plan.length,
        next() {
          const step = plan.shift();
          if (!step) return null;
          return step.kind === 'match' ? matchQuestion(step.items.map((index) => ask(sign, index, 'meaning'))) : ask(sign, step.item, step.kind);
        },
      };
    },
    settle(score) {
      const { best, isNewBest } = signResult(code, score);
      return isNewBest ? { flag: score >= SHINE_AT ? 'The sign is shining' : 'The sign is lit' } : { line: `Your best: ${best}` };
    },
    exits: [MAKE, { href: '#/', label: 'Back to the alley' }],
  });
  return { title, back: { href: `#/sign/${code}`, label: sign.name }, ...game };
}

export function mount(main, [code, mode]) {
  const sign = signOf(code ?? '');
  if (!sign) return broken(main);
  return mode === 'play' ? play(main, sign, code) : preview(main, sign, code);
}
