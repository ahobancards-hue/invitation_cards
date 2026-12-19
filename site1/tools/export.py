"""Export chosen pieces into site/assets as web-sized webp, plus fonts, music and story crops.
Run after tools/cut.py:  python tools/export.py
"""
import os, shutil, glob
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'tools', 'pieces')
SITE = os.path.join(ROOT, 'site')
IMG = os.path.join(SITE, 'assets', 'img')
for d in ('img', 'fonts', 'audio'):
    os.makedirs(os.path.join(SITE, 'assets', d), exist_ok=True)

# name -> (piece, max side px)
PICK = {
    'calli-bodhuboron': ('cal_00', 900), 'calli-names': ('nam_00', 1100),
    'burst-small': ('bst_00', 700), 'burst-big': ('bst_01', 1000),
    'env-closed': ('env_02', 900), 'env-open': ('env_03', 900), 'seal-broken': ('env_05', 300),
    'scroll-rolled': ('env_00', 700), 'scroll-paper': ('env_01', 900), 'thread': ('env_04', 500),
    'vine-v1': ('brd_00', 900), 'vine-v2': ('brd_02', 900), 'vine-h': ('brd_01', 900),
    'vine-thin': ('brd_03', 900), 'divider': ('brd_04', 800), 'toran': ('brd_05', 1000),
    'palki': ('acc_00', 600), 'pankha': ('acc_01', 360), 'shankha': ('acc_02', 360),
    'shankha2': ('acc_03', 360), 'sign-reception': ('acc_07', 520), 'diya': ('acc_09', 300),
    'paan': ('acc_10', 360), 'kalash': ('acc_13', 320), 'thala': ('acc_14', 420), 'flower-strip': ('acc_15', 500),
    'couple-stand': ('cpl_00', 900), 'couple-sofa': ('cpl_01', 900), 'couple-sit': ('cpl_03', 1000),
    'couple-lift': ('cplx_1', 900), 'couple-hug': ('cplx_2', 900),
    'alp-mandala': ('alp_00', 900), 'alp-mandala2': ('alp_01', 700), 'alp-shankha': ('alp_02', 500),
    'alp-flower': ('alp_03', 400), 'alp-kalash': ('alp_04', 500), 'alp-feet': ('alp_05', 400),
    'alp-strip': ('alp_07', 1000),
    'lotus-white': ('wsp_06', 500),
    'wbunch': ('wbs_01', 700),
}
for i, k in enumerate(range(14, 20)):
    PICK[f'sprig{i}'] = (f'lvs_{k:02d}', 380)
for i, k in enumerate(range(20, 24)):
    PICK[f'curl{i}'] = (f'lvs_{k:02d}', 380)
for i, k in enumerate([1, 2, 8, 9, 15, 17, 21, 22, 24, 25, 27, 28]):
    PICK[f'flower{i}'] = (f'flw_{k:02d}', 380)
for i, k in enumerate(range(0, 30)):  # colourful petals, tiny flowers, leaves
    PICK[f'p{i}'] = (f'cpt_{k:02d}', 140)

for name, (piece, side) in PICK.items():
    im = Image.open(os.path.join(P, piece + '.png'))
    im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(IMG, name + '.webp'), 'WEBP', quality=84, method=6)

# full-frame backgrounds
for src, dst in (('download (1).png', 'bg-peacock'), ('download.png', 'bg-arch')):
    im = Image.open(os.path.join(ROOT, src)).convert('RGB')
    im.save(os.path.join(IMG, dst + '.webp'), 'WEBP', quality=80, method=6)

# story board photos cropped out of story.jpg (the collage carries another couple's names, so only photos are used)
st = Image.open(os.path.join(ROOT, 'story.jpg')).convert('RGB')
for i, box in enumerate([(147, 4, 431, 617), (472, 50, 906, 340), (474, 382, 844, 812), (147, 660, 434, 884)]):
    st.crop(box).save(os.path.join(IMG, f'story{i}.webp'), 'WEBP', quality=86, method=6)

# fonts (Unicode versions; Rajon Shoily is ANSI-encoded)
from fontTools.ttLib import TTFont
for src, dst in (('Kalpana UNICODE.ttf', 'kalpana'), ('Lipishree Unicode.ttf', 'lipishree'), ('Rajon_Shoily.ttf', 'rajon')):
    f = TTFont(os.path.join(ROOT, src))
    try:
        f.flavor = 'woff2'
        f.save(os.path.join(SITE, 'assets', 'fonts', dst + '.woff2'))
    except Exception as e:  # brotli missing -> plain ttf
        print('woff2 failed', e)
        shutil.copy(os.path.join(ROOT, src), os.path.join(SITE, 'assets', 'fonts', dst + '.ttf'))

mp3 = glob.glob(os.path.join(ROOT, '*.mp3'))[0]
shutil.copy(mp3, os.path.join(SITE, 'assets', 'audio', 'music.mp3'))
print('exported', len(PICK), 'pieces')
