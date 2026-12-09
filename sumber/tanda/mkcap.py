# usage: mkcap.py <logo_profil.png> <logo_bulat.png> <out dir> [diameter=144] [pad=14]
# Turns the two 2160 px renders of mark.mjs into the three delivery files:
#   logo-profil.png  1080x1080 square, for the profile photo (apps crop it to a circle)
#   logo-bulat.png   1024x1024 round with transparent corners, for video editors
#   cap-video.png    stamp for 1080x1920 video: the round logo at <diameter> px with a soft drop shadow,
#                    on a transparent canvas of (diameter + 2*pad) px. Overlay it at (x - pad, y - pad).
import os, sys
from PIL import Image, ImageDraw, ImageFilter
sq, rd, out = sys.argv[1], sys.argv[2], sys.argv[3]
D = int(sys.argv[4]) if len(sys.argv) > 4 else 144
pad = int(sys.argv[5]) if len(sys.argv) > 5 else 14
Image.open(sq).convert('RGB').resize((1080, 1080), Image.LANCZOS).save(os.path.join(out, 'logo-profil.png'), optimize=True)
r = Image.open(rd).convert('RGBA')
r.resize((1024, 1024), Image.LANCZOS).save(os.path.join(out, 'logo-bulat.png'), optimize=True)
m = r.resize((D, D), Image.LANCZOS)
N = D + 2 * pad
sh = Image.new('L', (N * 4, N * 4), 0)                      # shadow drawn at 4x, then blurred and scaled down
ImageDraw.Draw(sh).ellipse([(pad + 1) * 4, (pad + 4) * 4, (pad + D - 1) * 4, (pad + D + 4) * 4], fill=150)
sh = sh.filter(ImageFilter.GaussianBlur(20)).resize((N, N), Image.LANCZOS)
can = Image.new('RGBA', (N, N), (22, 14, 30, 0))
can.putalpha(sh)
can.alpha_composite(m, (pad, pad))
can.save(os.path.join(out, 'cap-video.png'), optimize=True)
print('logo-profil.png 1080x1080 | logo-bulat.png 1024x1024 | cap-video.png %dx%d (diameter %d, pad %d)' % (N, N, D, pad))
