import { PAL, FONTS } from './palette.js';
import { rng } from './rng.js';
import { mono } from './text.js';

// Rough-edged rubber stamp with an optional mono sub-label.
export function stamp(ctx, reg, text, x, y, o = {}) {
  const { size = 110, color = PAL.magenta, ink = color, tilt = -0.035, scale = 1, sub = null, subSize = 34, group = 'stamp', seed = 1 } = o;
  if (scale <= 0.01) return null;
  const T = String(text).toUpperCase();
  ctx.save();
  ctx.font = `${size}px ${FONTS.slab}`;
  const tw = ctx.measureText(T).width;
  ctx.font = `${subSize}px ${FONTS.mono}`;
  const sw = sub ? ctx.measureText(sub).width : 0;
  const w = Math.max(tw, sw) + size * 0.6;
  const h = size * 1.15 + (sub ? subSize * 1.5 : 0);
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  const r = rng(seed);
  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.07;
  ctx.beginPath();
  const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  pts.forEach(([px, py], i) => {
    const jx = px + (r() - 0.5) * 6, jy = py + (r() - 0.5) * 6;
    if (i) ctx.lineTo(jx, jy); else ctx.moveTo(jx, jy);
  });
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `${size}px ${FONTS.slab}`;
  ctx.fillText(T, 0, sub ? -h / 2 + size * 0.98 : size * 0.35);
  if (sub) {
    ctx.font = `${subSize}px ${FONTS.mono}`;
    ctx.fillText(sub, 0, h / 2 - subSize * 0.55);
  }
  // Knock out a few specks so it reads as a rubber stamp.
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.arc((r() - 0.5) * w, (r() - 0.5) * h, r() * 3 + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const bw = w * scale, bh = h * scale;
  return reg.add({ x: x - bw / 2, y: y - bh / 2, w: bw, h: bh, label: T.slice(0, 24), group });
}

// Dark terminal panel. Lines appear by the fraction `reveal`.
export function terminal(ctx, reg, lines, x, y, w, o = {}) {
  const { illustration = true, reveal = 1, group = 'terminal' } = o;
  const lh = 40, pad = 26;
  const h = pad * 2 + 30 + lines.length * lh;
  ctx.save();
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PAL.mustard;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ['#E0605A', PAL.mustard, '#6BBF59'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x + 24 + i * 22, y + 22, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
  reg.add({ x, y, w, h, label: 'terminal-panel', group });
  if (illustration) mono(ctx, reg, 'ILLUSTRATION', x + w - pad, y + 30, { size: 18, color: '#8C8672', align: 'right', group });
  const shown = Math.floor(lines.length * reveal + 1e-6);
  lines.slice(0, shown).forEach((l, i) => {
    mono(ctx, reg, l.text, x + pad, y + pad + 30 + (i + 1) * lh - 10, { color: l.color ?? PAL.cream, group });
  });
  return { x, y, w, h };
}

// Halftone grain that boils on 2s.
export function grain(ctx, w, h, frame) {
  const r = rng(1000 + Math.floor(frame / 2));
  ctx.save();
  ctx.fillStyle = 'rgba(20,20,20,0.06)';
  for (let i = 0; i < 1800; i++) ctx.fillRect(r() * w, r() * h, 2, 2);
  ctx.restore();
}

// night = 1 is full navy night; night = 0 is the dawn wash.
export function sky(ctx, w, h, night) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  if (night >= 0.5) {
    g.addColorStop(0, PAL.navy);
    g.addColorStop(1, '#2A3247');
  } else {
    g.addColorStop(0, PAL.dawn);
    g.addColorStop(1, PAL.cream);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  if (night > 0 && night < 1) {
    ctx.save();
    ctx.globalAlpha = night >= 0.5 ? 1 - (night - 0.5) * 2 : night * 2;
    ctx.fillStyle = night >= 0.5 ? PAL.dawn : PAL.navy;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
