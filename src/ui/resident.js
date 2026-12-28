import { RESIDENTS } from '../data/residents.js';
import { finishTale } from '../store.js';
import { h, ko } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { icon } from './shared/icons.js';
import { residentHref, standing } from './shared/residents.js';
import { listenControl, stopSpeaking, voiceNote } from './shared/speech.js';
import { count } from './shared/widgets.js';
import { question, storyLine } from './stories.js';

// Missed questions are saved under this name, apart from the Mini Stories game, so they come back at the resident's window.
const SOURCE = 'resident';
const HOME = { href: '#/', label: 'Back to the alley' };

const all = () => RESIDENTS.flatMap((resident) => resident.stories.map((story) => ({ resident, story })));

export function recall(id) {
  const [storyId, index] = id.split('|');
  const found = all().find(({ story }) => story.id === storyId);
  return found && found.story.quiz.some((_, number) => String(number) === index) ? () => question(found.story, Number(index), SOURCE) : null;
}

function missing(main) {
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, 'Nobody lives here'), h('p', { class: 'lede' }, 'That address does not match a resident of the alleys.')),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: HOME.href }, HOME.label)),
    ),
  );
  return { title: 'Nobody lives here' };
}

// The resident's three parts: open ones to read, locked ones with what opens them.
function list(main, resident) {
  const { alley, parts, read } = standing(resident);
  const title = `${resident.en}’s story`;
  main.append(
    h(
      'div',
      { class: 'screen' },
      h(
        'header',
        { class: 'screen-head' },
        h('p', { class: 'resident__place', lang: 'ko' }, `${resident.place} · ${resident.name}`),
        h('h1', { tabindex: '-1' }, title),
        h('p', { class: 'lede' }, `${resident.en} lives in the ${alley.title} alley, at ${resident.placeEn}. The story opens part by part as you light the alley’s signs. ${read} of ${parts.length} read.`),
      ),
      h(
        'ol',
        { class: 'card-list' },
        parts.map(({ story, open, read: done, toGo }, index) =>
          h(
            'li',
            {},
            open
              ? h(
                  'a',
                  { class: 'tile', href: `${residentHref(resident)}/${story.id}` },
                  h('h2', { class: 'tile__sample', lang: 'ko' }, story.title),
                  h('p', { class: 'tile__title' }, `Part ${index + 1}. ${story.en}`),
                  h('p', { class: 'tile__meta' }, done ? h('span', { class: 'done' }, icon('check'), 'Read') : h('span', { class: 'resident__new' }, 'New')),
                )
              : h(
                  'div',
                  { class: 'tile tile--locked' },
                  h('h2', { class: 'tile__sample', lang: 'ko' }, story.title),
                  h('p', { class: 'tile__title' }, `Part ${index + 1}. Locked`),
                  h('p', { class: 'tile__meta' }, `Light ${count(toGo, 'more sign')} in the ${alley.title} alley.`),
                ),
          ),
        ),
      ),
      h('div', { class: 'actions' }, h('a', { class: 'btn', href: HOME.href }, HOME.label)),
    ),
  );
  return { title };
}

function read(main, resident, story) {
  const back = { href: residentHref(resident), label: resident.en };
  main.append(
    h(
      'div',
      { class: 'screen study' },
      h(
        'header',
        { class: 'screen-head' },
        h('p', { class: 'resident__place', lang: 'ko' }, `${resident.place} · ${resident.name}`),
        h('h1', { tabindex: '-1', lang: 'ko' }, story.title),
        h('p', { class: 'lede' }, `${story.en}. Tap a word to see what it means.`),
      ),
      voiceNote(),
      h('ol', { class: 'panel rows' }, story.lines.map(storyLine)),
      h('div', { class: 'actions' }, h('a', { class: 'btn btn--primary', href: `${residentHref(resident)}/${story.id}/quiz` }, `Answer ${story.quiz.length} questions`)),
    ),
  );
  return { title: story.en, back, unmount: stopSpeaking };
}

function quiz(main, resident, story) {
  const storyHref = `${residentHref(resident)}/${story.id}`;
  // The part after this one, when it is already open.
  const { parts } = standing(resident);
  const following = parts[parts.findIndex((part) => part.story === story) + 1];
  const game = mountGame(main, {
    gameId: SOURCE,
    heading: ko(story.title),
    lede: 'Read the line, then answer.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const deck = story.quiz.map((_, index) => index);
      return { total: deck.length, next: () => (deck.length > 0 ? question(story, deck.shift(), SOURCE) : null) };
    },
    settle() {
      finishTale(story.id);
      const { parts, read: done, fresh } = standing(resident);
      const locked = parts.find((part) => !part.open);
      const line = fresh
        ? `${done} of ${parts.length} parts read. The next part is open.`
        : locked
          ? `${done} of ${parts.length} parts read. Light ${count(locked.toGo, 'more sign')} for the next part.`
          : `All ${parts.length} parts of ${resident.en}’s story read.`;
      return { line };
    },
    replay: () => null,
    exits: [
      following?.open ? { href: `${residentHref(resident)}/${following.story.id}`, label: `Next: ${following.story.en}` } : HOME,
      { href: residentHref(resident), label: `${resident.en}’s story` },
    ],
  });
  return { title: story.en, back: { href: storyHref, label: 'Story' }, ...game };
}

export function mount(main, [residentId, storyId, mode]) {
  const resident = RESIDENTS.find(({ id }) => id === residentId);
  if (!resident) return missing(main);
  if (!storyId) return list(main, resident);
  // A locked part cannot be opened by typing its address.
  const part = standing(resident).parts.find(({ story }) => story.id === storyId);
  if (!part || !part.open) return list(main, resident);
  return mode === 'quiz' ? quiz(main, resident, part.story) : read(main, resident, part.story);
}
