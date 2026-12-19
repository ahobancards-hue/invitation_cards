"""Turn the generated clips in video-inputs/ into light looping videos for the site.

    python tools/vid.py            # all clips in CLIPS
    python tools/vid.py run haldi  # only these

For each clip: find the area the characters move in (over every frame), crop to it, lift the cream
background to pure white (the page shows it through with mix-blend-mode: multiply, so any paper
texture shows behind the art), scale to 720px wide and encode small H.264 for phones, plus a
first-frame poster. Prints the sizes to paste into C.videos in src/js/main.js.
"""
import os, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IN, OUT = os.path.join(ROOT, 'video-inputs'), os.path.join(ROOT, 'src', 'vid')
CLIPS = {'peek': '1.mp4', 'run': '2.mp4', 'ledge': '3.mp4', 'watch': '4.mp4', 'haldi': '5.mp4', 'aiburobhat': '6.mp4',
         'mehendi': '7.mp4', 'drishti-1': '8.mp4', 'rock': '9.mp4', 'reception': '10.mp4', 'frame': '11.mp4',
         'namaskar': '12.mp4', 'wave': '13.mp4'}
WIDTH, AW, AH = 720, 480, 270  # output width; analysis size
PERSIST = {'reception': 8}  # frames a pixel must differ to count; reception has stray sparkles far from the couple


def ff(*args, **kw):
    return subprocess.run(['ffmpeg', '-v', 'error', *args], check=True, capture_output=True, **kw).stdout


def size(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                          '-of', 'csv=p=0', path], capture_output=True, text=True, check=True).stdout
    return [int(v) for v in out.strip().split(',')[:2]]


def analyse(src, persist=4):
    """Background colour, and the box (in analysis pixels) that anything ever moves through."""
    raw = ff('-i', src, '-vf', f'scale={AW}:{AH}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-')
    v = np.frombuffer(raw, np.uint8).reshape(-1, AH, AW, 3).astype(np.int16)
    edge = np.concatenate([v[0, :4].reshape(-1, 3), v[0, -4:].reshape(-1, 3), v[0, :, :4].reshape(-1, 3), v[0, :, -4:].reshape(-1, 3)])
    bg = np.median(edge, 0)
    ink = (np.abs(v - bg).max(-1) > 22).sum(0) >= persist  # differs from the background for a few frames (powder, petals count)
    ink[:, :2] = ink[:, -2:] = ink[:2] = False  # ignore encoder noise on the very edge
    ys, xs = np.nonzero(ink)
    return bg, (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)


def convert(name):
    src = os.path.join(IN, CLIPS[name])
    vw, vh = size(src)
    bg, (x0, y0, x1, y1) = analyse(src, PERSIST.get(name, 4))
    k, pad = vw / AW, 6
    x0, y0 = max(0, (x0 - pad) * k), max(0, (y0 - pad) * k)
    x1, y1 = min(vw, (x1 + pad) * k), min(vh, (y1 + pad) * k)
    w, h = int(x1 - x0) // 2 * 2, int(y1 - y0) // 2 * 2
    # each channel: background level and up -> 255, so the cream turns white and the art keeps its colours
    curve = ':'.join(f"{c}='0/0 {max(0.8, (b - 5) / 255):.3f}/1 1/1'" for c, b in zip('rgb', bg))
    vf = f'crop={w}:{h}:{int(x0)}:{int(y0)},scale={WIDTH}:-2:flags=lanczos,curves={curve},setsar=1'
    os.makedirs(OUT, exist_ok=True)
    mp4, poster = os.path.join(OUT, f'{name}.mp4'), os.path.join(OUT, f'{name}.webp')
    ff('-y', '-i', src, '-vf', vf + ',format=yuv420p', '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation',
       '-crf', '29', '-profile:v', 'main', '-movflags', '+faststart', mp4)
    ff('-y', '-i', src, '-vf', vf, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '72', poster)
    ow, oh = size(mp4)
    assert ow == WIDTH and abs(oh / ow - h / w) < .02, (name, ow, oh, w, h)
    print(f"{name:11s} {ow}x{oh}  mp4 {os.path.getsize(mp4) // 1024} KB  poster {os.path.getsize(poster) // 1024} KB  bg {bg.astype(int)}")
    return name, (ow, oh)


if __name__ == '__main__':
    done = dict(convert(n) for n in (sys.argv[1:] or CLIPS))
    print('videos: {' + ', '.join(f"'{n}': [{w}, {h}]" for n, (w, h) in done.items()) + '},')
