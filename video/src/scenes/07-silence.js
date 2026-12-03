import { W, H } from '../timeline.js';
import { PAL } from '../kit/palette.js';
import { slab } from '../kit/text.js';
import { prog, easeInOutCubic } from '../kit/ease.js';

// GitHub's merge green is the one off-palette colour, used only here as a
// recognizable UI element.
const MERGE = '#2DA44E';
const MERGE_DOWN = '#1F7A3A';

export default function draw(ctx, reg, local) {
  ctx.fillStyle = PAL.cream;
  ctx.fillRect(0, 0, W, H);
  const press = local >= 1.2 && local < 1.35;
  ctx.save();
  ctx.translate(W / 2, 600 + (press ? 6 : 0));
  ctx.fillStyle = press ? MERGE_DOWN : MERGE;
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(-340, -66, 680, 132, 18); ctx.fill(); ctx.stroke();
  ctx.restore();
  slab(ctx, reg, 'MERGE PULL REQUEST', W / 2, 626 + (press ? 6 : 0), { size: 64, color: PAL.cream, group: 'button' });
  // Cursor glides to the button and clicks on the 1.2 s cue.
  const m = easeInOutCubic(prog(local, 0.2, 0.9));
  const x = 1540 - m * 520, y = 940 - m * 300 + (press ? 6 : 0);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PAL.ink; ctx.strokeStyle = PAL.cream; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 64); ctx.lineTo(16, 50); ctx.lineTo(28, 76);
  ctx.lineTo(38, 70); ctx.lineTo(26, 46); ctx.lineTo(46, 46); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
  slab(ctx, reg, 'YOU STILL CLICK MERGE.', W / 2, 330, { size: 120, color: PAL.ink, alpha: prog(local, 0.05, 0.25) });
}
