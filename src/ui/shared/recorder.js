// Records the learner's own voice so they can hear it next to the model. The sound stays in this page's memory:
// it is never stored or sent, and `discard` drops it. The microphone is on only while recording.
const MAX_MS = 8000;

export const canRecord = () => Boolean(navigator.mediaDevices?.getUserMedia) && 'MediaRecorder' in window;

// `onChange(state)` hears 'recording', 'ready' (there is a take to play), 'idle', 'denied' and 'failed'.
export function createRecorder(onChange) {
  const player = new Audio();
  let stream = null;
  let recorder = null;
  let timer = null;
  let url = null;
  let starting = false;

  function release() {
    clearTimeout(timer);
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    recorder = null;
  }

  function discard() {
    player.pause();
    player.removeAttribute('src');
    if (url) URL.revokeObjectURL(url);
    url = null;
  }

  async function start() {
    if (recorder || starting) return;
    starting = true;
    discard();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const active = new MediaRecorder(stream);
      recorder = active;
      active.ondataavailable = (event) => event.data.size > 0 && chunks.push(event.data);
      active.onstop = () => {
        const cancelled = recorder !== active;
        if (!cancelled) release();
        if (cancelled || chunks.length === 0) return;
        url = URL.createObjectURL(new Blob(chunks, { type: active.mimeType || chunks[0].type }));
        player.src = url;
        onChange('ready');
      };
      active.start();
      timer = setTimeout(stop, MAX_MS);
      onChange('recording');
    } catch (error) {
      release();
      onChange(error?.name === 'NotAllowedError' || error?.name === 'SecurityError' ? 'denied' : 'failed');
    } finally {
      starting = false;
    }
  }

  function stop() {
    clearTimeout(timer);
    if (recorder?.state === 'recording') recorder.stop();
  }

  return {
    start,
    stop,
    get recording() {
      return recorder !== null;
    },
    get hasTake() {
      return url !== null;
    },
    // Plays the take from the start. Resolves when it ends or cannot play.
    play() {
      if (!url) return Promise.resolve();
      return new Promise((resolve) => {
        player.onended = resolve;
        player.onerror = resolve;
        player.currentTime = 0;
        player.play().catch(resolve);
      });
    },
    // Forgets the take and turns the microphone off.
    reset() {
      const active = recorder;
      release();
      if (active?.state === 'recording') active.stop();
      discard();
      onChange('idle');
    },
  };
}
