import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encodeWav } from '../src/audio/wav.js';

test('encodes a valid 16-bit stereo WAV of the right length', () => {
  const n = 48000;
  const l = new Float32Array(n).fill(0.5), r = new Float32Array(n).fill(-2);
  const wav = encodeWav([l, r], 48000);
  const dv = new DataView(wav.buffer);
  assert.equal(String.fromCharCode(...wav.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...wav.slice(8, 12)), 'WAVE');
  assert.equal(dv.getUint16(22, true), 2);
  assert.equal(dv.getUint32(24, true), 48000);
  assert.equal(dv.getUint32(40, true), n * 4);
  assert.equal(wav.length, 44 + n * 4);
  assert.equal(dv.getInt16(46, true), -32768);
});
