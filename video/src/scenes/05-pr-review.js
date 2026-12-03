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
  const ground = lot(ctx, W, H, 0, 1, frame, { lampX: 1780 });
  const carX = 520;
  car(ctx, carX, ground + 6, { label: 'PR #482', badge: '.claude/', badgeColor: PAL.magenta });
  // Truck rolls in and stops before the ticket lands.
  const arrive = easeOutCubic(prog(local, 0, 0.7));
  const bob = Math.sin(local * 18) * 2 * (1 - arrive);
  truck(ctx, 1120 + (1 - arrive) * 900, ground + 6 + bob, { s: 0.9, lights: 1, beacon: Math.floor(t * 4) % 2 === 0 });
  // Ticket slaps onto the windshield on the 0.8 s slap cue.
  const slap = easeOutCubic(prog(local, 0.65, 0.15));
  if (slap > 0) {
    ctx.save();
    ctx.translate(carX - 10, ground - 120 - (1 - slap) * 400);
    ctx.rotate(-0.12);
    ctx.fillStyle = PAL.cream; ctx.strokeStyle = PAL.magenta; ctx.lineWidth = 5;
    ctx.fillRect(-60, -36, 120, 72); ctx.strokeRect(-60, -36, 120, 72);
    ctx.fillStyle = PAL.magenta;
    for (let i = 0; i < 3; i++) ctx.fillRect(-44, -18 + i * 16, 88 - i * 20, 6);
    ctx.restore();
  }
  stamp(ctx, reg, 'MUST-FIX', carX, 340, { size: 110, color: PAL.magenta, scale: spring(prog(local, 0.8, 1)), seed: 5 });
  stamp(ctx, reg, 'NEVER AUTO-APPROVED', carX, 520, { size: 60, color: PAL.cream, scale: spring(prog(local, 2.2, 1)), tilt: 0.03, seed: 6 });
  terminal(ctx, reg, [
    { text: '$ label PR #482 ready-for-ai-review', color: PAL.mustard },
    { text: '  modified .claude/settings.json' },
    { text: '  must-fix: blocks approval', color: PAL.magenta },
  ], 940, 250, 880, typing(TYPING.pr, local, 2.1, 0.8));
  programTag(ctx, reg, 'pr-review');
  slab(ctx, reg, 'RISKY PRS? TICKETED.', W / 2, 180, { size: 104, color: PAL.cream, alpha: prog(local, 0.1, 0.3) });
}
