"""Rashmita girl art -> site/assets/img.  python tools/cut_girl.py  (writes tools/check_girl.jpg)"""
import os, cv2, numpy as np
from PIL import Image
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cut.py'), encoding='utf-8').read()
exec(src[:src.index("one('40806cc2'")])  # reuse load/key/save from cut.py without re-cutting the boy art


def png(name):
    return Image.open(os.path.join(SRC, name))


def green(name, out, side):
    rgb, a = key(np.array(png(name).convert('RGB')))
    save(rgb, a, out, side)


def ready(name, out, side):  # already transparent
    im = np.array(png(name).convert('RGBA'))
    save(im[..., :3], im[..., 3] / 255, out, side)


def sky(name, out, side):
    """pale blue backdrop: flood from the border over sky-coloured pixels only."""
    rgb = np.array(png(name).convert('RGB'))
    f = rgb.astype(np.int16)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    m = ((b > 215) & (g > 185) & (r < 205) & (b - r > 40)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 4)
    h, w = m.shape
    keep = [i for i in range(1, n) if st[i][0] == 0 or st[i][1] == 0 or st[i][0] + st[i][2] == w or st[i][1] + st[i][3] == h or (st[i][4] > 400 and st[i][1] > .36 * h)]  # pockets between the ropes, never the envelope stripe
    bg = np.isin(lab, keep).astype(np.uint8)
    a = 1 - cv2.GaussianBlur(cv2.dilate(bg, np.ones((3, 3), np.uint8)).astype(np.float32), (5, 5), 0)
    save(rgb, a, out, side)


green('baby-sit.png', 'baby-sit', 760)
green('clap.png', 'baby-clap', 760)
sky('baby-ballon.png', 'baby-balloon', 900)
green('bunny.png', 'bunny-sanai', 360)
ready('peacock.png', 'peacock', 560)
ready('bagh.png', 'bagh', 560)

S = 300
tiles = [Image.open(os.path.join(IMG, n + '.webp')) for n in done]
sheet = Image.new('RGB', (S * len(tiles), S), (60, 30, 90))
for i, t in enumerate(tiles):
    print(done[i], t.size)
    t.thumbnail((S - 10, S - 10))
    sheet.paste(t, (i * S + 5, 5), t)
sheet.save(os.path.join(ROOT, 'tools', 'check_girl.jpg'), quality=85)
