"""Precise boxes for the merged pieces from cut2.  python tools/cut3.py"""
import cv2, numpy as np, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cut, cut2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tools', 'pieces2')


def keep_main(a, frac=0.5):
    m = (a > 0.3).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    if n <= 1: return a
    big = st[1:, 4].max()
    ok = np.zeros_like(m, bool)
    for i in range(1, n):
        if st[i][4] >= big * frac: ok |= lab == i
    ok = cv2.dilate(ok.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    return a * ok


def save(rgb, a, name, box):
    x0, y0, x1, y1 = box
    r, al = rgb[y0:y1, x0:x1], keep_main(a[y0:y1, x0:x1])
    ys, xs = np.where(al > 0.05)
    r, al = r[ys.min():ys.max() + 1, xs.min():xs.max() + 1], al[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(np.dstack([r, (al * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(OUT, name + '.png'))
    print(name, r.shape[1], r.shape[0])


# crowns: a crisp cut with only a thin glow
c = np.array(Image.open(os.path.join(ROOT, 'PROPS1.png')).convert('RGB'))
col, a = cut.from_black(c)
a = np.clip((a - 0.5) / 0.35, 0, 1)
save(col, a, 'topor', (60, 0, 720, 1024))
save(col, a, 'mukut', (720, 60, 1500, 1024))

# Bengali wedding props
p = np.array(Image.open(os.path.join(ROOT, 'props.png')).convert('RGB'))
a = cut2.flat_bg_key(p)
for name, box in {
    'couple-kulo': (30, 10, 405, 700), 'mangal-ghat': (400, 45, 645, 655), 'banana': (595, 15, 1145, 818),
    'bride-paan': (842, 535, 1152, 1100), 'paan-pair': (0, 688, 482, 1048), 'topor-set': (428, 660, 850, 1158),
    'kulo': (0, 1055, 468, 1648), 'gathchora': (455, 1118, 1148, 1612), 'yagna': (585, 1625, 1062, 2048),
}.items():
    save(p, a, name, box)

# pillars from the ballroom reference, cropped above the candelabras and music notes
ref = np.array(Image.open(os.path.join(ROOT, 'download (1).png')).convert('RGB'))
a = cut2.sky_key(ref)
save(ref, a, 'pillar-left', (0, 400, 172, 1400))
save(ref, a, 'pillar-right', (950, 500, ref.shape[1], 1430))
