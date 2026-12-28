// Keeps a full copy of the app, so it opens without a connection. Each version has its own cache and is stored whole,
// so files from two versions never mix. The next two lines are written by `bun web/update-sw.js`.
const VERSION = '1f75c5f8cf0c';
const FILES = ['icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'index.html', 'manifest.webmanifest', 'src/data/chats.js', 'src/data/hallyu.js', 'src/data/honorifics.js', 'src/data/keyboard.js', 'src/data/letters.js', 'src/data/loanwords.js', 'src/data/nouns.js', 'src/data/numbers.js', 'src/data/phrases.js', 'src/data/pronounce-items.js', 'src/data/residents.js', 'src/data/sentences.js', 'src/data/similar.js', 'src/data/sound-twins.js', 'src/data/speak.js', 'src/data/speeds.js', 'src/data/stories.js', 'src/data/street.js', 'src/data/strokes.js', 'src/data/verbs.js', 'src/engine/calendar.js', 'src/engine/challenge.js', 'src/engine/code.js', 'src/engine/conjugate.js', 'src/engine/dictation.js', 'src/engine/flicker.js', 'src/engine/hangul.js', 'src/engine/keyboard.js', 'src/engine/listening.js', 'src/engine/numbers.js', 'src/engine/particles.js', 'src/engine/pronounce.js', 'src/engine/residents.js', 'src/engine/review.js', 'src/engine/romanize.js', 'src/engine/sent.js', 'src/engine/sentences.js', 'src/engine/sign.js', 'src/engine/skills.js', 'src/engine/speak.js', 'src/engine/strokes.js', 'src/main.js', 'src/store.js', 'src/ui/backup.js', 'src/ui/challenge.js', 'src/ui/chat.js', 'src/ui/cheers.js', 'src/ui/credits.js', 'src/ui/daily.js', 'src/ui/dictation.js', 'src/ui/drama-lines.js', 'src/ui/fan-words.js', 'src/ui/first-words.js', 'src/ui/hangul.js', 'src/ui/home.js', 'src/ui/keyboard.js', 'src/ui/loanwords.js', 'src/ui/make-sign.js', 'src/ui/nuance-cards.js', 'src/ui/numbers.js', 'src/ui/particle-rush.js', 'src/ui/politeness-ladder.js', 'src/ui/progress.js', 'src/ui/pron-lab.js', 'src/ui/resident.js', 'src/ui/review.js', 'src/ui/send.js', 'src/ui/sent.js', 'src/ui/sentence-check.js', 'src/ui/sentences.js', 'src/ui/shared/alleys.js', 'src/ui/shared/blocks.js', 'src/ui/shared/copy.js', 'src/ui/shared/daily.js', 'src/ui/shared/distractors.js', 'src/ui/shared/dom.js', 'src/ui/shared/fix-banner.js', 'src/ui/shared/game.js', 'src/ui/shared/games.js', 'src/ui/shared/icons.js', 'src/ui/shared/install.js', 'src/ui/shared/keyboard.js', 'src/ui/shared/link.js', 'src/ui/shared/listening.js', 'src/ui/shared/match.js', 'src/ui/shared/notify.js', 'src/ui/shared/random.js', 'src/ui/shared/read-listen.js', 'src/ui/shared/recall.js', 'src/ui/shared/recorder.js', 'src/ui/shared/residents.js', 'src/ui/shared/rules.js', 'src/ui/shared/sfx.js', 'src/ui/shared/shell.js', 'src/ui/shared/speech.js', 'src/ui/shared/stroke-art.js', 'src/ui/shared/widgets.js', 'src/ui/shared/words.js', 'src/ui/shared/write-pad.js', 'src/ui/sign.js', 'src/ui/skip.js', 'src/ui/sound-detective.js', 'src/ui/sound-twins.js', 'src/ui/speak.js', 'src/ui/speed-ears.js', 'src/ui/stories.js', 'src/ui/street.js', 'src/ui/strokes.js', 'src/ui/tickets.js', 'src/ui/time-machine.js', 'src/ui/titles.js', 'src/ui/weak.js', 'src/ui/words.js', 'styles.css'];

const PREFIX = 'hangul-quest-';
const CACHE = PREFIX + VERSION;

// The query skips copies of the previous version still held by the host's CDN.
async function store(cache, file) {
  const response = await fetch(`${file}?v=${VERSION}`, { cache: 'reload' });
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  await cache.put(file, response);
}

async function install() {
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map((file) => store(cache, file)));
  await self.skipWaiting();
}

async function activate() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)));
  await self.clients.claim();
}

async function answer(request) {
  const cache = await caches.open(CACHE);
  const stored = await cache.match(request.mode === 'navigate' ? 'index.html' : request, { ignoreSearch: true });
  return stored ?? fetch(request);
}

self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) => event.waitUntil(activate()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method === 'GET' && new URL(request.url).origin === self.location.origin) event.respondWith(answer(request));
});
