"""Sudipto & Shreyasi art -> site/assets/img/*.webp   python tools/client_assets.py"""
import os, subprocess, sys, tempfile, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
CI = os.path.join(ROOT, 'client_images'); IMG = os.path.join(ROOT, 'site', 'assets', 'img')
save = lambda im, n, q=86: im.save(os.path.join(IMG, n + '.webp'), 'WEBP', quality=q, method=6)

def trim(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())

def fit_h(im, h):
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)

# taxi: GrabCut cutout, same 1100px box as the template taxi
tmp = os.path.join(tempfile.gettempdir(), 'taxi_cut.png')
subprocess.run([sys.executable, os.path.join(HERE, 'cut_taxi.py'), os.path.join(CI, 'taxi.png'), tmp], check=True)
t = trim(Image.open(tmp)); t.thumbnail((1100, 1100), Image.LANCZOS); save(t, 'taxi')

# bor-kone: 6 poses on one sheet; strip the thin cell frame lines, keep the figure
sheet = np.array(Image.open(os.path.join(CI, 'borkone-part.png')).convert('RGBA'))
# erase the thin cell-frame lines: long runs in one direction that are <7px thick in the other
v = (sheet[:, :, 3] > 6).astype(np.uint8)
op = lambda k: cv2.morphologyEx(v, cv2.MORPH_OPEN, np.ones(k, np.uint8))
lines = (op((1, 41)) & (1 - op((7, 1)))) | (op((41, 1)) & (1 - op((1, 7))))
lines = cv2.dilate(lines, np.ones((5, 5), np.uint8))
# the frame is a full grid: clear whole rows/columns where a long line runs (also where it crosses hair)
for r in np.where(lines.sum(1) > 300)[0]: lines[max(r - 2, 0):r + 3, :] = 1
for c in np.where(lines.sum(0) > 300)[0]: lines[:, max(c - 2, 0):c + 3] = 1
sheet[:, :, 3] = np.where(lines > 0, 0, sheet[:, :, 3])
sheet[:, :, 3] = np.where(sheet[:, :, 3] < 12, 0, sheet[:, :, 3])  # faint haze left around the frame
m = (sheet[:, :, 3] > 20).astype(np.uint8)
body = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(body)
blobs = sorted([i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 20000],
               key=lambda i: (st[i, cv2.CC_STAT_TOP] > sheet.shape[0] / 2, st[i, cv2.CC_STAT_LEFT]))
HEIGHTS = [497, 494, 510, 509, 500, 500]  # template pose0-3 heights; 4,5 match
for k, i in enumerate(blobs):
    keep = cv2.dilate((lab == i).astype(np.uint8), np.ones((5, 5), np.uint8))
    px = sheet.copy(); px[:, :, 3] = px[:, :, 3] * keep
    # drop leftover specks (frame-line bits above the heads) that aren't joined to the figure
    nn, ll, ss, _ = cv2.connectedComponentsWithStats((px[:, :, 3] > 0).astype(np.uint8))
    big = ss[1:, cv2.CC_STAT_AREA].max()
    px[:, :, 3] = np.where(np.isin(ll, [j for j in range(1, nn) if ss[j, cv2.CC_STAT_AREA] > big * 0.02]), px[:, :, 3], 0)
    if k == 4: save(fit_h(trim(Image.fromarray(px)), HEIGHTS[k]), 'twirl')  # old sheet now only feeds the bodhuboron twirl
print('twirl ok')

# bor-kone: new_couple_image.png = 5 poses in a row on clean transparency
sheet = np.array(Image.open(os.path.join(CI, 'new_couple_image.png')).convert('RGBA'))
n, lab, st, _ = cv2.connectedComponentsWithStats((sheet[:, :, 3] > 120).astype(np.uint8))
ids = sorted([i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 20000], key=lambda i: st[i, cv2.CC_STAT_LEFT])
assert len(ids) == 5, len(ids)
for k, i in enumerate(ids):
    px = sheet.copy()
    px[:, :, 3] = px[:, :, 3] * cv2.dilate((lab == i).astype(np.uint8), np.ones((5, 5), np.uint8))
    px[:, :, 3] = np.where(px[:, :, 3] < 20, 0, px[:, :, 3])  # faint edge haze
    nn, ll, ss, _ = cv2.connectedComponentsWithStats((px[:, :, 3] > 0).astype(np.uint8))  # drop neighbour's edge bits
    px[:, :, 3] = np.where(ll == 1 + np.argmax(ss[1:, cv2.CC_STAT_AREA]), px[:, :, 3], 0)
    save(fit_h(trim(Image.fromarray(px)), 500), f'pose{k}')
p5 = os.path.join(IMG, 'pose5.webp')
if os.path.exists(p5): os.remove(p5)
print('poses 5')

# (hero went back to the taxi; tools/cut_hero.py still cuts bride.png if it's wanted again)

# book cover: logo on a cream medallion in the middle of the gold frame (left of the kouto clasp)
from PIL import ImageDraw, ImageFilter
cov = Image.open(os.path.join(CI, 'cover-base.webp')).convert('RGBA')
S = 4; D = 262; cx, cy = 330, 430                      # medallion diameter / centre in cover px (cover is 702x900)
big = Image.new('RGBA', (D * S, D * S), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
for r in range(D * S // 2, 0, -2):                      # cream radial fill
    t = r / (D * S / 2); c = tuple(round(a + (b - a) * t) for a, b in zip((255, 248, 232), (240, 214, 168)))
    d.ellipse((D * S / 2 - r, D * S / 2 - r, D * S / 2 + r, D * S / 2 + r), fill=c + (255,))
d.ellipse((2 * S, 2 * S, (D - 2) * S, (D - 2) * S), outline=(214, 160, 52, 255), width=7 * S)   # gold rim
d.ellipse((13 * S, 13 * S, (D - 13) * S, (D - 13) * S), outline=(196, 138, 36, 255), width=2 * S)  # inner line
med = big.resize((D, D), Image.LANCZOS)
logo = trim(Image.open(os.path.join(CI, 'logo.png')).convert('RGBA')); logo.thumbnail((round(D * .84), round(D * .84)), Image.LANCZOS)
med.alpha_composite(logo, ((D - logo.width) // 2, (D - logo.height) // 2))
sh = Image.new('RGBA', cov.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse((cx - D / 2 + 3, cy - D / 2 + 6, cx + D / 2 + 3, cy + D / 2 + 6), fill=(40, 0, 0, 120))
cov.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6))); cov.alpha_composite(med, (cx - D // 2, cy - D // 2))
save(cov, 'cover', 88)
print('cover ok')

# bodhuboron couple + closing family
b = trim(Image.open(os.path.join(CI, '56868784-a418-480d-b7bf-182e411ef1ba.png')).convert('RGBA'))
save(fit_h(b, 640), 'bodhu')
fam = os.path.join(tempfile.gettempdir(), 'family_cut.png')  # footer.png has a cream/sun background
subprocess.run([sys.executable, os.path.join(HERE, 'cut_family.py'), os.path.join(CI, 'footer.png'), fam], check=True)
f = trim(Image.open(fam)); f.thumbnail((1006, 1006), Image.LANCZOS); save(f, 'family', 76)

# story photos -> postcards (story.png has a studio logo in the top band)
STORIES = ['story-1', 'story', 'story2', 'story3', 'story4', 'story5', 'story6']
for k, s in enumerate(STORIES):
    im = Image.open(os.path.join(CI, s + '.png')).convert('RGB')
    if s == 'story': im = im.crop((0, int(im.height * 0.09), im.width, im.height))
    big = im.copy(); big.thumbnail((900, 900), Image.LANCZOS); save(big, f'story{k}', 74)
    small = im.copy(); small.thumbnail((460, 575), Image.LANCZOS); save(small, f'story{k}-sm', 72)

# English taxi (same painting, "Happy Wedding" banner)
subprocess.run([sys.executable, os.path.join(HERE, 'cut_taxi.py'), os.path.join(CI, 'wedding-eng.png'), tmp], check=True)
t = trim(Image.open(tmp)); t.thumbnail((1100, 1100), Image.LANCZOS); save(t, 'taxi-en')

# ticket props: each sheet is clean RGBA, one object per blob (join=dilate so loose bits stay with their prop)
def blobs(path, join=25):
    px = np.array(Image.open(path).convert('RGBA'))
    m = cv2.dilate((px[:, :, 3] > 30).astype(np.uint8), np.ones((join, join), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    ids = sorted([i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 20000],
                 key=lambda i: (st[i, cv2.CC_STAT_TOP] > px.shape[0] * 0.45, st[i, cv2.CC_STAT_LEFT]))
    out = []
    for i in ids:
        one = px.copy(); one[:, :, 3] = one[:, :, 3] * (lab == i); out.append(trim(Image.fromarray(one)))
    return out
for name, im in zip(['thali', 'haldi', 'alta', 'kouto', 'rings'], blobs(os.path.join(CI, 'props.png'), join=5)):
    im.thumbnail((280, 280), Image.LANCZOS); save(im, 'prop-' + name, 82)
for name, im in zip(['wedding'], blobs(os.path.join(CI, 'wedding props.png'), join=9)):
    im.thumbnail((280, 280), Image.LANCZOS); save(im, 'prop-' + name, 82)

print('done')
