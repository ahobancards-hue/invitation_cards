"""Split white-background art sheets into separate transparent PNG pieces.
Usage: python tools/cut.py   (writes tools/pieces/<sheet>_<n>.png + tools/pieces.jpg contact sheet)
"""
import cv2, numpy as np, os, glob
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tools', 'pieces')
os.makedirs(OUT, exist_ok=True)

SHEETS = {  # short name -> file
    'flw': '0608edd6-fa2f-4538-be8c-802b1ae68cc2.png',
    'acc': '1c3a17ef-174a-458d-a7d7-ce429b9fea7e.png',
    'wpt': '3f10bd18-6b26-48ba-9f4a-c645cb54a2f5.png',
    'brd': '42d57b19-be15-4dbd-849d-aa6e1ec7684e.png',
    'bst': '5d89af26-1dfc-4e3a-a230-64758a53a155.png',
    'lvs': '907f427f-a80c-45a4-b496-1d8e02f81d19.png',
    'cpt': '90a71046-56cf-4ff5-81d5-e7fb1b32f2a1.png',
    'wbs': '9f2a587b-1369-420e-b1dc-b9d8b33e5491.png',
    'cal': 'a914a155-cfcd-4b52-8b2a-aa3f8bbd7b2b.png',
    'wsp': 'a971da97-c6cc-4655-981c-3e7c9843cd2f.png',
    'cpl': 'couple.png',
    'env': 'df63281e-2ce2-4e6c-9fc0-63efc4faa3eb.png',
    'nam': 'f742bc01-3512-4622-b11b-4018c97da51c.png',
}


def white_key(rgb):
    """Alpha for art on white: background = near-white regions touching the border or large."""
    h, w = rgb.shape[:2]
    mn = rgb.min(axis=2).astype(np.int16)
    mx = rgb.max(axis=2).astype(np.int16)
    near = ((mn >= 244) & (mx - mn <= 12)).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(near, 4)
    bg = np.zeros((h, w), bool)
    for i in range(1, n):
        x, y, cw, ch, area = stats[i]
        touches = x == 0 or y == 0 or x + cw == w or y + ch == h
        if touches or area > 2500:
            bg |= lab == i
    fg = (~bg).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # soft edge: inside a thin band, alpha follows how far the pixel is from white
    edge = cv2.dilate(fg, np.ones((5, 5), np.uint8)) - cv2.erode(fg, np.ones((5, 5), np.uint8))
    a = fg.astype(np.float32)
    dist = np.clip((255 - mn) / 40.0, 0, 1)
    a = np.where(edge > 0, np.maximum(a * 0.6, dist) * cv2.dilate(fg, np.ones((5, 5), np.uint8)), a)
    a = cv2.GaussianBlur(a, (3, 3), 0)
    return a


def unmultiply_white(rgb):
    """For lettering on white: exact un-compositing so anti-aliased edges stay clean."""
    f = rgb.astype(np.float32) / 255
    a = np.clip((1 - f).max(axis=2) * 1.15, 0, 1)
    a[a < 0.04] = 0
    safe = np.maximum(a, 1e-3)[..., None]
    col = np.clip((f - (1 - a[..., None])) / safe, 0, 1)
    return (col * 255).astype(np.uint8), a


def split(rgb, a, name, min_area, join):
    m = (a > 0.15).astype(np.uint8)
    m = cv2.dilate(m, np.ones((join, join), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8)
    pieces = []
    order = sorted(range(1, n), key=lambda i: (stats[i][1] // 120, stats[i][0]))
    k = 0
    for i in order:
        x, y, w, h, area = stats[i]
        if area < min_area:
            continue
        sel = (lab[y:y + h, x:x + w] == i)
        alpha = (a[y:y + h, x:x + w] * sel * 255).astype(np.uint8)
        rgba = np.dstack([rgb[y:y + h, x:x + w], alpha])
        p = os.path.join(OUT, f'{name}_{k:02d}.png')
        Image.fromarray(rgba, 'RGBA').save(p)
        pieces.append(p)
        k += 1
    return pieces


def alpona(path):
    rgb = np.array(Image.open(path).convert('RGB'))
    lum = rgb.astype(np.float32).mean(axis=2)
    base = np.median(lum[:20, :20])
    a = np.clip((lum - base - 10) / (240 - base), 0, 1)
    white = np.full_like(rgb, 255)
    return white, a


def main():
    allp = []
    for name, fn in SHEETS.items():
        rgb = np.array(Image.open(os.path.join(ROOT, fn)).convert('RGB'))
        if name in ('cal', 'nam'):
            col, a = unmultiply_white(rgb)
            allp += split(col, a, name, 4000, 61)
        else:
            a = white_key(rgb)
            join = {'cpl': 5, 'bst': 25, 'acc': 9, 'env': 9, 'brd': 15}.get(name, 7)
            allp += split(rgb, a, name, 1500, join)
    col, a = alpona(os.path.join(ROOT, '436487cc-de3d-46d5-97f5-712eafbd27f4.png'))
    allp += split(col, a, 'alp', 1500, 9)

    # contact sheet on a pearl background
    T = 170
    cols = 10
    rows = (len(allp) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * T, rows * (T + 16)), (236, 214, 220))
    d = ImageDraw.Draw(sheet)
    for i, p in enumerate(allp):
        im = Image.open(p)
        im.thumbnail((T - 6, T - 6))
        x, y = (i % cols) * T, (i // cols) * (T + 16)
        sheet.paste(im, (x + 3, y + 3), im)
        d.text((x + 3, y + T), os.path.basename(p)[:-4], fill=(0, 0, 0))
    sheet.save(os.path.join(ROOT, 'tools', 'pieces.jpg'), quality=82)
    print(len(allp), 'pieces')


if __name__ == '__main__':
    main()
