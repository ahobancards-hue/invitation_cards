"""Turn the lilac key-shadow left under cut-outs into a soft brown shadow.  python tools/delilac.py"""
import glob, os, numpy as np
from PIL import Image
IMG = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site', 'assets', 'img')
names = ['kouto', 'shankha', 'paan', 'garland', 'alta', 'nath', 'sandesh', 'topor', 'mukut', 'tikli', 'taxi', 'tram',
         'pose0', 'pose1', 'pose2', 'pose3', 'stall', 'spines', 'envelope', 'cover', 'victoria']
for n in names:
    p = os.path.join(IMG, n + '.webp')
    a = np.array(Image.open(p).convert('RGBA')).astype(np.int16)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    lil = (b - g > 6) & (b - r > -4) & (a[..., :3].max(-1) - a[..., :3].min(-1) < 45) & ((r + g + b) / 3 > 140) & (al > 0)
    a[lil, 0], a[lil, 1], a[lil, 2] = 70, 35, 20
    a[lil, 3] = (al[lil] * 0.35).astype(np.int16)
    Image.fromarray(a.astype(np.uint8)).save(p, 'WEBP', quality=86, method=6)
    print(n, int(lil.sum()))
