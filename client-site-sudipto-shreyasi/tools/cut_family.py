"""footer.png (family of four on a baked-in grey/white checkerboard) -> transparent cutout.
python tools/cut_family.py src out.png"""
import sys, numpy as np, cv2
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
rgb = np.array(Image.open(src).convert('RGB'))
H, W = rgb.shape[:2]
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
s, v = hsv[..., 1].astype(int), hsv[..., 2].astype(int)

# checkerboard = neutral light pixels; only the part connected to the border is background
# (the groom's white shirt and the mother's pearls are enclosed by the figures, so they stay)
chk = ((s < 28) & (v > 195)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(chk, connectivity=4)
edge = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])
bg = np.isin(lab, edge[edge > 0])
m = (~bg).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))

n, lab, st, _ = cv2.connectedComponentsWithStats(m)
m = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)    # drops the watermark specks
n, lab, st, _ = cv2.connectedComponentsWithStats(1 - m)                   # fill pin-holes only
m = m | np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] < 400]).astype(np.uint8)
m = cv2.erode(m, np.ones((5, 5), np.uint8))  # trim the light anti-alias halo left from the checkerboard
a = cv2.GaussianBlur(m.astype(np.float32) * 255, (3, 3), 0).astype(np.uint8)
Image.fromarray(np.dstack([rgb, a])).save(out)
print('cut', out)
