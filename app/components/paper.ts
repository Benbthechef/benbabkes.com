import { type RefObject, useEffect } from "react";

// Makes the tickets behave like paper held along its top edge. Each one is a small swinging flap:
// gravity pulls it back, air slows it, and the wall behind stops it (so it slaps and bounces, never swings through).
// A moving pointer pushes air; resting the pointer on a ticket lifts it; pressing tugs it down in the rail.
// Nothing runs while everything is still.
const REST = 0, WEIGHT = 46, AIR = 2.6, BOUNCE = 0.34, LIFTED = 6, MOST = 26; // degrees and seconds

export function usePaper(list: RefObject<HTMLOListElement | null>) {
  useEffect(() => {
    const el = list.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tickets = [...el.querySelectorAll<HTMLElement>(".slot")].map((slot, i) => ({
      slot, angle: REST, speed: 34 + ((i * 37) % 23), held: false, pressed: false, tug: 0, tugSpeed: 0, // a new page stirs the air a little
    }));
    let frame = 0, last = 0;
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      let moving = false;
      for (const t of tickets) {
        const goal = t.held ? LIFTED : REST;
        t.speed += ((goal - t.angle) * WEIGHT - t.speed * (t.held ? 8 : AIR)) * dt;
        t.angle = Math.min(MOST, t.angle + t.speed * dt);
        if (t.angle < 0) { t.angle = 0; t.speed = Math.abs(t.speed) * BOUNCE; }
        t.tugSpeed += (((t.pressed ? 9 : 0) - t.tug) * 620 - t.tugSpeed * 30) * dt;
        t.tug += t.tugSpeed * dt;
        const still = Math.abs(t.speed) < 0.25 && Math.abs(t.angle - goal) < 0.06 && Math.abs(t.tugSpeed) < 0.5 && Math.abs(t.tug - (t.pressed ? 9 : 0)) < 0.05;
        if (still) { t.angle = goal; t.speed = 0; } else moving = true;
        t.slot.classList.toggle("moving", !still || t.held || t.pressed);
        t.slot.style.setProperty("--angle", t.angle.toFixed(2));
        t.slot.style.setProperty("--tug", t.tug.toFixed(2));
      }
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };

    let px = 0, py = 0, pt = 0;
    const breeze = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const gap = e.timeStamp - pt, dist = Math.hypot(e.clientX - px, e.clientY - py);
      px = e.clientX; py = e.clientY; pt = e.timeStamp;
      if (gap <= 0 || gap > 120) return;
      const wind = Math.min(3, dist / gap); // px per ms
      if (wind < 0.35) return;
      for (const t of tickets) {
        const b = t.slot.getBoundingClientRect();
        const away = Math.hypot(Math.max(b.left - px, 0, px - b.right), Math.max(b.top - py, 0, py - b.bottom));
        if (away < 160) t.speed = Math.min(70, t.speed + wind * 5 * (1 - away / 160));
      }
      wake();
    };
    const cleanup = tickets.map((t) => {
      const set = (what: "held" | "pressed", on: boolean) => () => { t[what] = on; wake(); };
      const on: [string, EventListener][] = [
        ["pointerenter", (e) => { if ((e as PointerEvent).pointerType === "mouse") set("held", true)(); }], ["pointerleave", () => { t.held = t.pressed = false; wake(); }],
        ["pointerdown", set("pressed", true)], ["pointerup", set("pressed", false)], ["pointercancel", set("pressed", false)],
        ["focusin", set("held", true)], ["focusout", set("held", false)],
      ];
      const ticket = t.slot.querySelector(".ticket")!;
      on.forEach(([name, fn]) => ticket.addEventListener(name, fn));
      return () => on.forEach(([name, fn]) => ticket.removeEventListener(name, fn));
    });
    addEventListener("pointermove", breeze, { passive: true });
    wake();
    return () => { cancelAnimationFrame(frame); removeEventListener("pointermove", breeze); cleanup.forEach((f) => f()); };
  }, [list]);
}
