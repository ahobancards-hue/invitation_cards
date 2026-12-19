"""Cut the props in ../../../Props (1.1 to 1.4) into web-ready transparent WebP files in ../assets.
Run:  python -I cut_props.py
"""
import os
import numpy as np
import cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', '..', '..', 'Props'))
OUT = os.path.normpath(os.path.join(HERE, '..', 'assets'))
os.makedirs(OUT, exist_ok=True)


def bg_mask(rgb, colour, tol):
    """Pixels close to `colour` that are connected to the image border."""
    near = (np.abs(rgb.astype(int) - np.array(colour)).max(axis=2) <= tol).astype(np.uint8)
    n, lab = cv2.connectedComponents(near, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    return np.isin(lab, list(border))


def save(rgba, name, max_side=1400):
    ys, xs = np.where(rgba[..., 3] > 8)
    rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    im = Image.fromarray(rgba, 'RGBA')
    s = max_side / max(im.size)
    if s < 1:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(os.path.join(OUT, name), 'WEBP', quality=88, method=6)
    print(name, im.size)


def soften(alpha):
    return cv2.GaussianBlur(alpha, (0, 0), 0.8)


# 1.1: sticker sheet on flat grey, split into pieces
src = np.array(Image.open(os.path.join(SRC, '1.1.png')).convert('RGB'))
bg = bg_mask(src, (228, 228, 228), 12)
fg = (~bg).astype(np.uint8)
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, stats, cent = cv2.connectedComponentsWithStats(fg, connectivity=8)
pieces = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 20000]


def name_for(cx, cy):
    if cy < 700:
        return 'kalash.webp' if cx < 450 else 'kula.webp'
    if cy < 1500:
        return 'bride-paan.webp' if cx < 560 else None  # topor set comes from 1.4 at higher resolution
    return 'paan.webp'


for i in pieces:
    if name_for(*cent[i]) is None:
        continue
    x, y, w, h = stats[i, :4]
    alpha = np.where(lab == i, 255, 0).astype(np.uint8)
    rgba = np.dstack([src, soften(alpha)])[y:y + h, x:x + w]
    save(rgba, name_for(*cent[i]))

# 1.2: calligraphy, already transparent
im = np.array(Image.open(os.path.join(SRC, '1.2.png')).convert('RGBA'))
save(im, 'title.webp', 1500)

# 1.4: topor + kalash + mukut on white
src = np.array(Image.open(os.path.join(SRC, '1.4.jpg')).convert('RGB'))
alpha = np.where(bg_mask(src, (255, 255, 255), 10), 0, 255).astype(np.uint8)
save(np.dstack([src, soften(alpha)]), 'topor-set.webp', 1100)

# 1.3: watercolour sheet, kept as rectangles (blended with multiply on paper sections)
src = Image.open(os.path.join(SRC, '1.3.png')).convert('RGB')
crops = {
    'couple-selfie.webp': (0, 0, 640, 720),
    'couple-sindoor.webp': (600, 0, 1213, 700),
    'couple-full.webp': (290, 520, 940, 1296),
    'kalash-jasmine.webp': (10, 740, 300, 1270),
    'banana-jasmine.webp': (960, 690, 1213, 1270),
}
for name, box in crops.items():
    c = src.crop(box)
    c.save(os.path.join(OUT, name), 'WEBP', quality=86, method=6)
    print(name, c.size)

# 1.5: groom and bride portraits on watercolour (blended with multiply inside the arch windows)
src = Image.open(os.path.join(SRC, '1.5.png')).convert('RGB')
for name, box in {'groom.webp': (0, 80, 470, 1000), 'bride.webp': (700, 160, 1254, 1100)}.items():
    c = src.crop(box)
    c.save(os.path.join(OUT, name), 'WEBP', quality=86, method=6)
    print(name, c.size)

# 1.6: ritual objects on a soft painted background, cut out with GrabCut from a box around each
src = np.array(Image.open(os.path.join(SRC, '1.6.png')).convert('RGB'))
items = {
    'ev-bhaat.webp': (8, 18, 640, 468),
    'ev-mehendi.webp': (640, 15, 980, 505),
    'ev-sangeet.webp': (1072, 40, 1532, 428),
    'ev-biye.webp': (22, 466, 448, 940),
    'ev-sindoor.webp': (440, 532, 898, 990),
    'ev-basor.webp': (898, 436, 1528, 1020),
}
bgr = cv2.cvtColor(src, cv2.COLOR_RGB2BGR)
for name, (x0, y0, x1, y1) in items.items():
    pad = 14
    cx0, cy0 = max(0, x0 - pad), max(0, y0 - pad)
    cx1, cy1 = min(src.shape[1], x1 + pad), min(src.shape[0], y1 + pad)
    crop = bgr[cy0:cy1, cx0:cx1].copy()
    mask = np.zeros(crop.shape[:2], np.uint8)
    rect = (pad, pad, (x1 - x0) - 2, (y1 - y0) - 2)
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(crop, mask, rect, bgd, fgd, 8, cv2.GC_INIT_WITH_RECT)
    fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    # keep the largest pieces only, close pin-holes, then soften the edge
    n, lab, stats, _ = cv2.connectedComponentsWithStats(fg, 8)
    keep = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 0.02 * fg.size]
    fg = np.isin(lab, keep).astype(np.uint8) * 255
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    fg = cv2.erode(fg, np.ones((3, 3), np.uint8))
    alpha = cv2.GaussianBlur(fg, (0, 0), 1.4)
    rgba = np.dstack([cv2.cvtColor(crop, cv2.COLOR_BGR2RGB), alpha])
    save(rgba, name, 700)
