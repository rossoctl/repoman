import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openPage } from '../tools/still.mjs';
import { checkDeterminism } from '../tools/render.mjs';

const here = new URL('..', import.meta.url).pathname;

test('frames are deterministic when rendered out of order', async () => {
  const { page, close } = await openPage();
  try {
    assert.deepEqual(await checkDeterminism(page, [0.5, 14.2, 37.0]), []);
  } finally {
    await close();
  }
});

test('sub-range render produces a 30fps 1080p mp4 of the right length', () => {
  const out = join(mkdtempSync(join(tmpdir(), 'render-')), 'clip.mp4');
  execFileSync('node', [join(here, 'tools/render.mjs'), '--from', '36', '--to', '38', '--out', out], { stdio: 'pipe' });
  const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_frames', '-of', 'csv=p=0', out]).toString().trim();
  assert.equal(probe, '1920,1080,30/1,60');
});
