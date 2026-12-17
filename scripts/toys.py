"""Makes the pictures and numbers behind the drawing at the bottom of each project page.
Run:  python -I scripts/toys.py [market-hall the-table resonance olive-st]
Uses the newest export in Claude/Work/website-toys/<project>/vNN (made from the Rhino models). A project with
no export yet falls back to the drawings already in the portfolio. Writes public/toys and app/toys/data."""
import glob, json, os, shutil, sys
import numpy as np, pymupdf
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UO = os.path.expanduser("~/OneDrive - University Of Oregon/")
LINKS = UO + "y3/Portfolio/Portfolio-v1/links/"
EXPORTS = os.environ.get("TOY_EXPORTS", UO + "Claude/Work/website-toys")

def newest(project):
    """The highest vNN folder that has a manifest, or (None, None)."""
    found = sorted(glob.glob(f"{EXPORTS}/{project}/v[0-9]*/manifest.json"), key=lambda p: int(os.path.basename(os.path.dirname(p))[1:]))
    return (os.path.dirname(found[-1]), json.load(open(found[-1], encoding="utf-8"))) if found else (None, None)

def folder(slug):
    d = f"{HERE}/public/toys/{slug}"
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    return d

def page(name, w, clip=None):
    """A PDF drawing as a picture w px wide."""
    p = pymupdf.open(LINKS + name)[0]; box = clip or p.rect; z = w / box.width
    px = p.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=clip); return Image.frombytes("RGB", (px.width, px.height), px.samples)

def ink(im):
    """Black lines on white become black lines on nothing."""
    g = np.asarray(im.convert("L")); out = np.zeros((*g.shape, 4), "uint8"); out[..., :3] = 26; out[..., 3] = 255 - g
    return Image.fromarray(out)

def save(im, path, **k): im.save(path, "WEBP", **({"quality": 82, "method": 6} | k))

# ---------------------------------------------------------------- Market Hall: one long drawing, cut into tiles
TILE, TALL = 1400, 1300
def market():
    v, m = newest("market-hall")
    if v: return market_export(v, m)
    im = page("m_sitesec.pdf", 21600); im = im.crop((0, 12, im.width, round(im.height * .955)))
    # the sheet's own title sits in the river; the caption on the page says it instead
    W, H = im.size; im.paste("white", (round(W * .7765), round(H * .7), round(W * .825), round(H * .9)))
    im = im.resize((round(W * TALL / H), TALL), Image.LANCZOS); d = folder("market-hall"); W = im.width
    n = -(-W // TILE)
    for i in range(n): save(im.crop((i * TILE, 0, min(W, (i + 1) * TILE), TALL)), f"{d}/{i}.webp")
    small = im.resize((1400, round(1400 * TALL / W)), Image.LANCZOS); save(small, f"{d}/all.webp")
    stops = [("Street", .225), ("First volume", .296), ("Second volume", .459), ("Riverbank", .68), ("River", .84)]
    return dict(w=W, h=TALL, tile=TILE, n=n, layers=[""], stops=[dict(name=a, x=b) for a, b in stops])

def market_export(v, m):
    """Stacks the export's layers (first is the bottom) on white. Stops come from the manifest, in feet."""
    im = None
    for l in m["layers"]:
        i = Image.open(f"{v}/{l['file']}").convert("RGBA"); im = i if im is None else Image.alpha_composite(im, i)
    im = Image.alpha_composite(Image.new("RGBA", im.size, "white"), im).convert("RGB"); feet = im.width / m["px_per_ft"]
    im = im.resize((round(im.width * TALL / im.height), TALL), Image.LANCZOS); d = folder("market-hall"); W = im.width; n = -(-W // TILE)
    for i in range(n): save(im.crop((i * TILE, 0, min(W, (i + 1) * TILE), TALL)), f"{d}/{i}.webp")
    save(im.resize((1400, round(1400 * TALL / W)), Image.LANCZOS), f"{d}/all.webp")
    short = {"Stair to the upper hall": "Stair", "Willamette River": "River"}
    stops = [dict(name=short.get(t["name"], t["name"]), x=round(t["x_ft"] / feet, 4)) for t in m["stops"] if t["name"] not in ("Downtown block", "Between the halls")]
    return dict(w=W, h=TALL, tile=TILE, n=n, layers=[""], stops=stops)

# ---------------------------------------------------------------- The Table: five steps on one spot
def table():
    v, m = newest("the-table")
    if v: raise SystemExit(f"{v}: an export is here, but its reader isn't written yet")
    PITCH, X, Y, BW, BH, WIDE = 261.6, 0.5, 0, 241, 256, 1480     # points; the five drawings sit exactly PITCH apart
    src = pymupdf.open(LINKS + "t_kit.pdf"); p = src[0]; d = folder("the-table"); z = WIDE / BW
    items = p.get_drawings()
    def key(g, i): r = g["rect"]; return (g["type"], *(round(t * 4) for t in (r.x0 - i * PITCH, r.y0, r.x1 - i * PITCH, r.y1)))
    before = set()
    for i in range(5):
        clip = pymupdf.Rect(X + i * PITCH, Y, X + i * PITCH + BW, Y + BH)
        mine = [g for g in items if clip.contains(g["rect"])]
        full = page("t_kit.pdf", WIDE, clip); save(ink(full), f"{d}/{i}.webp", lossless=True)
        # only what this step adds: the lines that weren't there in the step before
        new = pymupdf.open(); q = new.new_page(width=BW, height=BH); sh = q.new_shape()
        for g in mine:
            if i and key(g, i) in before: continue
            for it in g["items"]:
                mv = [pymupdf.Point(t.x - clip.x0, t.y - clip.y0) if isinstance(t, pymupdf.Point) else t for t in it[1:]]
                if it[0] == "l": sh.draw_line(*mv[:2])
                elif it[0] == "c": sh.draw_bezier(*mv[:4])
                elif it[0] == "re": sh.draw_rect(it[1] - (clip.x0, clip.y0, clip.x0, clip.y0))
                elif it[0] == "qu": u = it[1]; sh.draw_polyline([pymupdf.Point(t.x - clip.x0, t.y - clip.y0) for t in (u.ul, u.ur, u.lr, u.ll, u.ul)])
            sh.finish(color=g.get("color"), fill=g.get("fill"), width=g.get("width") or 0, closePath=False)
        sh.commit(); px = q.get_pixmap(matrix=pymupdf.Matrix(z, z))
        save(ink(Image.frombytes("RGB", (px.width, px.height), px.samples)), f"{d}/{i}-new.webp", lossless=True)
        before = {key(g, i) for g in mine}
    return dict(w=WIDE, h=round(WIDE * BH / BW), steps=5)

# ---------------------------------------------------------------- Resonance: every slat, measured in the model
def resonance():
    v, m = newest("resonance")
    if v: raise SystemExit(f"{v}: an export is here, but its reader isn't written yet")
    import rhino3dm
    f = rhino3dm.File3dm.Read(UO + "RHINO GOATS/384finalmodel.3dm"); names = {l.Index: l.FullPath for l in f.Layers}
    X0, Z0 = 771.55, 33.0; slats = []                            # the building's corner and its ground floor
    for o in f.Objects:
        if names.get(o.Attributes.LayerIndex) != "Model::Facade::slat::vert": continue
        g = o.Geometry; b = g.GetBoundingBox()
        if b.Max.X - b.Min.X < 20 or b.Max.Y - b.Min.Y > 1.5 or b.Min.Y > 40: continue   # south side only
        up = {}                                                   # upright edges near the front, by position
        for e in g.Edges:
            a, c = e.PointAtStart, e.PointAtEnd
            if abs(a.X - c.X) < .03 + .05 * abs(a.Z - c.Z) and abs(a.Z - c.Z) > .25:     # some lean a little
                x = round(((a.X + c.X) / 2 - X0) * 20) / 20; lo, hi = sorted((a.Z - Z0, c.Z - Z0))
                was = up.get(x); up[x] = (min(lo, was[0]), max(hi, was[1])) if was else (lo, hi)
        xs = sorted(up)
        for a, c in zip(xs, xs[1:]):
            if .25 < c - a < .42: slats.append([round(a, 2), round(c, 2), round(min(up[a][0], up[c][0]), 2), round(min(up[a][1], up[c][1]) - .15, 2), round(b.Min.Y, 1)])
    # the same slats on the drawing: 18.78 px a foot, the corner at 92, the sidewalk at 940. Terrace railings cover the lowest part.
    K, CX, CY = 18.78, 92, 940; L, T, R, B = 40, 44, 2150, 1000
    im = Image.open(LINKS + "r_elev.png").convert("RGB").crop((L, T, R, B)); d = folder("resonance"); save(im, f"{d}/wall.webp", quality=88)
    out = []
    for a, c, lo, hi, y in slats:
        show = max(lo, 23.9 if y > 10 and y < 20 else 36.95 if y > 20 and y < 25 else lo)
        if hi - show > .8: out.append(dict(x=round(CX + a * K - L, 1), w=round((c - a) * K, 1), y=round(CY - hi * K - T, 1), h=round((hi - show) * K, 1), ft=round(hi - lo, 2), floor=1 if y < 10 else 2 if y < 20 else 3))
    px = np.asarray(im).astype(int)                              # skip openings the model leaves at the doors: no wood drawn there
    def wood(t):
        r = px[round(t["y"] + t["h"] * .3):round(t["y"] + t["h"] * .7) + 1, round(t["x"] + t["w"] / 2)]; return np.median(r[:, 0] - r[:, 2]) > 35
    out = [t for t in out if wood(t)]
    return dict(w=im.width, h=im.height, slats=sorted(out, key=lambda t: t["x"]))

# ---------------------------------------------------------------- Olive St: cuts through the building, in order
def olive():
    """Needs the export: frames of one size (manifest "frames": [{"file", "plan_x" 0 to 1, "rooms"}]) and a key "plan"."""
    v, m = newest("olive-st"); d = folder("olive-st")
    if not v: return dict(w=0, h=0, plan=dict(w=0, h=0), frames=[])   # the page leaves the toy out until there are cuts
    paper = lambda f: Image.alpha_composite(Image.new("RGBA", (i := Image.open(f"{v}/{f}").convert("RGBA")).size, "white"), i).convert("RGB")
    frames = []
    for i, f in enumerate(m["frames"]):
        im = paper(f["file"]); im.thumbnail((1600, 1600), Image.LANCZOS); save(im, f"{d}/{i}.webp", quality=74); frames.append(dict(x=f["plan_x"], rooms=f.get("rooms", "")))
    p = paper(m["plan"]); p.thumbnail((1600, 1600), Image.LANCZOS); save(p, f"{d}/plan.webp")
    return dict(w=im.width, h=im.height, plan=dict(w=p.width, h=p.height), frames=frames)

if __name__ == "__main__":
    todo = {"market-hall": market, "the-table": table, "resonance": resonance, "olive-st": olive}
    os.makedirs(f"{HERE}/app/toys/data", exist_ok=True)
    for k in sys.argv[1:] or todo:
        json.dump(todo[k](), open(f"{HERE}/app/toys/data/{k}.json", "w")); print(k, "done", flush=True)
