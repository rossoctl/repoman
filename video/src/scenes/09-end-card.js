import { W, H, FPS } from '../timeline.js';
import { PAL } from '../kit/palette.js';
import { sky, stamp } from '../kit/draw.js';
import { lot, car, truck } from '../kit/props.js';
import { slab, mono } from '../kit/text.js';
import { spring, prog, easeInOutCubic } from '../kit/ease.js';

export default function draw(ctx, reg, local, t) {
  const frame = Math.round(t * FPS);
  const dawn = easeInOutCubic(prog(local, 0, 1.6));
  sky(ctx, W, H, 1 - dawn);
  const ground = lot(ctx, W, H, 0, 1 - dawn, frame, { lampX: 1850 });
  [['web', 260], ['docs', 600], ['api', 940]].forEach(([label, x]) => car(ctx, x, ground + 6, { label, s: 0.8 }));
  // Engine idle: a small bob, beacon still turning.
  truck(ctx, 1260, ground + 6 + Math.sin(local * 22) * 1.5, { s: 0.8, beacon: Math.floor(t * 3) % 2 === 0 });
  stamp(ctx, reg, 'YES! REPOSSESS MY REPOSITORIES!', W / 2, 190, { size: 86, color: PAL.magenta, scale: spring(prog(local, 1.2, 1)), seed: 9 });
  const s2 = prog(local, 2.0, 0.4);
  if (s2 > 0.05) {
    ctx.save();
    ctx.globalAlpha = s2;
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(W / 2 - 620, 300, 1240, 86);
    ctx.restore();
    mono(ctx, reg, '/plugin marketplace add rossoctl/repoman', W / 2, 358, { size: 42, color: PAL.mustard, align: 'center', group: 'cta' });
  }
  const s3 = prog(local, 2.8, 0.4);
  slab(ctx, reg, 'AGENT SKILLS SPEC · CLAUDE CODE · CODEX · PI · AND MORE', W / 2, 470, { size: 50, color: PAL.ink, alpha: s3 });
  slab(ctx, reg, 'OPEN SOURCE · APACHE-2.0 · $0', W / 2, 540, { size: 50, color: PAL.ink, alpha: s3 });
  if (prog(local, 3.5, 0.4) > 0.05) mono(ctx, reg, 'github.com/rossoctl/repoman', W / 2, 620, { size: 36, color: PAL.ink, align: 'center', group: 'url' });
}
