import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = new URL('..', import.meta.url).pathname;
const gifSh = join(here, 'tools/gif.sh');

function probe(path, entries) {
  return execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', entries, '-of', 'csv=p=0', path]).toString().trim();
}

// RGB of the centre pixel of the first frame.
function firstPixel(path) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', path, '-frames:v', '1', '-vf', 'crop=1:1:iw/2:ih/2', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  return [...raw];
}

test('gif keeps every frame, scales, and starts the loop at --start', () => {
  const dir = mkdtempSync(join(tmpdir(), 'gif-'));
  const src = join(dir, 'src.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=red:size=320x180:rate=30:duration=2',
    '-f', 'lavfi', '-i', 'color=blue:size=320x180:rate=30:duration=2',
    '-filter_complex', '[0:v][1:v]concat=n=2:v=1', '-pix_fmt', 'yuv420p', src]);
  const out = join(dir, 'out.gif');
  execFileSync('bash', [gifSh, src, out, '--start', '2', '--width', '160', '--fps', '10'], { stdio: 'pipe' });
  assert.equal(probe(out, 'stream=width,height,nb_read_frames'), '160,90,40');
  const [r, , b] = firstPixel(out);
  assert.ok(b > 200 && r < 60, `first frame should be blue, got rgb ${firstPixel(out)}`);
});

test('gif fails loudly on a missing input', () => {
  const dir = mkdtempSync(join(tmpdir(), 'gif-'));
  const r = spawnSync('bash', [gifSh, join(dir, 'nope.mp4'), join(dir, 'out.gif')], { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /nope\.mp4/);
});
