import { W, H } from '../timeline.js';
import { PAL } from '../kit/palette.js';
import { stamp } from '../kit/draw.js';
import { slab, mono } from '../kit/text.js';
import { spring, prog } from '../kit/ease.js';

// Sourced figures; see the spec's ledger table. Stamps land on the score's cues.
const ROWS = [
  ['1,689 PR REVIEWS', '735 PRs · 11 repos · 2 GitHub orgs', 0.5],
  ['2,531 LINKS CHECKED PER SCAN', '8 repos', 1.3],
  ['37 OVERDUE DEPENDABOT PRS FLAGGED', 'of 64 open', 2.1],
];

export default function draw(ctx, reg, local) {
  ctx.fillStyle = PAL.cream;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(0, 0, W, 180);
  slab(ctx, reg, 'THE LEDGER', W / 2, 148, { size: 100, color: PAL.mustard, group: 'title' });
  ROWS.forEach(([main, sub, at], i) => {
    stamp(ctx, reg, main, W / 2, 335 + i * 225, {
      size: 82, color: PAL.mustard, ink: PAL.ink, sub, subSize: 34, weight: 0.13,
      tilt: [-0.025, 0.02, -0.015][i], scale: spring(prog(local, at, 1)), seed: 20 + i,
    });
  });
  if (local > 2.6) mono(ctx, reg, 'as of Nov–Dec 2026', W - 140, H - 80, { size: 26, color: PAL.ink, align: 'right', group: 'footer' });
}
