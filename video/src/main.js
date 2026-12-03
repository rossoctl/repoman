import { W, H, FPS, DURATION, beatAt } from './timeline.js';
import { createRegistry } from './kit/registry.js';
import { grain } from './kit/draw.js';
import { fontAvailable } from './kit/fonts.js';
import { renderScore } from './audio/score.js';
import { encodeWav } from './audio/wav.js';
import { SAMPLES } from './audio/samples.js';

const SCENES = {};
const NAMES = ['01-cold-open', '02-arrival', '03-link-health', '04-dep-bump', '05-pr-review', '06-weekly-report', '07-silence', '08-ledger', '09-end-card'];

// Scenes that do not exist yet are skipped; any other import error is fatal.
async function loadScenes() {
  for (const n of NAMES) {
    try {
      SCENES[n.slice(0, 2)] = (await import(`./scenes/${n}.js`)).default;
    } catch (e) {
      if (!String(e).includes('Failed to fetch')) throw e;
    }
  }
}

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

function drawFrame(t) {
  const reg = createRegistry();
  const { beat, local } = beatAt(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);
  const scene = SCENES[beat.id];
  if (!scene) throw new Error(`scene ${beat.id} (${beat.name}) is missing`);
  scene(ctx, reg, local, t);
  grain(ctx, W, H, Math.round(t * FPS));
  return { problems: reg.problems(W, H) };
}

const probe = document.createElement('canvas').getContext('2d');
window.__fontAvailable = (family) => fontAvailable(probe, family);
window.__fontOk = () => window.__fontAvailable('Impact') && window.__fontAvailable('Menlo');
window.__ready = (async () => {
  await document.fonts.load('120px Impact');
  await document.fonts.load('28px Menlo');
  await document.fonts.ready;
  for (const f of ['Impact', 'Menlo']) {
    if (!window.__fontAvailable(f)) throw new Error(`${f} is not installed; the render needs it`);
  }
  await loadScenes();
})();
window.__renderFrame = (t) => drawFrame(t);
window.__sceneIds = () => Object.keys(SCENES);

// ElevenLabs samples listed in assets/sfx/manifest.json. A missing manifest
// means "synth only"; a listed file that fails to load or decode is an error.
let samplesP = null;
async function loadSamples() {
  if (new URLSearchParams(location.search).has('nosamples')) return {};
  const res = await fetch('assets/sfx/manifest.json');
  if (res.status === 404) return {};
  if (!res.ok) throw new Error(`sample manifest: HTTP ${res.status}`);
  const manifest = await res.json();
  const decoder = new OfflineAudioContext(2, 1, 48000);
  const out = {};
  for (const s of SAMPLES) {
    if (!manifest[s.name]) continue;
    const r = await fetch(`assets/sfx/${manifest[s.name]}`);
    if (!r.ok) throw new Error(`sample ${s.name}: HTTP ${r.status}`);
    out[s.replaces] = { name: s.name, gain: s.gain, buffer: await decoder.decodeAudioData(await r.arrayBuffer()) };
  }
  return out;
}
window.__samplesUsed = async () => Object.values(await (samplesP ??= loadSamples())).map((s) => s.name);

// Offline render of the whole score, returned as base64 WAV for the render tool.
window.__renderAudio = async () => {
  const buf = await renderScore(OfflineAudioContext, await (samplesP ??= loadSamples()));
  const wav = encodeWav([buf.getChannelData(0), buf.getChannelData(1)], buf.sampleRate);
  let s = '';
  for (let i = 0; i < wav.length; i += 0x8000) s += String.fromCharCode.apply(null, wav.subarray(i, i + 0x8000));
  return btoa(s);
};

// Preview playback from the scrubber position.
let audioCtx = null;
let scoreBuf = null;
let playing = null;
window.__playAudio = async (from) => {
  audioCtx ??= new AudioContext();
  scoreBuf ??= await renderScore(OfflineAudioContext, await (samplesP ??= loadSamples()));
  if (playing) playing.stop();
  playing = audioCtx.createBufferSource();
  playing.buffer = scoreBuf;
  playing.connect(audioCtx.destination);
  playing.start(0, from);
};

const params = new URLSearchParams(location.search);
if (!params.has('render')) {
  window.__ready.then(() => {
    const scrub = document.getElementById('scrub');
    const label = document.getElementById('time');
    const fixed = params.has('t') ? Number(params.get('t')) : null;
    let start = performance.now();
    let playing = fixed === null;
    const show = (t) => {
      label.textContent = t.toFixed(2);
      scrub.value = t;
      try {
        const r = drawFrame(t);
        if (r.problems.length) console.warn(r.problems);
      } catch (e) {
        console.warn(String(e));
      }
    };
    scrub.addEventListener('input', () => { playing = false; show(Number(scrub.value)); });
    canvas.addEventListener('click', async () => {
      playing = true;
      start = performance.now() - Number(scrub.value) * 1000;
      if (window.__playAudio) await window.__playAudio(Number(scrub.value));
    });
    const loop = () => {
      if (playing) show(((performance.now() - start) / 1000) % DURATION);
      requestAnimationFrame(loop);
    };
    if (fixed !== null) show(fixed);
    loop();
  });
}
