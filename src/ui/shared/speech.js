import { pickVoice } from '../../engine/listening.js';
import { h } from './dom.js';
import { icon } from './icons.js';

const VOICE_WAIT_MS = 1500;
const RATE = 0.85;
const NO_VOICE = 'Listening is off: this device has no Korean voice.';

const supported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let lookup = null;

const findVoice = () => pickVoice(speechSynthesis.getVoices());

// Resolves to a Korean voice, or null when this browser cannot speak Korean.
// Some browsers fill the voice list late and never fire `voiceschanged` when it stays empty, so the wait has a deadline.
export function koreanVoice() {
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

function speak(text, voice, button, rate) {
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = rate;
  const settle = () => button?.removeAttribute('data-speaking');
  utterance.onend = settle;
  utterance.onerror = settle;
  button?.setAttribute('data-speaking', '');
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
// `rate` is the speed and `text` the words on the button.
export function listenControl(getText, { quiet = false, label = null, autoplay = false, onNoVoice, rate = RATE, text = 'Listen' } = {}) {
  const slot = h('div', { class: 'listen' });
  koreanVoice().then((voice) => {
    if (!voice) {
      if (!quiet) slot.append(h('p', { class: 'hint' }, NO_VOICE));
      onNoVoice?.();
      return;
    }
    const button = h('button', { class: 'btn btn--small', type: 'button', 'aria-label': label, onclick: () => speak(getText(), voice, button, rate) }, icon('speaker'), !label && text);
    slot.append(button);
    if (autoplay && slot.isConnected) speak(getText(), voice, button, rate);
  });
  return slot;
}

// Says something without a button, for a moment the app chooses itself. Silent on a device with no Korean voice.
export function say(text) {
  koreanVoice().then((voice) => {
    if (voice) speak(text, voice, null, RATE);
  });
}

// Says something and resolves when it has been said, at once on a device with no Korean voice. For playing things in turn.
export function sayThen(text, rate = RATE) {
  return koreanVoice().then(
    (voice) =>
      new Promise((resolve) => {
        if (!voice) {
          resolve(false);
          return;
        }
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = rate;
        utterance.onend = () => resolve(true);
        utterance.onerror = () => resolve(false);
        speechSynthesis.speak(utterance);
      }),
  );
}

export function stopSpeaking() {
  if (supported) speechSynthesis.cancel();
}
