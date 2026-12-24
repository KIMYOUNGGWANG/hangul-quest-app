import { h } from './dom.js';
import { icon } from './icons.js';

const VOICE_WAIT_MS = 1500;
const RATE = 0.85;
const NO_VOICE = 'Listening is off: this device has no Korean voice.';

const supported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let lookup = null;

const findVoice = () => speechSynthesis.getVoices().find((voice) => /^ko([-_]|$)/i.test(voice.lang)) ?? null;

// Resolves to a Korean voice, or null when this browser cannot speak Korean.
// Some browsers fill the voice list late and never fire `voiceschanged` when it stays empty, so the wait has a deadline.
function koreanVoice() {
  if (!supported) return Promise.resolve(null);
  lookup ??= new Promise((resolve) => {
    const ready = findVoice();
    if (ready) {
      resolve(ready);
      return;
    }
    const settle = () => {
      clearTimeout(deadline);
      speechSynthesis.removeEventListener?.('voiceschanged', settle);
      const voice = findVoice();
      if (!voice) lookup = null;
      resolve(voice);
    };
    const deadline = setTimeout(settle, VOICE_WAIT_MS);
    speechSynthesis.addEventListener?.('voiceschanged', settle);
  });
  return lookup;
}

function speak(text, voice, button) {
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = RATE;
  const settle = () => button.removeAttribute('data-speaking');
  utterance.onend = settle;
  utterance.onerror = settle;
  button.setAttribute('data-speaking', '');
  speechSynthesis.speak(utterance);
}

// Says that listening is off, only when there is no Korean voice. For screens with many Listen buttons and one note.
export function voiceNote() {
  const slot = h('div', {});
  koreanVoice().then((voice) => !voice && slot.append(h('p', { class: 'hint' }, NO_VOICE)));
  return slot;
}

// A Listen button for `getText()`. It appears only once a Korean voice is found; otherwise a short note takes its place,
// unless `quiet`. For lists, `label` names each button for screen readers and leaves only the icon.
// `autoplay` also says it once on arrival; `onNoVoice` runs when there is no Korean voice.
export function listenControl(getText, { quiet = false, label = null, autoplay = false, onNoVoice } = {}) {
  const slot = h('div', { class: 'listen' });
  koreanVoice().then((voice) => {
    if (!voice) {
      if (!quiet) slot.append(h('p', { class: 'hint' }, NO_VOICE));
      onNoVoice?.();
      return;
    }
    const button = h('button', { class: 'btn btn--small', type: 'button', 'aria-label': label, onclick: () => speak(getText(), voice, button) }, icon('speaker'), !label && 'Listen');
    slot.append(button);
    if (autoplay && slot.isConnected) speak(getText(), voice, button);
  });
  return slot;
}

export function stopSpeaking() {
  if (supported) speechSynthesis.cancel();
}
