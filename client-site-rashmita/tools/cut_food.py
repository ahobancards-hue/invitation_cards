"""Food bowls for the thala ring (already transparent).  python tools/cut_food.py"""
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



ready('ice_cream.png', 'food-icecream', 460)
ready('chocolate.png', 'food-chocolate', 460)
ready('36c0503e-8ba8-44fd-8a7b-e2791aa60bd3.png', 'food-pantua', 460)
ready('payesh.png', 'food-payesh', 460)
for n in done:
    print(n, Image.open(os.path.join(IMG, n + '.webp')).size)
