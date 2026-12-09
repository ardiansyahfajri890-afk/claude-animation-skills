"""Trace the dark shapes of a stencil image into closed polygons (marching squares + RDP).
usage: python3 -I trace.py image.jpg out.json [preview.png]"""
import json, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

src, out = sys.argv[1], sys.argv[2]
K = 3                                              # supersample
im = Image.open(src).convert("L")
W0, H0 = im.size
big = im.resize((W0 * K, H0 * K), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.6))
a = np.asarray(big, dtype=np.float32)
a = np.pad(a, 1, constant_values=255.0)            # white border so every shape closes
lev = 128.0
ins = a < lev                                      # inside = dark
h, w = a.shape
tl, tr, br, bl = ins[:-1, :-1], ins[:-1, 1:], ins[1:, 1:], ins[1:, :-1]
code = tl * 8 + tr * 4 + br * 2 + bl * 1
ys, xs = np.nonzero((code != 0) & (code != 15))

def interp(p0, v0, p1, v1):
    t = float((lev - v0) / (v1 - v0))
    return (float(p0[0] + t * (p1[0] - p0[0])), float(p0[1] + t * (p1[1] - p0[1])))

# edges of a cell: T (top), R, B, L, keyed globally so neighbours share them
def edge_pt(y, x, e):
    if e == "T": return ("h", y, x), interp((x, y), a[y, x], (x + 1, y), a[y, x + 1])
    if e == "B": return ("h", y + 1, x), interp((x, y + 1), a[y + 1, x], (x + 1, y + 1), a[y + 1, x + 1])
    if e == "L": return ("v", y, x), interp((x, y), a[y, x], (x, y + 1), a[y + 1, x])
    return ("v", y, x + 1), interp((x + 1, y), a[y, x + 1], (x + 1, y + 1), a[y + 1, x + 1])

TABLE = {1: ["LB"], 2: ["BR"], 3: ["LR"], 4: ["TR"], 6: ["TB"], 7: ["LT"], 8: ["LT"], 9: ["TB"], 11: ["TR"], 12: ["LR"], 13: ["BR"], 14: ["LB"]}
pts = {}; adj = {}
for y, x in zip(ys.tolist(), xs.tolist()):
    c = int(code[y, x])
    if c in (5, 10):
        centre = (a[y, x] + a[y, x + 1] + a[y + 1, x] + a[y + 1, x + 1]) / 4 < lev
        segs = (["LT", "BR"] if centre else ["LB", "TR"]) if c == 5 else (["LB", "TR"] if centre else ["LT", "BR"])
    else: segs = TABLE[c]
    for s in segs:
        (k0, p0), (k1, p1) = edge_pt(y, x, s[0]), edge_pt(y, x, s[1])
        pts[k0] = p0; pts[k1] = p1
        adj.setdefault(k0, []).append(k1); adj.setdefault(k1, []).append(k0)

loops = []; seen = set()
for k in list(adj):
    if k in seen: continue
    loop = [k]; seen.add(k); prev = None; cur = k
    while True:
        nxt = [n for n in adj[cur] if n != prev]
        nxt = [n for n in nxt if n not in seen] or [n for n in nxt if n == k]
        if not nxt or nxt[0] == k: break
        prev, cur = cur, nxt[0]; seen.add(cur); loop.append(cur)
    loops.append([pts[q] for q in loop])

def area(p):
    x = np.array([q[0] for q in p]); y = np.array([q[1] for q in p])
    return 0.5 * float(np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y))

def rdp(p, eps):
    if len(p) < 3: return p
    p0, p1 = np.array(p[0]), np.array(p[-1]); d = p1 - p0; n = np.hypot(*d)
    q = np.array(p)
    dist = np.abs((q[:, 0] - p0[0]) * d[1] - (q[:, 1] - p0[1]) * d[0]) / n if n > 1e-9 else np.hypot(q[:, 0] - p0[0], q[:, 1] - p0[1])
    i = int(np.argmax(dist))
    if dist[i] > eps: return rdp(p[: i + 1], eps)[:-1] + rdp(p[i:], eps)
    return [p[0], p[-1]]

res = []
for lp in loops:
    lp = [((x - 1) / K, (y - 1) / K) for x, y in lp]          # back to source pixels (undo pad + supersample)
    A = area(lp)
    if abs(A) < 30: continue                                  # jpeg specks
    # split at the two farthest-apart points so RDP has stable anchors
    q = np.array(lp); i0 = int(np.argmin(q[:, 0])); lp = lp[i0:] + lp[:i0]
    q = np.array(lp); i1 = int(np.argmax(np.hypot(q[:, 0] - q[0, 0], q[:, 1] - q[0, 1])))
    s = rdp(lp[: i1 + 1], 0.45)[:-1] + rdp(lp[i1:] + [lp[0]], 0.45)[:-1]
    xs_, ys_ = [p[0] for p in s], [p[1] for p in s]
    res.append({"area": round(A, 1), "bbox": [round(float(min(xs_)), 1), round(float(min(ys_)), 1), round(float(max(xs_)), 1), round(float(max(ys_)), 1)], "n": len(s),
                "pts": [[round(float(x), 2), round(float(y), 2)] for x, y in s]})
res.sort(key=lambda r: (r["bbox"][1], r["bbox"][0]))
json.dump({"size": [W0, H0], "loops": res}, open(out, "w"))
for r in res: print(r["n"], "pts  area", r["area"], " bbox", r["bbox"])
if len(sys.argv) > 3:
    Z = 2; pv = Image.new("RGB", (W0 * Z * 2, H0 * Z), "white"); pv.paste(im.convert("RGB").resize((W0 * Z, H0 * Z)), (0, 0))
    d = ImageDraw.Draw(pv)
    outer_sign = np.sign(max(res, key=lambda r: abs(r["area"]))["area"])
    for r in res:
        d.polygon([(W0 * Z + x * Z, y * Z) for x, y in r["pts"]], fill="black" if np.sign(r["area"]) == outer_sign else "white")
    pv.save(sys.argv[3])
