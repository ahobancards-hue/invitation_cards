"""bride.png (couple on a cream + orange-sun background) -> transparent cutout.
python tools/cut_hero.py src out.png"""
import sys, numpy as np, cv2
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
rgb = np.array(Image.open(src).convert('RGB'))
H, W = rgb.shape[:2]
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
h, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)

mask = np.full((H, W), cv2.GC_PR_FGD, np.uint8)
cream = (s < 45) & (v > 240)
sun = (h >= 8) & (h <= 24) & (s > 160) & (v > 200)       # saturated orange disc + leaves (skin/saree are s<120)
pale = (h >= 14) & (h <= 30) & (s > 30) & (s < 80) & (v > 232)  # light rim of the sun disc (saree gold is s~90)
# only big smooth patches count: the saree's fine gold border has the same hue but breaks up under opening
big = lambda b: cv2.morphologyEx(b.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)) > 0
mask[big(cream) | big(sun) | big(pale)] = cv2.GC_BGD
# pink flowers + petals live outside the figures: bottom-left bouquet, right bouquet, loose petals
for x0, y0, x1, y1 in [(0, 0, W, 8), (0, H - 6, W, H), (0, 0, 8, H), (W - 8, 0, W, H),
                       (40, 960, 228, 1240), (0, 0, 120, 960), (W - 50, 0, W, H),
                       (985, 860, 1100, 1110)]:
    mask[y0:y1, x0:x1] = np.where(mask[y0:y1, x0:x1] == cv2.GC_PR_FGD, cv2.GC_BGD, mask[y0:y1, x0:x1])
# sure-figure cores (faces, suit, saree body) so the skin/gold tones are never dropped
for x0, y0, x1, y1 in [(325, 70, 405, 195), (625, 190, 705, 320), (615, 300, 705, 480),   # faces, bride neck+necklace
                       (260, 330, 460, 740), (240, 740, 300, 1250), (370, 740, 430, 1250),  # groom torso, legs
                       (225, 640, 265, 720), (560, 380, 600, 600), (335, 225, 412, 380),     # groom pocket hand, bride arm, white shirt
                       (590, 400, 840, 1300), (840, 1000, 960, 1330), (500, 760, 570, 800)]:  # saree, hem, joined hands
    mask[y0:y1, x0:x1] = cv2.GC_FGD

# pallu's right edge (read off the art): sure saree left of it, sure background right of it; GrabCut settles the band
edge = np.array([(775, 345), (803, 375), (812, 410), (842, 480), (885, 580), (895, 630), (915, 730), (935, 830),
                 (960, 930), (992, 1030), (1015, 1080), (1035, 1130)])
for dx, lab in ((-12, cv2.GC_FGD), (12, cv2.GC_BGD)):
    side = W if dx > 0 else edge[0][0] - 60
    poly = np.vstack([edge + (dx, 0), [(side, 1130), (side, 345)]])
    cv2.fillPoly(mask, [poly.astype(np.int32)], lab)
# after cores: the little flower between the groom's legs, the sun strip between his leg and the saree
mask[1135:1215, 314:344] = cv2.GC_BGD
cv2.fillPoly(mask, [np.array([(458, 800), (494, 800), (466, 1100)])], cv2.GC_BGD)

bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), mask, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
m = np.isin(mask, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
# beside the bride's shoulder nothing figure-coloured is sun-orange (jewellery is further left, the gold hem lower down)
orange = (h >= 8) & (h <= 26) & (s > 120) & (v > 190)
m[:800, 790:][orange[:800, 790:]] = 0
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))

# keep the one big figure blob, fill holes, soften the edge a touch
n, lab, st, _ = cv2.connectedComponentsWithStats(m)
m = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
# fill only small pin-holes; the big gap between the two arms above the joined hands is real background
n, lab, st, _ = cv2.connectedComponentsWithStats(1 - m)
m = m | np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] < 1500]).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
a = cv2.GaussianBlur(m.astype(np.float32) * 255, (3, 3), 0).astype(np.uint8)
Image.fromarray(np.dstack([rgb, a])).save(out)
print('cut', out)
