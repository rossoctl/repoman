import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const API = 'https://api.elevenlabs.io/v1/sound-generation';

// The cache key covers prompt and duration, so any change is a new generation.
export function cacheName(name, prompt, durationSec) {
  const h = createHash('sha256').update(`${prompt}|${durationSec}`).digest('hex').slice(0, 12);
  return `${name}-${h}.mp3`;
}

// Free-tier budget: a cached effect never triggers an API call or a key read.
export async function fetchSfx({ name, prompt, durationSec, keyFile, cacheDir, fetchImpl = fetch }) {
  const path = join(cacheDir, cacheName(name, prompt, durationSec));
  try {
    await access(path);
    return { path, cached: true };
  } catch {
    // Not cached: fall through to a single API call.
  }
  let key;
  try {
    key = (await readFile(keyFile, 'utf8')).trim();
  } catch {
    throw new Error(`ElevenLabs key file not readable (${keyFile}) and no cached "${name}" effect`);
  }
  if (!key) throw new Error(`ElevenLabs key file is empty (${keyFile})`);
  const res = await fetchImpl(API, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({ text: prompt, duration_seconds: durationSec }),
  });
  if (!res.ok) {
    const body = (await res.text()).split(key).join('[redacted]').slice(0, 200);
    throw new Error(`ElevenLabs sound-generation failed for "${name}": HTTP ${res.status} ${body}`);
  }
  await mkdir(cacheDir, { recursive: true });
  await writeFile(path, Buffer.from(await res.arrayBuffer()));
  return { path, cached: false };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [name, prompt, dur] = process.argv.slice(2);
  if (!name || !prompt || !dur) {
    console.error('usage: node tools/sfx.mjs <name> "<prompt>" <seconds>');
    process.exit(2);
  }
  const keyFile = process.env.ELEVENLABS_KEY_FILE ?? join(homedir(), '.elevenlabs-repoman-key.txt');
  const cacheDir = resolve(fileURLToPath(new URL('../assets/sfx', import.meta.url)));
  try {
    const r = await fetchSfx({ name, prompt, durationSec: Number(dur), keyFile, cacheDir });
    console.log(`${r.cached ? 'cached' : 'generated'}: ${r.path}`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
