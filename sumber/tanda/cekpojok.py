# usage: cekpojok.py <dir with f*.jpg> <out.jpg> [step=30] [cols=8] [x=48] [y=216]
# Contact sheet of the top of every <step>-th frame with the corner stamp pasted in, and a box around the
# area that scenes should keep clear (stamp + margin). Use it on a preview or on the full render before encoding.
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]
step = int(sys.argv[3]) if len(sys.argv) > 3 else 30
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 8
X = int(sys.argv[5]) if len(sys.argv) > 5 else 48
Y = int(sys.argv[6]) if len(sys.argv) > 6 else 216
cap = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cap-video.png')).convert('RGBA')
pad = 14; D = cap.width - 2 * pad; CH = 640; sc = 0.5
fs = sorted(glob.glob(os.path.join(d, 'f*.jpg')))[::step]
if not fs: sys.exit('no f*.jpg in ' + d)
tw, th = int(1080 * sc), int(CH * sc)
rows = (len(fs) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (tw + 6) + 6, rows * (th + 26) + 6), (18, 18, 20))
dr = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except Exception: font = ImageFont.load_default()
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGBA'); im.alpha_composite(cap, (X - pad, Y - pad))
    im = im.convert('RGB').crop((0, 0, 1080, CH)).resize((tw, th), Image.LANCZOS)
    x, y = 6 + (i % cols) * (tw + 6), 6 + (i // cols) * (th + 26)
    sheet.paste(im, (x, y))
    dr.rectangle([x + 1, y + (Y - 26) * sc, x + (X + D + 28) * sc, y + (Y + D + 30) * sc], outline=(255, 60, 200), width=2)
    dr.text((x + 3, y + th + 3), os.path.basename(f)[1:-4], fill=(255, 220, 90), font=font)
sheet.save(out, quality=88)
print(out, sheet.size, len(fs), 'frames')
