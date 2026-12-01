import { BEATS, DURATION, SPB } from '../timeline.js';
import { tone, kick, hat, snare, SFX } from './synth.js';

export const SR = 48000;
const at = (id) => BEATS.find((b) => b.id === id).start;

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
  ['stamp', at('08') + 0.5], ['stamp', at('08') + 1.3], ['stamp', at('08') + 2.1],
  ['horn', at('09') + 4.2],
];

const BASS = [55, 55, 65.41, 49];

export async function renderScore(Ctor = OfflineAudioContext) {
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
  // Payoff: the groove returns at full weight under the ledger stamps, over a held chord.
  const payStart = at('08') + 0.5, payEnd = at('09');
  [110, 138.6, 164.8, 220].forEach((f) => tone(ac, music, payStart, { freq: f, dur: payEnd - payStart - 0.2, type: 'sawtooth', vol: 0.05, a: 0.02 }));
  for (let i = 0, t = payStart; t < payEnd - 0.05; i++, t = payStart + (i * SPB) / 2) {
    kick(ac, music, t, 0.8);
    if (i % 2 === 1) snare(ac, music, t, 0.35, 100 + i);
    hat(ac, music, t + SPB / 4, 0.09, 200 + i);
    tone(ac, music, t, { freq: BASS[Math.floor(i / 4) % 4] * 2, dur: SPB * 0.45, type: 'square', vol: 0.1 });
  }
  for (let k = 0; k < 3; k++) {
    const t = payStart + k * 0.8;
    [110, 138.6, 164.8].forEach((f) => tone(ac, music, t, { freq: f * (k === 2 ? 1.5 : 1), dur: 0.7, type: 'sawtooth', vol: 0.14 }));
    kick(ac, music, t, 1.0);
  }
  [220, 277.2, 329.6, 440].forEach((f) => tone(ac, music, at('09') + 0.2, { freq: f, dur: 5.5, type: 'triangle', vol: 0.07, a: 0.6 }));
  for (const [name, t] of CUES) SFX[name](ac, fx, t);
  return ac.startRendering();
}
