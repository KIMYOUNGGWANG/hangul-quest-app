import { comboMultiplier, startSession } from '../../store.js';
import { blockBoard } from './blocks.js';
import { copyText } from './copy.js';
import { h, ko, mixed } from './dom.js';
import { icon } from './icons.js';
import { matchBoard } from './match.js';
import { typingBoard } from './keyboard.js';
import { sfx } from './sfx.js';
import { announce, celebrate, newsFrom, showLevelUp } from './notify.js';
import { stopSpeaking } from './speech.js';
import { newlyOpen, openParts, residentHref } from './residents.js';
import { inDays, setFill, stamp, track } from './widgets.js';

const TICK_MS = 100;
const CORRECT_BEAT_MS = 420;
const NEWS_MS = 2600;
const LOW_TIME_S = 10;
const COMBO_PIPS = 6;
const REVIEW_MAX = 8;
const HOME_EXIT = [{ href: '#/', label: 'Home' }];

export const promptSize = (length) => {
  if (length <= 5) return 'l';
  return length <= 9 ? 'm' : 's';
};

const stat = (label, ...content) => h('div', { class: 'hud__stat' }, h('span', { class: 'hud__label' }, label), content);
const fact = (label, value) => h('div', {}, h('dt', {}, label), h('dd', {}, value));
const isControl = (target) => target instanceof Element && target.closest('button, a, summary') !== null;

// Runs one game screen: an optional intro, a round of questions with 2 to 4 answers each, then a summary.
// A game supplies a config:
//   gameId, heading, lede, unit(total)      what it is and how its score reads ("of 10 correct")
//   createRound() -> { total?, next() }     next() returns a question, or null when the round is over
//                                           a round may have answered(correct, picked) to hear about each answer
//   seconds, pair, autoAdvance, intro       timed play, two side-by-side answers, no pause after a correct answer
//   settle(score, total), exits             optional: custom best-score line and where the summary links to
//   result(), best(result)                  optional: what to keep as the best instead of the score, and how it reads
//   extra()                                 optional: a node with the main button of the summary, so the others are plain
//   tally()                                 optional: a line under the score about progress beyond this round
//   replay()                                optional: label of the summary's replay button, or null for none
// and each question is { key, prompt, options: [{ value, label? }], answer, answerText, explain(picked, correct),
// review: { q, a }, reveal?() }. `key` is "<game id>:<id>" and is what Review stores to ask it again.
// Instead of options a question can have `blocks` to put in order and accepts(order); `picked` is then that order.
// `board` has the options of blockBoard().
// A question with `pairs` ({ key, left, right, answerText }) is answered by matching them; `picked` is then the wrong tries.
// It counts as right only with no wrong try, and a miss is saved for Review as the first pair that went wrong.
export function mountGame(main, config) {
  const timed = config.seconds > 0;
  const body = h('div', { class: 'game__body' });
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, config.heading), h('p', { class: 'lede' }, config.lede)),
      body,
    ),
  );

  let phase = 'intro';
  let session;
  let openBefore = new Set();
  let round;
  let view;
  let question;
  let asked;
  let score;
  let misses;
  let multiplier;
  let pendingLevel;
  let remaining;
  let warned;
  let lastTick = 0;
  let ticker = null;
  let beat = null;
  let newsUntil;

  function showIntro() {
    const note = config.intro.note();
    body.replaceChildren(
      h(
        'section',
        { class: 'intro panel' },
        h('ul', { class: 'intro__points' }, config.intro.points.map((point) => h('li', {}, point))),
        note && h('p', { class: 'hint' }, note),
        h('div', { class: 'actions' }, h('button', { class: 'btn btn--primary', type: 'button', onclick: startRound }, config.intro.start)),
        h('p', { class: 'hint' }, config.intro.keys),
      ),
    );
  }

  function buildView() {
    const leadValue = h('span', { class: 'hud__value', role: timed ? 'timer' : null });
    const leadBar = track(timed ? 1 : 0);
    const lead = stat(timed ? 'Time left' : 'Question', leadValue, leadBar);
    lead.classList.add('hud__stat--lead');
    const scoreValue = h('span', { class: 'hud__value' });
    const comboValue = h('span', { class: 'hud__value' });
    const pips = Array.from({ length: COMBO_PIPS }, () => h('span', { class: 'pip' }));

    return {
      lead,
      leadValue,
      leadBar,
      scoreValue,
      comboValue,
      pips,
      buttons: [],
      hud: h('div', { class: 'hud' }, lead, stat('Correct', scoreValue), stat('Combo', comboValue, h('span', { class: 'pips', 'aria-hidden': 'true' }, pips))),
      prompt: h('div', { class: 'prompt', tabindex: '-1' }),
      options: h('div', { role: 'group', 'aria-label': 'Answers' }),
      news: h('div', { class: 'news' }),
      feedback: h('div', { role: 'status' }),
    };
  }

  function startRound() {
    const refocus = body.contains(document.activeElement);
    session = startSession(config.gameId);
    openBefore = openParts();
    round = config.createRound();
    asked = 0;
    score = 0;
    misses = [];
    multiplier = 1;
    pendingLevel = null;
    warned = false;
    newsUntil = 0;
    remaining = (config.seconds ?? 0) * 1000;
    view = buildView();
    body.replaceChildren(view.hud, view.prompt, view.options, view.news, view.feedback);
    ask(refocus);
  }

  function renderClock() {
    const seconds = Math.ceil(remaining / 1000);
    const label = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    if (view.leadValue.textContent !== label) view.leadValue.textContent = label;
    setFill(view.leadBar, remaining / (config.seconds * 1000));
    view.lead.toggleAttribute('data-low', seconds <= LOW_TIME_S);
    if (seconds <= LOW_TIME_S && !warned) {
      warned = true;
      announce(`${LOW_TIME_S} seconds left`);
    }
  }

  function renderHud() {
    if (timed) {
      renderClock();
    } else {
      view.leadValue.textContent = `${asked} / ${round.total}`;
      setFill(view.leadBar, (phase === 'question' ? asked - 1 : asked) / round.total);
    }
    view.scoreValue.textContent = score;

    const { combo } = session;
    const earned = comboMultiplier(combo);
    const badge = earned > 1 ? [h('span', { class: 'combo__mult', 'data-fresh': earned > multiplier }, `×${earned}`)] : [];
    view.comboValue.replaceChildren(String(combo), ...badge);
    view.pips.forEach((pip, index) => pip.classList.toggle('is-on', index < combo));
    multiplier = earned;
  }

  // The clock runs on wall time, so a throttled background tab cannot stretch a round.
  function startClock() {
    if (!timed || ticker !== null) return;
    lastTick = performance.now();
    ticker = setInterval(tick, TICK_MS);
  }

  function stopClock() {
    clearInterval(ticker);
    ticker = null;
  }

  function tick() {
    const now = performance.now();
    remaining = Math.max(0, remaining - (now - lastTick));
    lastTick = now;
    renderClock();
    if (remaining === 0) finish();
  }

  function ask(refocus) {
    question = round.next();
    if (!question) {
      finish();
      return;
    }
    phase = 'question';
    asked += 1;
    if (question.typing) showTyping();
    else if (question.blocks) showBlocks();
    else if (question.pairs) showMatch();
    else showOptions();
    view.prompt.replaceChildren(...[question.prompt].flat());
    view.feedback.replaceChildren();
    if (performance.now() >= newsUntil) view.news.replaceChildren();
    renderHud();
    if (refocus) view.prompt.focus({ preventScroll: true });
    view.hud.scrollIntoView({ block: 'nearest' });
    startClock();
  }

  function showBlocks() {
    view.board = blockBoard(question.blocks, (order) => {
      if (phase !== 'question') return;
      const correct = question.accepts(order);
      view.board.lock(correct);
      grade(order, correct);
    }, question.board);
    view.options.className = 'builder';
    view.options.replaceChildren(...view.board.nodes);
  }

  // A question with `typing` ({ target, guide }) is answered on the practice keyboard; `picked` is then the wrong keys pressed.
  function showTyping() {
    view.board = typingBoard(question.typing.target, (slips, clean) => {
      if (phase !== 'question') return;
      grade(slips, clean);
    }, question.typing);
    view.options.className = 'typing';
    view.options.replaceChildren(...view.board.nodes);
  }

  function showMatch() {
    view.board = matchBoard(question.pairs, (tries) => {
      if (phase !== 'question') return;
      if (tries.length > 0) {
        const missed = question.pairs.find(({ left }) => left === tries[0][0]);
        question = { ...question, key: missed.key, answerText: missed.answerText, review: { q: missed.left, a: missed.right } };
      }
      if (tries.length === 0) session.alsoRight(question.pairs.map(({ key }) => key));
      grade(tries, tries.length === 0);
    });
    view.options.className = 'matcher';
    view.options.replaceChildren(...view.board.nodes);
  }

  function showOptions() {
    view.buttons = question.options.map((option, index) =>
      h(
        'button',
        { class: 'option', type: 'button', onclick: () => answer(index) },
        h('span', { class: 'option__key', 'aria-hidden': 'true' }, index + 1),
        h('span', {}, option.label ?? ko(option.value)),
        h('span', { class: 'option__mark' }),
      ),
    );
    view.options.className = config.pair ? 'options options--pair' : 'options';
    view.options.replaceChildren(...view.buttons);
  }

  function answer(index) {
    if (phase !== 'question') return;
    const picked = question.options[index].value;
    view.buttons.forEach((button, i) => {
      const isAnswer = question.options[i].value === question.answer;
      button.disabled = true;
      button.dataset.state = isAnswer ? 'correct' : i === index ? 'wrong' : 'dim';
      if (isAnswer) button.lastChild.append(icon('check'), h('span', { class: 'sr-only' }, 'correct answer'));
      else if (i === index) button.lastChild.append(icon('x'), h('span', { class: 'sr-only' }, 'your answer, not correct'));
    });
    grade(picked, picked === question.answer);
  }

  function grade(picked, correct) {
    phase = 'feedback';
    const result = session.answer(correct, question.key);
    if (!correct) sfx.wrong();
    else if (result.multiplier > multiplier) sfx.combo();
    else sfx.right();
    round.answered?.(correct, picked);
    if (correct) score += 1;
    else misses.push(question.review);
    question.reveal?.();
    renderHud();
    showNews(result);

    if (correct && config.autoAdvance) {
      view.feedback.replaceChildren(h('p', { class: 'sr-only' }, 'Correct: ', ko(question.answerText)));
      beat = setTimeout(next, CORRECT_BEAT_MS);
    } else {
      stopClock();
      showFeedback(picked, correct, result);
    }

    if (timed && result.leveledTo) pendingLevel = result.leveledTo;
    celebrate(result, { holdLevelUp: timed, quick: config.autoAdvance });
  }

  // Stays until the next question. A round that moves on by itself keeps it long enough to read.
  function showNews(result) {
    const lines = newsFrom(result);
    if (lines.length === 0) return;
    view.news.replaceChildren(...lines.map((line) => h('p', { class: 'news__line' }, icon('check'), line)));
    newsUntil = config.autoAdvance ? performance.now() + NEWS_MS : 0;
  }

  // Everything needed to find and judge the question, as plain text for a messenger. Nothing is sent from here.
  function reportText(picked) {
    return [
      'Something looks wrong in Hangul Quest:',
      `Question: ${question.review.q}`,
      `Choices: ${(question.blocks ?? (question.typing && ['the practice keyboard']) ?? question.pairs?.map(({ left, right }) => `${left} = ${right}`) ?? question.options.map(({ value }) => value)).join(' / ')}`,
      `I picked: ${[picked].flat(2).join(' ')}`,
      `The app says: ${question.answer}`,
      `ID: ${question.key}`,
    ].join('\n');
  }

  function comesBack({ review }, correct) {
    if (review === undefined) return null;
    let text = 'Learned. It leaves your review list.';
    if (review) text = `${correct ? 'Comes back' : 'Saved to Review. It comes back'} ${inDays(review.due)}.`;
    return h('span', { class: 'hint' }, text);
  }

  function showFeedback(picked, correct, result) {
    const last = round.total !== undefined && asked >= round.total;
    const proceed = h('button', { class: 'btn btn--primary', type: 'button', onclick: next }, last ? 'See results' : 'Continue');
    const copied = h('div', { class: 'stack' });
    const report = async () => {
      await copyText(reportText(picked), copied, { done: 'Copied. Paste it in a message to whoever shared this app with you.', what: 'report' });
      copied.scrollIntoView({ block: 'nearest' });
    };
    view.feedback.replaceChildren(
      h(
        'div',
        { class: 'feedback', 'data-tone': correct ? 'success' : 'error' },
        h(
          'div',
          { class: 'feedback__head' },
          h('span', { class: 'feedback__icon' }, icon(correct ? 'check' : 'x')),
          h('p', { class: 'feedback__title' }, correct ? 'Correct' : 'Not quite'),
          correct && h('p', { class: 'feedback__xp num' }, `+${result.xp} XP`, result.multiplier > 1 && ` · ×${result.multiplier} combo`),
        ),
        !correct && h('p', { class: 'feedback__answer' }, 'Answer: ', h('strong', { lang: 'ko' }, question.answerText)),
        h('div', { class: 'feedback__body' }, question.explain(picked, correct)),
        h('div', { class: 'feedback__actions' }, proceed, h('button', { class: 'btn btn--small', type: 'button', onclick: report }, 'This looks wrong'), timed && h('span', { class: 'hint' }, 'The clock is paused.'), comesBack(result, correct)),
        copied,
      ),
    );
    proceed.focus({ preventScroll: true });
    view.feedback.scrollIntoView({ block: 'nearest' });
  }

  function next() {
    if (phase !== 'feedback') return;
    clearTimeout(beat);
    ask(body.contains(document.activeElement));
  }

  function review() {
    const unique = [...new Map(misses.map((miss) => [miss.q, miss])).values()];
    return h(
      'div',
      { class: 'review' },
      h('h3', { class: 'subtitle' }, 'Worth another look'),
      h(
        'ul',
        {},
        unique.slice(0, REVIEW_MAX).map((miss) => h('li', {}, h('span', {}, mixed(miss.q)), h('span', { class: 'review__answer' }, mixed(miss.a)))),
      ),
      unique.length > REVIEW_MAX && h('p', { class: 'hint' }, `And ${unique.length - REVIEW_MAX} more.`),
    );
  }

  function settle() {
    const { best, isNewBest } = session.finish(config.result ? config.result() : score);
    return isNewBest ? { flag: 'New best' } : { line: `Your best: ${config.best ? config.best(best) : best}` };
  }

  function finish() {
    stopClock();
    clearTimeout(beat);
    phase = 'summary';

    const { totals } = session;
    const outcome = config.settle ? config.settle(score, round.total) : settle();
    const replay = config.replay ? config.replay() : 'Play again';
    // Lighting a sign can open the next part of a resident's story.
    const tales = newlyOpen(openBefore);
    const heading = h('h2', { class: 'section-title', tabindex: '-1' }, timed ? 'Time’s up' : 'Round complete');
    body.replaceChildren(
      h(
        'section',
        { class: 'summary panel' },
        heading,
        h('p', { class: 'summary__score' }, h('span', { class: 'summary__num num' }, score), h('span', { class: 'summary__unit' }, config.unit(round.total))),
        h('p', { class: 'summary__best' }, outcome.flag && h('span', { class: 'flag' }, icon('check'), outcome.flag), outcome.line),
        config.tally && h('p', { class: 'hint' }, config.tally()),
        tales.map(({ resident, story }) =>
          h(
            'p',
            { class: 'summary__tale' },
            h('span', {}, ko(resident.name), ` has a new story: ${story.en}.`),
            h('a', { class: 'btn btn--small', href: `${residentHref(resident)}/${story.id}` }, 'Read it'),
          ),
        ),
        h('dl', { class: 'facts' }, fact('XP earned', `+${totals.xp}`), fact('Best combo', totals.maxCombo), fact('Missed', misses.length)),
        totals.badges.length > 0 &&
          h(
            'div',
            { class: 'earned' },
            h('h3', { class: 'subtitle' }, 'Badges earned'),
            h('ul', {}, totals.badges.map((badge) => h('li', {}, stamp(badge.glyph), badge.name))),
          ),
        config.extra?.(),
        misses.length > 0 && review(),
        h(
          'div',
          { class: 'actions' },
          replay && h('button', { class: config.extra ? 'btn' : 'btn btn--primary', type: 'button', onclick: startRound }, replay),
          (config.exits ?? HOME_EXIT).map((exit, index) => h('a', { class: !replay && !config.extra && index === 0 ? 'btn btn--primary' : 'btn', href: exit.href }, exit.label)),
        ),
      ),
    );
    heading.focus();
    if (pendingLevel) showLevelUp(pendingLevel);
  }

  // Number keys answer. Enter starts the round or continues, unless a button or link has focus and handles it itself.
  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
    if (phase === 'question' && (question.blocks || question.pairs || question.typing)) {
      if (view.board.press(event.key, event)) event.preventDefault();
      else if (question.blocks && event.key === 'Enter' && !isControl(event.target)) view.board.check();
      return;
    }
    if (phase === 'question' && /^[1-9]$/.test(event.key)) {
      const index = Number(event.key) - 1;
      if (index < question.options.length) {
        event.preventDefault();
        answer(index);
      }
      return;
    }
    if (event.key !== 'Enter' || isControl(event.target)) return;
    if (phase === 'intro') startRound();
    else next();
  }

  document.addEventListener('keydown', onKey);
  if (config.intro) showIntro();
  else startRound();

  return {
    unmount() {
      document.removeEventListener('keydown', onKey);
      stopClock();
      clearTimeout(beat);
      stopSpeaking();
    },
  };
}
