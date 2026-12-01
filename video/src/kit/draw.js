import { PAL, FONTS } from './palette.js';
import { rng } from './rng.js';
import { mono } from './text.js';
import { VERSION } from '../version.js';

// Rough-edged rubber stamp with an optional mono sub-label.
export function stamp(ctx, reg, text, x, y, o = {}) {
  const { size = 110, color = PAL.magenta, ink = color, tilt = -0.035, scale = 1, sub = null, subSize = 34, group = 'stamp', seed = 1, weight = 0.07 } = o;
  if (scale <= 0.01) return null;
  const T = String(text).toUpperCase();
  ctx.save();
  ctx.font = `${size}px ${FONTS.slab}`;
  const tw = ctx.measureText(T).width;
  ctx.font = `${subSize}px ${FONTS.mono}`;
  const sw = sub ? ctx.measureText(sub).width : 0;
  const w = Math.max(tw, sw) + size * 0.6;
  const h = size * 1.15 + (sub ? subSize * 1.5 : 0);
  ctx.restore();
  // Draw on a private canvas so the speck knock-out only erases the stamp.
  const lw = size * weight, padPx = Math.ceil(lw + 8);
  const off = document.createElement('canvas');
  off.width = Math.ceil(w + padPx * 2);
  off.height = Math.ceil(h + padPx * 2);
  const o2 = off.getContext('2d');
  o2.translate(off.width / 2, off.height / 2);
  const r = rng(seed);
  o2.strokeStyle = color;
  o2.lineWidth = lw;
  o2.beginPath();
  const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  pts.forEach(([px, py], i) => {
    const jx = px + (r() - 0.5) * 6, jy = py + (r() - 0.5) * 6;
    if (i) o2.lineTo(jx, jy); else o2.moveTo(jx, jy);
  });
  o2.closePath();
  o2.stroke();
  o2.fillStyle = ink;
  o2.textAlign = 'center';
  o2.textBaseline = 'alphabetic';
  o2.font = `${size}px ${FONTS.slab}`;
  o2.fillText(T, 0, sub ? -h / 2 + size * 0.98 : size * 0.35);
  if (sub) {
    o2.font = `${subSize}px ${FONTS.mono}`;
    o2.fillText(sub, 0, h / 2 - subSize * 0.55);
  }
  // Knock out a few specks so it reads as a rubber stamp.
  o2.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 40; i++) {
    o2.beginPath();
    o2.arc((r() - 0.5) * w, (r() - 0.5) * h, r() * 3 + 1, 0, Math.PI * 2);
    o2.fill();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.drawImage(off, -off.width / 2, -off.height / 2);
  ctx.restore();
  const bw = w * scale, bh = h * scale;
  return reg.add({ x: x - bw / 2, y: y - bh / 2, w: bw, h: bh, label: T.slice(0, 24), group });
}

// Dark terminal panel. Two modes:
// - typed (string): line 0 shows that text with a block cursor, and the other
//   lines follow as reveal goes 0..1. The panel appears once typing starts.
// - typed null: nothing shows at reveal 0; the panel fades in with its first
//   line and the rest follow as reveal reaches 1.
export function terminal(ctx, reg, lines, x, y, w, o = {}) {
  const { illustration = true, reveal = 1, group = 'terminal', typed = null, cursor = false } = o;
  if (typed !== null) {
    if (typed === '') return null;
    return terminalTyped(ctx, reg, lines, x, y, w, { illustration, reveal, group, typed, cursor });
  }
  if (reveal <= 0) return null;
  const lh = 40, pad = 26;
  const h = pad * 2 + 30 + lines.length * lh;
  ctx.save();
  ctx.globalAlpha = Math.min(1, reveal * lines.length * 3);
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
  const shown = Math.min(lines.length, Math.ceil(lines.length * reveal - 1e-6));
  lines.slice(0, shown).forEach((l, i) => {
    mono(ctx, reg, l.text, x + pad, y + pad + 30 + (i + 1) * lh - 10, { color: l.color ?? PAL.cream, group });
  });
  return { x, y, w, h };
}

function panel(ctx, reg, x, y, w, h, group) {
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
}

// Block cursor right after a text box, in the mono line's height.
export function blockCursor(ctx, box, color = PAL.mustard) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(box.x + box.w + 4, box.y + box.h * 0.08, box.h * 0.55, box.h * 0.9);
  ctx.restore();
}

function terminalTyped(ctx, reg, lines, x, y, w, { illustration, reveal, group, typed, cursor }) {
  const lh = 40, pad = 26;
  const h = pad * 2 + 30 + lines.length * lh;
  panel(ctx, reg, x, y, w, h, group);
  if (illustration) mono(ctx, reg, 'ILLUSTRATION', x + w - pad, y + 30, { size: 18, color: '#8C8672', align: 'right', group });
  const lineY = (i) => y + pad + 30 + (i + 1) * lh - 10;
  const cmd = mono(ctx, reg, typed, x + pad, lineY(0), { color: lines[0].color ?? PAL.cream, group });
  if (cursor) blockCursor(ctx, cmd);
  const rest = lines.slice(1);
  const shown = Math.min(rest.length, Math.ceil(rest.length * reveal - 1e-6));
  rest.slice(0, shown).forEach((l, i) => {
    mono(ctx, reg, l.text, x + pad, lineY(i + 1), { color: l.color ?? PAL.cream, group });
  });
  return { x, y, w, h };
}

// Corner tag naming the program and the release it ships in.
export function programTag(ctx, reg, program) {
  return mono(ctx, reg, `REPOMAN v${VERSION} · ${program.toUpperCase()}`, 96, 1000, { size: 28, color: PAL.mustard, group: 'tag' });
}

// Halftone grain that boils on 2s.
export function grain(ctx, w, h, frame) {
  const r = rng(1000 + Math.floor(frame / 2));
  ctx.save();
  ctx.fillStyle = 'rgba(20,20,20,0.06)';
  for (let i = 0; i < 1800; i++) ctx.fillRect(r() * w, r() * h, 2, 2);
  ctx.restore();
}

// night = 1 is full navy night; night = 0 is the dawn wash. In between, the
// dawn gradient fades in over the night one (no grey midpoint).
export function sky(ctx, w, h, night) {
  const nightG = ctx.createLinearGradient(0, 0, 0, h);
  nightG.addColorStop(0, PAL.navy);
  nightG.addColorStop(1, '#2A3247');
  const dawnG = ctx.createLinearGradient(0, 0, 0, h);
  dawnG.addColorStop(0, PAL.dawn);
  dawnG.addColorStop(1, PAL.cream);
  ctx.fillStyle = night > 0 ? nightG : dawnG;
  ctx.fillRect(0, 0, w, h);
  if (night > 0 && night < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - night;
    ctx.fillStyle = dawnG;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
