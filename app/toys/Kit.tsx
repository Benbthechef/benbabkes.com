import { useEffect, useRef, useState } from "react";
import data from "./data/the-table.json";
import { run } from "./still";

// The Table: five drawings of one home from the same spot. Between two of them, only the new parts come down into place.
const steps = [
  ["Base", "Steel pile caps and grade beam on helical piles. The floor sits 2 ft 6 in above grade."],
  ["Frame", "HSS 8x8 posts on a 10 ft grid, HSS 12x8 beams, braced bay panels."],
  ["Floors", "5 x 10 ft cassettes drop between the beams. Roof cassettes close the top."],
  ["Skin", "Window boxes hang on the frame, with 3/16 in blackened steel plate and the kitchen glass box."],
  ["Interior", "Partitions, bath, kitchen run, stair and furniture go in last. Cut at level 2, 4 ft up."],
];
const last = steps.length - 1, clamp = (n: number) => Math.max(0, Math.min(1, n));

export default function Kit() {
  const [at, setAt] = useState(0), stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  const go = (to: number) => { const from = at; stop.current(); stop.current = run(1100 * Math.max(1, Math.abs(to - from) * 0.8), (t) => setAt(from + (to - from) * t)); };
  const i = Math.min(last, Math.floor(at + 1e-6)), f = at - i, now = Math.round(at), cut = i + 1 === last; // the last step lifts the roof off instead of lowering parts
  const land = clamp((f - 0.8) / 0.2), show = (n: number) => (n === i ? (cut ? 1 - clamp((f - 0.15) / 0.5) : 1 - land) : n === i + 1 ? land : 0);
  return (
    <div className="kit">
      <div className="kit-stage" style={{ aspectRatio: `${data.w} / ${data.h}` }} role="img" aria-label={`Axonometric of one home, step ${now + 1} of 5: ${steps[now][0]}`}>
        {steps.map(([name], n) => <img key={name} src={`/toys/the-table/${n}.webp`} alt="" draggable={false} style={{ opacity: show(n), transform: cut && n === i ? `translateY(${-9 * clamp(f / 0.65)}%)` : undefined }} />)}
        {steps.map(([name], n) => n > 0 && <img key={name + "-new"} src={`/toys/the-table/${n}-new.webp`} alt="" draggable={false}
          style={{ opacity: n === i + 1 && f > 0 ? clamp(f * 3) * (1 - land) : 0, transform: n === i + 1 && !cut ? `translateY(${-22 * (1 - clamp(f / 0.8)) ** 2}%)` : undefined }} />)}
      </div>
      <div className="kit-side">
        <p className="kit-note" aria-live="polite">{steps[now][1]}</p>
        <button className="button" type="button" onClick={() => go(now === last ? 0 : now + 1)}>{now === last ? "Start over" : `Add the ${steps[now + 1][0].toLowerCase()}`}</button>
        <div className="toy-bar" role="group" aria-label="Steps">{steps.map(([name], n) => <button key={name} type="button" aria-pressed={n === now} onClick={() => go(n)}>{n + 1} {name}</button>)}</div>
        <input className="toy-range" type="range" min={0} max={last} step={0.01} value={at} aria-label="Build" aria-valuetext={steps[now][0]}
          onChange={(e) => { stop.current(); setAt(Number(e.target.value)); }}
          onKeyDown={(e) => { const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (by) { e.preventDefault(); go(Math.max(0, Math.min(last, now + by))); } }} />
      </div>
    </div>
  );
}
