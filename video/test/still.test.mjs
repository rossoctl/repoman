import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = new URL('..', import.meta.url).pathname;
const scenesDir = join(here, 'src/scenes');

test('still renders a 1920x1080 PNG through a probe scene', () => {
  mkdirSync(scenesDir, { recursive: true });
  const probe = join(scenesDir, '01-cold-open.js');
  const created = !existsSync(probe);
  if (created) {
    writeFileSync(probe, "import { slab } from '../kit/text.js';\nexport default function draw(ctx, reg) { ctx.fillStyle = '#F3EEDD'; ctx.fillRect(0, 0, 1920, 1080); slab(ctx, reg, 'probe', 960, 540); }\n");
  }
  const out = join(mkdtempSync(join(tmpdir(), 'still-')), 'f.png');
  try {
    execFileSync('node', [join(here, 'tools/still.mjs'), '0.5', out], { stdio: 'pipe' });
    const info = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', out]).toString().trim();
    assert.equal(info, '1920,1080');
  } finally {
    if (created) rmSync(probe);
  }
});
