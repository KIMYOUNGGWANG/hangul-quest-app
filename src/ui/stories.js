import { STORIES } from '../data/stories.js';
import { finishStory, getState } from '../store.js';
import { h, ko } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { entry } from './shared/games.js';
import { icon } from './shared/icons.js';
import { shuffle } from './shared/random.js';
import { listenControl, stopSpeaking, voiceNote } from './shared/speech.js';

const info = entry('stories');
const LIST = { href: info.href, label: 'Stories' };

function list(main) {
  const { stories } = getState();
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, info.title), h('p', { class: 'lede' }, 'Five short lines each. Tap any word you do not know.')),
      h(
        'ul',
        { class: 'card-list' },
        STORIES.map((story) =>
          h(
            'li',
            {},
            h(
              'a',
              { class: 'tile', href: `${info.href}/${story.id}` },
              h('h2', { class: 'tile__sample', lang: 'ko' }, story.title),
              h('p', { class: 'tile__title' }, story.en),
              stories.includes(story.id) && h('p', { class: 'tile__meta' }, h('span', { class: 'done' }, icon('check'), 'Read')),
            ),
          ),
        ),
      ),
    ),
  );
  return { title: info.title };
}

function wordButton([word, gloss]) {
  const meaning = h('span', { class: 'gloss__en', hidden: true }, gloss);
  const button = h('button', { class: 'gloss', type: 'button', 'aria-expanded': 'false', onclick: toggle }, ko(word), meaning);
  function toggle() {
    meaning.hidden = !meaning.hidden;
    button.setAttribute('aria-expanded', String(!meaning.hidden));
  }
  return button;
}

export function storyLine(line) {
  return h(
    'li',
    { class: 'story__line' },
    h('p', { class: 'story__ko' }, line.words.map(wordButton)),
    listenControl(() => line.text, { quiet: true, label: `Listen: ${line.text}` }),
    h('details', { class: 'story__en' }, h('summary', {}, 'English'), h('p', {}, line.en)),
  );
}

function read(main, story) {
  main.append(
    h(
      'div',
      { class: 'screen study' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1', lang: 'ko' }, story.title), h('p', { class: 'lede' }, `${story.en}. Tap a word to see what it means.`)),
      voiceNote(),
      h('ol', { class: 'panel rows' }, story.lines.map(storyLine)),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: `${info.href}/${story.id}/quiz` }, `Answer ${story.quiz.length} questions`)),
    ),
  );
  return { title: story.en, back: LIST, unmount: stopSpeaking };
}

// `source` is the review name the question is saved under: the Mini Stories game, or a resident's story.
export function question(story, index, source = info.id) {
  const { ask, from, options, answer } = story.quiz[index];
  const lines = from.map((line) => story.lines[line]);
  return {
    key: `${source}:${story.id}|${index}`,
    prompt: [lines.map(({ text }) => h('p', { class: 'prompt__ko', lang: 'ko', 'data-size': 's' }, text)), h('p', { class: 'prompt__scene' }, ask)].flat(),
    options: shuffle(options).map((value) => ({ value, label: value })),
    answer,
    answerText: answer,
    explain: () => lines.map(({ text, en }) => h('p', {}, ko(text), ' ', en)),
    review: { q: ask, a: answer },
  };
}

export function recall(id) {
  const [storyId, index] = id.split('|');
  const story = STORIES.find((item) => item.id === storyId);
  return story && story.quiz.some((_, number) => String(number) === index) ? () => question(story, Number(index)) : null;
}

function quiz(main, story) {
  const storyHref = `${info.href}/${story.id}`;
  const following = STORIES[STORIES.indexOf(story) + 1];
  const game = mountGame(main, {
    gameId: info.id,
    heading: ko(story.title),
    lede: 'Read the line, then answer.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const deck = story.quiz.map((_, index) => index);
      return { total: deck.length, next: () => (deck.length > 0 ? question(story, deck.shift()) : null) };
    },
    settle() {
      finishStory(story.id);
      const { stories } = getState();
      return { line: `${STORIES.filter(({ id }) => stories.includes(id)).length} of ${STORIES.length} stories read.` };
    },
    replay: () => null,
    exits: [following ? { href: `${info.href}/${following.id}`, label: `Next: ${following.en}` } : { href: info.href, label: 'All stories' }, { href: storyHref, label: 'Back to the story' }],
  });
  return { title: story.en, back: { href: storyHref, label: 'Story' }, ...game };
}

export function mount(main, [id, mode]) {
  const story = STORIES.find((item) => item.id === id);
  if (!story) return list(main);
  return mode === 'quiz' ? quiz(main, story) : read(main, story);
}
