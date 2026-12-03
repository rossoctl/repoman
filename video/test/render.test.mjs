import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openPage } from '../tools/still.mjs';
import { checkDeterminism, assertFrameCount } from '../tools/render.mjs';

const here = new URL('..', import.meta.url).pathname;

test('frame-count check reads the encoded file, not a counter', () => {
  const clip = join(mkdtempSync(join(tmpdir(), 'frames-')), 'c.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=64x36:rate=30:duration=1', '-pix_fmt', 'yuv420p', clip]);
  assert.doesNotThrow(() => assertFrameCount(clip, 30));
  assert.throws(() => assertFrameCount(clip, 31), /has 30 frames, expected 31/);
});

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
