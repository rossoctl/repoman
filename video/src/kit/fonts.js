// A face is available when text set in it measures differently from both
// generic fallbacks. document.fonts.check() cannot tell: it returns true for
// any family that has no FontFace, installed or not.
const SAMPLE = 'REPOSSESSED 0123456789 mmmmwwwwiiii';

export function fontAvailable(ctx, family) {
  return ['serif', 'monospace'].every((generic) => {
    ctx.font = `120px ${generic}`;
    const base = ctx.measureText(SAMPLE).width;
    ctx.font = `120px "${family}", ${generic}`;
    return ctx.measureText(SAMPLE).width !== base;
  });
}
