import { writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { fetchSfx } from './sfx.mjs';
import { SAMPLES } from '../src/audio/samples.js';

// Fetches every sample in SAMPLES (cached ones cost nothing) and writes the
// manifest the browser reads to find them. Stops at the first failure.
const keyFile = process.env.ELEVENLABS_KEY_FILE ?? join(homedir(), '.elevenlabs-repoman-key.txt');
const cacheDir = resolve(fileURLToPath(new URL('../assets/sfx', import.meta.url)));
const manifest = {};
let generated = 0;
for (const s of SAMPLES) {
  try {
    const r = await fetchSfx({ name: s.name, prompt: s.prompt, durationSec: s.dur, keyFile, cacheDir });
    manifest[s.name] = basename(r.path);
    if (!r.cached) generated++;
    console.log(`${r.cached ? 'cached   ' : 'generated'} ${s.name}: ${basename(r.path)}`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
await writeFile(join(cacheDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`manifest written (${Object.keys(manifest).length} samples, ${generated} new generations)`);
