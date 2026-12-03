import { W, H } from '../timeline.js';
import { PAL } from '../kit/palette.js';
import { sky, programTag } from '../kit/draw.js';
import { slab, mono } from '../kit/text.js';
import { prog, easeOutBack, easeOutCubic } from '../kit/ease.js';

const ROWS = [
  ['merged PRs', 7],
  ['CI health', 5],
  ['action items', 3],
];

export default function draw(ctx, reg, local) {
  sky(ctx, W, H, 1);
  // The boss's desk.
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(0, H * 0.74, W, H * 0.26);
  ctx.fillStyle = PAL.paper2;
  ctx.fillRect(0, H * 0.74, W, 14);
  // Clipboard lands on the 0.6 s thud.
  const land = easeOutBack(prog(local, 0.2, 0.4));
  const cx = W / 2, cy = 640 - (1 - land) * 900;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.04 + (1 - land) * 0.6);
  ctx.fillStyle = PAL.cream; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6;
  ctx.fillRect(-320, -230, 640, 460); ctx.strokeRect(-320, -230, 640, 460);
  ctx.fillStyle = PAL.mustard;
  ctx.fillRect(-90, -258, 180, 52); ctx.strokeRect(-90, -258, 180, 52);
  ctx.restore();
  if (land > 0.95) {
    slab(ctx, reg, 'WEEKLY REPORT', cx, cy - 120, { size: 64, color: PAL.ink, group: 'report' });
    ROWS.forEach(([label, bars], i) => {
      const p = prog(local, 0.9 + i * 0.3, 0.25);
      if (p <= 0) return;
      const y = cy - 20 + i * 80;
      mono(ctx, reg, label, cx - 270, y, { size: 34, color: PAL.ink, group: 'report' });
      ctx.fillStyle = PAL.mustard; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
      for (let b = 0; b < Math.round(bars * p); b++) {
        ctx.fillRect(cx + 20 + b * 36, y - 28, 26, 30);
        ctx.strokeRect(cx + 20 + b * 36, y - 28, 26, 30);
      }
    });
  }
  programTag(ctx, reg, 'weekly-report');
  slab(ctx, reg, 'THEN IT TELLS THE BOSS (YOU).', W / 2, 180, { size: 104, color: PAL.cream, alpha: easeOutCubic(prog(local, 1.4, 0.3)) });
}
