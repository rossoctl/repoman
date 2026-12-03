import { BEATS, DURATION, SPB } from '../timeline.js';
import { tone, kick, hat, snare, SFX } from './synth.js';
import { TYPING, keyTimes } from '../typing.js';

export const SR = 48000;
const at = (id) => BEATS.find((b) => b.id === id).start;

// Ledger stamps land every two beats on the 100 BPM grid (beat 8 starts on a
// grid line), local to beat 8. The ledger scene reads the same offsets.
export const LEDGER_HITS = [SPB, SPB * 3, SPB * 5];

// Absolute cue times in seconds. Scenes time their visual hits to these offsets.
export const CUES = [
  ['buzz', at('01')],
  ['screech', at('02') + 0.1],
  ['stamp', at('02') + 1.2],
  ['winch', at('03') + 0.8], ['clunk', at('03') + 2.2],
  ['tick', at('04') + 0.2], ['tick', at('04') + 0.8], ['clunk', at('04') + 0.9], ['stamp', at('04') + 1.0],
  ['slap', at('05') + 0.8], ['stamp', at('05') + 2.2],
  ['thud', at('06') + 0.6], ['flip', at('06') + 1.0],
  ['click', at('07') + 1.2],
  ...LEDGER_HITS.map((h) => ['ledger-stamp', at('08') + h]),
  ['horn', at('09') + 4.6],
];

const BASS = [55, 55, 65.41, 49];

function playSample(ac, out, buffer, t, gain) {
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = buffer;
  g.gain.value = gain;
  src.connect(g).connect(out);
  src.start(t);
}

// samples: { [replacesCueName]: { buffer: AudioBuffer, gain: number } }
export async function renderScore(Ctor = OfflineAudioContext, samples = {}) {
  const ac = new Ctor(2, Math.round(DURATION * SR), SR);
  const music = ac.createGain();
  const fx = ac.createGain();
  music.connect(ac.destination);
  fx.connect(ac.destination);
  // Drone in beat 1; groove from beat 2 to the end of beat 6; silence in 7; big hits in 8; resolve in 9.
  tone(ac, music, 0, { freq: 55, dur: 3, type: 'sawtooth', vol: 0.1, a: 0.8 });
  // Clock ticks on the blinking colon of the 4:00 clock.
  for (let k = 1; k < 6; k++) SFX.tick(ac, fx, k * 0.5);
  // Silence before the payoff: duck the music bus to nothing for beat 7.
  music.gain.setValueAtTime(1, at('07') - 0.08);
  music.gain.linearRampToValueAtTime(0, at('07'));
  music.gain.setValueAtTime(0, at('08') - 0.01);
  music.gain.linearRampToValueAtTime(1, at('08'));
  const grooveStart = at('02') + 0.6, grooveEnd = at('07');
  for (let i = 0, t = grooveStart; t < grooveEnd - 0.01; i++, t = grooveStart + (i * SPB) / 2) {
    if (i % 2 === 0) kick(ac, music, t, 0.55);
    if (i % 4 === 2) snare(ac, music, t, 0.25, i);
    hat(ac, music, t + SPB / 4, 0.06, i);
    if (i % 2 === 0) tone(ac, music, t, { freq: BASS[Math.floor(i / 8) % 4], dur: SPB * 0.9, type: 'square', vol: 0.09 });
  }
  // Payoff: a steady groove on the beat grid under a held chord. Each ledger
  // stamp gets one chord stab on its beat; the stamp sfx supplies the thump.
  const payStart = at('08') + LEDGER_HITS[0], payEnd = at('09');
  [110, 138.6, 164.8, 220].forEach((f) => tone(ac, music, payStart, { freq: f, dur: payEnd - payStart - 0.2, type: 'sawtooth', vol: 0.04, a: 0.02 }));
  for (let i = 0, t = payStart; t < payEnd - 0.05; i++, t = payStart + i * SPB) {
    if (i % 2 === 1) kick(ac, music, t, 0.75);
    if (i % 2 === 1) snare(ac, music, t + SPB / 2, 0.3, 100 + i);
    hat(ac, music, t + SPB / 2, 0.08, 200 + i);
    tone(ac, music, t, { freq: BASS[i % 4] * 2, dur: SPB * 0.85, type: 'square', vol: 0.11 });
  }
  LEDGER_HITS.forEach((h, k) => {
    [220, 277.2, 329.6].forEach((f) => tone(ac, music, at('08') + h, { freq: f * (k === 2 ? 1.335 : 1), dur: 0.5, type: 'sawtooth', vol: 0.1 }));
  });
  // Key clicks for every typed command.
  for (const s of Object.values(TYPING)) keyTimes(s).forEach((k, i) => SFX.key(ac, fx, k, i));
  [220, 277.2, 329.6, 440].forEach((f) => tone(ac, music, at('09') + 0.2, { freq: f, dur: 5.5, type: 'triangle', vol: 0.07, a: 0.6 }));
  for (const [name, t] of CUES) {
    const sample = samples[name];
    if (sample) playSample(ac, fx, sample.buffer, t, sample.gain);
    else if (SFX[name]) SFX[name](ac, fx, t);
    else throw new Error(`score cue ${name} has no synth effect`);
  }
  return ac.startRendering();
}
