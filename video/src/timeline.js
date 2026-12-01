export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const BPM = 100;
export const SPB = 60 / BPM;

const SPEC = [
  ['01', 'cold-open', 3],
  ['02', 'arrival', 3],
  ['03', 'link-health', 5],
  ['04', 'dep-bump', 5],
  ['05', 'pr-review', 5],
  ['06', 'weekly-report', 4],
  ['07', 'silence', 2],
  ['08', 'ledger', 5],
  ['09', 'end-card', 8],
];

let acc = 0;
export const BEATS = SPEC.map(([id, name, dur]) => {
  const b = { id, name, start: acc, dur };
  acc += dur;
  return b;
});
export const DURATION = acc;
export const FRAMES = DURATION * FPS;

export function beatAt(t) {
  for (let i = BEATS.length - 1; i >= 0; i--) {
    if (t >= BEATS[i].start) return { beat: BEATS[i], index: i, local: t - BEATS[i].start };
  }
  return { beat: BEATS[0], index: 0, local: 0 };
}
