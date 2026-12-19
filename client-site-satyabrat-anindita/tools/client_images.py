"""Client photos -> optimised site images in assets/img/. Run: python tools/client_images.py
Cutouts: trimmed to content, sized ~2x their on-screen size, WebP with alpha.
Story photos: cropped onto the couple (4:5), gently lifted, WebP.
"""
import os
from PIL import Image, ImageOps, ImageEnhance, ImageFilter

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(R, 'client_image'), os.path.join(R, 'assets', 'img')

# source file -> (output name, 'h' or 'w', pixels)
CUTOUTS = {
    'hero-back.png':        ('c-hero', 'h', 900),   # shown faded, so it can be lighter
    'bride-groompart.png':  ('c-couple', 'h', 820),
    'save-the-date.png':    ('c-date', 'w', 720),
    'after-letter (2).png': ('c-letter', 'w', 600),
    'after-location.png':   ('c-venue', 'w', 560),
    'footer buttom.png':    ('c-closing', 'h', 840),
    'haldi_new.png':        ('c-haldi', 'h', 600),
    'asirbad.png':          ('c-ashirvad', 'h', 600),
    'wedding.png':          ('c-wedding', 'h', 600),
}
# story file -> (output name, crop box x0, y0, x1, y1 in the 960x1280 original; all 4:5)
STORIES = {
    'story1.jpeg': ('moment-1', 60, 100, 900, 1150),
    'story2.jpeg': ('moment-2', 110, 230, 870, 1180),
    'story3.jpeg': ('moment-3', 80, 180, 880, 1180),
    'story4.jpeg': ('moment-4', 120, 470, 680, 1170),   # couple is far away: zoom in most
}


def fit(im, side, px):
    w, h = im.size
    s = px / (h if side == 'h' else w)
    return im.resize((round(w * s), round(h * s)), Image.LANCZOS) if s < 1 else im


def save(im, name, **kw):
    p = os.path.join(OUT, name + '.webp')
    im.save(p, 'WEBP', method=6, **kw)
    print(f'{name:12s} {im.size[0]}x{im.size[1]}  {os.path.getsize(p) // 1024} KB')


for src, (name, side, px) in CUTOUTS.items():
    im = Image.open(os.path.join(SRC, src)).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    save(fit(im, side, px), name, quality=80, alpha_quality=88)

for src, (name, *box) in STORIES.items():
    im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, src))).convert('RGB').crop(box)
    assert abs(im.width / im.height - 0.8) < 0.01, (src, im.size)
    im = im.resize((640, 800), Image.LANCZOS)
    # soft, airy look: brighter, slightly *less* contrast, gentle colour, light sharpen
    im = ImageEnhance.Brightness(im).enhance(1.10)
    im = ImageEnhance.Contrast(im).enhance(0.92)
    im = ImageEnhance.Color(im).enhance(1.04)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=45, threshold=3))
    save(im, name, quality=80)

# link-preview image (WhatsApp / social): the close-up portrait on the site's pearl tone, 1200x630 JPEG
c = Image.open(os.path.join(SRC, 'c328be3f-8b77-4847-b576-9379967bf7fc.png')).convert('RGBA')
c = c.crop(c.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
c = fit(c, 'h', 630)
bg = Image.new('RGB', (1200, 630), (247, 236, 233))
bg.paste(c, ((1200 - c.width) // 2, 630 - c.height), c)
bg.save(os.path.join(OUT, 'og-couple.jpg'), quality=82, optimize=True, progressive=True)
print('og-couple    1200x630', os.path.getsize(os.path.join(OUT, 'og-couple.jpg')) // 1024, 'KB')
