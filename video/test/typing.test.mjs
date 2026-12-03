import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TYPING, typedAt, keyTimes } from '../src/typing.js';
import { BEATS } from '../src/timeline.js';

test('typedAt reveals nothing before start, all of it after, and grows monotonically', () => {
  const s = { beat: '03', start: 1, dur: 1, text: 'abcd' };
  assert.equal(typedAt(s, 0.5), '');
  assert.equal(typedAt(s, 2.5), 'abcd');
  let prev = 0;
  for (let t = 0; t <= 2.2; t += 0.05) {
    const n = typedAt(s, t).length;
    assert.ok(n >= prev);
    prev = n;
  }
});

test('one key click per typed character, inside the typing window and its beat', () => {
  for (const s of Object.values(TYPING)) {
    const beat = BEATS.find((b) => b.id === s.beat);
    const keys = keyTimes(s);
    assert.equal(keys.length, s.text.length);
    for (const k of keys) {
      assert.ok(k >= beat.start + s.start && k < beat.start + s.start + s.dur + 1e-9);
      assert.ok(k < beat.start + beat.dur);
    }
  }
});

test('the end-card command is the exact install line', () => {
  assert.equal(TYPING.cta.text, '/plugin marketplace add rossoctl/repoman');
});
