"""
Draw the service icons that have no original artwork, in the same halftone
style as the rest of public/services: crisp art on a large canvas, then one
dot per cell of a square screen, its area matching the ink in that cell.

    python3 tools/make-service-icons.py
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

SIZE = 420  # final canvas, as the rest of the set
SS = 4  # supersampling while drawing
PITCH = 14  # screen pitch at final size
MAX_DOT = 1.09  # largest dot, in pitches: neighbours just touch
W = SIZE * SS
OUT = Path(__file__).resolve().parent.parent / "public" / "services"


def p(*values):
    """Coordinates given as fractions of the canvas."""
    return [v * W for v in values]


def line(d, points, width, fill=0):
    pts = [(x * W, y * W) for x, y in points]
    d.line(pts, fill=fill, width=int(width * W), joint="curve")
    r = width * W / 2
    for x, y in (pts[0], pts[-1]):
        d.ellipse([x - r, y - r, x + r, y + r], fill=fill)


def arc(cx, cy, radius, start, end):
    return [
        (cx + radius * math.cos(math.radians(a)), cy + radius * math.sin(math.radians(a)))
        for a in range(start, end + 1, 3)
    ]


def sparkle(d, cx, cy, radius):
    points = []
    for i in range(8):
        r = radius if i % 2 == 0 else radius * 0.3
        a = math.radians(45 * i - 90)
        points.append(((cx + r * math.cos(a)) * W, (cy + r * math.sin(a)) * W))
    d.polygon(points, fill=0)


def ai_automation(d):
    """Two arrows going round, with a spark in the middle."""
    for start, end in ((200, 325), (20, 145)):
        line(d, arc(0.5, 0.5, 0.34, start, end), 0.085)
        a = math.radians(end)
        x, y = 0.5 + 0.34 * math.cos(a), 0.5 + 0.34 * math.sin(a)
        tx, ty = -math.sin(a), math.cos(a)  # direction of travel
        nx, ny = math.cos(a), math.sin(a)
        d.polygon(
            p(
                x + tx * 0.17, y + ty * 0.17,
                x + nx * 0.12, y + ny * 0.12,
                x - nx * 0.12, y - ny * 0.12,
            ),
            fill=0,
        )
    sparkle(d, 0.5, 0.5, 0.2)


def ai_integration(d):
    """A jigsaw piece."""
    d.rounded_rectangle(p(0.16, 0.30, 0.70, 0.84), radius=0.05 * W, fill=0)
    d.ellipse(p(0.32, 0.13, 0.54, 0.35), fill=0)  # knob on top
    d.ellipse(p(0.66, 0.46, 0.88, 0.68), fill=0)  # knob on the right
    d.ellipse(p(0.07, 0.47, 0.29, 0.69), fill=255)  # socket on the left
    d.ellipse(p(0.33, 0.71, 0.55, 0.93), fill=255)  # socket underneath


def ai_receptionist(d):
    """A headset with its microphone."""
    line(d, arc(0.5, 0.48, 0.32, 180, 360), 0.075)
    d.rounded_rectangle(p(0.12, 0.44, 0.30, 0.70), radius=0.07 * W, fill=0)
    d.rounded_rectangle(p(0.70, 0.44, 0.88, 0.70), radius=0.07 * W, fill=0)
    line(d, [(0.80, 0.68), (0.77, 0.79), (0.68, 0.84), (0.57, 0.85)], 0.06)
    d.rounded_rectangle(p(0.40, 0.79, 0.60, 0.91), radius=0.06 * W, fill=0)


def booking_systems(d):
    """A calendar with a tick."""
    d.rounded_rectangle(p(0.14, 0.18, 0.86, 0.88), radius=0.08 * W, fill=0)
    d.rounded_rectangle(p(0.205, 0.38, 0.795, 0.815), radius=0.03 * W, fill=255)
    for x in (0.32, 0.68):
        line(d, [(x, 0.11), (x, 0.24)], 0.075)
    line(d, [(0.33, 0.59), (0.45, 0.70), (0.68, 0.49)], 0.085)


def invoice_handler(d):
    """A page with a folded corner and a pound sign."""
    d.polygon(p(0.19, 0.08, 0.64, 0.08, 0.81, 0.25, 0.81, 0.92, 0.19, 0.92), fill=0)
    d.polygon(p(0.255, 0.145, 0.60, 0.145, 0.60, 0.29, 0.745, 0.29, 0.745, 0.855, 0.255, 0.855), fill=255)
    font = ImageFont.truetype("DejaVuSans-Bold.ttf", int(0.50 * W))
    d.text((0.5 * W, 0.565 * W), "\u00a3", font=font, fill=0, anchor="mm")


def crm_systems(d):
    """A stack of records: a database."""
    for top in (0.14, 0.40, 0.66):
        d.ellipse(p(0.17, top + 0.10, 0.83, top + 0.26), fill=0)
        d.rectangle(p(0.17, top + 0.08, 0.83, top + 0.18), fill=0)
        d.ellipse(p(0.17, top, 0.83, top + 0.16), fill=0)
        # the gap under each lid, so the three discs read as separate
        line(d, arc_ellipse(0.5, top + 0.08, 0.33, 0.08, 0, 180), 0.035, fill=255)


def arc_ellipse(cx, cy, rx, ry, start, end):
    return [
        (cx + rx * math.cos(math.radians(a)), cy + ry * math.sin(math.radians(a)))
        for a in range(start, end + 1, 3)
    ]


def halftone(glyph):
    cells = SIZE // PITCH
    coverage = glyph.point(lambda v: 255 - v).resize((cells, cells), Image.BOX)
    alpha = Image.new("L", (W, W), 0)
    d = ImageDraw.Draw(alpha)
    for row in range(cells):
        for col in range(cells):
            ink = coverage.getpixel((col, row)) / 255
            if ink < 0.02:
                continue
            r = MAX_DOT * PITCH * SS * ink**0.5 / 2
            cx, cy = (col + 0.5) * PITCH * SS, (row + 0.5) * PITCH * SS
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    icon = Image.new("RGBA", (SIZE, SIZE), (11, 11, 13, 0))
    icon.putalpha(alpha.resize((SIZE, SIZE), Image.LANCZOS))
    return icon


if __name__ == "__main__":
    for draw in (ai_automation, ai_integration, ai_receptionist, booking_systems, invoice_handler, crm_systems):
        glyph = Image.new("L", (W, W), 255)
        draw(ImageDraw.Draw(glyph))
        name = draw.__name__.replace("_", "-") + ".png"
        halftone(glyph).save(OUT / name, optimize=True)
        print("wrote", name)
