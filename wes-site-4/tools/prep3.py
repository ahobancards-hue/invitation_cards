# cut the new asset sheets (flat blue / green backgrounds) into web-ready pieces
import sys, numpy as np
from PIL import Image, ImageFilter
from collections import deque
A, OUT, SCROLL = 'assets', 'src/assets', sys.argv[1]

def key(path, chan=2):
    """alpha from a flat chroma background; chan 2 = blue, 1 = green"""
    s = np.array(Image.open(path).convert('RGB')).astype(float)
    o = [c for c in range(3) if c != chan]
    keyc, other = s[..., chan], np.maximum(s[..., o[0]], s[..., o[1]])
    bgmask = (keyc > 180) & (other < 80)
    kd = np.median(keyc[bgmask] - other[bgmask])
    a = np.clip((0.9 - (keyc - other) / kd) / 0.7, 0, 1)
    rgb = s.copy()
    rgb[..., chan] = np.minimum(rgb[..., chan], other + 25)      # despill
    return np.dstack([rgb, a * 255]).astype(np.uint8)

def save(rgba, name, box=None, maxw=None, maxh=None, q=82):
    im = Image.fromarray(rgba)
    if box: im = im.crop(box)
    bb = im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()
    im = im.crop(bb)
    w, h = im.size; f = min(1, (maxw or w) / w, (maxh or h) / h)
    if f < 1: im = im.resize((round(w * f), round(h * f)), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=q, method=6); print(name, im.size)
    return im

e = key(f'{A}/env.png')
save(e, 'env-back', (0, 0, 600, 724), maxw=700)
save(e, 'env-front', (600, 0, 1180, 724), maxw=700)
save(e, 'env-flap', (1180, 0, 1745, 724), maxw=700)
save(e, 'seal', (1745, 0, 2172, 724), maxw=300, q=86)

save(key(f'{A}/piller.png'), 'pillar', maxh=1100)

p = key(f'{A}/96fa5b73-d8ae-4f97-962d-b948cd43003c.png')
for name, x0, x1 in [('prop-haldi', 0, 450), ('prop-mehendi', 450, 845), ('prop-sangeet', 845, 1310), ('prop-wedding', 1310, 1725), ('prop-reception', 1725, 2172)]:
    save(p, name, (x0, 0, x1, 724), maxw=300)

b = key(f'{A}/butterfly.png', chan=1)
for i, box in enumerate([(0, 0, 600, 440), (600, 0, 1185, 440), (1185, 0, 1774, 440), (0, 440, 420, 887), (420, 440, 820, 887), (820, 440, 1205, 887), (1205, 440, 1462, 887), (1462, 440, 1774, 887)], 1):
    save(b, f'bfly-{i}', box, maxw=220)

# alpana pattern: mirror into a 2x2 tile so it repeats without seams
t = Image.open(f'{A}/06317bc0-51b9-4954-875c-103f05497f57.png').convert('RGB').resize((640, 427), Image.LANCZOS)
tile = Image.new('RGB', (1280, 854))
tile.paste(t, (0, 0)); tile.paste(t.transpose(Image.FLIP_LEFT_RIGHT), (640, 0))
tile.paste(t.transpose(Image.FLIP_TOP_BOTTOM), (0, 427)); tile.paste(t.transpose(Image.ROTATE_180), (640, 427))
tile.save(f'{OUT}/alpana.webp', quality=72, method=6); print('alpana', tile.size)

# parchment scroll (white background): flood-fill the page from the edges
s = np.array(Image.open(SCROLL).convert('RGB')).astype(float); h, w, _ = s.shape
near = s.sum(2) > 745; bg = np.zeros((h, w), bool); q = deque()
for y in range(h):
    for x in (0, w - 1):
        if near[y, x]: bg[y, x] = True; q.append((y, x))
for x in range(w):
    for y in (0, h - 1):
        if near[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        yy, xx = y + dy, x + dx
        if 0 <= yy < h and 0 <= xx < w and near[yy, xx] and not bg[yy, xx]: bg[yy, xx] = True; q.append((yy, xx))
al = np.array(Image.fromarray((~bg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7))).astype(float) / 255
red = np.clip(((s[..., 0] - s[..., 1]) - 38) / 30, 0, 1)
top = al.copy(); top[268:] = red[268:]
Image.fromarray(np.dstack([s, top * 255]).astype(np.uint8)[196:590, 44:698]).save(f'{OUT}/scroll-top.webp', quality=88, method=6)
Image.fromarray(np.dstack([s, al * 255]).astype(np.uint8)[744:868, 44:698]).save(f'{OUT}/scroll-bottom.webp', quality=88, method=6)
print('scroll ok')
