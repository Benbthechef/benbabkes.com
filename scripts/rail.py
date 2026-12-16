"""Renders the ticket rail: a brushed aluminum extrusion, shaded from its real cross-section.
Run:  python scripts/rail.py     Writes public/img/rail-light.webp and rail-dark.webp (2x, tiles sideways)."""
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

# --- screws: pan heads with a Phillips cross, none turned quite the same way -------------------------
def screw(img, cx, cy, turn, stops, r=11):
    yy, xx = np.mgrid[0:H, 0:W]; dx, dy = xx - cx, yy - cy; d = np.hypot(dx, dy)
    seat = np.clip((r + 4 - d) / 4, 0, 1) * (d > r - 1)
    img *= 1 - .45 * seat[..., None] * np.clip(.6 + dy / r * .5, .2, 1)[..., None]           # soft shadow around the head
    a = np.clip(r - d, 0, 1)[..., None]
    t = -dy / r * 1.05 * np.clip(d / r, 0, 1) ** 1.5 + .12 + .02 * np.sin(d * 2.2)
    head = env(t, stops) * .97
    c, s = np.cos(turn), np.sin(turn); u, v = dx * c + dy * s, -dx * s + dy * c
    cross = np.clip(1.6 - np.minimum(np.abs(u), np.abs(v)), 0, 1) * np.clip(6.5 - d, 0, 1)
    lit = np.clip((np.roll(cross, 1, 0) - cross), 0, 1)                                      # bottom edge of the cut catches light
    head = head * (1 - .72 * cross[..., None]) + 60 * lit[..., None]
    img[:] = img * (1 - a) + head * a

for name, stops in (("light", LIGHT), ("dark", DARK)):
    img = shade(stops)
    for cx, turn in ((400, .3), (1200, 1.12), (2000, .74)): screw(img, cx, 38, turn, stops)
    Image.fromarray(np.clip(img + rng.normal(0, .8, img.shape), 0, 255).astype("uint8")).save(f"public/img/rail-{name}.webp", quality=86, method=6)
