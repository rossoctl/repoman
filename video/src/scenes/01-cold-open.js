import { W, H, FPS } from '../timeline.js';
import { PAL } from '../kit/palette.js';
import { sky } from '../kit/draw.js';
import { lot, car } from '../kit/props.js';
import { slab, mono } from '../kit/text.js';
import { spring, prog } from '../kit/ease.js';

export default function draw(ctx, reg, local, t) {
  const frame = Math.round(t * FPS);
  const camX = local * 40;
  sky(ctx, W, H, 1);
  const ground = lot(ctx, W, H, camX, 1, frame);
  [['web', 330], ['docs', 760, '404'], ['api', 1190, 'STALE']].forEach(([label, x, badge]) =>
    car(ctx, x - camX, ground + 6, { label, badge, badgeColor: PAL.magenta }));
  // Clock reads 4:00 and the colon blinks every half second.
  const blink = Math.floor(frame / 15) % 2 === 0;
  mono(ctx, reg, blink ? '04:00 AM' : '04 00 AM', 1700, 150, { size: 44, color: PAL.magenta, align: 'right', group: 'clock' });
  const a = spring(prog(local, 0.15, 1));
  const b = spring(prog(local, 0.9, 1));
  slab(ctx, reg, "IT'S 4 A.M.", W / 2, 330, { size: 150 * a, color: PAL.cream });
  slab(ctx, reg, 'YOUR ORG IS FALLING APART.', W / 2, 470, { size: 104 * b, color: PAL.magenta });
}
