import { W, H, FPS } from '../timeline.js';
import { PAL, FONTS } from '../kit/palette.js';
import { sky, stamp, blockCursor } from '../kit/draw.js';
import { TYPING, typedAt, typingDone } from '../typing.js';
import { VERSION } from '../version.js';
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
  // Release banner, styled after the print ad's top strip.
  const ban = prog(local, 1.0, 0.3);
  if (ban > 0.05) {
    const label = `★ NEW — VERSION ${VERSION} ★`;
    ctx.save();
    ctx.globalAlpha = ban;
    ctx.font = `34px ${FONTS.slab}`;
    const bw = ctx.measureText(label).width + 48;
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(W / 2 - bw / 2, 62, bw, 50);
    ctx.restore();
    slab(ctx, reg, label, W / 2, 99, { size: 34, color: PAL.mustard, alpha: ban, group: 'banner' });
  }
  stamp(ctx, reg, 'YES! REPOSSESS MY REPOSITORIES!', W / 2, 190, { size: 86, color: PAL.magenta, scale: spring(prog(local, 1.2, 1)), seed: 9 });
  // The install line types out in its bar; the cursor keeps blinking after.
  const bar = prog(local, 1.7, 0.3);
  if (bar > 0.05) {
    ctx.save();
    ctx.globalAlpha = bar;
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(W / 2 - 620, 300, 1240, 86);
    ctx.restore();
    // Lay the line out at its full width so typing grows left to right in place.
    ctx.save();
    ctx.font = `42px ${FONTS.mono}`;
    const left = W / 2 - ctx.measureText(TYPING.cta.text).width / 2;
    ctx.restore();
    const shown = mono(ctx, reg, typedAt(TYPING.cta, local), left, 358, { size: 42, color: PAL.mustard, group: 'cta' });
    if (!typingDone(TYPING.cta, local) || Math.floor(local * 3) % 2 === 0) blockCursor(ctx, shown);
  }
  const s3 = prog(local, 3.6, 0.4);
  slab(ctx, reg, 'AGENT SKILLS SPEC · CLAUDE CODE · CODEX · PI · AND MORE', W / 2, 470, { size: 50, color: PAL.ink, alpha: s3 });
  slab(ctx, reg, 'OPEN SOURCE · APACHE-2.0 · $0', W / 2, 540, { size: 50, color: PAL.ink, alpha: s3 });
  if (prog(local, 4.2, 0.4) > 0.05) mono(ctx, reg, 'github.com/rossoctl/repoman', W / 2, 620, { size: 36, color: PAL.ink, align: 'center', group: 'url' });
}
