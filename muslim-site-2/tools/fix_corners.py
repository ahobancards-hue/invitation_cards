"""Fix: right corner flew in from the middle (flipped image + top-left GSAP origin) and the heading
ornaments were frozen at random angles (continuous spin).  python tools/fix_corners.py"""
import os
from PIL import Image, ImageOps

SITE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site')
J = lambda *p: os.path.join(SITE, *p)

# 0) a pre-mirrored corner, so no CSS/GSAP flip is needed at all
im = Image.open(J('assets', 'img', 'corner-tl.webp'))
ImageOps.mirror(im).save(J('assets', 'img', 'corner-tr.webp'), 'WEBP', quality=86, method=6)

def edit(path, pairs):
    s = open(path, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, 'missing in %s: %s' % (os.path.basename(path), a[:70])
        s = s.replace(a, b)
    open(path, 'w', encoding='utf-8').write(s)

edit(J('index.html'), [('<img class="corner tr" src="assets/img/corner-tl.webp"', '<img class="corner tr" src="assets/img/corner-tr.webp"')])

edit(J('js', 'main.js'), [
    ("      .from('#intro .corner', { opacity: 0, scale: 0.6, transformOrigin: 'top left', duration: 1.3, ease: 'power2.out' }, 0.2)",
     "      .from('#intro .corner', { opacity: 0, x: (i) => (i ? 50 : -50), y: -30, duration: 1.3, ease: 'power2.out' }, 0.2)"),
    ("      .from('#hero .corner', { opacity: 0, scale: 0.6, transformOrigin: 'top left', duration: 1.3, ease: 'power2.out' }, 0)",
     "      .from('#hero .corner', { opacity: 0, x: (i) => (i ? 50 : -50), y: -30, duration: 1.3, ease: 'power2.out' }, 0)"),
])

edit(J('js', 'fx.js'), [
    ("    $$('.head-orn').forEach(o => gsap.from(o, { rotation: -180, scale: 0.3, duration: 1.4, ease: 'back.out(1.6)', scrollTrigger: { trigger: o, start: 'top 90%' } }));\n", ""),
])

edit(J('css', 'style.css'), [
    (".corner.tr{right:10px;transform:scaleX(-1)}", ".corner.tr{right:10px}"),
    (".head-orn{animation:turn 24s linear infinite}\n@keyframes turn{to{rotate:360deg}}",
     ".head-orn{animation:orn-glow 4s ease-in-out infinite}\n@keyframes orn-glow{0%,100%{filter:drop-shadow(0 0 4px rgba(230,194,113,.25))}50%{filter:drop-shadow(0 0 12px rgba(230,194,113,.7))}}"),
    ("  .head-orn{animation-duration:48s}", "  .head-orn{animation-duration:8s}"),
])
print('fixed')
