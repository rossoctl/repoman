import { W, H, FPS } from '../timeline.js';
import { PAL } from '../kit/palette.js';
import { sky, stamp, terminal, programTag } from '../kit/draw.js';
import { lot, car, truck } from '../kit/props.js';
import { slab } from '../kit/text.js';
import { spring, prog, easeOutCubic } from '../kit/ease.js';
import { TYPING } from '../typing.js';
import { typing } from '../kit/typing-view.js';

export default function draw(ctx, reg, local, t) {
  const frame = Math.round(t * FPS);
  sky(ctx, W, H, 1);
  const ground = lot(ctx, W, H, 0, 1, frame);
  const carX = 480;
  car(ctx, carX, ground + 6, { label: 'deps', badge: 'BUMP', badgeColor: PAL.magenta });
  // Wheel boot: a mustard clamp that drops around the front wheel.
  const drop = easeOutCubic(prog(local, 0.4, 0.5));
  ctx.save();
  ctx.translate(carX - 90, ground - 18 - (1 - drop) * 300);
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = PAL.mustard; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = PAL.mustard; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-30, -96, 60, 44, 6); ctx.fill(); ctx.stroke();
  ctx.restore();
  // Truck pulls in from the right before the boot drops, beacon flashing.
  const arrive = easeOutCubic(prog(local, 0, 0.8));
  const bob = Math.sin(local * 18) * 2 * (1 - arrive);
  truck(ctx, 1100 + (1 - arrive) * 900, ground + 6 + bob, { s: 0.95, hook: 0.15, lights: 1, beacon: Math.floor(t * 4) % 2 === 0 });
  stamp(ctx, reg, 'HIGH · SLA 7D', carX, 400, { size: 80, color: PAL.magenta, sub: '19 DAYS OVERDUE', scale: spring(prog(local, 1.0, 1)), seed: 4 });
  terminal(ctx, reg, [
    { text: '$ /repoman run dep-bump', color: PAL.mustard },
    { text: '  stale: deps#212  tier HIGH  sla 7d  age 26d' },
    { text: '  filed [dep-bump] issue -> CVE note posted', color: PAL.mustard },
  ], 940, 250, 880, typing(TYPING.dep, local, 2.1, 1.0));
  programTag(ctx, reg, 'dep-bump');
  slab(ctx, reg, 'STALE BUMPS? ON THE CLOCK.', W / 2, 180, { size: 96, color: PAL.cream, alpha: prog(local, 0.2, 0.3) });
}
