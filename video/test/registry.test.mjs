import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRegistry } from '../src/kit/registry.js';

test('flags outside-safe-area and cross-group overlap, ignores free and same-group', () => {
  const r = createRegistry();
  r.add({ x: 10, y: 10, w: 50, h: 20, label: 'edge', group: 'caption' });
  r.add({ x: 500, y: 500, w: 200, h: 80, label: 'a', group: 'caption' });
  r.add({ x: 600, y: 520, w: 200, h: 80, label: 'b', group: 'stamp' });
  r.add({ x: 600, y: 520, w: 50, h: 20, label: 'plate', group: 'free' });
  r.add({ x: 650, y: 540, w: 20, h: 20, label: 'b2', group: 'stamp' });
  const p = r.problems(1920, 1080);
  assert.ok(p.includes('edge outside safe area'));
  assert.ok(p.includes('a overlaps b'));
  assert.ok(!p.some((s) => s.includes('plate')));
  assert.ok(!p.some((s) => s === 'b overlaps b2'));
});
