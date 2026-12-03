import { rng } from '../kit/rng.js';

function env(g, t, a, d, peak, sustain = 0) {
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(sustain, 0.0001), t + a + d);
}

export function tone(ac, out, t, { freq, dur = 0.3, type = 'square', vol = 0.2, a = 0.005, glideTo = null }) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  env(g, t, a, dur, vol);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + a + dur + 0.05);
}

// Seeded noise so every render of the score is identical.
function noiseBuffer(ac, seconds, seed) {
  const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * seconds), ac.sampleRate);
  const d = b.getChannelData(0), r = rng(seed);
  for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  return b;
}

export function noise(ac, out, t, { dur = 0.1, vol = 0.2, filter = 'highpass', freq = 6000, q = 1, seed = 1, sweepTo = null }) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuffer(ac, dur + 0.05, seed);
  f.type = filter;
  f.frequency.setValueAtTime(freq, t);
  f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  env(g, t, 0.002, dur, vol);
  s.connect(f).connect(g).connect(out);
  s.start(t);
  s.stop(t + dur + 0.05);
}

export const kick = (ac, out, t, vol = 0.9) => tone(ac, out, t, { freq: 140, glideTo: 45, dur: 0.28, type: 'sine', vol });
export const hat = (ac, out, t, vol = 0.12, seed = 1) => noise(ac, out, t, { dur: 0.05, vol, freq: 8000, seed });
export const snare = (ac, out, t, vol = 0.35, seed = 2) => noise(ac, out, t, { dur: 0.16, vol, filter: 'bandpass', freq: 1800, q: 0.8, seed });

export const SFX = {
  screech: (ac, out, t) => tone(ac, out, t, { freq: 1900, glideTo: 900, dur: 0.7, type: 'sawtooth', vol: 0.08 }),
  stamp: (ac, out, t) => { kick(ac, out, t, 0.8); noise(ac, out, t, { dur: 0.08, vol: 0.5, filter: 'lowpass', freq: 900, seed: 7 }); },
  'ledger-stamp': (ac, out, t) => SFX.stamp(ac, out, t),
  winch: (ac, out, t) => tone(ac, out, t, { freq: 90, glideTo: 180, dur: 1.2, type: 'sawtooth', vol: 0.07 }),
  clunk: (ac, out, t) => { tone(ac, out, t, { freq: 220, glideTo: 80, dur: 0.18, type: 'square', vol: 0.25 }); noise(ac, out, t, { dur: 0.1, vol: 0.3, filter: 'lowpass', freq: 1200, seed: 9 }); },
  tick: (ac, out, t) => tone(ac, out, t, { freq: 2400, dur: 0.03, type: 'square', vol: 0.08 }),
  slap: (ac, out, t) => noise(ac, out, t, { dur: 0.12, vol: 0.45, filter: 'bandpass', freq: 2500, q: 0.6, seed: 11 }),
  thud: (ac, out, t) => kick(ac, out, t, 0.7),
  flip: (ac, out, t) => noise(ac, out, t, { dur: 0.25, vol: 0.18, filter: 'bandpass', freq: 3000, sweepTo: 6000, seed: 13 }),
  key: (ac, out, t, seed = 1) => noise(ac, out, t, { dur: 0.018, vol: 0.12, filter: 'bandpass', freq: 3200 + (seed % 5) * 300, q: 1.2, seed: 300 + seed }),
  click: (ac, out, t) => tone(ac, out, t, { freq: 1500, dur: 0.02, type: 'square', vol: 0.2 }),
  horn: (ac, out, t) => {
    tone(ac, out, t, { freq: 349, dur: 0.5, type: 'sawtooth', vol: 0.12 });
    tone(ac, out, t, { freq: 440, dur: 0.5, type: 'sawtooth', vol: 0.12 });
  },
  buzz: (ac, out, t) => tone(ac, out, t, { freq: 120, dur: 3, type: 'sawtooth', vol: 0.03, a: 0.2 }),
};
