# Crop + gently correct the client photos in ../client_details into assets/ (run from src/).
from PIL import Image, ImageOps, ImageEnhance
SRC = '../client_details/'

def fix(im):  # light auto-levels, a touch more colour and crispness
    im = ImageOps.autocontrast(im, cutoff=0.4, preserve_tone=True)
    im = ImageEnhance.Color(im).enhance(1.06)
    im = ImageEnhance.Brightness(im).enhance(1.02)
    return ImageEnhance.Sharpness(im).enhance(1.15)

def photo(name, box, out, width, large=0):
    im = Image.open(SRC + name).convert('RGB').crop(box)
    im = fix(im)
    if large:  # tap-to-enlarge copy, only fetched when a guest opens the photo
        lg = im.resize((large, round(large * im.height / im.width)), Image.LANCZOS)
        lg.save('assets/' + out.replace('.webp', '-lg.webp'), 'WEBP', quality=84, method=6)
    im = im.resize((width, round(width * im.height / im.width)), Image.LANCZOS)
    im.save('assets/' + out, 'WEBP', quality=82, method=6)
    print(out, im.size)

def cutout(name, out, width, pad=0):  # transparent art: trim to content, keep alpha
    im = Image.open(SRC + name).convert('RGBA')
    l, t, r, b = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    im = im.crop((max(l - pad, 0), max(t - pad, 0), min(r + pad, im.width), min(b + pad, im.height)))
    rgb = fix(im.convert('RGB')); rgb.putalpha(im.getchannel('A')); im = rgb
    im = im.resize((width, round(width * im.height / im.width)), Image.LANCZOS)
    im.save('assets/' + out, 'WEBP', quality=85, method=6)
    print(out, im.size)

photo('bride.png',   (0, 20, 964, 1196),     'bride.webp', 560)    # portrait .82
photo('groom.png',   (0, 30, 896, 1123),     'groom.webp', 560)
photo('invi-1.png',  (0, 140, 1086, 1374),   'invite-1.webp', 520) # polaroid .88
photo('invi-2.png',  (0, 190, 1086, 1424),   'invite-2.webp', 520)
photo('story1.jpeg', (60, 225, 1160, 1600),  'moment-1.webp', 520, large=1100) # gallery 4:5
photo('story2.jpeg', (20, 100, 1020, 1350),  'moment-2.webp', 520, large=1100)
photo('story3.jpeg', (86, 470, 2986, 4095),  'moment-3.webp', 520, large=1100)
photo('family.jpeg', (180, 0, 5513, 4000),   'moment-4.webp', 760, large=1600) # family 4:3
cutout('haldi.png',  'ev-haldi.webp', 560, pad=6)
cutout('footer.png', 'couple-footer.webp', 650)
