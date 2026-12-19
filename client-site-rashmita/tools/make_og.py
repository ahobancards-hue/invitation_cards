"""Share preview (1200x630) from the payesh-eating photo.  python tools/make_og.py -> site/assets/img/og.jpg
Text is Bijoy-encoded for the Rajon font, so it draws correctly without a Bengali shaping engine."""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'site', 'assets', 'img')
W, H = 1200, 630

# sky gradient like the site
bg = Image.new('RGB', (W, H))
d = ImageDraw.Draw(bg)
for y in range(H):
    t = y / H
    d.line([(0, y), (W, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip((191, 233, 255), (142, 209, 245))))
# soft sun glow behind the baby
glow = Image.new('L', (W, H), 0)
ImageDraw.Draw(glow).ellipse((700, 40, 1180, 520), fill=150)
bg.paste((255, 246, 207), (0, 0), glow.filter(ImageFilter.GaussianBlur(60)))

cut = Image.open(os.path.join(IMG, 'baby-eat.webp'))  # already keyed; reuse its alpha shape
cut = cut.resize((round(cut.width * 600 / cut.height), 600), Image.LANCZOS)
bg.paste(cut, (W - cut.width - 70, H - cut.height), cut)

rj = os.path.join(ROOT, 'tools', 'Rajon_Shoily.ttf')
d = ImageDraw.Draw(bg)


def text(xy, s, size, fill, stroke=8):
    d.text(xy, s, font=ImageFont.truetype(rj, size), fill=fill, stroke_width=stroke, stroke_fill='white', anchor='mm')


cx = 380
text((cx, 120), 'kyf AbœcÖvkb', 58, (37, 52, 95), 6)   # শুভ অন্নপ্রাশন
text((cx, 255), 'cyKyi gy‡L fvZ', 128, (214, 40, 57), 10)  # পুকুর মুখে ভাত
text((cx, 400), '27‡k wW‡m¤^i 2026', 64, (37, 52, 95), 6)  # ২৭শে ডিসেম্বর ২০২৬
pill = (cx - 210, 455, cx + 210, 535)
d.rounded_rectangle(pill, 40, fill=(255, 107, 107))
text((cx, 492), 'iweevi, mÜ¨v 7Uv', 52, 'white', 0)  # রবিবার, সন্ধ্যা ৭টা

bg.save(os.path.join(IMG, 'og.jpg'), quality=84, optimize=True, progressive=True)
print(os.path.getsize(os.path.join(IMG, 'og.jpg')) // 1024, 'KB')
