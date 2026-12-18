// audio.js — procedural WebAudio: soft pentatonic plucks for card play,
// paper swishes, a low drum for attacks and a lantern-chime arpeggio for
// victory. No audio files; everything is synthesized on first user input.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, { type = 'sine', dur = 0.25, gain = 0.12, when = 0, slide = null } = {}) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst({ dur = 0.16, gain = 0.1, freq = 1400, when = 0 } = {}) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

// Pentatonic ladder (C major pentatonic) for pleasant random plucks.
const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784];

export const sfx = {
  draw() { noiseBurst({ dur: 0.1, gain: 0.05, freq: 2200 }); },
  play() {
    noiseBurst({ dur: 0.14, gain: 0.09, freq: 1600 });
    tone(SCALE[3 + Math.floor(Math.random() * 4)], { type: 'triangle', dur: 0.3, gain: 0.1, when: 0.03 });
  },
  spell() {
    tone(880, { type: 'sine', dur: 0.4, gain: 0.1, slide: 1560 });
    tone(1320, { type: 'sine', dur: 0.34, gain: 0.06, when: 0.06, slide: 1980 });
  },
  attack() {
    tone(96, { type: 'sine', dur: 0.28, gain: 0.22, slide: 52 });
    noiseBurst({ dur: 0.12, gain: 0.12, freq: 700 });
  },
  hurt() { tone(196, { type: 'square', dur: 0.16, gain: 0.05, slide: 147 }); },
  death() {
    noiseBurst({ dur: 0.3, gain: 0.1, freq: 500 });
    tone(392, { type: 'triangle', dur: 0.4, gain: 0.08, slide: 196 });
  },
  heal() {
    tone(659.3, { type: 'sine', dur: 0.35, gain: 0.08 });
    tone(987.8, { type: 'sine', dur: 0.4, gain: 0.07, when: 0.09 });
  },
  turn() { tone(523.3, { type: 'triangle', dur: 0.22, gain: 0.07 }); },
  error() { tone(164.8, { type: 'square', dur: 0.14, gain: 0.045 }); },
  victory() {
    [0, 2, 4, 5, 7, 8].forEach((step, i) =>
      tone(SCALE[step], { type: 'triangle', dur: 0.55, gain: 0.12, when: i * 0.13 }));
    noiseBurst({ dur: 0.5, gain: 0.04, freq: 3200, when: 0.5 });
  },
  defeat() {
    [4, 3, 2, 0].forEach((step, i) =>
      tone(SCALE[step] / 2, { type: 'triangle', dur: 0.6, gain: 0.11, when: i * 0.2 }));
  },
};
