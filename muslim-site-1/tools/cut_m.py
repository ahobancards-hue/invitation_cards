"""Crop the couple poses + lanterns from the supplied sheet.  python tools/cut_m.py
Poses keep their cream background but get a soft oval vignette alpha, so they melt into the pearl page.
"""
import os, numpy as np, cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'e904bb6d-0365-4fae-9b39-91ca069d61e9.png')
OUT = os.path.join(ROOT, 'site', 'assets', 'img')
im = np.array(Image.open(SRC).convert('RGB'))

POSES = {  # name: (x0, y0, x1, y1) in the 1199x1312 sheet
    'm-lift': (95, 0, 565, 535), 'm-sit': (600, 30, 1199, 505), 'm-ring': (0, 512, 425, 872),
    'm-nikah': (418, 540, 822, 872), 'm-walk': (818, 500, 1199, 884), 'm-veil': (70, 880, 650, 1312),
    'm-hug': (640, 860, 1199, 1312),
}


def vignette(h, w, inner=0.62, feather=0.38):
    y, x = np.mgrid[0:h, 0:w]
    d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2)
    return np.clip((1 - d) / feather + (inner - 0.62) * 0 + (1 - inner) / feather * 0 + 0.0, 0, 1) if False else np.clip((1.0 - d) / (1.0 - inner), 0, 1)


for name, (x0, y0, x1, y1) in POSES.items():
    crop = im[y0:y1, x0:x1]
    h, w = crop.shape[:2]
    # photo version (for polaroids / lightbox): plain crop
    Image.fromarray(crop).save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=86, method=6)
    # soft version: oval vignette alpha
    a = vignette(h, w, inner=0.55)
    a = a ** 0.8
    Image.fromarray(np.dstack([crop, (a * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(OUT, name + '-soft.webp'), 'WEBP', quality=86, method=6)

# hanging lanterns: darker / saturated pixels over the cream background
lx0, ly0, lx1, ly1 = 505, 0, 705, 215
c = im[ly0:ly1, lx0:lx1].astype(np.float32) / 255
mx, mn = c.max(2), c.min(2)
sat = (mx - mn) / np.maximum(mx, 1e-3)
lum = c.mean(2)
a = np.clip(np.maximum((0.9 - lum) / 0.25, (sat - 0.12) / 0.2), 0, 1)
a = cv2.GaussianBlur(a, (3, 3), 0)
Image.fromarray(np.dstack([(c * 255).astype(np.uint8), (a * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(OUT, 'm-lanterns.webp'), 'WEBP', quality=88, method=6)
print('ok')
