import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve } from '../tools/serve.mjs';

test('serves files with MIME, 404s missing, blocks traversal', async () => {
  const root = mkdtempSync(join(tmpdir(), 'serve-'));
  writeFileSync(join(root, 'a.js'), 'export const x = 1;');
  const { url, close } = await serve(root);
  try {
    const ok = await fetch(`${url}/a.js`);
    assert.equal(ok.status, 200);
    assert.match(ok.headers.get('content-type'), /javascript/);
    assert.equal((await fetch(`${url}/missing.js`)).status, 404);
    assert.equal((await fetch(`${url}/..%2F..%2Fetc%2Fpasswd`)).status, 403);
  } finally {
    await close();
  }
});
