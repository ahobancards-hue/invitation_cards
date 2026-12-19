"""Pick pieces -> site/assets (webp), copy fonts / music / GSAP.  python tools/export.py"""
import os, shutil, glob
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'tools', 'pieces')
SITE = os.path.join(ROOT, 'site')
IMG = os.path.join(SITE, 'assets', 'img')
for d in ('img', 'fonts', 'audio', 'vendor'):
    os.makedirs(os.path.join(SITE, 'assets', d), exist_ok=True)

PICK = {
    'moon': ('mon_00', 700),
    'lantern-unlit': ('unl_00', 520), 'lantern-lit': ('lit_00', 520),
    'alp-mandala': ('alp_00', 900), 'alp-mandala2': ('alp_01', 600),
    'alp-corner': ('alp_02', 420), 'alp-corner2': ('alp_03', 420),
    'alp-divider': ('alp_05', 700), 'alp-lotus': ('alp_06', 500),
    'cloud1': ('cld_00', 900), 'cloud2': ('cld_01', 900), 'mist1': ('cld_02', 1400), 'mist2': ('cld_03', 1400),
    'sil-hold': ('sil_00', 600), 'sil-release': ('sil_01', 600), 'sil-sit': ('sil_03', 700), 'sil-walk': ('sil_04', 600),
    'sky-far': ('sky_00', 2000), 'sky-mid': ('sky_01', 2000), 'sky-near': ('sky_02', 2000),
}
for i in range(7):
    PICK[f'pose{i}'] = (f'pos_{i:02d}', 640)
for i in range(8):
    PICK[f'lan{i}'] = (f'lit_{i:02d}', 200)          # small flying lanterns
phases = ['mon_02', 'mon_03', 'mon_04', 'mon_05', 'mon_06', 'mon_10', 'mon_11', 'mon_12']
for i, ph in enumerate(phases):
    PICK[f'phase{i}'] = (ph, 220)
for i, k in enumerate(range(33, 43)):
    PICK[f'shiuli{i}'] = (f'ffy_{k:02d}', 120)
for i, k in enumerate(range(0, 12)):
    PICK[f'fly{i}'] = (f'ffy_{k:02d}', 90)

for name, (piece, side) in PICK.items():
    im = Image.open(os.path.join(P, piece + '.png'))
    im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(IMG, name + '.webp'), 'WEBP', quality=84, method=6)

# family portrait (hero) and the lantern painting (closing): keep their alpha
for src, dst, side in (('42e636b6-acb5-4bf0-ae94-200da6c8b448.png', 'family', 1400),
                       ('a54efa94-5628-448c-872b-2fc9bd43349e.png', 'couple-lantern', 1400)):
    im = Image.open(os.path.join(ROOT, src)).convert('RGBA')
    im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(IMG, dst + '.webp'), 'WEBP', quality=86, method=6)

S1 = os.path.join(os.path.dirname(ROOT), 'site1', 'site', 'assets')
for f in ('kalpana.woff2', 'lipishree.woff2', 'rajon.woff2'):
    shutil.copy(os.path.join(S1, 'fonts', f), os.path.join(SITE, 'assets', 'fonts', f))
for f in ('gsap.min.js', 'ScrollTrigger.min.js'):
    shutil.copy(os.path.join(S1, 'vendor', f), os.path.join(SITE, 'assets', 'vendor', f))
shutil.copy(glob.glob(os.path.join(ROOT, '*.mp3'))[0], os.path.join(SITE, 'assets', 'audio', 'music.mp3'))
print('exported', len(PICK) + 2)
