"""Second round of art: crowns (PROPS1), Bengali wedding props (props.png), and the
pillar / chandelier / floral frame keyed out of the ballroom reference.
python tools/cut2.py -> tools/pieces2/*.png + tools/pieces2.jpg
"""
import cv2, numpy as np, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cut

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tools', 'pieces2')
os.makedirs(OUT, exist_ok=True)
cut.OUT = OUT


def flat_bg_key(rgb, tol=16):
    """Background = flat light-grey area connected to the border (props.png)."""
    h, w = rgb.shape[:2]
    bg = np.median(np.concatenate([rgb[:8].reshape(-1, 3), rgb[-8:].reshape(-1, 3), rgb[:, :8].reshape(-1, 3), rgb[:, -8:].reshape(-1, 3)]), 0)
    d = np.abs(rgb.astype(np.int16) - bg.astype(np.int16)).max(axis=2)
    near = (d <= tol).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(near, 4)
    back = np.zeros((h, w), bool)
    for i in range(1, n):
        x, y, cw, ch, area = st[i]
        if x == 0 or y == 0 or x + cw == w or y + ch == h or area > 6000:
            back |= lab == i
    fg = (~back).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    a = cv2.GaussianBlur(fg.astype(np.float32), (3, 3), 0)
    return a


def sky_key(rgb):
    """Ballroom reference: remove the smooth navy->mauve sky, keep pillars, lights, florals."""
    f = rgb.astype(np.float32)
    h, w = f.shape[:2]
    # per-row sky colour from the open middle of the frame
    mid = f[:, int(w * 0.35):int(w * 0.65)]
    lum = mid.mean(axis=2)
    sky = np.zeros((h, 3), np.float32)
    for y in range(h):
        row = mid[y][lum[y] < np.percentile(lum[y], 60)]
        sky[y] = np.median(row, 0) if len(row) else sky[y - 1]
    sky = cv2.GaussianBlur(sky.reshape(h, 1, 3), (1, 61), 0).reshape(h, 3)
    d = np.sqrt(((f - sky[:, None, :]) ** 2).sum(axis=2))
    a = np.clip((d - 22) / 40, 0, 1)
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))  # drop tiny stars
    return a


def save(arr_rgb, a, name, box=None):
    if box:
        x0, y0, x1, y1 = box
        arr_rgb, a = arr_rgb[y0:y1, x0:x1], a[y0:y1, x0:x1]
    ys, xs = np.where(a > 0.05)
    arr_rgb, a = arr_rgb[ys.min():ys.max() + 1, xs.min():xs.max() + 1], a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    p = os.path.join(OUT, name + '.png')
    Image.fromarray(np.dstack([arr_rgb, (a * 255).astype(np.uint8)]), 'RGBA').save(p)
    return p


def main():
    allp = []
    # crowns on black: keep the soft glow
    col, a = cut.from_black(np.array(Image.open(os.path.join(ROOT, 'PROPS1.png')).convert('RGB')))
    allp += cut.split(col, a, 'crown', 0.2, 25, 20000)

    # wedding props on flat grey
    rgb = np.array(Image.open(os.path.join(ROOT, 'props.png')).convert('RGB'))
    a = flat_bg_key(rgb)
    allp += cut.split(rgb, a, 'prop', 0.5, 5, 25000)

    # ballroom frame
    ref = np.array(Image.open(os.path.join(ROOT, 'download (1).png')).convert('RGB'))
    a = sky_key(ref)
    h, w = a.shape
    allp.append(save(ref, a, 'frame-top', (0, 0, w, 560)))
    allp.append(save(ref, a, 'pillar-left', (0, 400, 300, 1480)))
    allp.append(save(ref, a, 'pillar-right', (930, 500, w, 1600)))
    allp.append(save(ref, a, 'bush-left', (0, 1460, 420, h)))
    allp.append(save(ref, a, 'bush-right', (860, 1600, w, h)))

    T, cols = 200, 8
    rows = (len(allp) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * T, rows * (T + 16)), (14, 24, 64))
    d = ImageDraw.Draw(sheet)
    for i, p in enumerate(allp):
        im = Image.open(p); im.thumbnail((T - 6, T - 6))
        x, y = (i % cols) * T, (i // cols) * (T + 16)
        sheet.paste(im, (x + 3, y + 3), im); d.text((x + 3, y + T), os.path.basename(p)[:-4], fill=(255, 255, 255))
    sheet.save(os.path.join(ROOT, 'tools', 'pieces2.jpg'), quality=85)
    print(len(allp))


if __name__ == '__main__':
    main()
