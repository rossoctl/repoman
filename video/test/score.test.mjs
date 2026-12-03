import { test } from 'node:test';
import { CUES } from '../src/audio/score.js';
import { SFX } from '../src/audio/synth.js';

test('every score cue names a synth effect', () => {
  const unknown = CUES.map(([name]) => name).filter((n) => !SFX[n]);
  if (unknown.length) throw new Error(`cues with no synth effect: ${unknown.join(', ')}`);
});
import assert from 'node:assert/strict';
import { openPage } from '../tools/still.mjs';
import { DURATION } from '../src/timeline.js';

test('score renders to a stereo 48 kHz WAV exactly as long as the timeline', async () => {
  const { page, errors, close } = await openPage();
  try {
    const b64 = await page.evaluate(() => window.__renderAudio());
    const wav = Buffer.from(b64, 'base64');
    assert.equal(wav.readUInt16LE(22), 2);
    assert.equal(wav.readUInt32LE(24), 48000);
    assert.equal((wav.length - 44) / 4, DURATION * 48000);
    let peak = 0;
    for (let o = 44; o < wav.length; o += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(o)));
    assert.ok(peak > 1000, `score is near silent (peak ${peak})`);
    assert.deepEqual(errors, []);
  } finally {
    await close();
  }
});
