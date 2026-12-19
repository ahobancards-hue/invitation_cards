"""Export pieces -> site/assets (webp) + fonts, vendor, petals, song.  python tools/export_s3.py"""
import os, glob, shutil
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SITE = os.path.join(ROOT, 'site'); IMG = os.path.join(SITE, 'assets', 'img')
S1 = os.path.join(os.path.dirname(ROOT), 'site1', 'site', 'assets')
for d in ('img', 'fonts', 'audio', 'vendor'): os.makedirs(os.path.join(SITE, 'assets', d), exist_ok=True)
P = lambda n: os.path.join(HERE, 'pieces', n + '.png')

PICK = {
    'corner-a': ('alp_00', 420), 'corner-b': ('alp_02', 420), 'corner-c': ('alp_06', 420), 'corner-d': ('alp_08', 420),
    'border1': ('alp_01', 1250), 'border2': ('alp_03', 1250), 'border3': ('alp_04', 1250), 'border4': ('alp_05', 1250),
    'div1': ('alp_07', 770), 'div2': ('alp_09', 600),
    'pose0': ('pose_00', 640), 'pose1': ('pose_01', 640), 'pose2': ('pose_02', 640), 'pose3': ('pose_03', 640),
    'topor': ('prop_00', 360), 'mukut': ('prop_01', 360), 'kouto': ('prop_02', 300), 'shankha': ('prop_03', 300),
    'paan': ('prop_04', 360), 'garland': ('prop_05', 320), 'alta': ('prop_06', 320), 'tikli': ('prop_07', 160),
    'nath': ('prop_08', 320), 'sandesh': ('prop_09', 360),
    'stall': ('col_00', 760), 'spines': ('col_01', 700), 'envelope': ('col_02', 640),
    'cover': ('cover_00', 900), 'far': ('far_00', 2000), 'trees': ('trees_00', 2000), 'river': ('river_00', 2000),
    'taxi': ('taxi_00', 1100), 'tram': ('tram_00', 1300), 'victoria': ('vic_00', 1400),
}
for name, (piece, side) in PICK.items():
    im = Image.open(P(piece)); im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(IMG, name + '.webp'), 'WEBP', quality=86, method=6)

def full(prefix, name, side, alpha=False):
    f = glob.glob(os.path.join(ROOT, prefix + '*'))[0]
    im = Image.open(f).convert('RGBA' if alpha else 'RGB'); im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(IMG, name + '.webp'), 'WEBP', quality=84, method=6)

full('1e0e3b16', 'howrah', 1700)        # blended edges, no key
full('9d599833', 'dakshineswar', 1700)
full('672045f9', 'sky', 1100)
full('76bfb25c', 'alp-red', 900)

for f in ('kalpana.woff2', 'lipishree.woff2', 'rajon.woff2'):
    shutil.copy(os.path.join(S1, 'fonts', f), os.path.join(SITE, 'assets', 'fonts', f))
for f in ('gsap.min.js', 'ScrollTrigger.min.js'):
    shutil.copy(os.path.join(S1, 'vendor', f), os.path.join(SITE, 'assets', 'vendor', f))
for f in glob.glob(os.path.join(S1, 'img', 'p[0-9]*.webp')) + glob.glob(os.path.join(S1, 'img', 'flower[0-9]*.webp')):
    shutil.copy(f, IMG)
shutil.copy(os.path.join(S1, 'audio', 'music.mp3'), os.path.join(SITE, 'assets', 'audio', 'music.mp3'))
print('ok', len(PICK) + 5)
