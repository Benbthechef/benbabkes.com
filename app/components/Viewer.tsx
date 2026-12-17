import { useCallback, useEffect, useRef, useState } from "react";
import type { Shot } from "../content/projects";
import { imageInfo, largest } from "./Picture";

// Full-screen drawings: pinch, scroll, double-click or use the buttons to zoom; drag to move. Esc closes.
export function Viewer({ shots, at, setAt }: { shots: Shot[]; at: number | null; setAt: (n: number | null) => void }) {
  const dialog = useRef<HTMLDialogElement>(null), stage = useRef<HTMLDivElement>(null), img = useRef<HTMLImageElement>(null);
  const view = useRef({ s: 1, x: 0, y: 0 }), fingers = useRef(new Map<number, { x: number; y: number }>());
  const [zoomed, setZoomed] = useState(false);

  const paint = useCallback(() => {
    const b = stage.current!.getBoundingClientRect(), v = view.current;
    v.x = Math.min(0, Math.max(b.width * (1 - v.s), v.x));
    v.y = Math.min(0, Math.max(b.height * (1 - v.s), v.y));
    img.current!.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.s})`;
    setZoomed(v.s > 1.01);
  }, []);
  const zoom = useCallback((by: number, cx?: number, cy?: number) => {
    const b = stage.current!.getBoundingClientRect(), v = view.current;
    const px = cx === undefined ? b.width / 2 : cx - b.left, py = cy === undefined ? b.height / 2 : cy - b.top;
    const s = Math.min(8, Math.max(1, v.s * by));
    v.x = px - ((px - v.x) * s) / v.s;
    v.y = py - ((py - v.y) * s) / v.s;
    v.s = s;
    paint();
  }, [paint]);

  useEffect(() => {
    const d = dialog.current!;
    if (at === null) { if (d.open) d.close(); return; }
    if (!d.open) d.showModal();
    view.current = { s: 1, x: 0, y: 0 };
    fingers.current.clear();
    paint();
  }, [at, paint]);
  useEffect(() => { // React's wheel handler can't stop the page from zooming, so this one is added by hand
    const el = stage.current!;
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY); };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoom]);

  const down = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
  const move = (e: React.PointerEvent) => {
    const all = fingers.current, was = all.get(e.pointerId);
    if (!was) return;
    const other = [...all].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const before = Math.hypot(was.x - other.x, was.y - other.y), after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      if (before > 0) zoom(after / before, (e.clientX + other.x) / 2, (e.clientY + other.y) / 2);
    } else {
      view.current.x += e.clientX - was.x;
      view.current.y += e.clientY - was.y;
      paint();
    }
    all.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const up = (e: React.PointerEvent) => { fingers.current.delete(e.pointerId); };
  const go = (n: number) => { if (at !== null && shots[at + n]) setAt(at + n); };
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
    if (e.key === "+" || e.key === "=") zoom(1.6);
    if (e.key === "-") zoom(1 / 1.6);
  };
  const shot = at === null ? null : shots[at];
  return (
    <dialog ref={dialog} className={`viewer ${shot ? imageInfo(shot.img).kind : ""}`} aria-label={shot?.caption ?? "Image viewer"} onClose={() => setAt(null)} onKeyDown={keys}>
      <div ref={stage} className="stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={(e) => zoom(zoomed ? 0.01 : 2.5, e.clientX, e.clientY)}>
        {/* the small copy shows while the big one loads */}
        <img ref={img} key={shot?.img} src={shot ? largest(shot.img) : undefined} alt={shot?.alt ?? ""} draggable={false} style={shot ? { backgroundImage: `url(/img/${shot.img}.jpg)` } : undefined} />
      </div>
      <div className="bar">
        <p aria-live="polite">{shot?.caption}</p>
        <button type="button" onClick={() => zoom(1 / 1.6)} disabled={!zoomed}>Zoom out</button>
        <button type="button" onClick={() => zoom(1.6)}>Zoom in</button>
        <button type="button" onClick={() => go(-1)} disabled={!at}>Previous</button>
        <button type="button" onClick={() => go(1)} disabled={at === null || at >= shots.length - 1}>Next</button>
        <button type="button" onClick={() => setAt(null)}>Close</button>
      </div>
    </dialog>
  );
}
