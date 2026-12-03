import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = new URL('..', import.meta.url).pathname;

function probe(path, stream, entries) {
  return execFileSync('ffprobe', ['-v', 'error', '-select_streams', stream, '-show_entries', entries, '-of', 'csv=p=0', path]).toString().trim();
}

test('vertical cut frames a 16:9 clip in 1080x1920 and keeps its audio and length', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vertical-'));
  const src = join(dir, 'src.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=1920x1080:rate=30:duration=2',
    '-f', 'lavfi', '-i', 'sine=frequency=440:duration=2', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', src]);
  const out = join(dir, 'v.mp4');
  execFileSync('node', [join(here, 'tools/vertical.mjs'), src, out], { stdio: 'pipe' });
  assert.equal(probe(out, 'v:0', 'stream=width,height,r_frame_rate'), '1080,1920,30/1');
  assert.equal(probe(out, 'a:0', 'stream=codec_name'), 'aac');
  const d = Number(probe(out, 'v:0', 'stream=duration'));
  assert.ok(Math.abs(d - 2) < 0.1, `duration ${d}`);
});
