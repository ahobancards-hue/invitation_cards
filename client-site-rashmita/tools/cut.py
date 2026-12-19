"""Cut the green-screen art into site/assets/img.  python tools/cut.py  (writes tools/check.jpg)"""
import os, glob, cv2, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, IMG = os.path.join(ROOT, 'images'), os.path.join(ROOT, 'site', 'assets', 'img')
os.makedirs(IMG, exist_ok=True)
done = []


def load(prefix):
    return np.array(Image.open(glob.glob(os.path.join(SRC, prefix + '*.png'))[0]).convert('RGB'))


def key(rgb):
    """chroma key on green dominance, then pull green spill out of the edge pixels."""
    f = rgb.astype(np.float32)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    d = g - np.maximum(r, b)
    a = np.clip(1 - (d - 35) / 75, 0, 1)
    # only background connected to the border (or big pockets) may go transparent
    bg = (d > 70).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(bg, 4)
    h, w = bg.shape
    keep = [i for i in range(1, n) if st[i][0] == 0 or st[i][1] == 0 or st[i][0] + st[i][2] == w
            or st[i][1] + st[i][3] == h or st[i][4] > 2500
            or (st[i][4] > 20 and d[lab == i].mean() > 150)]  # small gaps of pure screen green (rope gaps, under arms)
    real_bg = cv2.dilate(np.isin(lab, keep).astype(np.uint8), np.ones((7, 7), np.uint8))
    a = np.where(real_bg > 0, a, 1.0)
    out = f.copy()
    spill = (real_bg > 0) & (g > np.maximum(r, b))
    out[..., 1] = np.where(spill, np.maximum(r, b), g)
    return out.clip(0, 255).astype(np.uint8), a


def save(rgb, a, name, side):
    ys, xs = np.where(a > .06)
    box = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
    im = Image.fromarray(np.dstack([rgb[box], (a[box] * 255).astype(np.uint8)]), 'RGBA')
    im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(IMG, name + '.webp'), 'WEBP', quality=86, method=6)
    done.append(name)


def split(prefix, cuts, names, side):
    """cuts are x fractions; each blob goes to the column holding its centre."""
    rgb, a = key(load(prefix))
    h, w = a.shape
    n, lab, st, cen = cv2.connectedComponentsWithStats((a > .3).astype(np.uint8), 8)
    for i, name in enumerate(names):
        ids = [k for k in range(1, n) if st[k][4] > 300 and cuts[i] * w <= cen[k][0] < cuts[i + 1] * w]
        assert ids, name
        m = cv2.dilate(np.isin(lab, ids).astype(np.uint8), np.ones((5, 5), np.uint8))
        save(rgb, a * m, name, side)


def one(prefix, name, side):
    rgb, a = key(load(prefix))
    save(rgb, a, name, side)


one('40806cc2', 'baby-sit', 760)
one('826c9527', 'baby-balloon', 900)
one('384bd734', 'baby-eat', 760)
one('e25e6d3a', 'baby-clap', 760)
one('7d6df367', 'baby-sleep', 900)
one('7d7d0369', 'family', 1000)
one('8e48b325', 'mama-feed', 900)
split('30d088b1', [0, .55, 1], ['thala', 'payesh'], 640)
split('1e67891e', [0, .2, .4, .6, .8, 1], ['pick-book', 'pick-pen', 'pick-coin', 'pick-gold', 'pick-soil'], 420)
split('e2e4506a', [0, .36, .68, 1], ['engine', 'wagon-blue', 'wagon-coral'], 640)
split('c0c074bc', [0, .36, .66, 1], ['elephant', 'teddy', 'bunny'], 560)
split('e6163ea6', [0, .36, .66, 1], ['tiger', 'teddy2', 'bird'], 560)
os.remove(os.path.join(IMG, 'teddy2.webp')); done.remove('teddy2')

# contact sheet on a dark checker so halos show
tiles = [Image.open(os.path.join(IMG, n + '.webp')) for n in done]
S = 300
sheet = Image.new('RGB', (S * 6, S * ((len(tiles) + 5) // 6)), (60, 30, 90))
for i, t in enumerate(tiles):
    t.thumbnail((S - 10, S - 10))
    sheet.paste(t, (i % 6 * S + 5, i // 6 * S + 5), t)
sheet.save(os.path.join(ROOT, 'tools', 'check.jpg'), quality=85)
print(len(done), 'images:', ' '.join(done))
