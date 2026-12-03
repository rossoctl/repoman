import { W, H, FPS } from '../timeline.js';
import { PAL } from '../kit/palette.js';
import { sky, terminal, programTag } from '../kit/draw.js';
import { lot, car, truck } from '../kit/props.js';
import { slab } from '../kit/text.js';
import { prog, easeInOutCubic, easeOutCubic, lerp } from '../kit/ease.js';
import { TYPING } from '../typing.js';
import { typing } from '../kit/typing-view.js';

const CAR_X = 1500;

export default function draw(ctx, reg, local, t) {
  const frame = Math.round(t * FPS);
  sky(ctx, W, H, 1);
  const ground = lot(ctx, W, H, 0, 1, frame, { lampX: 1150 });
  // 0-0.8 s: truck backs up to the car. 0.8-2.2 s: hook lowers (winch).
  // 2.2 s: clunk, the car's front lifts. 3.0-4.6 s: truck drives off left with the car.
  const back = easeOutCubic(prog(local, 0, 0.8));
  const lower = easeOutCubic(prog(local, 0.8, 1.2));
  const lift = easeInOutCubic(prog(local, 2.2, 0.5));
  const haul = easeInOutCubic(prog(local, 3.0, 1.6));
  const s = 0.9;
  const parked = 1350 - 0.9 * 748 - 140; // front x that puts the lowered hook at the car's front bumper
  const tx = lerp(-200, parked, back) - haul * 1900;
  const hook = truck(ctx, tx, ground + 6, { s, hook: lower, cable: 30 + lower * 40 - lift * 30, lights: 1, beacon: Math.floor(t * 4) % 2 === 0 });
  const carX = haul > 0 || lift > 0 ? hook.hookX + 150 : CAR_X;
  car(ctx, Math.max(carX, hook.hookX + 150), ground + 6 - lift * 40, { label: 'docs', badge: '404', tilt: lift * 0.12 });
  programTag(ctx, reg, 'link-health');
  slab(ctx, reg, 'DEAD LINKS? REPOSSESSED.', W / 2, 180, { size: 104, color: PAL.cream, alpha: prog(local, 0.1, 0.3) });
  terminal(ctx, reg, [
    { text: '$ /repoman run link-health', color: PAL.mustard },
    { text: '  docs/setup.md:9  404  …/old-guide' },
    { text: '  2 broken · issue filed · fix PR opened', color: PAL.mustard },
  ], 940, 250, 880, typing(TYPING.link, local, 1.9, 0.9));
}
