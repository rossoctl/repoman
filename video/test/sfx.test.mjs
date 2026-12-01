import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fetchSfx, cacheName } from '../tools/sfx.mjs';

const SECRET = 'sk_test_SECRET_VALUE_123';

test('cached file short-circuits without reading the key or calling the API', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'sfx-'));
  writeFileSync(join(dir, cacheName('winch', 'tow truck winch', 2)), 'cached');
  let called = 0;
  const r = await fetchSfx({ name: 'winch', prompt: 'tow truck winch', durationSec: 2, keyFile: join(dir, 'nope.txt'), cacheDir: dir, fetchImpl: async () => { called++; } });
  assert.equal(r.cached, true);
  assert.equal(called, 0);
});

test('missing key with no cache fails without calling the API', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'sfx-'));
  await assert.rejects(
    fetchSfx({ name: 'clunk', prompt: 'metal clunk', durationSec: 1, keyFile: join(dir, 'missing.txt'), cacheDir: dir, fetchImpl: async () => { throw new Error('should not call'); } }),
    (e) => /key file/i.test(e.message),
  );
});

test('API error message never contains the key and nothing is cached', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'sfx-'));
  const keyFile = join(dir, 'k.txt');
  writeFileSync(keyFile, SECRET + '\n');
  const fetchImpl = async (_url, opts) => {
    assert.equal(opts.headers['xi-api-key'], SECRET);
    return { ok: false, status: 401, text: async () => `bad key ${SECRET}` };
  };
  await assert.rejects(
    fetchSfx({ name: 'stamp', prompt: 'rubber stamp', durationSec: 1, keyFile, cacheDir: dir, fetchImpl }),
    (e) => e.message.includes('401') && !e.message.includes(SECRET),
  );
  assert.equal(existsSync(join(dir, cacheName('stamp', 'rubber stamp', 1))), false);
});
