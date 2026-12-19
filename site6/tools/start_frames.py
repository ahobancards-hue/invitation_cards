"""Start frames for image-to-video: each pose on the page colour, 1280x720, plus the art box for tools/vid.py."""
import json
from PIL import Image

BG = (0xfb, 0xf6, 0xf0)  # --bg in src/css/style.css, so the video needs no transparency
W, H = 1280, 720
NAMES = ['peek', 'run', 'ledge', 'watch', 'aiburobhat', 'haldi', 'mehendi', 'drishti-1',
         'reception', 'rock', 'frame', 'namaskar', 'wave']
FLAT = {'peek', 'watch', 'haldi', 'mehendi', 'reception', 'frame', 'namaskar', 'wave'}  # cut off at the bottom edge

boxes = {}
for i, n in enumerate(NAMES, 1):
    im = Image.open(f'art/{n}.webp').convert('RGBA')
    s = min(W * .78 / im.width, H * .82 / im.height)  # room around the figure for arms and scarves to move
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x, y = (W - im.width) // 2, H - im.height if n in FLAT else (H - im.height) // 2 + 10
    c = Image.new('RGB', (W, H), BG)
    c.paste(im, (x, y), im)
    c.save(f'video-inputs/{i:02d}-{n}.png', optimize=True)
    boxes[n] = [x, y, im.width, im.height]
json.dump(boxes, open('video-inputs/boxes.json', 'w'), indent=1)
assert len(boxes) == len(NAMES) and all(b[0] >= 0 and b[1] >= 0 and b[1] + b[3] <= H for b in boxes.values())
print('ok', len(boxes))
