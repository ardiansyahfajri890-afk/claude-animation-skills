"""Crop the heads out of a castpick sheet and tile them.  usage: python3 -I headsheet.py sheet.jpg out.jpg cols cellw n [labels.json]"""
import sys, json
from PIL import Image, ImageDraw
src, out, cols, cw, n = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
labels = json.load(open(sys.argv[6])) if len(sys.argv) > 6 else None
im = Image.open(src); ch = cw * 1000 // 600
x0, x1, y0, y1 = 0.16, 0.84, 0.10, 0.48
w, h = int(cw * (x1 - x0)), int(ch * (y1 - y0))
C = min(n, 5); R = (n + C - 1) // C
sh = Image.new("RGB", (C * w, R * h), "white"); d = ImageDraw.Draw(sh)
for i in range(n):
    cx, cy = (i % cols) * cw, (i // cols) * ch
    sh.paste(im.crop((cx + int(cw * x0), cy + int(ch * y0), cx + int(cw * x0) + w, cy + int(ch * y0) + h)), ((i % C) * w, (i // C) * h))
    if labels: d.text(((i % C) * w + 8, (i // C) * h + 6), labels[i].get("label", labels[i].get("who", "")), fill="black")
sh.save(out, quality=90); print(out, sh.size)
