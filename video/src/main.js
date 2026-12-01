import { W, H, FPS, DURATION, beatAt } from './timeline.js';
import { createRegistry } from './kit/registry.js';
import { grain } from './kit/draw.js';
import { renderScore } from './audio/score.js';
import { encodeWav } from './audio/wav.js';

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

window.__fontOk = () => document.fonts.check('120px Impact');
window.__ready = (async () => {
  await document.fonts.load('120px Impact');
  await document.fonts.load('28px Menlo');
  await document.fonts.ready;
  if (!window.__fontOk()) throw new Error('Impact did not load');
  await loadScenes();
})();
window.__renderFrame = (t) => drawFrame(t);
window.__sceneIds = () => Object.keys(SCENES);

// Offline render of the whole score, returned as base64 WAV for the render tool.
window.__renderAudio = async () => {
  const buf = await renderScore();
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
  scoreBuf ??= await renderScore();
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
