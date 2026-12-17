"""Makes every web image from Portfolio-v1/links. Originals never enter this repo.
Run:  python -I scripts/images.py     Writes public/img, public/og and app/content/images.json"""
import io, json, os, sys
import pymupdf
from PIL import Image, ImageOps
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.expanduser("~/OneDrive - University Of Oregon/y3/Portfolio/Portfolio-v1/links")
EXTRA = sys.argv[1] if len(sys.argv) > 1 else ""   # optional: the prep table photo
ONLY = sys.argv[2:]   # optional: just these ids
PHOTO, DRAW = [480, 720, 960, 1600, 2400], [640, 1280, 2000, 3000]
# id: (source file, kind, crop in fractions l,t,r,b or None)
IMG = {
 "table-park": ("t_park.jpg", "p", None), "table-parti": ("t_parti.pdf", "d", None), "table-fridge": ("t_fridge.pdf", "d", None),
 "table-kit": ("t_kit.pdf", "d", (0, 0, 1, .56)), "table-ground": ("t_gfp.pdf", "d", None), "table-struct": ("t_struct.pdf", "d", (0, 0, .47, .93)),
 "table-cluster": ("t_struct.pdf", "d", (.5, 0, .86, .93)),
 "table-section-a": ("t_secA.pdf", "d", None), "table-section-d": ("t_secD.pdf", "d", None), "table-south": ("t_elS.pdf", "d", None),
 "table-wall": ("t_secp.pdf", "d", None), "table-passage": ("t_passage.jpg", "p", None), "table-home": ("t_home2.jpg", "p", None),
 "table-hall": ("t_hall.jpg", "p", None), "table-terrace": ("t_terrace.jpg", "p", None),
 "table-model": ("t_model_b1.jpg", "p", None), "table-model-eye": ("t_model_b4.jpg", "p", None),
 "res-elevation": ("r_elev.png", "d", None), "res-corner": ("r_hero.jpg", "p", None), "res-section-c": ("r_secC.png", "d", None),
 "res-section-a": ("r_secA.png", "d", None), "res-ground": ("r_gfp.png", "d", None), "res-third": ("r_p3.png", "d", None),
 "res-program": ("r_massing.pdf", "d", None), "res-cores": ("r_circ.pdf", "d", None), "res-structure": ("r_struct.png", "d", (0, 0, 1, .965)),
 "res-facade": ("r_facade.png", "d", None), "res-bar": ("r_bar.jpg", "p", None), "res-flex": ("r_flex.jpg", "p", None), "res-lobby": ("r_lobby.jpg", "p", None),
 "market-aerial": ("m_hero.jpg", "p", None), "market-structure": ("m_struct.pdf", "d", None), "market-site-section": ("m_sitesec.pdf", "d", None),
 "market-section-c": ("m_secC.pdf", "d", None), "market-section-b": ("m_secB.pdf", "d", None), "market-ground": ("m_gfp.pdf", "d", None), "market-second": ("m_sfp.pdf", "d", None),
 "olive-street": ("o_r1.jpg", "p", None), "olive-court": ("o_r2.jpg", "p", None), "olive-long": ("o_cross.pdf", "d", None),
 "olive-ground": ("o_p1.pdf", "d", None), "olive-second": ("o_p2.pdf", "d", None), "olive-section-a": ("o_secL.pdf", "d", None),
 "olive-section-b": ("o_secR.pdf", "d", None), "olive-hue": ("o_site.pdf", "d", None),
}
if EXTRA: IMG["prep-table"] = (EXTRA, "p", (0, 0, 1, .855))

# scraps of neighboring drawings that came along when the sheet was cropped: covered with the paper color
CLEAN = {"r_gfp.png": (.69, 0, .92, .08), "r_secA.png": (0, .93, .12, 1)}

def load(f, crop):
    name = f
    f = os.path.join(SRC, f)
    if f.endswith(".pdf"):
        p = pymupdf.open(f)[0]; w = 3000 / ((crop[2] - crop[0]) if crop else 1); z = w / p.rect.width
        px = p.get_pixmap(matrix=pymupdf.Matrix(z, z)); m = Image.frombytes("RGB", (px.width, px.height), px.samples)
    else: m = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    if name in CLEAN:
        l, t, r, b = CLEAN[name]; m.paste("#fdfdfd", (round(l * m.width), round(t * m.height), round(r * m.width), round(b * m.height)))
    if crop: m = m.crop(tuple(round(c * s) for c, s in zip(crop, m.size * 2)))
    return m

out = json.load(open(HERE + "/app/content/images.json")) if os.path.exists(HERE + "/app/content/images.json") else {}
for k, (f, kind, crop) in IMG.items():
    if ONLY and k not in ONLY: continue
    m = load(f, crop); W, H = m.size
    ws = sorted({min(w, W) for w in (PHOTO if kind == "p" else DRAW)})
    for w in ws:
        r = m.resize((w, round(H * w / W)), Image.LANCZOS)
        r.save(f"{HERE}/public/img/{k}-{w}.avif", quality=58 if kind == "p" else 62, speed=5)
        r.save(f"{HERE}/public/img/{k}-{w}.webp", quality=78 if kind == "p" else 82, method=5)
    mid = 960 if 960 in ws else ws[1] if len(ws) > 1 else ws[0]
    m.resize((mid, round(H * mid / W)), Image.LANCZOS).save(f"{HERE}/public/img/{k}.jpg", quality=80, progressive=True)
    out[k] = dict(w=W, h=H, widths=ws, kind="photo" if kind == "p" else "drawing"); print(k, W, H, flush=True)
json.dump(out, open(HERE + "/app/content/images.json", "w"), indent=1)
for slug, k in {"the-table": "table-park", "portland-resonance": "res-elevation", "eugene-market-hall": "market-aerial", "olive-st-commons": "olive-street"}.items():
    f, _, c = IMG[k]; m = load(f, c)
    if k == "res-elevation": m = ImageOps.pad(m, (1200, 630), Image.LANCZOS, color="white")
    else: m = ImageOps.fit(m, (1200, 630), Image.LANCZOS)
    m.save(f"{HERE}/public/og/{slug}.jpg", quality=84)
