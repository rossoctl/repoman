import { BEATS } from './timeline.js';
import { clamp } from './kit/ease.js';

// Typed commands, shared by the scenes (what is on screen) and the score
// (one key click per character). start/dur are seconds local to the beat.
export const TYPING = {
  link: { beat: '03', start: 0.9, dur: 0.9, text: '$ /repoman run link-health' },
  dep: { beat: '04', start: 1.2, dur: 0.8, text: '$ /repoman run dep-bump' },
  pr: { beat: '05', start: 0.9, dur: 1.1, text: '$ label PR #482 ready-for-ai-review' },
  cta: { beat: '09', start: 2.0, dur: 1.4, text: '/plugin marketplace add rossoctl/repoman' },
};

export function typedAt(s, local) {
  const n = Math.floor(clamp((local - s.start) / s.dur) * s.text.length + 1e-6);
  return s.text.slice(0, n);
}

// Absolute times of each keystroke; character i appears at the start of its slot.
export function keyTimes(s) {
  const beatStart = BEATS.find((b) => b.id === s.beat).start;
  return Array.from(s.text, (_, i) => beatStart + s.start + (i * s.dur) / s.text.length);
}

export function typingDone(s, local) {
  return local >= s.start + s.dur;
}
