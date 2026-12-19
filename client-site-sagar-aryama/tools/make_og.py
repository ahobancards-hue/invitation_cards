"""Share card 1200x630 (og:image): the couple's photo (both faces) + names and both dates.
python tools/make_og.py -> site/assets/img/og.jpg"""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
W, H, PW = 1200, 630, 690  # PW = photo panel width

# story.png: hug at Howrah Bridge; crop keeps both faces centred and drops the studio logo (top-left)
ph = Image.open(os.path.join(ROOT, 'client_images', 'story.png')).convert('RGB')
ph.paste(ph.crop((250, 20, 470, 125)), (30, 20))  # cover the studio logo with the plain sky beside it
cw = 1000; ch = round(cw * H / PW)
ph = ph.crop((122, 92, 122 + cw, 92 + ch)).resize((PW, H), Image.LANCZOS)

grad = np.linspace(0, 1, W)[None, :, None]
og = Image.fromarray((np.array([[[143, 15, 31]]]) * (1 - grad) + np.array([[[70, 6, 14]]]) * grad).repeat(H, 0).astype(np.uint8))
# photo fades into the red over its last 140px
fade = np.clip((PW - np.arange(PW)) / 140, 0, 1)[None, :].repeat(H, 0)
og.paste(ph, (0, 0), Image.fromarray((fade * 255).astype(np.uint8)))

d = ImageDraw.Draw(og); F = r'C:\Windows\Fonts'
gold, cream, cx = (244, 190, 74), (255, 236, 205), 935
def ctext(y, s, font, fill):
    d.text((cx - d.textlength(s, font=font) / 2, y), s, font=font, fill=fill)
ctext(78, 'You are invited to the wedding of', ImageFont.truetype(F + r'\georgiai.ttf', 26), cream)
ctext(118, 'Sudipto', ImageFont.truetype(F + r'\Gabriola.ttf', 112), gold)
ctext(232, '&', ImageFont.truetype(F + r'\Gabriola.ttf', 60), cream)
ctext(288, 'Shreyasi', ImageFont.truetype(F + r'\Gabriola.ttf', 112), gold)
d.line((cx - 180, 440, cx + 180, 440), fill=gold, width=2)
ctext(458, 'Wedding · Thu, 11 Feb 2027', ImageFont.truetype(F + r'\georgia.ttf', 28), cream)
ctext(502, 'Reception · Sun, 14 Feb 2027', ImageFont.truetype(F + r'\georgia.ttf', 28), cream)
ctext(554, 'Nadia  ·  Kolkata', ImageFont.truetype(F + r'\georgiai.ttf', 23), gold)
og.save(os.path.join(ROOT, 'site', 'assets', 'img', 'og-couple.jpg'), quality=86, optimize=True, progressive=True)
print('og ok')
