import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = new URL('..', import.meta.url).pathname;

test('still renders a 1920x1080 PNG', () => {
  const out = join(mkdtempSync(join(tmpdir(), 'still-')), 'f.png');
  execFileSync('node', [join(here, 'tools/still.mjs'), '0.5', out], { stdio: 'pipe' });
  const info = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', out]).toString().trim();
  assert.equal(info, '1920,1080');
});
