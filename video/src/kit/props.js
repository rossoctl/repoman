import { PAL, FONTS } from './palette.js';
import { rng } from './rng.js';

const INK = PAL.ink;

function outlined(ctx, path, fill, lw = 6) {
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.lineWidth = lw;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.stroke(path);
}

function wheel(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); ctx.fillStyle = PAL.paper2; ctx.fill();
}

// Side view facing left. (x, y) = front bumper at ground level.
// Returns the hook's screen position so a towed car can follow it.
export function truck(ctx, x, y, o = {}) {
  const { s = 1, hook = 0, cable = 0, lights = 0 } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (lights > 0) {
    const g = ctx.createLinearGradient(0, -70, -520, -40);
    g.addColorStop(0, `rgba(246,201,139,${0.55 * lights})`);
    g.addColorStop(1, 'rgba(246,201,139,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, -95); ctx.lineTo(-520, -170); ctx.lineTo(-520, 10); ctx.lineTo(0, -55); ctx.fill();
  }
  const bed = new Path2D(); bed.rect(170, -110, 360, 60);
  outlined(ctx, bed, PAL.paper2);
  const cab = new Path2D();
  cab.moveTo(0, -50); cab.lineTo(0, -130); cab.lineTo(40, -200); cab.lineTo(180, -200); cab.lineTo(180, -50); cab.closePath();
  outlined(ctx, cab, PAL.mustard);
  const win = new Path2D();
  win.moveTo(52, -188); win.lineTo(30, -140); win.lineTo(110, -140); win.lineTo(110, -188); win.closePath();
  outlined(ctx, win, PAL.navy, 4);
  ctx.font = `34px ${FONTS.slab}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK; ctx.fillText('REPO', 104, -82);
  ctx.fillStyle = PAL.magenta; ctx.fillText('/', 132, -82);
  ctx.fillStyle = INK; ctx.fillText('MAN', 160, -82);
  ctx.fillStyle = PAL.mustard; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillRect(-8, -78, 14, 22); ctx.strokeRect(-8, -78, 14, 22);
  // Boom pivots at the rear of the bed; hook 0..1 swings it from stowed to lowered.
  const ang = -0.9 + hook * 0.75;
  const px = 520, py = -110, len = 190;
  const bx = px + Math.cos(ang) * len, by = py + Math.sin(ang) * len;
  ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px - 40, py); ctx.lineTo(bx, by); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + cable); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(bx, by + cable + 14, 14, -0.3, Math.PI + 0.3, false); ctx.stroke();
  wheel(ctx, 90, -8, 42);
  wheel(ctx, 420, -8, 42);
  ctx.restore();
  return { hookX: x + bx * s, hookY: y + (by + cable + 14) * s };
}

// (x, y) = bottom center of the car body at ground level.
export function car(ctx, x, y, o = {}) {
  const { label = 'api', body = PAL.paper2, badge = null, badgeColor = PAL.magenta, s = 1, tilt = 0 } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  const b = new Path2D();
  b.roundRect(-150, -110, 300, 80, 18);
  b.roundRect(-90, -165, 170, 62, 16);
  outlined(ctx, b, body);
  wheel(ctx, -90, -24, 30);
  wheel(ctx, 90, -24, 30);
  ctx.fillStyle = PAL.cream; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillRect(-60, -70, 120, 32); ctx.strokeRect(-60, -70, 120, 32);
  ctx.fillStyle = INK;
  ctx.font = `24px ${FONTS.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(label, 0, -46);
  if (badge) {
    ctx.font = `34px ${FONTS.slab}`;
    const bw = Math.max(140, ctx.measureText(badge).width + 40);
    ctx.fillStyle = badgeColor;
    ctx.beginPath(); ctx.roundRect(-bw / 2, -230, bw, 50, 10); ctx.fill();
    ctx.fillStyle = PAL.cream;
    ctx.fillText(badge, 0, -193);
  }
  ctx.restore();
}

// Ground, lot lines and a streetlight. Returns the ground y.
export function lot(ctx, w, h, camX, night, frame) {
  const ground = h * 0.78;
  ctx.fillStyle = night > 0.5 ? '#252A36' : '#D9CFB2';
  ctx.fillRect(0, ground, w, h - ground);
  ctx.strokeStyle = night > 0.5 ? '#5C6274' : INK;
  ctx.lineWidth = 5;
  for (let i = -2; i < 14; i++) {
    const lx = i * 260 - (camX % 260);
    ctx.beginPath(); ctx.moveTo(lx, ground + 10); ctx.lineTo(lx - 60, h); ctx.stroke();
  }
  // Flicker is seeded by the frame number, so no state is carried between frames.
  const lx = 1500 - camX * 0.6;
  const flick = night > 0.5 && rng(Math.floor(frame / 3))() < 0.18 ? 0.25 : 1;
  ctx.fillStyle = INK;
  ctx.fillRect(lx, ground - 520, 14, 520);
  ctx.fillRect(lx - 90, ground - 520, 104, 12);
  if (night > 0.3) {
    const g = ctx.createRadialGradient(lx - 80, ground - 500, 10, lx - 80, ground - 300, 360);
    g.addColorStop(0, `rgba(246,201,139,${0.5 * flick * night})`);
    g.addColorStop(1, 'rgba(246,201,139,0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - 460, ground - 520, 760, 560);
  }
  return ground;
}
