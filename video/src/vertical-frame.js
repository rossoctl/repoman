import { PAL, FONTS } from './kit/palette.js';
import { slab, mono } from './kit/text.js';
import { VERSION } from './version.js';

// Static 9:16 frame around the 16:9 cut. Headline and install line stay
// inside the centred 4:5 area so a feed that crops to 4:5 keeps them.
export const VW = 1080, VH = 1920;
export const WINDOW = { x: 0, y: 656, w: 1080, h: 608 };

function band(ctx, text, y, size) {
  ctx.save();
  ctx.font = `${size}px ${FONTS.slab}`;
  const w = ctx.measureText(text).width + 48;
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(VW / 2 - w / 2, y - size * 1.05, w, size * 1.45);
  ctx.restore();
}

export function drawVerticalFrame(ctx, reg) {
  const g = ctx.createLinearGradient(0, 0, 0, VH);
  g.addColorStop(0, PAL.navy);
  g.addColorStop(1, '#2A3247');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VW, VH);

  const banner = `★ NEW — VERSION ${VERSION} ★`;
  band(ctx, banner, 380, 34);
  slab(ctx, reg, banner, VW / 2, 380, { size: 34, color: PAL.mustard, group: 'banner' });
  slab(ctx, reg, 'REPOMAN', VW / 2, 530, { size: 150, color: PAL.mustard, group: 'title' });
  slab(ctx, reg, 'THE TOW TRUCK FOR YOUR GITHUB ORG', VW / 2, 610, { size: 48, color: PAL.cream, group: 'sub' });

  // Mustard rule above and below the video window.
  ctx.fillStyle = PAL.mustard;
  ctx.fillRect(0, WINDOW.y - 8, VW, 8);
  ctx.fillRect(0, WINDOW.y + WINDOW.h, VW, 8);

  ctx.fillStyle = PAL.ink;
  ctx.fillRect(70, 1320, VW - 140, 84);
  mono(ctx, reg, '/plugin marketplace add rossoctl/repoman', VW / 2, 1375, { size: 36, color: PAL.mustard, align: 'center', group: 'cta' });
  slab(ctx, reg, 'CLAUDE CODE · CODEX · PI · AND MORE', VW / 2, 1480, { size: 46, color: PAL.cream, group: 'harness' });
  slab(ctx, reg, 'OPEN SOURCE · APACHE-2.0', VW / 2, 1550, { size: 46, color: PAL.cream, group: 'license' });
  mono(ctx, reg, 'github.com/rossoctl/repoman', VW / 2, 1620, { size: 34, color: PAL.mustard, align: 'center', group: 'url' });
}
