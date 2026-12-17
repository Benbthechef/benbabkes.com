export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Runs f(0 to 1) over ms, easing in and out. Returns a way to stop it. With reduced motion it jumps to the end.
export function run(ms: number, f: (t: number) => void) {
  if (still()) { f(1); return () => {}; }
  let id = 0, from = 0;
  const step = (now: number) => {
    from ||= now;
    const t = Math.min(1, (now - from) / ms);
    f(t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
    if (t < 1) id = requestAnimationFrame(step);
  };
  id = requestAnimationFrame(step);
  return () => cancelAnimationFrame(id);
}
