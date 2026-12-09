#!/usr/bin/env python3
"""Labelled contact sheets with the caption band marked:  sheetsb.py <stills dir> <out prefix> [cols] [rows] [thumb width] [first] [last]"""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 7; rows = int(sys.argv[4]) if len(sys.argv) > 4 else 4
tw = int(sys.argv[5]) if len(sys.argv) > 5 else 270; th = tw * 16 // 9
a = int(sys.argv[6]) if len(sys.argv) > 6 else 0; b = int(sys.argv[7]) if len(sys.argv) > 7 else 10 ** 9
fs = [f for f in sorted(glob.glob(d + "/f*.jpg")) if a <= int(os.path.basename(f)[1:-4]) <= b]
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", max(14, tw // 11))
except Exception: font = ImageFont.load_default()
per = cols * rows
for s in range(0, len(fs), per):
    part = fs[s:s + per]; sh = Image.new("RGB", (tw * cols, th * ((len(part) + cols - 1) // cols)), "#202020")
    dr = ImageDraw.Draw(sh)
    for i, f in enumerate(part):
        x, y = (i % cols) * tw, (i // cols) * th
        sh.paste(Image.open(f).convert("RGB").resize((tw, th), Image.LANCZOS), (x, y))
        y0, y1 = y + int(th * 0.752), y + int(th * 0.797)
        dr.line([x, y0, x + tw, y0], fill="#00e5ff", width=1); dr.line([x, y1, x + tw, y1], fill="#00e5ff", width=1)
        lab = os.path.basename(f)[1:-4].lstrip("0") or "0"
        dr.rectangle([x, y, x + 12 + 9 * len(lab) * max(14, tw // 11) // 14, y + max(14, tw // 11) + 6], fill="#000000")
        dr.text((x + 4, y + 2), lab, fill="#ffe14a", font=font)
    name = "%s_%02d.jpg" % (out, s // per); sh.save(name, quality=86); print(name, len(part))
