import { useCallback, useEffect, useRef, useState } from "react";
import data from "./data/market-hall.json";
import { run, still } from "./still";

// Market Hall: the site section, big enough to travel along. It is a plain sideways scroller,
// so swiping, arrow keys and trackpads work on their own; dragging, the stops and the strip below are added.
export default function Walk() {
  const pane = useRef<HTMLDivElement>(null), stop = useRef(() => {});
  const [at, setAt] = useState({ x: 0, wide: 0.2 }); // where the window is on the whole drawing, 0 to 1
  const read = useCallback(() => { const p = pane.current!; setAt({ x: p.scrollLeft / p.scrollWidth, wide: p.clientWidth / p.scrollWidth }); }, []);
  useEffect(() => {
    const p = pane.current!;
    p.scrollLeft = data.stops[0].x * p.scrollWidth - p.clientWidth / 2;
    read();
    const size = new ResizeObserver(read); size.observe(p);
    return () => { size.disconnect(); stop.current(); };
  }, [read]);

  const go = (x: number) => {
    const p = pane.current!, from = p.scrollLeft, to = Math.max(0, Math.min(p.scrollWidth - p.clientWidth, x * p.scrollWidth - p.clientWidth / 2));
    stop.current();
    stop.current = run(Math.min(2600, 500 + Math.abs(to - from) * 0.9), (t) => { p.scrollLeft = from + (to - from) * t; });
  };
  // a mouse has no swipe, so let it grab the drawing and throw it
  const grab = (e: React.PointerEvent<HTMLDivElement>) => {
    stop.current();
    if (e.pointerType !== "mouse" || e.button) return;
    const p = e.currentTarget; let last = e.clientX, when = e.timeStamp, speed = 0, id = 0;
    p.setPointerCapture(e.pointerId); p.classList.add("held");
    const move = (m: PointerEvent) => { const dx = m.clientX - last, dt = Math.max(1, m.timeStamp - when); p.scrollLeft -= dx; speed = 0.7 * speed + 0.3 * (dx / dt); last = m.clientX; when = m.timeStamp; };
    const drop = (u: PointerEvent) => {
      p.removeEventListener("pointermove", move); p.removeEventListener("pointerup", drop); p.removeEventListener("pointercancel", drop); p.classList.remove("held");
      if (still() || u.timeStamp - when > 80) return;
      let x = p.scrollLeft, was = performance.now();
      const glide = (now: number) => { const dt = Math.min(40, now - was); was = now; x -= speed * dt; p.scrollLeft = x; speed *= Math.exp(-dt / 320); if (Math.abs(speed) > 0.02) id = requestAnimationFrame(glide); };
      id = requestAnimationFrame(glide); stop.current = () => cancelAnimationFrame(id);
    };
    p.addEventListener("pointermove", move); p.addEventListener("pointerup", drop); p.addEventListener("pointercancel", drop);
  };
  const mid = at.x + at.wide / 2, fall = Math.max(0, Math.min(1, (mid - 0.5) / 0.28)), down = fall * fall * (3 - 2 * fall); // the view follows the ground down to the river
  const near = data.stops.reduce((a, b) => (Math.abs(b.x - mid) < Math.abs(a.x - mid) ? b : a));
  return (
    <>
      <div ref={pane} className="walk" tabIndex={0} role="region" aria-label="Site section, scrolls sideways from the street to the river" onScroll={read} onPointerDown={grab} onKeyDown={() => stop.current()}>
        <div style={{ aspectRatio: `${data.w} / ${data.h}`, "--down": down } as React.CSSProperties}>
          {Array.from({ length: data.n }, (_, i) => <img key={i} src={`/toys/market-hall/${i}.webp`} alt="" draggable={false} style={{ left: `${(i * data.tile * 100) / data.w}%`, width: `${(Math.min(data.tile, data.w - i * data.tile) * 100) / data.w}%` }} />)}
        </div>
      </div>
      <div className="walk-map">
        <img src="/toys/market-hall/all.webp" alt="" width={1400} height={Math.round((1400 * data.h) / data.w)} />
        <i style={{ left: `${at.x * 100}%`, width: `${at.wide * 100}%` }} />
        <input type="range" min={0} max={1000} value={Math.round(mid * 1000)} aria-label="Where you are along the section" aria-valuetext={near.name}
          onChange={(e) => { stop.current(); const p = pane.current!; p.scrollLeft = (Number(e.target.value) / 1000) * p.scrollWidth - p.clientWidth / 2; }} />
      </div>
      <div className="toy-bar">{data.stops.map((s) => <button key={s.name} type="button" aria-pressed={s === near} onClick={() => go(s.x)}>{s.name}</button>)}</div>
    </>
  );
}
