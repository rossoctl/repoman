import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

// Opens the piece in headless Chromium, waits for fonts and scenes, and
// collects page errors so callers can fail on them.
export async function openPage({ query = '' } = {}) {
  const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
  const srv = await serve(root);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1200 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    // main.js probes for scene files that may not exist yet; a frame that
    // needs a missing scene still throws "scene NN is missing" when drawn.
    // A missing sample manifest means "synth only" by design.
    const url = m.location().url ?? '';
    if (m.text().startsWith('Failed to load resource') && (url.includes('/src/scenes/') || url.endsWith('/assets/sfx/manifest.json'))) return;
    errors.push(`${m.text()} (${m.location().url ?? 'unknown url'})`);
  });
  const close = async () => { await browser.close(); await srv.close(); };
  try {
    await page.goto(`${srv.url}/index.html?render=1${query}`);
    await page.evaluate(() => window.__ready);
    if (!(await page.evaluate(() => window.__fontOk()))) throw new Error('Impact or Menlo not available in Chromium');
  } catch (e) {
    await close();
    throw e;
  }
  return { page, errors, close };
}

export async function grab(page, t) {
  const { problems, png } = await page.evaluate((tt) => {
    const r = window.__renderFrame(tt);
    return { problems: r.problems, png: document.getElementById('c').toDataURL('image/png') };
  }, t);
  return { problems, png: Buffer.from(png.split(',')[1], 'base64') };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [tArg, outArg] = process.argv.slice(2);
  if (tArg === undefined || outArg === undefined) {
    console.error('usage: node tools/still.mjs <t-seconds> <out.png>');
    process.exit(2);
  }
  const { page, errors, close } = await openPage();
  try {
    const { problems, png } = await grab(page, Number(tArg));
    await mkdir(dirname(resolve(outArg)), { recursive: true });
    await writeFile(outArg, png);
    if (errors.length) { console.error('page errors:\n' + errors.join('\n')); process.exitCode = 1; }
    if (problems.length) { console.error('layout problems:\n' + problems.join('\n')); process.exitCode = 1; }
  } finally {
    await close();
  }
}
