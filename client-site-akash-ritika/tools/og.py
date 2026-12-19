"""Build the 1200x630 link-preview image.  python tools/og.py  -> site/assets/img/og.jpg"""
import io, os
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'site', 'assets', 'img')
W, H = 1200, 630
im = lambda n: Image.open(os.path.join(IMG, n)).convert('RGBA')

def rajon(size):  # Bijoy-encoded font: renders without complex shaping
    f = TTFont(os.path.join(ROOT, 'site', 'assets', 'fonts', 'rajon.woff2')); f.flavor = None
    b = io.BytesIO(); f.save(b); b.seek(0)
    return ImageFont.truetype(b, size)

GOLD, IVORY = (240, 207, 126), (255, 244, 222)
c = Image.new('RGBA', (W, H))
silk = im('silk.webp').resize((150, 150))
for x in range(0, W, 150):
    for y in range(0, H, 150):
        c.paste(silk, (x, y))
# soft glow behind the couple and the text
glow = Image.new('L', (W, H), 0); g = ImageDraw.Draw(glow)
g.ellipse((60, 40, 560, 600), fill=120); g.ellipse((560, 120, 1160, 520), fill=60)
c = Image.composite(Image.new('RGBA', (W, H), (160, 40, 50, 255)), c, glow.filter(ImageFilter.GaussianBlur(90)))

# woven bands top and bottom with a gold rule
band = im('band0.webp'); band = band.resize((round(band.width * 44 / band.height), 44))
for y in (0, H - 44):
    for x in range(0, W, band.width):
        c.paste(band, (x, y))
d = ImageDraw.Draw(c)
for y in (44, H - 47):
    d.rectangle((0, y, W, y + 2), fill=GOLD)

# couple on an ivory medallion ringed by the gold alpona
cx, cy, r = 310, 330, 225
alp = im('alp-round.webp').resize((2 * r + 70, 2 * r + 70))
c.alpha_composite(alp, (cx - r - 35, cy - r - 35))
disc = Image.new('RGBA', (2 * r, 2 * r)); dd = ImageDraw.Draw(disc)
dd.ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=(250, 236, 205, 255))
couple = im('rec0.webp'); couple.thumbnail((2 * r, 2 * r - 20), Image.LANCZOS)
disc.alpha_composite(couple, ((2 * r - couple.width) // 2, 2 * r - couple.height))
mask = Image.new('L', disc.size, 0); ImageDraw.Draw(mask).ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=255)
disc.putalpha(mask)
c.alpha_composite(disc, (cx - r, cy - r))
d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=GOLD, width=5)
d.ellipse((cx - r - 9, cy - r - 9, cx + r + 9, cy + r + 9), outline=(110, 15, 31), width=4)

# text column
tx = 860
def center(text, font, y, fill, shadow=True):
    w = d.textlength(text, font=font)
    if shadow:
        d.text((tx - w / 2 + 2, y + 3), text, font=font, fill=(40, 0, 6))
    d.text((tx - w / 2, y), text, font=font, fill=fill)

center('kyf ‡eŠfvZ', rajon(92), 96, GOLD)                       # শুভ বৌভাত
center('Wedding Reception', ImageFont.truetype('georgiai.ttf', 27), 222, IVORY)
center('Akash & Ritika', ImageFont.truetype('Gabriola.ttf', 96), 254, IVORY)
div = im('alp-div2.webp'); div.thumbnail((330, 60))
c.alpha_composite(div, (tx - div.width // 2, 364))
center('Wednesday · 17 March 2027 · 6 PM', ImageFont.truetype('georgia.ttf', 28), 430, GOLD)
center('Prafullanagar Auditorium, Habra', ImageFont.truetype('georgiai.ttf', 25), 478, IVORY)

out = os.path.join(IMG, 'og.jpg')
c.convert('RGB').save(out, 'JPEG', quality=88, optimize=True, progressive=True)
print(out, os.path.getsize(out) // 1024, 'KB')
