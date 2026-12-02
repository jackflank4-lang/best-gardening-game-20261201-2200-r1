// Tiny WebAudio garden sounds, synthesised live: no audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain, freq) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  plant() { tone(320, 0.12, "sine", 0.08, 180); },
  water() { noiseBurst(0.35, 0.12, 1400); },
  harvest() { tone(660, 0.1, "triangle", 0.09); setTimeout(() => tone(880, 0.14, "triangle", 0.09), 70); },
  coin() { tone(990, 0.08, "square", 0.04); setTimeout(() => tone(1320, 0.12, "square", 0.04), 60); },
  hoe() { noiseBurst(0.12, 0.1, 500); tone(140, 0.1, "sine", 0.07, 90); },
  day() { tone(523, 0.16, "triangle", 0.08); setTimeout(() => tone(784, 0.2, "triangle", 0.08), 110); },
  deny() { tone(180, 0.14, "sawtooth", 0.035, 140); },
};
