// Synthesized space sounds (Web Audio API). Nothing plays until the visitor turns Sound on.
const KEY = "solar-sound-enabled";

let ctx = null;
let master = null;
let noiseBuffer = null;
let ambience = null;
let enabled = false;

export function loadSoundPreference() {
  try {
    return window.localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

function makeNoise(context) {
  const length = context.sampleRate * 2;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brown noise = deep rumble
    data[i] = last * 3.5;
  }
  return buffer;
}

function ensureContext() {
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  ctx = new AudioCtx();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  noiseBuffer = makeNoise(ctx);
  return ctx;
}

function startAmbience() {
  if (ambience || !ctx) return;

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 260;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.35;
  noise.connect(lowpass);
  lowpass.connect(noiseGain);
  noiseGain.connect(master);

  const o1 = ctx.createOscillator();
  o1.type = "sine";
  o1.frequency.value = 55;
  const o2 = ctx.createOscillator();
  o2.type = "sine";
  o2.frequency.value = 82.6;
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.05;
  o1.connect(droneGain);
  o2.connect(droneGain);
  droneGain.connect(master);

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 90;
  lfo.connect(lfoGain);
  lfoGain.connect(lowpass.frequency);

  [noise, o1, o2, lfo].forEach((n) => n.start());
  ambience = { nodes: [noise, o1, o2, lfo] };
}

export function setSoundEnabled(on) {
  enabled = on;
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }

  if (on) {
    const c = ensureContext();
    if (!c) return false;
    if (c.resume) c.resume();
    startAmbience();
    master.gain.cancelScheduledValues(c.currentTime);
    master.gain.setTargetAtTime(0.5, c.currentTime, 0.4);
  } else if (ctx) {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
  }
  return true;
}

function tone({ freq, to, dur, gain = 0.15, type = "sine", delay = 0 }) {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst({ dur, from, to, gain, type = "lowpass", q = 1 }) {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t, Math.random());
  src.stop(t + dur + 0.05);
}

export const playHover = () => tone({ freq: 660, to: 880, dur: 0.09, gain: 0.04 });

export const playClick = () => {
  tone({ freq: 520, to: 1040, dur: 0.12, gain: 0.12 });
  tone({ freq: 1040, dur: 0.2, gain: 0.05, delay: 0.05 });
};

export const playWhoosh = () =>
  noiseBurst({ dur: 0.9, from: 200, to: 2200, gain: 0.2, type: "bandpass", q: 0.8 });

export const playBoom = (pitch = 1) => {
  noiseBurst({ dur: 1.6, from: 2400, to: 60, gain: 0.55 });
  tone({ freq: 90 * pitch, to: 28, dur: 1.4, gain: 0.5 });
  tone({ freq: 180 * pitch, to: 50, dur: 0.8, gain: 0.18, type: "triangle" });
};