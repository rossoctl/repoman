import { safeRect, inside, overlaps } from './layout.js';

// Collects every text box drawn in a frame so the renderer can fail on
// clipped or colliding text. Boxes in group 'free' (door logo, plates) are
// decorative and skip both checks.
export function createRegistry() {
  const list = [];
  return {
    add(box) { list.push(box); return box; },
    boxes() { return list.slice(); },
    problems(w, h) {
      const safe = safeRect(w, h);
      const out = [];
      const checked = list.filter((b) => b.group !== 'free');
      for (const b of checked) if (!inside(b, safe)) out.push(`${b.label} outside safe area`);
      for (let i = 0; i < checked.length; i++) {
        for (let j = i + 1; j < checked.length; j++) {
          const a = checked[i], b = checked[j];
          if (a.group !== b.group && overlaps(a, b)) out.push(`${a.label} overlaps ${b.label}`);
        }
      }
      return out;
    },
  };
}
