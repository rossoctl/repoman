import { W, H, FPS } from '../timeline.js';
import { PAL } from '../kit/palette.js';
import { sky } from '../kit/draw.js';
import { lot, car, truck } from '../kit/props.js';
import { slab } from '../kit/text.js';
import { spring, prog, easeOutCubic } from '../kit/ease.js';

export default function draw(ctx, reg, local, t) {
  const frame = Math.round(t * FPS);
  sky(ctx, W, H, 1);
  const ground = lot(ctx, W, H, 120, 1, frame);
  [['web', 210], ['docs', 640, '404'], ['api', 1070, 'STALE']].forEach(([label, x, badge]) => car(ctx, x, ground + 6, { label, badge }));
  // Truck drives in from the right, headlights on, and skids to a stop.
  const roll = easeOutCubic(prog(local, 0, 0.9));
  const skid = Math.sin(prog(local, 0.75, 0.3) * Math.PI) * 0.025;
  const tx = 2100 - roll * 760;
  ctx.save();
  ctx.translate(tx, ground + 6);
  ctx.rotate(-skid);
  ctx.translate(-tx, -(ground + 6));
  truck(ctx, tx, ground + 6, { s: 0.95, lights: 1, beacon: Math.floor(t * 4) % 2 === 0 });
  ctx.restore();
  // Logo block stamps in at 1.2 s, on the stamp cue.
  const s = spring(prog(local, 1.2, 1));
  if (s > 0.01) {
    ctx.save();
    ctx.translate(W / 2, 250);
    ctx.rotate(-0.03);
    ctx.scale(s, s);
    ctx.fillStyle = PAL.mustard; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 8;
    ctx.fillRect(-380, -95, 760, 190); ctx.strokeRect(-380, -95, 760, 190);
    ctx.restore();
    slab(ctx, reg, 'REPOMAN', W / 2, 250 + 55 * s, { size: 150 * s, color: PAL.ink, tilt: -0.03, group: 'logo' });
  }
  slab(ctx, reg, 'THE REPOSITORY REPOSSESSION UTILITY', W / 2, 430, { size: 46, color: PAL.cream, alpha: prog(local, 1.6, 0.3) });
}
