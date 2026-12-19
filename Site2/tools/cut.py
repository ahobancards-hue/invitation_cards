"""Cut site2 art sheets into separate transparent pieces.
python tools/cut.py  ->  tools/pieces/<name>_<n>.png  +  tools/pieces.jpg (contact sheet)
- glow art on black: alpha = brightness (un-multiplied from black), keeps soft halos
- silhouettes on white: alpha = darkness, recoloured night-navy
- RGBA sheets: split by their own alpha
"""
import cv2, numpy as np, os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tools', 'pieces')
os.makedirs(OUT, exist_ok=True)

BLACK = {  # glow art on black
    'lan': '10fda0c4-15e9-46aa-ad89-5c8207983538.png',   # lanterns with clips (unused unless needed)
    'ffy': '3b3eb6e4-d3e9-45cf-8b5f-832d6350af8a.png',   # fireflies + shiuli
    'alp': '89ae446f-e904-4040-9200-48784494c7ba.png',   # silver alpona / jali
    'cld': 'b8e0258f-d1e1-487f-8ba2-0088b492fa44.png',   # clouds + mist
    'lit': 'c1647907-dc61-4c25-8e8c-408f119dcde9.png',   # glowing lanterns
    'unl': 'fa0ace66-0baa-43b9-9c35-700aff85d6c0.png',   # unlit lanterns
    'mon': 'fe67adf5-e8fb-4d46-bb8d-c7624bd7d0ab.png',   # moon + phases
}
WHITE = {'sil': '3fb66f74-a2bc-4398-9f39-668208ee2fd3.png', 'sky': '7d16863d-79a6-4115-969f-c77633428df8.png'}
RGBA = {'pos': '7fd4841c-6cca-48ff-8cc4-86f6c610c336.png'}
NAVY = (8, 14, 38)


def from_black(rgb):
    f = rgb.astype(np.float32) / 255
    a = np.clip(f.max(axis=2) * 1.08, 0, 1)
    a[a < 0.03] = 0
    col = np.clip(f / np.maximum(a, 1e-3)[..., None], 0, 1)
    return (col * 255).astype(np.uint8), a


def from_white(rgb):
    f = rgb.astype(np.float32) / 255
    a = np.clip((1 - f.min(axis=2)) * 1.05, 0, 1)
    a[a < 0.04] = 0
    col = np.zeros_like(rgb); col[:] = NAVY
    return col, a


def split(col, a, name, thr, join, min_area):
    m = (a > thr).astype(np.uint8)
    m = cv2.dilate(m, np.ones((join, join), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    keep = [i for i in range(1, n) if st[i][4] >= min_area]
    # every pixel belongs to its nearest kept component, so halos are not shared
    owner = np.zeros(a.shape, np.int32)
    if keep:
        dists = []
        for i in keep:
            dists.append(cv2.distanceTransform((lab != i).astype(np.uint8), cv2.DIST_L2, 3))
        owner = np.array(keep)[np.argmin(np.stack(dists), 0)]
    keep.sort(key=lambda i: (st[i][1] // 150, st[i][0]))
    out = []
    for k, i in enumerate(keep):
        x, y, w, h, _ = st[i]
        pad = max(6, join)
        x0, y0, x1, y1 = max(0, x - pad), max(0, y - pad), min(a.shape[1], x + w + pad), min(a.shape[0], y + h + pad)
        al = (a[y0:y1, x0:x1] * (owner[y0:y1, x0:x1] == i) * 255).astype(np.uint8)
        im = Image.fromarray(np.dstack([col[y0:y1, x0:x1], al]), 'RGBA')
        p = os.path.join(OUT, f'{name}_{k:02d}.png'); im.save(p); out.append(p)
    return out


def main():
    allp = []
    for name, fn in BLACK.items():
        col, a = from_black(np.array(Image.open(os.path.join(ROOT, fn)).convert('RGB')))
        join = {'cld': 41, 'mon': 9, 'alp': 15, 'ffy': 5}.get(name, 15)
        thr = {'cld': 0.18, 'ffy': 0.3}.get(name, 0.12)
        allp += split(col, a, name, thr, join, 300 if name == 'ffy' else 1500)
    for name, fn in WHITE.items():
        col, a = from_white(np.array(Image.open(os.path.join(ROOT, fn)).convert('RGB')))
        allp += split(col, a, name, 0.3, 9 if name == 'sil' else 25, 4000)
    for name, fn in RGBA.items():
        arr = np.array(Image.open(os.path.join(ROOT, fn)).convert('RGBA'))
        allp += split(arr[:, :, :3], arr[:, :, 3] / 255, name, 0.3, 7, 20000)

    T, cols = 170, 10
    rows = (len(allp) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * T, rows * (T + 16)), (24, 34, 72))
    d = ImageDraw.Draw(sheet)
    for i, p in enumerate(allp):
        im = Image.open(p); im.thumbnail((T - 6, T - 6))
        x, y = (i % cols) * T, (i // cols) * (T + 16)
        sheet.paste(im, (x + 3, y + 3), im)
        d.text((x + 3, y + T), os.path.basename(p)[:-4], fill=(255, 255, 255))
    sheet.save(os.path.join(ROOT, 'tools', 'pieces.jpg'), quality=82)
    print(len(allp), 'pieces')


if __name__ == '__main__':
    main()
