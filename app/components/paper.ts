import { type RefObject, useEffect } from "react";

// Makes the tickets behave like paper held along its top edge. Each one is a small swinging flap:
// gravity pulls it back, air slows it, and the wall behind stops it (so it slaps and bounces, never swings through).
// Sideways they slide on the marbles: drag one and it bumps its neighbors along and stops at the rail's ends.
// A moving pointer pushes air; resting the pointer on a ticket lifts it; pressing tugs it down in the rail.
// Scrolling the page fast stirs them too, and they settle once it stops.
// When the window is too narrow for all of them, the row scrolls sideways instead: the whole run of paper
// slides along the one rail, trailing and swinging with the speed of the swipe.
// Nothing runs while everything is still.
const REST = 0, WEIGHT = 46, AIR = 2.6, BOUNCE = 0.34, LIFTED = 6, MOST = 26; // degrees and seconds

type Paper = { slot: HTMLElement; angle: number; speed: number; held: boolean; pressed: boolean; tug: number; tugSpeed: number; slide: number; slip: number; lean: number; grabbed: boolean };

export function usePaper(list: RefObject<HTMLOListElement | null>) {
  useEffect(() => {
    const el = list.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tickets: Paper[] = [...el.querySelectorAll<HTMLElement>(".slot")].map((slot, i) => ({
      slot, angle: REST, speed: 34 + ((i * 37) % 23), held: false, pressed: false, tug: 0, tugSpeed: 0, slide: 0, slip: 0, lean: 0, grabbed: false, // a new page stirs the air a little
    }));
    // Where each ticket sits with nothing moved, and how far its row's rail runs. Measured again when the window changes.
    let rows: { t: Paper; left: number; right: number }[][] = [], ends: [number, number][] = [], scrolls = false;
    const measure = () => {
      scrolls = getComputedStyle(el).overflowX === "auto";
      const all = tickets.map((t) => { const b = t.slot.getBoundingClientRect(), pad = parseFloat(getComputedStyle(t.slot).paddingLeft); return { t, top: b.top, left: b.left + pad, right: b.right - pad }; });
      rows = all.filter((a, i) => !i || Math.abs(a.top - all[i - 1].top) > 40).map((a) => all.filter((b) => Math.abs(b.top - a.top) <= 40));
      if (scrolls) rows = []; // the row itself moves; nothing to push along the rail
      const rail = el.parentElement!.querySelector(":scope > .rail")!.getBoundingClientRect();
      const stop = rail.left > 0 ? 20 : 4; // the end caps, or the edge of a phone
      ends = rows.map(() => [rail.left + stop, rail.right - stop]);
      for (const t of tickets) t.slide = t.slip = 0;
      wake();
    };
    // Nothing overlaps: the ticket being moved pushes the others, and the end stops push back.
    const settle = (row: (typeof rows)[number], [low, high]: [number, number]) => {
      const GAP = 3, from = Math.max(0, row.findIndex((r) => r.t.grabbed));
      const shove = (t: Paper, to: number) => { if (Math.abs(to - t.slide) < 0.01) return; if (!t.grabbed) t.slip = 0; t.slide = to; };
      for (let i = from + 1; i < row.length; i++) shove(row[i].t, Math.max(row[i].t.slide, row[i - 1].right + row[i - 1].t.slide + GAP - row[i].left));
      for (let i = row.length - 1, wall = high; i >= 0; wall = row[i].left + row[i].t.slide - GAP, i--) shove(row[i].t, Math.min(row[i].t.slide, wall - row[i].right));
      for (let i = from - 1; i >= 0; i--) shove(row[i].t, Math.min(row[i].t.slide, row[i + 1].left + row[i + 1].t.slide - GAP - row[i].right));
      for (let i = 0, wall = low; i < row.length; wall = row[i].right + row[i].t.slide + GAP, i++) shove(row[i].t, Math.max(row[i].t.slide, wall - row[i].left));
    };

    let frame = 0, last = 0, flow = 0; // flow: how fast the scrolling row carries the paper sideways, px per second
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      flow *= Math.exp(-14 * dt);
      if (Math.abs(flow) < 20) flow = 0;
      let moving = false;
      const was = tickets.map((t) => t.slide);
      for (const t of tickets) if (!t.grabbed) { t.slide += t.slip * dt; t.slip *= Math.exp(-5 * dt); if (Math.abs(t.slip) < 4) t.slip = 0; }
      rows.forEach((row, i) => settle(row, ends[i]));
      for (const [i, t] of tickets.entries()) {
        const drift = (t.slide - was[i]) / dt + flow; // the bottom of the paper trails behind its top edge
        t.lean += (Math.max(-5, Math.min(5, drift * -0.012)) - t.lean) * Math.min(1, dt * 12);
        if (Math.abs(drift) > 60) t.speed = Math.min(30, t.speed + Math.abs(drift) * 0.02);
        const goal = t.held ? LIFTED : REST;
        t.speed += ((goal - t.angle) * WEIGHT - t.speed * (t.held ? 8 : AIR)) * dt;
        t.angle = Math.min(MOST, t.angle + t.speed * dt);
        if (t.angle < 0) { t.angle = 0; t.speed = Math.abs(t.speed) * BOUNCE; }
        t.tugSpeed += (((t.pressed ? 9 : 0) - t.tug) * 620 - t.tugSpeed * 30) * dt;
        t.tug += t.tugSpeed * dt;
        const still = Math.abs(t.speed) < 0.25 && Math.abs(t.angle - goal) < 0.06 && Math.abs(t.tugSpeed) < 0.5 && Math.abs(t.tug - (t.pressed ? 9 : 0)) < 0.05 && !t.slip && !flow && Math.abs(t.lean) < 0.05;
        if (still) { t.angle = goal; t.speed = t.lean = 0; } else moving = true;
        t.slot.classList.toggle("moving", !still || t.held || t.pressed);
        t.slot.style.setProperty("--angle", t.angle.toFixed(2));
        t.slot.style.setProperty("--tug", t.tug.toFixed(2));
        t.slot.style.setProperty("--slide", t.slide.toFixed(1));
        t.slot.style.setProperty("--lean", t.lean.toFixed(2));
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
    // The page scrolling up or down: a quick flick lifts the paper on screen, a slow read leaves it alone.
    let sy = scrollY, st = 0;
    const scrolled = (e: Event) => {
      const gap = e.timeStamp - st, wind = Math.abs(scrollY - sy) / gap; // px per ms
      sy = scrollY; st = e.timeStamp;
      if (gap <= 0 || gap > 120 || wind < 0.6) return;
      for (const [i, t] of tickets.entries()) {
        const b = t.slot.getBoundingClientRect();
        if (b.bottom > 0 && b.top < innerHeight) t.speed = Math.min(70, t.speed + Math.min(4, wind) * (8 + ((i * 37) % 23) / 4));
      }
      wake();
    };
    // The row scrolling sideways (narrow windows only)
    let sx = el.scrollLeft, sxt = 0;
    const rowScrolled = (e: Event) => {
      const gap = e.timeStamp - sxt, move = el.scrollLeft - sx;
      sx = el.scrollLeft; sxt = e.timeStamp;
      if (gap > 0 && gap < 120) flow = 0.5 * flow + 0.5 * Math.max(-2400, Math.min(2400, (-move / gap) * 1000));
      wake();
    };
    // With a mouse, the narrow row is dragged like a touch screen would swipe it.
    let dragFrom: { x: number; left: number; id: number } | null = null;
    const grab = (e: PointerEvent) => { if (scrolls && e.pointerType === "mouse" && !e.button) dragFrom = { x: e.clientX, left: el.scrollLeft, id: e.pointerId }; };
    const drag = (e: PointerEvent) => {
      if (!dragFrom || e.pointerId !== dragFrom.id) return;
      const dx = e.clientX - dragFrom.x;
      if (!el.classList.contains("held")) { if (Math.abs(dx) < 8) return; el.classList.add("held"); el.setPointerCapture(e.pointerId); }
      el.scrollLeft = dragFrom.left - dx;
    };
    const drop = () => {
      if (!dragFrom) return;
      const was = el.classList.contains("held");
      dragFrom = null; el.classList.remove("held");
      if (was) { const stop = (e: Event) => { e.preventDefault(); e.stopPropagation(); }; el.addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => el.removeEventListener("click", stop, true), 0); }
    };
    const cleanup = tickets.map((t) => {
      const set = (what: "held" | "pressed", on: boolean) => () => { t[what] = on; wake(); };
      const on: [string, EventListener][] = [
        ["pointerenter", (e) => { if ((e as PointerEvent).pointerType === "mouse") set("held", true)(); }], ["pointerleave", () => { t.held = t.pressed = false; wake(); }],
        ["pointerdown", set("pressed", true)], ["pointerup", set("pressed", false)], ["pointercancel", set("pressed", false)],
        ["focusin", set("held", true)], ["focusout", set("held", false)],
      ];
      const ticket = t.slot.querySelector<HTMLElement>(".ticket")!;
      // Past 8 px sideways a press becomes a slide, and letting go no longer opens the project.
      let startX = 0, startSlide = 0, lastX = 0, lastT = 0, down = false, slid = false;
      on.push(
        ["pointerdown", (ev) => { const e = ev as PointerEvent; if (e.button || scrolls) return; down = true; slid = false; startX = lastX = e.clientX; startSlide = t.slide; lastT = e.timeStamp; t.slip = 0; }],
        ["pointermove", (ev) => {
          const e = ev as PointerEvent, dx = e.clientX - startX;
          if (!down || (!slid && Math.abs(dx) < 8)) return;
          if (!slid) { slid = t.grabbed = true; t.pressed = false; startX += Math.sign(dx) * 8; ticket.setPointerCapture(e.pointerId); t.slot.classList.add("sliding"); }
          t.slide = startSlide + e.clientX - startX;
          if (e.timeStamp > lastT) t.slip = 0.6 * t.slip + 0.4 * ((e.clientX - lastX) / (e.timeStamp - lastT)) * 1000;
          lastX = e.clientX; lastT = e.timeStamp; wake();
        }],
        ["pointerup", (ev) => { if (t.grabbed && ev.timeStamp - lastT > 80) t.slip = 0; t.slip = Math.max(-900, Math.min(900, t.slip)); letGo(); }],
        ["pointercancel", () => letGo()],
        ["dragstart", (e) => e.preventDefault()],
      );
      const letGo = () => { down = t.grabbed = false; t.slot.classList.remove("sliding"); wake(); };
      const click = (e: Event) => { if (slid) { e.preventDefault(); e.stopPropagation(); slid = false; } };
      ticket.addEventListener("click", click, true);
      on.forEach(([name, fn]) => ticket.addEventListener(name, fn));
      return () => { ticket.removeEventListener("click", click, true); on.forEach(([name, fn]) => ticket.removeEventListener(name, fn)); };
    });
    const listen: [EventTarget, string, EventListener][] = [
      [window, "pointermove", breeze as EventListener], [window, "scroll", scrolled], [window, "resize", measure],
      [el, "scroll", rowScrolled], [el, "pointerdown", grab as EventListener], [el, "pointermove", drag as EventListener], [el, "pointerup", drop], [el, "pointercancel", drop],
    ];
    listen.forEach(([on, name, fn]) => on.addEventListener(name, fn, { passive: true }));
    measure();
    return () => { cancelAnimationFrame(frame); listen.forEach(([on, name, fn]) => on.removeEventListener(name, fn)); cleanup.forEach((f) => f()); };
  }, [list]);
}
