// Tiny WebAudio chimes, synthesised on the fly — no sound files. The context
// is created lazily on the first user gesture, as browsers require.

let context = null;

function ensureContext() {
  if (context) return context;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  return context;
}

function tone(freq, startOffset, duration, type = 'sine', gain = 0.16) {
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, start);
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(gain, start + 0.015);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

export function playHit() {
  tone(880, 0, 0.22);
  tone(1318.5, 0.07, 0.3);
}

export function playMiss() {
  tone(196, 0, 0.24, 'triangle', 0.14);
  tone(147, 0.08, 0.3, 'triangle', 0.12);
}

export function playHint() {
  tone(659.3, 0, 0.18, 'sine', 0.1);
  tone(987.8, 0.1, 0.24, 'sine', 0.1);
}

export function playSceneClear() {
  tone(523.3, 0, 0.24);
  tone(659.3, 0.1, 0.24);
  tone(784, 0.2, 0.34);
}

export function playWin() {
  [523.3, 659.3, 784, 1046.5, 1318.5].forEach((freq, i) => tone(freq, i * 0.13, 0.42));
}
