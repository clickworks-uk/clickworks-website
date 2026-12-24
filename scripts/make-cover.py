"""
Draws cover art for articles that have none, in the colours of the home page
header: deep navy with blue and pink light. The layout comes from the slug,
so each article gets its own and running this again changes nothing.

  python3 scripts/make-cover.py <slug> [<slug> ...]
"""

import hashlib
import pathlib
import random
import sys

from PIL import Image, ImageDraw, ImageFilter

WIDE, TALL = 1200, 750
NAVY = (6, 10, 24)
LIGHTS = [(74, 112, 214), (146, 172, 236), (150, 30, 98), (196, 92, 160), (70, 46, 140)]

for slug in sys.argv[1:]:
    out = pathlib.Path("public/article-images") / f"{slug}.webp"
    if out.exists():
        continue
    pick = random.Random(hashlib.sha1(slug.encode()).hexdigest())
    art = Image.new("RGB", (WIDE // 4, TALL // 4), NAVY)
    for colour in pick.sample(LIGHTS, 4):
        glow = Image.new("L", art.size, 0)
        x, y = pick.uniform(0, art.width), pick.uniform(0, art.height)
        rx, ry = pick.uniform(60, 120), pick.uniform(45, 90)
        ImageDraw.Draw(glow).ellipse((x - rx, y - ry, x + rx, y + ry), fill=pick.randint(170, 235))
        art.paste(Image.new("RGB", art.size, colour), (0, 0), glow.filter(ImageFilter.GaussianBlur(34)))
    art = art.resize((WIDE, TALL), Image.BICUBIC)
    # A few fine rings, so the covers are not only colour.
    rings = Image.new("RGBA", art.size, (0, 0, 0, 0))
    pen = ImageDraw.Draw(rings)
    cx, cy = pick.uniform(0.2, 0.8) * WIDE, pick.uniform(0.2, 0.8) * TALL
    gap = pick.randint(46, 90)
    for i in range(1, pick.randint(4, 8)):
        r = i * gap
        start = pick.randint(0, 359)
        pen.arc((cx - r, cy - r, cx + r, cy + r), start, start + pick.randint(120, 320), fill=(255, 255, 255, 80), width=3)
    Image.alpha_composite(art.convert("RGBA"), rings).convert("RGB").save(out, "WEBP", quality=82)
    print("drew", out)
