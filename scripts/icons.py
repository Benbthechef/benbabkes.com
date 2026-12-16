"""Draws the tab icon: Ben's north arrow, a thin circle with one heavy line from the center up."""
from PIL import Image, ImageDraw

def icon(n, bg):
    s = n * 8; k = s / 32
    m = Image.new("RGBA", (s, s), bg); d = ImageDraw.Draw(m)
    d.ellipse([k, k, 31 * k, 31 * k], fill="#fff", outline="#1a1a1a", width=int(2 * k))
    d.rectangle([14 * k, 2 * k, 18 * k, 16 * k], fill="#1a1a1a")
    return m.resize((n, n), Image.LANCZOS)

icon(180, "#ffffff").convert("RGB").save("public/apple-touch-icon.png")
icon(48, (0, 0, 0, 0)).save("public/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
open("public/favicon.svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#fff" stroke="#1a1a1a" stroke-width="2"/><path d="M16 16V2" stroke="#1a1a1a" stroke-width="4"/></svg>\n')
