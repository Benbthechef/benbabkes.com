// The koi pond on the 404 page, drawn in letters. Click the water, or press the button, to feed them.
(() => {
  const c = document.querySelector(".koi"), feed = document.querySelector(".koi-feed");
  if (!c || c.dataset.on) return;
  c.dataset.on = "1";
  const g = c.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, CW = 8, CH = 13, BODY = ".:-=+*%#@";
  let W = 0, H = 0, color = "", food = [], rings = [], mouse = null, was = 0, tick = 0;
  const rand = (a, b) => a + Math.random() * (b - a);
  const fish = [[1.15, 1], [0.95, 2], [0.8, 3], [1, 4]].map(([size, skin]) => ({ size, skin, a: rand(0, 6.28), turn: 0, speed: 34, wag: rand(0, 6), spine: [] }));
  const size = () => {
    const b = c.getBoundingClientRect(), r = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    g.font = `500 12px "IBM Plex Mono", Consolas, monospace`; g.textBaseline = "top";
    fish.forEach((f, i) => { if (!f.spine.length) { const x = W * (0.2 + 0.2 * i), y = H * (i % 2 ? 0.62 : 0.34); f.a = i % 2 ? 0.25 : -0.2; f.spine = Array.from({ length: 22 }, (_, n) => ({ x: x - n * 7 * f.size * Math.cos(f.a), y: y - n * 7 * f.size * Math.sin(f.a) })); } });
  };
  const swim = (f, dt) => {
    const h = f.spine[0]; let goal = null, near = 1e9;
    for (const p of food) { const d = Math.hypot(p.x - h.x, p.y - h.y); if (d < near) { near = d; goal = p; } }
    if (goal && near < 14) { food.splice(food.indexOf(goal), 1); rings.push({ x: goal.x, y: goal.y, t: 0 }); goal = null; }
    if (!goal && mouse && Math.hypot(mouse.x - h.x, mouse.y - h.y) < 230 && f.skin % 2) goal = mouse;
    f.turn += rand(-1, 1) * dt * 2.2; f.turn *= 1 - dt * 0.8;
    let want = f.a + f.turn * 0.4;
    const m = 60; if (h.x < m || h.x > W - m || h.y < m * 0.7 || h.y > H - m * 0.7) want = Math.atan2(H / 2 - h.y, W / 2 - h.x);
    if (goal) want = Math.atan2(goal.y - h.y, goal.x - h.x);
    const d = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a)); f.a += Math.max(-1.7, Math.min(1.7, d * 2)) * dt;
    f.speed += ((food.length ? 105 : 34 + 12 * Math.sin(tick * 0.5 + f.skin * 2)) - f.speed) * dt * 1.6; f.wag += dt * (2.4 + f.speed * 0.065);
    const a = f.a + Math.sin(f.wag) * 0.16; h.x += Math.cos(a) * f.speed * dt; h.y += Math.sin(a) * f.speed * dt;
    const gap = 7 * f.size;
    for (let n = 1; n < f.spine.length; n++) { const p = f.spine[n - 1], q = f.spine[n], l = Math.hypot(q.x - p.x, q.y - p.y) || 1; q.x = p.x + ((q.x - p.x) / l) * gap; q.y = p.y + ((q.y - p.y) / l) * gap; }
  };
  const draw = () => {
    g.clearRect(0, 0, W, H);
    const cols = Math.ceil(W / CW), rows = Math.ceil(H / CH), cell = new Array(cols * rows);
    const put = (x, y, v, tone) => { const i = Math.floor(x / CW), j = Math.floor(y / CH); if (i < 0 || j < 0 || i >= cols || j >= rows) return; const k = j * cols + i; if (!cell[k] || cell[k][0] < v) cell[k] = [v, tone]; };
    for (const f of fish) {
      const S = f.spine, n = S.length - 1;
      for (let s = 0; s <= n; s += 0.5) {
        const i = Math.min(n - 1, Math.floor(s)), k = s - i, x = S[i].x + (S[i + 1].x - S[i].x) * k, y = S[i].y + (S[i + 1].y - S[i].y) * k, t = s / n;
        let dx = S[i].x - S[i + 1].x, dy = S[i].y - S[i + 1].y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        const side = Math.sin(f.wag - s * 0.42) * 5 * t * f.size;      // the swimming wave grows toward the tail
        const cx = x - dy * side, cy = y + dx * side;
        const wide = f.size * (t < 0.74 ? 19 * Math.pow(Math.sin(Math.PI * Math.min(1, (t + 0.05) / 0.82)), 0.62) : 3 + (t - 0.74) * 62), tail = t >= 0.78;
        const orange = !tail && Math.sin(s * 0.85 + f.skin * 2.1) + 0.5 * Math.sin(s * 0.37 + f.skin * 5) > 0.15;
        for (let w = -wide; w <= wide; w += 3.5) { const e = Math.abs(w) / wide; put(cx - dy * w, cy + dx * w, tail ? 0.34 - 0.18 * e : 1 - 0.72 * e * e, orange ? 1 : 2); }
        if (Math.abs(t - 0.27) < 0.045 || Math.abs(t - 0.55) < 0.025) for (const z of [-1, 1]) for (let w = wide; w < wide + (t < 0.4 ? 17 : 9) * f.size; w += 3.5) put(cx - dy * w * z - dx * (w - wide) * 0.8, cy + dx * w * z - dy * (w - wide) * 0.8, 0.22, 2);
      }
      const h = S[0], q = S[1], l = Math.hypot(h.x - q.x, h.y - q.y) || 1, ux = (h.x - q.x) / l, uy = (h.y - q.y) / l;
      for (const z of [-1, 1]) put(S[1].x - uy * 9 * z * f.size, S[1].y + ux * 9 * z * f.size, 2, 3);
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const v = cell[j * cols + i], x = i * CW, y = j * CH;
      if (v) { g.globalAlpha = v[0] > 1 ? 1 : 0.4 + 0.6 * v[0]; g.fillStyle = v[1] === 1 ? "#f0622f" : color; g.fillText(v[0] > 1 ? "o" : BODY[Math.min(8, Math.floor(v[0] * 9))], x, y); continue; }
      let ring = 0; for (const r of rings) { const d = Math.abs(Math.hypot(x - r.x, y - r.y) - r.t * 70); if (d < 7) ring = Math.max(ring, 1 - r.t / 1.8); }
      const wave = Math.sin(i * 0.31 + tick * 0.5 + Math.sin(j * 0.5 + tick * 0.3) * 2) + Math.sin(j * 0.9 - tick * 0.4 + i * 0.07);
      if (ring > 0.05) { g.globalAlpha = ring * 0.7; g.fillStyle = color; g.fillText("o", x, y); } else if (wave > 1.62) { g.globalAlpha = 0.28; g.fillStyle = color; g.fillText("~", x, y); }
    }
    g.globalAlpha = 1; g.fillStyle = "#f0622f"; for (const p of food) g.fillText("*", p.x - 4, p.y - 6);
  };
  const loop = (now) => {
    if (!c.isConnected) return;
    if (now - was > 30) { const dt = Math.min(0.06, (now - was) / 1000); was = now; tick += dt; color = getComputedStyle(c).color; fish.forEach((f) => swim(f, dt)); rings.forEach((r) => { r.t += dt; }); rings = rings.filter((r) => r.t < 1.8); draw(); }
    requestAnimationFrame(loop);
  };
  const drop = (x, y) => { if (food.length < 12) food.push({ x, y }); rings.push({ x, y, t: 0 }); };
  const still = () => { color = getComputedStyle(c).color; draw(); };
  new ResizeObserver(() => { size(); if (calm) still(); }).observe(c); size();
  if (calm) { still(); return; }       // a still pond
  c.addEventListener("pointermove", (e) => { const b = c.getBoundingClientRect(); mouse = { x: e.clientX - b.left, y: e.clientY - b.top }; });
  c.addEventListener("pointerleave", () => { mouse = null; });
  c.addEventListener("click", (e) => { const b = c.getBoundingClientRect(); drop(e.clientX - b.left, e.clientY - b.top); });
  if (feed) { feed.hidden = false; feed.addEventListener("click", () => { for (let i = 0; i < 3; i++) drop(rand(W * 0.2, W * 0.8), rand(H * 0.25, H * 0.75)); }); }
  requestAnimationFrame(loop);
})();
