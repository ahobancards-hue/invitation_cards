"""Cut the art in site4 into site/assets/img.  python tools/cut_s4.py  (writes tools/check_*.jpg)"""
import os, glob, cv2, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'site', 'assets', 'img')
os.makedirs(IMG, exist_ok=True)
done = []

def load(prefix):
    return np.array(Image.open(glob.glob(os.path.join(ROOT, prefix + '*.png'))[0]).convert('RGB'))

def key(rgb, tol, hole=300, flat_hole=False):
    """alpha: remove the flat background touching the border, plus enclosed gaps >= hole px."""
    h, w = rgb.shape[:2]
    edge = np.concatenate([rgb[:5].reshape(-1, 3), rgb[-5:].reshape(-1, 3), rgb[:, :5].reshape(-1, 3), rgb[:, -5:].reshape(-1, 3)])
    bg = np.median(edge, 0)
    near = (np.abs(rgb.astype(np.int16) - bg).max(2) <= tol).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(near, 4)
    ids = [i for i in range(1, n) if st[i][0] == 0 or st[i][1] == 0 or st[i][0] + st[i][2] == w
           or st[i][1] + st[i][3] == h or st[i][4] >= hole]
    fg = (~np.isin(lab, ids)).astype(np.uint8)
    fg = cv2.erode(fg, np.ones((2, 2), np.uint8))
    return cv2.GaussianBlur(fg.astype(np.float32), (3, 3), 0)

def save(rgb, a, name, side=900, q=86):
    ys, xs = np.where(a > .08)
    box = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
    im = Image.fromarray(np.dstack([rgb[box], (a[box] * 255).astype(np.uint8)]), 'RGBA')
    im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(IMG, name + '.webp'), 'WEBP', quality=q, method=6)
    done.append(name)

def split(rgb, a, boxes, names, side=700):
    """boxes are fractions (x0,y0,x1,y1) of the sheet; each blob goes to the box holding its centre."""
    h, w = a.shape
    n, lab, st, cen = cv2.connectedComponentsWithStats((a > .3).astype(np.uint8), 8)
    for (x0, y0, x1, y1), name in zip(boxes, names):
        ids = [i for i in range(1, n) if st[i][4] > 150 and x0 * w <= cen[i][0] < x1 * w and y0 * h <= cen[i][1] < y1 * h]
        assert ids, name
        m = cv2.dilate(np.isin(lab, ids).astype(np.uint8), np.ones((3, 3), np.uint8))
        save(rgb, a * m, name, side)

def grid(cols, rows):
    return [(c / cols, r / rows, (c + 1) / cols, (r + 1) / rows) for r in range(rows) for c in range(cols)]

def row(*cuts):
    return [(cuts[i], 0, cuts[i + 1], 1) for i in range(len(cuts) - 1)]

LILAC, WHITE = 15, 9
# couple (lilac)
x = load('3bdca6fc'); save(x, key(x, LILAC, 80), 'family', 1200)
x = load('3d11c419'); split(x, key(x, LILAC, 80), row(0, .49, 1), ['bride', 'groom'], 900)
x = load('58045221'); split(x, key(x, LILAC, 80), grid(2, 2), ['rite0', 'rite1', 'rite2', 'rite3'], 720)
x = load('9fec5691'); split(x, key(x, LILAC, 80), row(0, .254, .50, .755, 1), ['rec0', 'rec1', 'rec2', 'rec3'], 900)
x = load('fb27dcc4'); split(x, key(x, LILAC, 80), row(0, .335, .66, 1), ['palki', 'howdah', 'boat'], 900)
x = load('8bafd931'); save(x, key(x, LILAC, 200), 'gate', 1300)
x = load('a7b6dc3a'); split(x, key(x, LILAC, 120), row(0, .53, 1), ['jharokha', 'shutter'], 800)
# white-ground sheets
x = load('1e59c9af'); a = key(x, WHITE, 1500)
split(x, a, [(0, 0, .14, .46), (.14, 0, .32, .46), (.32, 0, .69, .46), (.69, 0, 1, .46), (0, .44, .35, .76), (.35, .44, .64, .76),
             (.64, .44, 1, .82), (0, .76, .21, 1), (.21, .76, .39, 1), (.39, .76, .545, 1), (.545, .76, .70, 1), (.70, .76, 1, 1)],
      ['bud', 'half', 'lotus', 'fish', 'leaf0', 'leaf1', 'leaf2', 'petal0', 'petal1', 'petal2', 'petal3', 'petal4'], 520)
x = load('259be6b3'); split(x, key(x, 7, 10**9), [(0, 0, .333, .56), (.333, 0, .675, .56), (.675, 0, 1, .56), (0, .52, .485, 1), (.485, .52, 1, 1)],
      ['fr-arch', 'fr-round', 'fr-kalka', 'fr-lotus', 'fr-scroll'], 760)
x = load('39a783bd'); split(x, key(x, WHITE, 500), row(0, .21, .41, .575, .765, 1), ['p-shehnai', 'p-dhak', 'p-conch', 'p-dala', 'p-chhata'], 520)
x = load('6d759bf1'); split(x, key(x, 6, 3000), [(0, 0, .285, 1), (.285, 0, .67, 1), (.67, 0, 1, .5), (.67, .5, 1, 1)], ['peacock', 'peacock-fan', 'swan0', 'swan1'], 620)
x = load('7cf2b030'); split(x, key(x, WHITE, 500), row(0, .30, .655, 1), ['ele-up', 'ele-walk', 'ele-scroll'], 760)
x = load('b1463ace'); split(x, key(x, 8, 1500), grid(4, 3),
      ['topor', 'mukut', 'kouto', 'shankha', 'paan', 'conch', 'marigold', 'rajani', 'ghot', 'dala', 'diya', 'piri'], 420)
x = load('ba760de2'); save(x, key(x, 8, 2500), 'kalka', 900)
x = load('5fd1f79b'); a = key(x, WHITE, 250)
split(x, a, [(0, 0, 1, .65), (0, .65, .34, 1), (.34, .65, .66, 1), (.66, .65, 1, 1)], ['fringe', 'tassel0', 'tassel1', 'tassel2'], 1500)
# black ground
x = load('8817ec48'); save(x, key(x, 14, 400), 'mandap', 1100)
x = load('05f7f7a4')
al = np.clip((x.max(2).astype(np.float32) - 40) / 180, 0, 1)
gold = np.zeros_like(x); gold[:] = (201, 155, 74)
split(gold, al, [(0, 0, .35, .47), (.35, 0, .65, .47), (0, .47, 1, .66), (0, .66, 1, .84), (0, .84, .5, 1), (.5, .84, 1, 1)],
      ['alp-round', 'alp-birds', 'alp-border', 'alp-border2', 'alp-div', 'alp-div2'], 1200)

# full-bleed art
def full(prefix, name, side, q=82):
    im = Image.fromarray(load(prefix)); im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(IMG, name + '.webp'), 'WEBP', quality=q, method=6); done.append(name)
full('94ce9afb', 'pallu', 1500)

# mahal keeps its cream sky: the page sky is the same colour and CSS feathers the edges
full('ab71ee6f', 'mahal', 1536, 86)

def period(img, axis, lo, hi):
    """smallest-error repeat length along axis."""
    f = img.astype(np.float32)
    f = f if axis == 1 else f.transpose(1, 0, 2)
    hi = min(hi, f.shape[1] // 2)
    err = [np.abs(f[:, p:] - f[:, :-p]).mean() for p in range(lo, hi)]
    return lo + int(np.argmin(err))

# silk tile
x = load('e999b31b')
pw, ph = period(x, 1, 120, 300), period(x, 0, 120, 300)
t = Image.fromarray(x[200:200 + ph, 200:200 + pw]); t.save(os.path.join(IMG, 'silk.webp'), 'WEBP', quality=90); done.append('silk')

# woven bands -> horizontal repeat tiles; the lotus vine, rotated, is the side border
x = load('2d5543c2')
dark = ((x[:, 100:-100].astype(np.int16) - 245).max(2) < 0).mean(1) > .6
rows, s = [], None
for i, d in enumerate(list(dark) + [False]):
    if d and s is None: s = i
    if not d and s is not None:
        if i - s > 80: rows.append((s, i))
        s = None
assert len(rows) == 4, rows
for k, (y0, y1) in enumerate(rows):
    b = x[y0 + 2:y1 - 2, 60:-60]
    p = period(b, 1, 150, 900)
    t = Image.fromarray(b[:, 100:100 + p]); t = t.resize((round(t.width * 120 / t.height), 120), Image.LANCZOS)
    t.save(os.path.join(IMG, f'band{k}.webp'), 'WEBP', quality=88); done.append(f'band{k}')
    if k == 1:
        v = t.rotate(90, expand=True).resize((60, t.width // 2), Image.LANCZOS)
        v.save(os.path.join(IMG, 'side.webp'), 'WEBP', quality=88); done.append('side')

# loose tassels hang loop-up on the page
for n in ('tassel0', 'tassel1', 'tassel2'):
    f = os.path.join(IMG, n + '.webp'); im = Image.open(f).convert('RGBA')
    if im.width > im.height:
        im = im.rotate(-90, expand=True); im.thumbnail((420, 420)); im.save(f, 'WEBP', quality=88)

# contact sheet on mid-green so holes and halos show
T, C = 220, 7
sheet = Image.new('RGB', (C * T, (len(done) + C - 1) // C * (T + 14)), (60, 120, 90))
from PIL import ImageDraw
d = ImageDraw.Draw(sheet)
for i, n in enumerate(done):
    im = Image.open(os.path.join(IMG, n + '.webp')).convert('RGBA'); im.thumbnail((T - 6, T - 6))
    px, py = i % C * T, i // C * (T + 14)
    sheet.paste(im, (px + 3, py + 3), im); d.text((px + 3, py + T), n, fill=(255, 255, 255))
sheet.save(os.path.join(ROOT, 'tools', 'check.jpg'), quality=85)
print(len(done), 'silk period', pw, ph, 'rows', rows)
