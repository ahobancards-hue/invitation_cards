"""Cut the site3 art into web pieces.  python tools/cut_s3.py -> tools/pieces/*.png + tools/pieces.jpg
Reuses the Site2 cutters (flat-background key, glow-from-black split)."""
import os, sys, glob, numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(os.path.dirname(ROOT), 'Site2', 'tools'))
import cut, cut2  # noqa: E402

TMP = os.path.join(HERE, 'pieces'); os.makedirs(TMP, exist_ok=True)
for f in glob.glob(os.path.join(TMP, '*.png')): os.remove(f)
cut.OUT = TMP

def src(prefix):
    return glob.glob(os.path.join(ROOT, prefix + '*'))[0]

def rgb(prefix):
    return np.array(Image.open(src(prefix)).convert('RGB'))

def keyed(prefix, name, thr=0.5, join=5, min_area=15000):
    a = rgb(prefix)
    return cut.split(a, cut2.flat_bg_key(a, tol=22), name, thr, join, min_area)

out = {}
out['taxi'] = keyed('e88fa1f0', 'taxi')
out['tram'] = keyed('f522ec9a', 'tram')
out['poses'] = keyed('111c210d', 'pose', join=3)
out['props'] = keyed('fdc0c94b', 'prop', join=9, min_area=8000)
out['college'] = keyed('0629cde3', 'col', join=21, min_area=8000)
out['cover'] = keyed('868c4e79', 'cover')
out['victoria'] = keyed('ae33fa46', 'vic', join=9)
out['far'] = keyed('895d6123', 'far', join=41, min_area=8000)
out['trees'] = keyed('0481c7e4', 'trees', join=61, min_area=8000)
out['river'] = keyed('b0e813b0', 'river', join=61, min_area=8000)
# white line alpona on black -> brightness alpha
col, a = cut.from_black(rgb('30e8835b'))
out['alp'] = cut.split(col, a, 'alp', 0.15, 15, 1500)

for k, v in out.items():
    print(k, len(v), [Image.open(p).size for p in v])

allp = sorted(glob.glob(os.path.join(TMP, '*.png')))
T, cols = 190, 8
rows = (len(allp) + cols - 1) // cols
sheet = Image.new('RGB', (cols * T, rows * (T + 16)), (110, 20, 30))
d = ImageDraw.Draw(sheet)
for i, p in enumerate(allp):
    im = Image.open(p); im.thumbnail((T - 6, T - 6))
    x, y = (i % cols) * T, (i // cols) * (T + 16)
    sheet.paste(im, (x + 3, y + 3), im); d.text((x + 3, y + T), os.path.basename(p)[:-4], fill=(255, 255, 255))
sheet.save(os.path.join(HERE, 'pieces.jpg'), quality=85)
print(len(allp), 'pieces')
