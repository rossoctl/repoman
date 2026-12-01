import { PAL, FONTS } from './palette.js';

function place(ctx, text, x, y, size, align) {
  const w = ctx.measureText(text).width;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return { x: left, y: y - size * 0.82, w, h: size * 0.98 };
}

// All-caps condensed headline text. Registers its box unless nearly invisible.
export function slab(ctx, reg, text, x, y, o = {}) {
  const { size = 96, color = PAL.ink, align = 'center', tilt = 0, alpha = 1, group = 'caption', stroke = null } = o;
  const t = String(text).toUpperCase();
  if (size < 1 || alpha <= 0) return null;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${size}px ${FONTS.slab}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  const box = place(ctx, t, x, y, size, align);
  ctx.translate(x, y);
  ctx.rotate(tilt);
  if (stroke) {
    ctx.lineWidth = size * 0.08;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.strokeText(t, 0, 0);
  }
  ctx.fillStyle = color;
  ctx.fillText(t, 0, 0);
  ctx.restore();
  return alpha > 0.05 ? reg.add({ ...box, label: t.slice(0, 24), group }) : box;
}

export function mono(ctx, reg, text, x, y, o = {}) {
  const { size = 28, color = PAL.cream, align = 'left', group = 'terminal' } = o;
  ctx.save();
  ctx.font = `${size}px ${FONTS.mono}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  const box = place(ctx, text, x, y, size, align);
  ctx.fillText(text, x, y);
  ctx.restore();
  return reg.add({ ...box, label: String(text).slice(0, 24), group });
}
