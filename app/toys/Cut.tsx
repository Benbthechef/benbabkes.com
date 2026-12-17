import { useEffect, useRef, useState } from "react";
import data from "./data/olive-st.json";

// Olive St Commons: a stack of sections. Drag the plan, the section or the slider and the cut moves through the building.
type Frame = { x: number; rooms: string };
const frames = data.frames as Frame[], last = frames.length - 1;

export default function Cut() {
  const [at, setAt] = useState(last >> 1), [ready, setReady] = useState(() => new Set([last >> 1]));
  const from = useRef<{ x: number; at: number } | null>(null);
  useEffect(() => { // fetch outward from the middle, a few at a time
    let on = true; const queue = frames.map((_, i) => i).sort((a, b) => Math.abs(a - last / 2) - Math.abs(b - last / 2));
    const next = async () => { for (let i = queue.shift(); on && i !== undefined; i = queue.shift()) { const im = new Image(), n = i; im.src = `/toys/olive-st/${n}.webp`; await im.decode().then(() => on && setReady((r) => new Set(r).add(n)), () => {}); } };
    next(); next(); next();
    return () => { on = false; };
  }, []);
  const to = (n: number) => setAt(Math.max(0, Math.min(last, Math.round(n))));
  const onPlan = (e: React.PointerEvent) => { const b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.left) / b.width; to(frames.reduce((a, f, i) => (Math.abs(f.x - x) < Math.abs(frames[a].x - x) ? i : a), 0)); };
  const shown = ready.has(at) ? at : [...ready].reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a));
  return (
    <div className="cut">
      <div className="cut-section" style={{ aspectRatio: `${data.w} / ${data.h}` }} role="img" aria-label={`Section ${at + 1} of ${frames.length}${frames[at].rooms ? `: ${frames[at].rooms}` : ""}`}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, at }; }}
        onPointerMove={(e) => { if (from.current) to(from.current.at + ((e.clientX - from.current.x) / e.currentTarget.clientWidth) * last * 1.2); }}
        onPointerUp={() => { from.current = null; }} onPointerCancel={() => { from.current = null; }}>
        {[...ready].map((i) => <img key={i} src={`/toys/olive-st/${i}.webp`} alt="" draggable={false} style={{ visibility: i === shown ? "visible" : "hidden" }} />)}
      </div>
      <div className="cut-plan" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); onPlan(e); }} onPointerMove={(e) => { if (e.buttons) onPlan(e); }}>
        <img src="/toys/olive-st/plan.webp" alt="Ground floor plan" width={data.plan.w} height={data.plan.h} draggable={false} />
        <i style={{ left: `${frames[at].x * 100}%` }} />
      </div>
      <input className="toy-range" type="range" min={0} max={last} value={at} aria-label="Where the building is cut" aria-valuetext={frames[at].rooms || `Cut ${at + 1} of ${frames.length}`} onChange={(e) => to(Number(e.target.value))} />
      <p aria-live="polite">{frames[at].rooms}</p>
    </div>
  );
}
