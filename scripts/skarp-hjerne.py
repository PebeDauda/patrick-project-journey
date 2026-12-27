"""Gør hjernen skarp i 2800 px og deler den i bløde folder.

Originalen (patrickos-brain-clean.webp) er tegnet i få flade farver. Hver farve
får sin egen maske, maskerne forstørres blødt, og den stærkeste vinder. Kanterne
bliver glatte uden de mellemtoner, der ellers ligner sløring.

Brug: python3 scripts/skarp-hjerne.py      Kræver kun numpy og Pillow.
Skriver public/assets/hjerne/{hel,folder}{,-lille}.webp og app/film/folder.json
"""
import json, pathlib
import numpy as np
from PIL import Image, ImageFilter

root = pathlib.Path(__file__).resolve().parent.parent
out = root / "public/assets/hjerne"; out.mkdir(parents=True, exist_ok=True)
src = Image.open(root / "public/assets/patrickos-brain-clean.webp").convert("RGBA")
W, H = src.size
a = np.asarray(src).astype(np.float32); rgb, alpha = a[..., :3], a[..., 3]

# 1. Palet: k-means på pixels, der ligger midt i en flade.
g = rgb.sum(2); flat = np.ones((H, W), bool)
for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)):
    flat &= np.abs(np.roll(rgb, (dy, dx), (0, 1)) - rgb).max(2) < 9
solid = alpha > 250; pick = rgb[flat & solid]
rng = np.random.default_rng(3); pick = pick[rng.choice(len(pick), 60000, replace=False)]
cent = [pick.mean(0)]
for _ in range(13):
    d = np.min([((pick - c) ** 2).sum(1) for c in cent], 0); cent.append(pick[d.argmax()])
cent = np.array(cent)
for _ in range(25):
    lab = ((pick[:, None] - cent[None]) ** 2).sum(2).argmin(1)
    cent = np.array([pick[lab == k].mean(0) if (lab == k).any() else cent[k] for k in range(len(cent))])
K = len(cent)
labels = np.empty((H, W), np.int16)
for y in range(0, H, 100): labels[y:y + 100] = ((rgb[y:y + 100, :, None] - cent) ** 2).sum(3).argmin(2)

# 2. Maskerne forstørres til 4×, stærkeste farve vinder, og der skaleres ned til 2×.
S = 4; best = np.full((H * S, W * S), -1, np.int16); win = np.zeros((H * S, W * S), np.uint8)
sure = flat & solid
for k in range(K):
    m = Image.fromarray((((labels == k) * np.where(sure, 1.0, 0.18)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
    m = np.asarray(m.resize((W * S, H * S), Image.BICUBIC)).astype(np.int16)
    better = m > best; best[better] = m[better]; win[better] = k
colour = cent.round().clip(0, 255).astype(np.uint8)[win]
edge = Image.fromarray(alpha.astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9)).resize((W * S, H * S), Image.BICUBIC)
edge = ((np.asarray(edge).astype(np.float32) - 118) * 9 + 128).clip(0, 255).astype(np.uint8)
whole = Image.fromarray(np.dstack([colour, edge]), "RGBA").resize((W * 2, H * 2), Image.BOX)
whole.save(out / "hel.webp", quality=90, method=6); whole.resize((W, H), Image.LANCZOS).save(out / "hel-lille.webp", quality=88, method=6)

# 3. Folder: lyse områder adskilt af de mørke furer, fundet i 700 px.
n = 2; h, w = H // n, W // n
lum = np.asarray(whole.convert("RGB").resize((w, h), Image.BOX)).astype(np.float32) @ [.3, .59, .11]
inside = np.asarray(whole.getchannel("A").resize((w, h), Image.BOX)) > 128
light = (lum > 62) & inside
grow = lambda m, i: np.maximum.reduce([m] + [np.roll(m, st, ax) for ax, st in ((0, 1), (0, -1), (1, 1), (1, -1))]) if i % 2 else np.maximum.reduce([np.roll(m, (dy, dx), (0, 1)) for dy in (-1, 0, 1) for dx in (-1, 0, 1)])
# Kernen i hver fold findes ved at skrælle kanten af, så folder, der kun rører hinanden, bliver skilt.
core = light.copy()
for i in range(9): core = ~grow(~core, i)
comp = np.where(core, np.arange(1, h * w + 1).reshape(h, w), 0)
while True:
    prev = comp.copy()
    for i in range(12): comp = np.where(core, grow(comp, i), 0)
    if (comp == prev).all(): break
ids, count = np.unique(comp[comp > 0], return_counts=True)
keep = ids[count > 45]; region = np.zeros((h, w), np.int32)
for i, v in enumerate(keep, 1): region[comp == v] = i
for i in range(60): region = np.where((region == 0) & light, grow(region, i), region)
for i in range(5): region = np.where((region == 0) & inside, grow(region, i), region)  # en mørk kant følger med

# 4. Hver fold bliver sit eget udsnit i et fælles ark. Hjernen er 1800 px bred i arket.
B = 1800; bh = round(B * H / W); img = whole.resize((B, bh), Image.LANCZOS); f = B / w
parts = []
for i in range(1, len(keep) + 1):
    m = region == i; ys, xs = np.where(m); pad = 4
    x0, x1, y0, y1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, w), max(ys.min() - pad, 0), min(ys.max() + pad + 1, h)
    bx = [round(v * f) for v in (x0, y0, x1, y1)]
    mask = Image.fromarray((m[y0:y1, x0:x1] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)).resize((bx[2] - bx[0], bx[3] - bx[1]), Image.BICUBIC)
    mk = ((np.asarray(mask).astype(np.float32) - 105) * 7 + 128).clip(0, 255) / 255
    tile = np.asarray(img.crop(bx)).copy(); tile[..., 3] = (tile[..., 3] * mk).astype(np.uint8)
    parts.append((Image.fromarray(tile, "RGBA"), bx))
parts.sort(key=lambda p: -p[0].height)
AW = 3072; x = y = row = 0; place = []
for t, bx in parts:
    if x + t.width > AW: x, y, row = 0, y + row + 4, 0
    place.append((x, y)); x += t.width + 4; row = max(row, t.height)
AH = -(-(y + row) // 4) * 4; atlas = Image.new("RGBA", (AW, AH)); data = []
for (t, bx), (px, py) in zip(parts, place):
    atlas.paste(t, (px, py)); r = lambda v: round(v, 5)
    data.append([r(bx[0] / B), r(bx[1] / bh), r(bx[2] / B), r(bx[3] / bh), r(px / AW), r(py / AH), r((px + t.width) / AW), r((py + t.height) / AH)])
atlas.save(out / "folder.webp", quality=88, method=6); atlas.resize((AW // 2, AH // 2), Image.LANCZOS).save(out / "folder-lille.webp", quality=86, method=6)
(root / "app/film").mkdir(exist_ok=True); (root / "app/film/folder.json").write_text(json.dumps(data))
print("farver", K, "folder", len(data), "ark", atlas.size, {p.name: p.stat().st_size // 1024 for p in out.iterdir()})
