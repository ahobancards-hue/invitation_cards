"""Render the hand-encoded Bijoy headings so they can be read back.  python tools/bijoy_test.py"""
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
f = ImageFont.truetype(os.path.join(ROOT, 'Rajon_Shoily.ttf'), 62)
L = ImageFont.truetype('arial.ttf', 22)
S = ['kyf weevn', 'kyf cwiYq', '¯^vMZg', 'ei I K‡b', 'mvZ cv‡K euvav', 'wPwV', 'Abyôvb', 'kyf jMœ',
     'kyf ‡eŠfvZ', 'wVKvbv', '‡`Lv n‡e', 'mv`i Avgš¿Y', 'Awbe©vY', '‡kªqmx', 'AuvPj Mv_v', 'bZzb msmvi']
im = Image.new('RGB', (1000, 8 * 100), 'white'); d = ImageDraw.Draw(im)
for i, s in enumerate(S):
    x, y = i % 2 * 500, i // 2 * 100
    d.text((x + 8, y + 40), str(i), font=L, fill='red'); d.text((x + 50, y + 8), s, font=f, fill='black')
im.save(os.path.join(ROOT, 'tools', 'bijoy.png'))
