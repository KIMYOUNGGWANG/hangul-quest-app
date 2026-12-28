import { h } from './ui/shared/dom.js';
import { closeLevelUp } from './ui/shared/notify.js';
import { mountTopbar, setChrome } from './ui/shared/shell.js';

// Hash routes, so the app works from any static host and any sub-folder. Each screen loads when first opened.
const ROUTES = [
  [/^\/$/, () => import('./ui/home.js')],
  [/^\/daily$/, () => import('./ui/daily.js')],
  [/^\/first-words(?:\/(read|listen))?$/, () => import('./ui/first-words.js')],
  [/^\/numbers(?:\/(read|listen))?$/, () => import('./ui/numbers.js')],
  [/^\/particle-rush$/, () => import('./ui/particle-rush.js')],
  [/^\/sentences$/, () => import('./ui/sentences.js')],
  [/^\/send$/, () => import('./ui/send.js')],
  [/^\/make-sign$/, () => import('./ui/make-sign.js')],
  [/^\/sent\/(.*)$/, () => import('./ui/sent.js')],
  [/^\/sign\/([\w-]*)(?:\/(play))?$/, () => import('./ui/sign.js')],
  [/^\/loanwords$/, () => import('./ui/loanwords.js')],
  [/^\/time-machine$/, () => import('./ui/time-machine.js')],
  [/^\/chat$/, () => import('./ui/chat.js')],
  [/^\/dictation$/, () => import('./ui/dictation.js')],
  [/^\/challenge(?:\/(.*))?$/, () => import('./ui/challenge.js')],
  [/^\/stories(?:\/([\w-]+))?(?:\/(quiz))?$/, () => import('./ui/stories.js')],
  [/^\/resident\/([\w-]+)(?:\/([\w-]+))?(?:\/(quiz))?$/, () => import('./ui/resident.js')],
  [/^\/fan-words$/, () => import('./ui/fan-words.js')],
  [/^\/drama-lines$/, () => import('./ui/drama-lines.js')],
  [/^\/cheers$/, () => import('./ui/cheers.js')],
  [/^\/titles$/, () => import('./ui/titles.js')],
  [/^\/tickets$/, () => import('./ui/tickets.js')],
  [/^\/street$/, () => import('./ui/street.js')],
  [/^\/keyboard(?:\/([\w-]+))?$/, () => import('./ui/keyboard.js')],
  [/^\/speak(?:\/([\w-]+))?$/, () => import('./ui/speak.js')],
  [/^\/words$/, () => import('./ui/words.js')],
  [/^\/weak(?:\/([\w-]+))?$/, () => import('./ui/weak.js')],
  [/^\/speed-ears$/, () => import('./ui/speed-ears.js')],
  [/^\/sound-twins$/, () => import('./ui/sound-twins.js')],
  [/^\/sound-detective$/, () => import('./ui/sound-detective.js')],
  [/^\/politeness-ladder$/, () => import('./ui/politeness-ladder.js')],
  [/^\/nuance-cards(?:\/([\w-]+))?(?:\/(quiz))?$/, () => import('./ui/nuance-cards.js')],
  [/^\/hangul(?:\/([\w-]+))?(?:\/(quiz|write))?$/, () => import('./ui/hangul.js')],
  [/^\/review$/, () => import('./ui/review.js')],
  [/^\/fix\/([\w/:-]+)$/, () => import('./ui/review.js')],
  [/^\/skip\/([\w-]+)$/, () => import('./ui/skip.js')],
  [/^\/strokes$/, () => import('./ui/strokes.js')],
  [/^\/sentence-check$/, () => import('./ui/sentence-check.js')],
  [/^\/pron-lab$/, () => import('./ui/pron-lab.js')],
  [/^\/progress(?:\/(keep))?$/, () => import('./ui/progress.js')],
  [/^\/credits$/, () => import('./ui/credits.js')],
];

const main = document.getElementById('main');
let screen = null;
let visit = 0;
let outdated = false;

function problem(title, text, retry) {
  main.replaceChildren(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, title), h('p', { class: 'lede' }, text)),
      h(
        'div',
        { class: 'actions' },
        retry && h('button', { class: 'btn btn--primary', type: 'button', onclick: show }, 'Try again'),
        h('a', { class: retry ? 'btn' : 'btn btn--primary', href: '#/' }, 'Go to home'),
      ),
    ),
  );
  return { title };
}

async function show() {
  if (outdated) {
    location.reload();
    return;
  }
  const ticket = ++visit;
  const arriving = screen !== null;
  const path = location.hash.startsWith('#/') ? location.hash.slice(1) : '/';
  const route = ROUTES.find(([pattern]) => pattern.test(path));

  let module = null;
  if (route) {
    try {
      module = await route[1]();
    } catch (error) {
      console.error(error);
    }
    if (ticket !== visit) return;
  }

  screen?.unmount?.();
  closeLevelUp();
  main.replaceChildren();

  if (!route) {
    screen = problem('Page not found', 'That address does not match any screen in Hangul Quest.', false);
  } else if (!module) {
    screen = problem('This screen could not load', 'Its files did not arrive. Check your connection, then try again.', true);
  } else {
    try {
      screen = module.mount(main, path.match(route[0]).slice(1));
    } catch (error) {
      console.error(error);
      screen = problem('This screen hit a problem', 'Something went wrong while opening it. Trying again may help.', true);
    }
  }

  setChrome(screen);
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (arriving) main.querySelector('h1')?.focus();

  // A sign that flickers offers to fix its light before anything else on its screen.
  if (path !== '/') {
    const { fixBanner } = await import('./ui/shared/fix-banner.js');
    const banner = ticket === visit ? fixBanner(path) : null;
    if (banner) (main.querySelector('.screen-head') ?? main.firstElementChild)?.after(banner);
  }
}

document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});

mountTopbar();
window.addEventListener('hashchange', show);
show();

// Offline copy of the app. When a new version takes over, the page reloads at the next change of screen, never mid-question.
// Off on localhost, so edits show at once while developing.
if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  const { serviceWorker } = navigator;
  const hadVersion = serviceWorker.controller !== null;
  serviceWorker.addEventListener('controllerchange', () => {
    outdated = hadVersion;
  });
  serviceWorker.register('sw.js').catch((error) => console.warn('Offline use is off:', error));
}
