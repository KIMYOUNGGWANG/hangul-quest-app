import { getState, setSound } from '../../store.js';

// Short sound effects, made on the device with Web Audio: no files to load, and they work offline.
// They are separate from the Korean voice, which keeps playing when effects are off.
let on = getState().sound;
let context = null;

export const soundOn = () => on;

export function toggleSound() {
  on = !on;
  setSound(on);
  if (on) play(NOTES.right);
  return on;
}

// [frequency in Hz, start in seconds, length in seconds]
const NOTES = {
  right: { wave: 'sine', gain: 0.14, notes: [[659, 0, 0.09], [988, 0.08, 0.14]] },
  wrong: { wave: 'triangle', gain: 0.13, notes: [[220, 0, 0.12], [165, 0.11, 0.2]] },
  combo: { wave: 'sine', gain: 0.13, notes: [[523, 0, 0.08], [659, 0.07, 0.08], [784, 0.14, 0.08], [1047, 0.21, 0.2]] },
  pair: { wave: 'sine', gain: 0.1, notes: [[880, 0, 0.07]] },
  lit: { wave: 'triangle', gain: 0.12, notes: [[523, 0, 0.5], [784, 0.12, 0.5], [1047, 0.24, 0.7]] },
};

function play({ wave, gain, notes }) {
  if (!on) return;
  try {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return;
    context ??= new Audio();
    // Browsers keep audio asleep until a tap or key press. A sound asked for before that is simply skipped.
    if (context.state === 'suspended') context.resume();
    const now = context.currentTime;
    for (const [frequency, start, length] of notes) {
      const tone = context.createOscillator();
      const level = context.createGain();
      tone.type = wave;
      tone.frequency.value = frequency;
      level.gain.setValueAtTime(0, now + start);
      level.gain.linearRampToValueAtTime(gain, now + start + 0.01);
      level.gain.exponentialRampToValueAtTime(0.0001, now + start + length);
      tone.connect(level).connect(context.destination);
      tone.start(now + start);
      tone.stop(now + start + length + 0.02);
    }
  } catch {
    // Sound is a nicety: a device that refuses it still plays the game.
  }
}

export const sfx = Object.fromEntries(Object.keys(NOTES).map((name) => [name, () => play(NOTES[name])]));
