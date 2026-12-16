import { useEffect, useState } from "react";

// Follows the visitor's device until they pull the chain; then it remembers their choice.
type Mode = "light" | "dark";
const CHANGED = "lights";
const read = (): Mode => {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};
// Runs before the page paints, so a saved choice never flashes the wrong color.
export const lightsScript = `try{var t=localStorage.getItem("lights");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export function useLights(): [Mode, () => void] {
  const [mode, setMode] = useState<Mode>("light");
  useEffect(() => {
    const sync = () => setMode(read());
    const device = matchMedia("(prefers-color-scheme: dark)");
    sync();
    device.addEventListener("change", sync);
    addEventListener(CHANGED, sync);
    return () => { device.removeEventListener("change", sync); removeEventListener(CHANGED, sync); };
  }, []);
  const flip = () => {
    const next = read() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("lights", next); } catch { /* private window: works, just not remembered */ }
    dispatchEvent(new Event(CHANGED));
  };
  return [mode, flip];
}
