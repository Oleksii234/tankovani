# Vytvoří ikony aplikace: python tools/make_icons.py
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "icons"
OUT.mkdir(exist_ok=True)
S = 1024


def draw():
    img = Image.new("RGB", (S, S))
    d = ImageDraw.Draw(img)
    for y in range(S):  # přechod oranžová -> tmavě oranžová
        t = y / S
        d.line([(0, y), (S, y)], fill=(int(234 - 60 * t), int(108 - 45 * t), int(30 - 10 * t)))
    w = "white"
    # tělo stojanu
    d.rounded_rectangle([300, 230, 620, 800], radius=50, fill=w)
    # displej
    d.rounded_rectangle([355, 290, 565, 430], radius=24, fill=(194, 65, 12))
    # podstavec
    d.rounded_rectangle([250, 790, 670, 850], radius=24, fill=w)
    # hadice a pistole
    d.line([(620, 330), (700, 330), (740, 380), (740, 650), (700, 700)], fill=w, width=40, joint="curve")
    d.rounded_rectangle([665, 260, 760, 360], radius=20, fill=w)
    return img


img = draw()
for size in (180, 192, 512):
    img.resize((size, size), Image.LANCZOS).save(OUT / f"icon-{size}.png", optimize=True)
print("ok", OUT)
