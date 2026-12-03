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
  const { s = 1, hook = 0, cable = 0, lights = 0, beacon = false } = o;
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
  // Chassis and flatbed.
  const chassis = new Path2D(); chassis.rect(0, -72, 560, 34);
  outlined(ctx, chassis, INK, 4);
  const bed = new Path2D(); bed.rect(250, -118, 300, 50);
  outlined(ctx, bed, PAL.paper2);
  // Boxy cab with a hood in front.
  const cab = new Path2D();
  cab.moveTo(-10, -40); cab.lineTo(-10, -118); cab.lineTo(70, -122); cab.lineTo(100, -230);
  cab.lineTo(250, -230); cab.lineTo(250, -40); cab.closePath();
  outlined(ctx, cab, PAL.mustard);
  const win = new Path2D();
  win.moveTo(112, -214); win.lineTo(92, -140); win.lineTo(176, -140); win.lineTo(176, -214); win.closePath();
  outlined(ctx, win, PAL.navy, 5);
  // Roof beacon; when lit it throws a short mustard halo.
  if (beacon) {
    const g = ctx.createRadialGradient(178, -244, 4, 178, -244, 90);
    g.addColorStop(0, 'rgba(232,185,49,0.7)');
    g.addColorStop(1, 'rgba(232,185,49,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(178, -244, 90, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = beacon ? '#FFE08A' : PAL.mustard; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(150, -258, 56, 28, 8); ctx.fill(); ctx.stroke();
  // Door logo.
  ctx.font = `34px ${FONTS.slab}`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.fillText('REPOMAN', 165, -84);
  // Headlight.
  ctx.fillStyle = PAL.cream; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillRect(-14, -106, 18, 24); ctx.strokeRect(-14, -106, 18, 24);
  // Boom pivots at the rear; hook 0..1 swings it from stowed (up) to lowered.
  const ang = -0.95 + hook * 0.8;
  const px = 540, py = -118, len = 210;
  const bx = px + Math.cos(ang) * len, by = py + Math.sin(ang) * len;
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(px - 60, py); ctx.lineTo(bx, by); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(px - 110, py); ctx.lineTo(px - 20 + (bx - px) * 0.5, py + (by - py) * 0.5); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + cable); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(bx, by + cable + 16, 16, -0.3, Math.PI + 0.3, false); ctx.stroke();
  wheel(ctx, 110, -10, 48);
  wheel(ctx, 450, -10, 48);
  ctx.restore();
  return { hookX: x + bx * s, hookY: y + (by + cable + 16) * s };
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

// Ground, lot lines and an optional streetlight at lampX. Returns the ground y.
export function lot(ctx, w, h, camX, night, frame, { lampX = 1500, lamp = true } = {}) {
  const ground = h * 0.78;
  ctx.fillStyle = night > 0.5 ? '#252A36' : '#D9CFB2';
  ctx.fillRect(0, ground, w, h - ground);
  ctx.strokeStyle = night > 0.5 ? '#5C6274' : INK;
  ctx.lineWidth = 5;
  for (let i = -2; i < 14; i++) {
    const lx = i * 260 - (camX % 260);
    ctx.beginPath(); ctx.moveTo(lx, ground + 10); ctx.lineTo(lx - 60, h); ctx.stroke();
  }
  if (!lamp) return ground;
  // Flicker is seeded by the frame number, so no state is carried between frames.
  const lx = lampX - camX * 0.6;
  const flick = night > 0.5 && rng(Math.floor(frame / 3))() < 0.18 ? 0.25 : 1;
  if (night > 0.3) {
    // A cone of light under the lamp head; the gradient fades to zero before the edges.
    const g = ctx.createRadialGradient(lx - 80, ground - 500, 10, lx - 80, ground - 500, 520);
    g.addColorStop(0, `rgba(246,201,139,${0.45 * flick * night})`);
    g.addColorStop(1, 'rgba(246,201,139,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(lx - 120, ground - 512);
    ctx.lineTo(lx - 40, ground - 512);
    ctx.lineTo(lx + 220, ground);
    ctx.lineTo(lx - 380, ground);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = INK;
  ctx.fillRect(lx, ground - 520, 14, 520);
  ctx.fillRect(lx - 100, ground - 520, 114, 12);
  ctx.fillStyle = night > 0.5 && flick === 1 ? PAL.dawn : '#5C6274';
  ctx.fillRect(lx - 120, ground - 512, 80, 10);
  return ground;
}
