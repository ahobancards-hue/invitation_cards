"""Cut the family out of parent.png (checkerboard baked into RGB).  python tools/cut_parent.py
Background = cool/neutral light pixels; the clothes are warm, so they survive."""
import os, numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a = np.array(Image.open(os.path.join(ROOT, 'parent.png')).convert('RGB')).astype(np.int16)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
cand = ((a.max(-1) - a.min(-1)) < 24) & (a.mean(-1) > 182) & (b >= r - 2)
n, lab, st, _ = cv2.connectedComponentsWithStats(cand.astype(np.uint8), 8)
bg = np.zeros_like(cand)
H, W = cand.shape
for i in range(1, n):
    x, y, w, h, area = st[i]
    touches = x == 0 or y == 0 or x + w == W or y + h == H
    # enclosed gaps count only if they show the two-tone checker (the white shirt is one tone)
    if touches or (area > 400 and a.mean(-1)[lab == i].std() > 10):
        bg |= lab == i
fg = (~bg).astype(np.uint8)
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(fg, 8)
keep = np.isin(lab, [i for i in range(1, n) if st[i][4] > 5000])  # drop specks
alpha = cv2.GaussianBlur((keep * 255).astype(np.uint8), (3, 3), 0)
assert keep.mean() > 0.3, 'cut lost the figures'
out = np.dstack([a.astype(np.uint8), alpha])
ys, xs = np.where(alpha > 0)
im = Image.fromarray(out).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
im.thumbnail((1100, 1100), Image.LANCZOS)
im.save(os.path.join(ROOT, 'site', 'assets', 'img', 'family.webp'), 'WEBP', quality=86, method=6)
chk = Image.new('RGB', im.size, (143, 15, 31)); chk.paste(im, (0, 0), im); chk.thumbnail((700, 700))
chk.save(os.path.join(ROOT, 'tools', 'family_chk.jpg'), quality=85)
print(im.size, round(keep.mean(), 3))
