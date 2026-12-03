import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BEATS, DURATION, FRAMES, FPS, beatAt } from '../src/timeline.js';
import { rng } from '../src/kit/rng.js';
import { spring, prog, easeOutBack } from '../src/kit/ease.js';
import { safeRect, inside, overlaps } from '../src/kit/layout.js';

test('beats tile the timeline with no gaps', () => {
  let t = 0;
  for (const b of BEATS) { assert.equal(b.start, t); t += b.dur; }
  assert.equal(t, DURATION);
  assert.equal(FRAMES, DURATION * FPS);
});

test('beatAt picks the later beat at a boundary and the last beat at the final frame', () => {
  assert.equal(beatAt(0).beat.id, '01');
  assert.equal(beatAt(3).beat.id, '02');
  assert.equal(beatAt(3).local, 0);
  assert.equal(beatAt((FRAMES - 1) / FPS).beat.id, '09');
  assert.equal(beatAt(DURATION).beat.id, '09');
});

test('rng is deterministic per seed', () => {
  const a = rng(7), b = rng(7), c = rng(8);
  const sa = [a(), a(), a()], sb = [b(), b(), b()];
  assert.deepEqual(sa, sb);
  assert.notDeepEqual(sa, [c(), c(), c()]);
  for (const v of sa) assert.ok(v >= 0 && v < 1);
});

test('spring starts at 0, overshoots, settles at 1', () => {
  assert.equal(spring(0), 0);
  const peak = Math.max(...Array.from({ length: 60 }, (_, i) => spring(i / 60)));
  assert.ok(peak > 1.02, `peak ${peak}`);
  assert.ok(Math.abs(spring(3) - 1) < 0.01);
  assert.equal(prog(5, 2, 2), 1);
  assert.equal(prog(1, 2, 2), 0);
  assert.ok(easeOutBack(0.7) > 1);
});

test('layout helpers', () => {
  const r = safeRect(1920, 1080);
  assert.deepEqual(r, { x: 96, y: 54, w: 1728, h: 972 });
  assert.ok(inside({ x: 100, y: 60, w: 10, h: 10 }, r));
  assert.ok(!inside({ x: 50, y: 60, w: 10, h: 10 }, r));
  assert.ok(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 }));
  assert.ok(!overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 }));
});
