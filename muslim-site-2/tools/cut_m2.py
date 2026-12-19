"""Cut the muslim-site-2 art into web pieces.  python tools/cut_m2.py
Reuses the Site2 cutters: glow art on black -> alpha from brightness, silhouettes on white -> navy,
props on a flat light background -> background flood-fill, couple sheet -> its own alpha.
"""
import os, sys, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(os.path.dirname(ROOT), 'Site2', 'tools'))
import cut, cut2  # noqa: E402

TMP = os.path.join(HERE, 'pieces'); os.makedirs(TMP, exist_ok=True)
cut.OUT = TMP
OUT = os.path.join(ROOT, 'site', 'assets', 'img')
F = lambda n: os.path.join(ROOT, n)

def export(pieces, names, side):
    for p, n in zip(pieces, names):
        if n is None: continue
        im = Image.open(p); im.thumbnail((side.get(n, 500), side.get(n, 500)), Image.LANCZOS)
        im.save(os.path.join(OUT, n + '.webp'), 'WEBP', quality=86, method=6)
        print(n, im.size)

# moon, stars, shooting stars (black bg)
col, a = cut.from_black(np.array(Image.open(F('0917eff7-fd7c-4673-9830-8a0bafc327b9.png')).convert('RGB')))
moon = cut.split(col, a, 'moon', 0.12, 9, 800)
print('moon pieces', len(moon), [Image.open(p).size for p in moon])

# gold ornaments (black bg)
col, a = cut.from_black(np.array(Image.open(F('c28c9bcc-f6a6-4ec4-abba-6244edfdc9bc.png')).convert('RGB')))
orn = cut.split(col, a, 'orn', 0.12, 9, 1500)
print('orn pieces', len(orn), [Image.open(p).size for p in orn])

# mosque skyline strips (white bg)
col, a = cut.from_white(np.array(Image.open(F('7e65bd85-8009-49de-8ebb-36dd4d038f0c.png')).convert('RGB')))
sky = cut.split(col, a, 'sky', 0.3, 3, 4000)
print('sky pieces', len(sky), [Image.open(p).size for p in sky])

# props (flat light bg)
rgb = np.array(Image.open(F('20e44aee-eff2-4f94-ab02-76393e10e873.png')).convert('RGB'))
props = cut.split(rgb, cut2.flat_bg_key(rgb), 'prop', 0.5, 5, 15000)
print('prop pieces', len(props), [Image.open(p).size for p in props])

# couple poses (already transparent)
arr = np.array(Image.open(F('9810c59c-15d6-47e7-99ae-e829eb14e907.png')).convert('RGBA'))
poses = cut.split(arr[:, :, :3], arr[:, :, 3] / 255, 'pose', 0.6, 3, 20000)
print('pose pieces', len(poses), [Image.open(p).size for p in poses])
