"""Cut every pose/prop out of the three blue (#0000FF) sheets into src/img/*.webp."""
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'img')
os.makedirs(OUT, exist_ok=True)
BG = np.array([0, 2, 254], float)

SHEETS = {
    'fd5a8be1': {  # couple poses
        'peek': (0, 0, 505, 272), 'ledge': (1065, 0, 1536, 322),
        'watch': (15, 328, 485, 662), 'frame': (515, 338, 992, 662), 'rock': (1028, 328, 1536, 672),
        'postbox': (25, 676, 485, 1024), 'namaskar': (535, 676, 985, 1024), 'wave': (1035, 686, 1536, 1024),
    },
    '7375cc05': {  # events
        'aiburobhat': (0, 0, 512, 326), 'haldi': (514, 0, 1020, 326), 'mehendi': (1021, 0, 1536, 326),
        'drishti-1': (0, 362, 508, 688), 'drishti-2': (512, 362, 1012, 688), 'reception': (1090, 328, 1510, 688),
        'tattwa': (110, 688, 650, 1024), 'malabadal': (790, 688, 1330, 1024),
    },
    '8508f61b': {  # props
        'env-pocket': (15, 35, 475, 305), 'env-flap': (490, 45, 944, 285), 'thread': (944, 95, 1536, 215),
        'seal': (25, 325, 355, 655), 'taxi': (352, 310, 1112, 645), 'wheel': (1112, 390, 1318, 610),
        'letter': (15, 695, 385, 980), 'polaroid': (621, 666, 834, 978),
        'petal-marigold': (1112, 712, 1212, 790), 'petal-rose': (1288, 692, 1398, 788), 'bud': (1224, 722, 1284, 810),
    },
}
# poses redrawn later as their own blue image: name -> (file in site6/, output width in px)
SINGLE = {'run': ('run-new.webp', 940)}  # bride holds only the groom's scarf
FLOOD = {'taxi'}  # real blue paint on it: only remove blue that touches the outside


def soft_alpha(rgb):
    s = (rgb[..., 2] - np.maximum(rgb[..., 0], rgb[..., 1])) / 252.0
    return np.clip((0.9 - s) / 0.7, 0, 1)


def dilate(m, n=1):
    for _ in range(n):
        d = m.copy()
        d[1:] |= m[:-1]; d[:-1] |= m[1:]; d[:, 1:] |= m[:, :-1]; d[:, :-1] |= m[:, 1:]
        m = d
    return m


def border_connected(bg):
    seed = np.zeros_like(bg)
    seed[0], seed[-1], seed[:, 0], seed[:, -1] = bg[0], bg[-1], bg[:, 0], bg[:, -1]
    while True:
        nxt = dilate(seed) & bg
        if (nxt == seed).all():
            return seed
        seed = nxt


def cut(rgb, name, width=None):
    a = soft_alpha(rgb)
    if name in FLOOD:
        outside = dilate(border_connected(a < 0.5), 2)
        a = np.where(outside, a, 1.0)
    # un-mix the blue from soft edges, then clear the remaining blue spill
    k = np.clip(a, 1e-3, 1)[..., None]
    fg = np.clip((rgb - (1 - k) * BG) / k, 0, 255)
    fg[..., 2] = np.minimum(fg[..., 2], np.maximum(fg[..., 0], fg[..., 1]) + 40)
    a[a < 0.04] = 0
    ys, xs = np.nonzero(a > 0.3)
    y0, y1, x0, x1 = max(ys.min() - 2, 0), ys.max() + 3, max(xs.min() - 2, 0), xs.max() + 3
    im = Image.fromarray(np.dstack([fg, a * 255])[y0:y1, x0:x1].round().astype(np.uint8), 'RGBA')
    if width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=86, method=6)
    return im.size


for prefix, boxes in SHEETS.items():
    f = next(x for x in os.listdir(ROOT) if x.startswith(prefix))
    sheet = np.asarray(Image.open(os.path.join(ROOT, f)).convert('RGB')).astype(float)
    for name, (x0, y0, x1, y1) in boxes.items():
        print(name, cut(sheet[y0:y1, x0:x1], name))
for name, (f, width) in SINGLE.items():
    print(name, cut(np.asarray(Image.open(os.path.join(ROOT, f)).convert('RGB')).astype(float), name, width))

# self-check: pure background is fully clear, a saturated red is fully opaque
assert soft_alpha(np.array([[[0, 2, 254]]], float))[0, 0] == 0
assert soft_alpha(np.array([[[200, 30, 40]]], float))[0, 0] == 1
