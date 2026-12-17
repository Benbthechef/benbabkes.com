import { useCallback, useEffect, useRef, useState } from "react";
import data from "./data/resonance.json";
import { still } from "./still";

// Portland Resonance: run along the wood slats and they shake and sound like wood bars.
// Nothing makes a sound until someone presses the drawing or a button.
type Slat = (typeof data.slats)[number];
const floors = [1, 2, 3].map((f) => data.slats.filter((s) => s.floor === f));
const lengths = data.slats.map((s) => Math.log(s.ft)), low = Math.max(...lengths), high = Math.min(...lengths);
const scale = [0, 2, 4, 7, 9], notes = 16; // five-note scale, so any run along the wave sounds right
const pitch = (s: Slat) => { const n = Math.round(((low - Math.log(s.ft)) / (low - high)) * (notes - 1)); return 130.8 * 2 ** (Math.floor(n / 5) + scale[n % 5] / 12); };

export default function Slats() {
  const stage = useRef<HTMLDivElement>(null), wall = useRef<HTMLImageElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<{ ctx: AudioContext; out: AudioNode } | null>(null), sound = useRef(false), shaking = useRef(new Map<Slat, number>()), frame = useRef(0), turn = useRef<number[]>([]), at = useRef<{ x: number; y: number } | null>(null), key = useRef(0);
  const [on, setOn] = useState(false);

  const setSound = (v: boolean) => {
    sound.current = v; setOn(v);
    if (v && !audio.current) {
      const ctx = new AudioContext(), soft = ctx.createDynamicsCompressor(), gain = ctx.createGain();
      gain.gain.value = 0.3; gain.connect(soft); soft.connect(ctx.destination); audio.current = { ctx, out: gain };
    }
    if (v) audio.current!.ctx.resume();
  };
  const ring = (s: Slat) => {
    if (!sound.current || !audio.current) return;
    const { ctx, out } = audio.current, t = ctx.currentTime, f = pitch(s), side = ctx.createStereoPanner();
    side.pan.value = (s.x / data.w) * 1.4 - 0.7; side.connect(out);
    for (const [times, loud, long] of [[1, 0.8, 0.75], [3.93, 0.2, 0.16], [9.2, 0.07, 0.05]]) { // how a wood bar rings
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * times; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + long);
      o.connect(g); g.connect(side); o.start(t); o.stop(t + long + 0.02);
    }
  };
  const draw = useCallback((now: number) => {
    const c = canvas.current, img = wall.current;
    if (!c || !img) return;
    const g = c.getContext("2d")!, k = c.width / data.w, calm = still();
    g.clearRect(0, 0, c.width, c.height);
    for (const [s, from] of shaking.current) {
      const age = now - from, left = Math.exp(-age / 420);
      if (age > 1700) { shaking.current.delete(s); continue; }
      const swing = calm ? 0 : left * Math.max(5, 2.2 / k), x = s.x * k, y = s.y * k, w = s.w * k, h = s.h * k;
      if (swing) for (let i = -4; i <= 4; i++) { g.globalAlpha = 0.2; g.drawImage(img, s.x, s.y, s.w, s.h, x + (i / 4) * swing * k, y, w, h); } // a blur, the way a struck bar looks
      g.globalAlpha = 1; g.drawImage(img, s.x, s.y, s.w, s.h, x + (swing ? Math.sin(age / 13) * swing * k : 0), y, w, h);
      g.globalAlpha = 0.75 * left; g.fillStyle = "#fff3d6"; g.fillRect(x + (swing ? Math.sin(age / 13) * swing * k : 0), y, w, h); g.globalAlpha = 1;
    }
    frame.current = shaking.current.size ? requestAnimationFrame(draw) : 0;
  }, []);
  const strike = (s: Slat) => { ring(s); shaking.current.set(s, performance.now()); frame.current ||= requestAnimationFrame(draw); };

  useEffect(() => {
    const c = canvas.current!, waiting = turn;
    const size = new ResizeObserver(() => { const b = c.getBoundingClientRect(), r = Math.min(2, devicePixelRatio); c.width = Math.round(b.width * r); c.height = Math.round(b.height * r); });
    size.observe(c);
    return () => { size.disconnect(); cancelAnimationFrame(frame.current); waiting.current.forEach(clearTimeout); audio.current?.ctx.close(); };
  }, []);

  // every slat between the last point and this one, on the floor under the finger
  const pass = (e: React.PointerEvent) => {
    const b = stage.current!.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * data.w, y = ((e.clientY - b.top) / b.height) * data.h, was = at.current;
    at.current = { x, y };
    const slack = was ? 0 : 8, [a, z] = was && Math.abs(was.y - y) < 150 ? [Math.min(was.x, x), Math.max(was.x, x)] : [x - slack, x + slack];
    data.slats.filter((s) => s.x + s.w / 2 > a && s.x + s.w / 2 <= z && y > s.y - 25 && y < s.y + s.h + 25).slice(0, 14).forEach(strike);
  };
  const play = (f: number) => {
    setSound(true); turn.current.forEach(clearTimeout);
    turn.current = floors[f].map((s, i) => window.setTimeout(() => strike(s), 60 + i * 75));
  };
  const keys = (e: React.KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by && e.key !== " ") return;
    e.preventDefault();
    if (!sound.current) setSound(true);
    key.current = (key.current + (by ?? 0) + floors[0].length) % floors[0].length; strike(floors[0][key.current]);
  };
  return (
    <>
      <div ref={stage} className="slats" tabIndex={0} role="application" aria-label="Facade you can play. Left and right arrows move along the ground floor slats; space repeats a note." onKeyDown={keys}
        onPointerDown={(e) => { if (!sound.current) setSound(true); at.current = null; pass(e); }} onPointerMove={pass} onPointerLeave={() => { at.current = null; }} onPointerUp={(e) => { if (e.pointerType !== "mouse") at.current = null; }} onPointerCancel={() => { at.current = null; }}>
        <img ref={wall} src="/toys/resonance/wall.webp" alt="" width={data.w} height={data.h} draggable={false} />
        <canvas ref={canvas} />
      </div>
      <div className="toy-bar">
        {["ground floor", "second floor", "third floor"].map((n, f) => <button key={n} type="button" onClick={() => play(f)}>Play the {n}</button>)}
        <button type="button" aria-pressed={on} onClick={() => setSound(!on)}>{on ? "Sound is on" : "Sound is off"}</button>
      </div>
    </>
  );
}
