export function safeRect(w, h, m = 0.05) {
  return { x: Math.round(w * m), y: Math.round(h * m), w: Math.round(w * (1 - 2 * m)), h: Math.round(h * (1 - 2 * m)) };
}
export function inside(b, r) {
  return b.x >= r.x && b.y >= r.y && b.x + b.w <= r.x + r.w && b.y + b.h <= r.y + r.h;
}
export function overlaps(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}
