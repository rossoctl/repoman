import { spawn } from 'node:child_process';
import { writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPage } from './still.mjs';
import { WINDOW } from '../src/vertical-frame.js';

// 9:16 cut: draws the static frame in the page (same fonts, palette, and
// layout checks as the scenes), then composites the 16:9 render into its
// window with ffmpeg. Audio is copied through unchanged.
async function framePng() {
  const { page, errors, close } = await openPage();
  try {
    const { problems, png } = await page.evaluate(async () => {
      const { drawVerticalFrame, VW, VH } = await import('/src/vertical-frame.js');
      const { createRegistry } = await import('/src/kit/registry.js');
      const c = document.createElement('canvas');
      c.width = VW;
      c.height = VH;
      const reg = createRegistry();
      drawVerticalFrame(c.getContext('2d'), reg);
      return { problems: reg.problems(VW, VH), png: c.toDataURL('image/png') };
    });
    if (errors.length) throw new Error(`page errors:\n${errors.join('\n')}`);
    if (problems.length) throw new Error(`layout problems in the vertical frame:\n${problems.join('\n')}`);
    return Buffer.from(png.split(',')[1], 'base64');
  } finally {
    await close();
  }
}

function ffmpeg(args) {
  return new Promise((ok, fail) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    p.on('error', fail);
    p.on('close', (code) => (code === 0 ? ok() : fail(new Error(`ffmpeg exited ${code}: ${err.slice(-800)}`))));
  });
}

async function main() {
  const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
  const [inArg, outArg] = process.argv.slice(2);
  const src = resolve(inArg ?? `${root}/out/repoman-explainer-16x9.mp4`);
  const out = resolve(outArg ?? `${root}/out/repoman-explainer-9x16.mp4`);
  const tmp = await mkdtemp(join(tmpdir(), 'vertical-'));
  try {
    const frame = join(tmp, 'frame.png');
    await writeFile(frame, await framePng());
    await ffmpeg(['-loop', '1', '-framerate', '30', '-i', frame, '-i', src,
      '-filter_complex', `[1:v]scale=${WINDOW.w}:${WINDOW.h}:flags=lanczos[v];[0:v][v]overlay=${WINDOW.x}:${WINDOW.y}:shortest=1,format=yuv420p[o]`,
      '-map', '[o]', '-map', '1:a?', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-r', '30', '-c:a', 'copy', out]);
    console.log(`ok: ${out}`);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(String(e.message ?? e)); process.exit(1); });
}
