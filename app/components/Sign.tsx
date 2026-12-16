import { useState } from "react";
import { useLights } from "./lights";

// "ORDER UP" drawn as single bent tubes, 60 units tall: [x position, path]
const letters: [number, string][] = [
  [0, "M20 4a16 16 0 0 1 16 16v20a16 16 0 0 1-32 0v-20a16 16 0 0 1 16-16z"],
  [50, "M4 56V4h16a14 14 0 0 1 0 28H4M19 32l14 24"],
  [98, "M4 4v52h10a20 20 0 0 0 20-20V24A20 20 0 0 0 14 4z"],
  [148, "M32 4H4v52h28M4 30h22"],
  [194, "M4 56V4h16a14 14 0 0 1 0 28H4M19 32l14 24"],
  [262, "M4 4v36a16 16 0 0 0 32 0V4"],
  [314, "M4 56V4h16a14 14 0 0 1 0 28H4"],
];

export function Sign() {
  const [lights, flip] = useLights();
  const dark = lights === "dark";
  const [pulled, setPulled] = useState(false); // only a pull makes the tube flicker on, not a page load
  return (
    <div className="sign">
      <div>
        <svg className={pulled && dark ? "strike" : undefined} viewBox="0 0 350 60" aria-hidden="true">
          {["tube", "core"].map((layer) => letters.map(([x, d]) => <path key={layer + x} className={layer} d={d} transform={`translate(${x} 0)`} />))}
        </svg>
        <p className="sign-note">{dark ? "Pull the chain to go back to prep." : "Pull the chain to start service."}</p>
      </div>
      <button type="button" className="chain" onClick={() => { setPulled(true); flip(); }} aria-label={dark ? "Pull the chain: switch to light" : "Pull the chain: switch to dark"} />
    </div>
  );
}
