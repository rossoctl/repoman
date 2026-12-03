import { spawn, execFileSync } from 'node:child_process';
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPage, grab } from './still.mjs';
import { FPS, DURATION } from '../src/timeline.js';

// Renders each time twice, the second pass in reverse order, and returns the
// times whose pixels differ (state leaking between frames).
export async function checkDeterminism(page, times) {
  const first = [];
  for (const t of times) first.push((await grab(page, t)).png);
  const bad = [];
  for (let i = times.length - 1; i >= 0; i--) {
    if (!(await grab(page, times[i])).png.equals(first[i])) bad.push(times[i]);
  }
  return bad.reverse();
}

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  if (i === -1) return fallback;
  if (i + 1 >= process.argv.length) throw new Error(`${name} needs a value`);
  return process.argv[i + 1];
}

function ffmpeg(args, label) {
  const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'pipe'] });
  let err = '';
  p.stderr.on('data', (d) => { err += d; });
  const done = new Promise((ok, fail) => {
    p.on('error', fail);
    p.on('close', (code) => (code === 0 ? ok() : fail(new Error(`ffmpeg ${label} exited ${code}: ${err.slice(-800)}`))));
  });
  return { p, done };
}

// Two-pass loudnorm: measure the whole score, then apply one linear gain.
// Single-pass loudnorm is dynamic and pumps the opening seconds up.
const LOUD = 'I=-14:TP=-1.5:LRA=11';
export async function loudnormFilter(wavPath) {
  const p = spawn('ffmpeg', ['-hide_banner', '-nostats', '-i', wavPath, '-af', `loudnorm=${LOUD}:print_format=json`, '-f', 'null', '-'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', (d) => { err += d; });
  const code = await new Promise((ok, fail) => { p.on('error', fail); p.on('close', ok); });
  if (code !== 0) throw new Error(`loudnorm measure exited ${code}: ${err.slice(-400)}`);
  const json = err.slice(err.lastIndexOf('{'), err.lastIndexOf('}') + 1);
  let m;
  try {
    m = JSON.parse(json);
  } catch {
    throw new Error(`could not parse loudnorm measurement: ${json.slice(0, 200)}`);
  }
  for (const k of ['input_i', 'input_tp', 'input_lra', 'input_thresh', 'target_offset']) {
    if (!Number.isFinite(Number(m[k]))) throw new Error(`loudnorm measurement missing ${k}`);
  }
  return `loudnorm=${LOUD}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
}

function duration(path) {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]).toString().trim());
}

// Decodes the file to count frames; the container's nb_frames can be N/A.
export function assertFrameCount(path, expected) {
  const n = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', path]).toString().trim());
  if (n !== expected) throw new Error(`${path} has ${n} frames, expected ${expected}`);
}

async function main() {
  const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
  const from = Number(arg('--from', 0));
  const to = Number(arg('--to', DURATION));
  if (!(from >= 0 && to <= DURATION && to > from)) throw new Error(`bad range --from ${from} --to ${to}`);
  const out = resolve(arg('--out', `${root}/out/repoman-explainer-16x9.mp4`));
  const full = from === 0 && to === DURATION;
  const f0 = Math.round(from * FPS), f1 = Math.round(to * FPS);
  const expected = f1 - f0;
  await mkdir(dirname(out), { recursive: true });
  const silent = full ? `${root}/out/video-only.mp4` : out;

  const { page, errors, close } = await openPage({ query: process.argv.includes('--no-samples') ? '&nosamples' : '' });
  try {
    const { p: enc, done } = ffmpeg(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-r', String(FPS), silent], 'encode');
    const layout = [];
    let written = 0;
    for (let f = f0; f < f1; f++) {
      const { problems, png } = await grab(page, f / FPS);
      if (problems.length) layout.push(`frame ${f} (t=${(f / FPS).toFixed(2)}): ${problems.join('; ')}`);
      if (!enc.stdin.write(png)) await new Promise((r) => enc.stdin.once('drain', r));
      written++;
      if (f % 150 === 0) process.stdout.write(`  frame ${f}/${f1}\n`);
    }
    enc.stdin.end();
    await done;
    assertFrameCount(silent, expected);
    if (errors.length) throw new Error(`page errors:\n${errors.join('\n')}`);
    if (layout.length) throw new Error(`layout problems in ${layout.length} frames:\n${layout.slice(0, 20).join('\n')}`);

    if (full) {
      const wavPath = `${root}/out/score.wav`;
      const used = await page.evaluate(() => window.__samplesUsed());
      console.log(`  samples: ${used.length ? used.join(', ') : 'none (synth only)'}`);
      const b64 = await page.evaluate(() => window.__renderAudio());
      await writeFile(wavPath, Buffer.from(b64, 'base64'));
      const wavDur = duration(wavPath);
      if (Math.abs(wavDur - DURATION) > 0.01) throw new Error(`score is ${wavDur}s, expected ${DURATION}s`);
      await ffmpeg(['-i', silent, '-i', wavPath, '-c:v', 'copy', '-af', await loudnormFilter(wavPath),
        '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', out], 'mux').done;
      if (errors.length) throw new Error(`page errors while rendering audio:\n${errors.join('\n')}`);
    }
    const d = duration(out);
    if (Math.abs(d - (to - from)) > 0.1) throw new Error(`output is ${d}s, expected ${to - from}s`);
    console.log(`ok: ${out} (${d.toFixed(2)}s, ${written} frames)`);
  } finally {
    await close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(String(e.message ?? e)); process.exit(1); });
}
