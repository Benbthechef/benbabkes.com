"""Renders the ticket rail's parts, shaded from their real shapes, all at 2x:
  metal   the brushed aluminum extrusion (tiles sideways)      public/img/rail-*.webp
  cap     the molded stop on each end, l and r                 public/img/rail/
  screw   two pan heads, turned differently
  marbles the glass balls behind the lip that pinch the paper (tiles sideways)
Run:  python scripts/rail.py"""
import os
import numpy as np
from PIL import Image

W, H, SS = 2400, 88, 4          # 1200 x 44 css px at 2x; vertical supersampling for crisp edges
rng = np.random.default_rng(7)

# --- cross-section: how far the metal stands off the wall, top to bottom (px at 2x) -----------------
y = (np.arange(H * SS) + .5) / SS
def bump(c, r, h): return h * np.sqrt(np.clip(1 - ((y - c) / r) ** 2, 0, 1))
face = 10 + 1.2 * np.cos((y - 38) / 38 * 1.2)                        # front face, very slightly crowned
z = np.where(y < 5, 10 * np.sqrt(np.clip(1 - ((5 - y) / 5) ** 2, 0, 1)), face)   # rounded top edge
z = np.maximum(z, bump(72, 14, 17))                                   # rolled lip that holds the paper
z -= 2.2 * np.exp(-((y - 13) / 1.5) ** 2)                             # extruded groove
z = np.where(y > 84, z * np.clip((88 - y) / 4, 0, 1), z)
slope = np.clip(np.gradient(z, y), -4, 4)
tilt = np.arctan(slope)                                               # + faces up (toward the lamps), - faces the floor
tilt = -tilt if tilt[4] < 0 else tilt

# --- what the metal reflects ------------------------------------------------------------------------
def env(t, stops):
    return np.stack([np.interp(t, [s[0] for s in stops], [s[1][c] for s in stops]) for c in range(3)], -1)
LIGHT = [(-1.5, (70, 74, 77)), (-.8, (104, 109, 112)), (-.25, (158, 163, 166)), (0, (194, 198, 200)), (.12, (206, 210, 212)), (.5, (243, 245, 246)), (.9, (255, 255, 255)), (1.5, (226, 230, 232))]
DARK = [(-1.5, (14, 14, 15)), (-.8, (24, 24, 25)), (-.25, (45, 45, 46)), (0, (72, 72, 73)), (.12, (84, 83, 82)), (.5, (150, 142, 132)), (.9, (232, 208, 178)), (1.5, (120, 112, 104))]

# --- brushing: long fine scratches, each nudging the angle of the metal a little --------------------
def brushed(h, w, length):
    n = rng.standard_normal((h, w)); f = np.fft.rfft(n, axis=1); k = np.arange(f.shape[1])
    n = np.fft.irfft(f * np.exp(-(k * length / w) ** 2), w, axis=1); return n / n.std()     # wraps, so it tiles
grain = .6 * brushed(H, W, 260) + .4 * brushed(H, W, 60)
wave = brushed(1, W, 1500)[0]                                         # the sheet is never perfectly flat

def shade(stops):
    g = np.repeat(grain, SS, 0)
    out = np.zeros((H, W, 3))
    for x in range(0, W, 200):                                        # in strips, to keep memory small
        t = tilt[:, None] + .035 * g[:, x:x + 200] + .03 * wave[None, x:x + 200]
        out[:, x:x + 200] = env(t, stops).reshape(H, SS, -1, 3).mean(1)
    occl = np.interp(np.arange(H), [0, 2, 60, 80, 87], [.82, 1, 1, .86, .5])   # under the lip is dark
    return out * occl[:, None, None]

# --- screws: pan heads with a Phillips cross ---------------------------------------------------------
def over(rgb, a): return np.dstack([rgb, np.clip(a, 0, 1) * 255])
def screw(turn, stops, r=11, size=36):
    yy, xx = np.mgrid[0:size, 0:size] + .5; dx, dy = xx - size / 2, yy - size / 2; d = np.hypot(dx, dy)
    a = np.clip(r - d, 0, 1)
    seat = .5 * np.clip((r + 5 - np.hypot(dx, dy - 1.5)) / 5, 0, 1)                           # soft shadow around the head
    t = -dy / r * 1.05 * np.clip(d / r, 0, 1) ** 1.5 + .12 + .02 * np.sin(d * 2.2)
    c, s = np.cos(turn), np.sin(turn); u, v = dx * c + dy * s, -dx * s + dy * c
    cross = np.clip(1.6 - np.minimum(np.abs(u), np.abs(v)), 0, 1) * np.clip(6.5 - d, 0, 1)
    lit = np.clip((np.roll(cross, 1, 0) - cross), 0, 1)                                       # bottom edge of the cut catches light
    head = env(t, stops) * .97 * (1 - .72 * cross[..., None]) + 60 * lit[..., None]
    alpha = a + seat * (1 - a)
    return over(head * (a / np.maximum(alpha, 1e-6))[..., None], alpha)

# --- end caps: a solid stop, a little proud of the rail, with a rounded outer edge --------------------
def cap(stops, w=36):
    yy, xx = np.mgrid[0:H, 0:w] + .5
    edge = np.minimum.reduce([xx / 9, yy / 7, (H - yy) / 10, (w - 4 - xx) / 2.5])             # distance in from each edge
    up = np.clip(1 - yy / 7, 0, 1) * 1.1 - np.clip(1 - (H - yy) / 12, 0, 1) * 1.25            # top faces the lamps, bottom the floor
    side = -.35 * np.clip(1 - xx / 9, 0, 1)
    t = .06 + up + side + .012 * rng.standard_normal((H, w)) + .05 * (1 - yy / H)
    img = env(t, stops) * .9
    img *= (.72 + .28 * np.clip(edge, 0, 1))[..., None]
    img[:, w - 4:] = 0
    alpha = np.where(xx < w - 4, 1, .55 * np.clip(1 - (xx - (w - 4)) / 4, 0, 1))              # thin shadow where it meets the rail
    return over(img, alpha)

# --- glass marbles: only their undersides show below the lip ------------------------------------------
def marbles(stops, dark, w=480, h=20, r=9):
    out = np.zeros((h, w, 4)); yy, xx = np.mgrid[0:h, 0:w] + .5
    for cx in (np.arange(25) + .5) * w / 25:                                                  # shoulder to shoulder, as they sit in the real thing
        dx, dy = (xx - cx) / r, (yy - 4) / r; d = np.hypot(dx, dy); a = np.clip((1 - d) * r, 0, 1)
        glass = np.array([150, 176, 170.]) if not dark else np.array([66, 62, 54.])
        rim = np.clip((d - .55) / .45, 0, 1) ** 2                                              # glass is dark at its edge
        glow = np.exp(-((dx + .1) ** 2 / .22 + (dy - .62) ** 2 / .05))                         # light gathers at the far side
        img = glass * (1 - .6 * rim)[..., None] + glow[..., None] * (np.array([105, 85, 85.]) if not dark else np.array([170, 118, 62.]))
        img *= np.clip(.45 + yy / h * 1.6, 0, 1)[..., None]                                    # shaded by the lip above
        out = np.where(a[..., None] > 0, np.dstack([img, a * 255]), out)
    return out

os.makedirs("public/img/rail", exist_ok=True)
def save(img, path):
    n = rng.normal(0, .8, img.shape); n[..., 3:] = 0
    Image.fromarray(np.clip(img + n, 0, 255).astype("uint8")).save(path, quality=86, method=6); print(path, os.path.getsize(path))
for name, stops in (("light", LIGHT), ("dark", DARK)):
    save(shade(stops), f"public/img/rail-{name}.webp")
    c = cap(stops); save(c, f"public/img/rail/cap-l-{name}.webp"); save(c[:, ::-1], f"public/img/rail/cap-r-{name}.webp")
    for k, turn in (("a", .3), ("b", 1.12)): save(screw(turn, stops), f"public/img/rail/screw-{k}-{name}.webp")
    save(marbles(stops, name == "dark"), f"public/img/rail/marbles-{name}.webp")
