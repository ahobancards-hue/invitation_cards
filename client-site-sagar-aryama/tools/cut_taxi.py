"""GrabCut the client taxi off its painted background.  python tools/cut_taxi.py client_images/taxi.png out.png"""
import cv2, numpy as np, sys
src, out = sys.argv[1], sys.argv[2]
img = cv2.imread(src)
H, W = img.shape[:2]
poly = np.array([(0,820),(0,700),(10,560),(60,520),(190,450),(240,410),(330,330),(420,250),(470,215),(680,175),(690,120),(775,120),(780,25),(960,25),(990,0),(1040,0),(1060,40),(1090,40),(1190,120),(1220,150),(1225,195),(1290,250),(1330,330),(1345,480),(1440,505),(1480,540),(1495,650),(1470,690),(1530,670),(1545,760),(1520,800),(1580,860),(1560,915),(1470,935),(1400,905),(1390,945),(1180,945),(1175,870),(800,870),(800,975),(495,975),(495,885),(320,885),(310,965),(75,965),(60,835)], np.int32)
mask = np.full((H, W), cv2.GC_BGD, np.uint8)
pr = np.zeros((H, W), np.uint8); cv2.fillPoly(pr, [poly], 255)
band = cv2.dilate(pr, np.ones((25, 25), np.uint8))
mask[band > 0] = cv2.GC_PR_BGD
mask[pr > 0] = cv2.GC_PR_FGD
core = cv2.erode(pr, np.ones((71, 71), np.uint8))
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
yellow = cv2.inRange(hsv, (18, 110, 140), (36, 255, 255))
mask[(core > 0)] = cv2.GC_FGD
mask[(yellow > 0) & (pr > 0)] = cv2.GC_FGD
hh, ss, vv = hsv[:,:,0], hsv[:,:,1], hsv[:,:,2]
low = np.zeros((H, W), bool); low[800:] = True
maroon = ((hh >= 165) | (hh <= 4)) & (ss > 110) & (vv < 140)
purple = (hh >= 120) & (hh < 165) & (ss > 30)
mask[low & (maroon | purple)] = cv2.GC_BGD
wm = np.zeros((H, W), np.uint8); cv2.fillPoly(wm, [np.array([(290,330),(388,330),(388,352),(360,428),(290,428)], np.int32)], 1); wedge = wm > 0
duo = ((hh >= 160) | (hh <= 8)) & (vv < 210) & (ss < 200)
mask[wedge & duo] = cv2.GC_BGD
bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
cv2.grabCut(img, mask, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
a = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
# keep largest blob, fill holes
n, lab, st, _ = cv2.connectedComponentsWithStats(a)
big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); a = np.where(lab == big, 255, 0).astype(np.uint8)
pad = cv2.copyMakeBorder(a, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
ff = pad.copy(); m2 = np.zeros((H + 4, W + 4), np.uint8)
cv2.floodFill(ff, m2, (0, 0), 128)
a[ff[1:-1, 1:-1] == 0] = 255  # enclosed holes (rust specks) back to car
a = cv2.GaussianBlur(a, (3, 3), 0)
rgba = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA); rgba[:, :, 3] = a
cv2.imwrite(out, rgba)
g = np.zeros_like(img); g[:] = (90, 200, 90)
al = a[:, :, None] / 255.0
cv2.imwrite(out.replace('.png', '_prev.jpg'), (img * al + g * (1 - al)).astype(np.uint8))
