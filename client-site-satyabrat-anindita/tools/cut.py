"""Cut client art sheets into transparent webp pieces -> assets/img/. Run: python tools/cut.py"""
import cv2, numpy as np, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'site1', 'tools'))
from cut import white_key  # reuse site1's white keyer

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(R, 'assets', 'img'); PRE = os.path.join(R, 'tools', 'pieces')
os.makedirs(PRE, exist_ok=True)

def split(rgb, a, name, min_area, join, maxh):
    m = cv2.dilate((a > 0.15).astype(np.uint8), np.ones((join, join), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    ids = [i for i in range(1, n) if st[i][4] >= min_area]
    ids.sort(key=lambda i: (st[i][1] + st[i][3] // 2) // 330, )  # coarse row
    rows = {}
    for i in ids: rows.setdefault((st[i][1] + st[i][3] // 2) // 330, []).append(i)
    out = []
    for r in sorted(rows):
        for i in sorted(rows[r], key=lambda i: st[i][0]):
            x, y, w, h, _ = st[i]
            sel = lab[y:y+h, x:x+w] == i
            al = (a[y:y+h, x:x+w] * sel * 255).astype(np.uint8)
            im = Image.fromarray(np.dstack([rgb[y:y+h, x:x+w], al]), 'RGBA')
            if h > maxh: im = im.resize((round(w * maxh / h), maxh), Image.LANCZOS)
            k = len(out); p = os.path.join(IMG, f'{name}{k}.webp')
            im.save(p, quality=88, method=6); out.append((f'{name}{k}', im))
    return out

def sheet(pieces):
    T, cols = 200, 8
    s = Image.new('RGB', (cols*T, ((len(pieces)+cols-1)//cols)*(T+16)), (60, 20, 30)); d = ImageDraw.Draw(s)
    for i, (n, im) in enumerate(pieces):
        t = im.copy(); t.thumbnail((T-6, T-6)); x, y = (i % cols)*T, (i//cols)*(T+16)
        s.paste(t, (x+3, y+3), t); d.text((x+3, y+T), n, fill=(255, 255, 255))
    return s

allp = []
# couples: soft alpha already present -> sharpen edge with a smoothstep
c = np.array(Image.open(os.path.join(R,'tools','src','bride-broom.png')).convert('RGBA'))
a = c[..., 3] / 255.0
a = np.clip((a - 0.45) / 0.35, 0, 1)
allp += split(c[..., :3], a, 'cp', 3000, 3, 900)
# cp6 is three touching figures: re-cut by column
allp = [x for x in allp if x[0] != 'cp6']
for k, (x0, x1) in zip((6, 18, 19), ((0, 292), (292, 518), (518, 780))):
    sub = a[372:670, x0:x1]; ys, xs = np.where(sub > .5)
    y0, y1, xa, xb = ys.min(), ys.max()+1, xs.min(), xs.max()+1
    rgba = np.dstack([c[372:670, x0:x1, :3], (sub*255).astype(np.uint8)])[y0:y1, xa:xb]
    im = Image.fromarray(rgba, 'RGBA'); im.save(os.path.join(IMG, f'cp{k}.webp'), quality=88, method=6); allp.append((f'cp{k}', im))
# ritual props sheet (opaque white bg)
w = np.array(Image.open(os.path.join(R,'tools','src','wedding.png')).convert('RGB'))
allp += split(w, white_key(w), 'pr', 4000, 9, 800)
# haldi (white bg jpg)
h = np.array(Image.open(os.path.join(R,'tools','src','haldi-image.jpg')).convert('RGB'))
allp += split(h, white_key(h), 'hd', 20000, 9, 800)
sheet(allp).save(os.path.join(PRE, 'sheet.jpg'), quality=80)
print([(n, im.size) for n, im in allp])
