"""Turn a generated clip into the site's looping video.

    python tools/vid.py video-inputs/02-run.mp4 run

Crops the clip to the pose's box in the start frame, snaps the near-background to the exact page colour,
and writes src/vid/<name>.mp4 (720px wide, H.264, no sound, fast start). Then add <name> to C.videos in main.js.
"""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BG = '0xfbf6f0'  # --bg in src/css/style.css
SW, SH = 1280, 720  # start frame size from tools/start_frames.py


def probe(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,sample_aspect_ratio',
                          '-of', 'csv=p=0', path], capture_output=True, text=True, check=True).stdout
    return [int(v) for v in out.strip().split(',')[:2]] + [out.strip().split(',')[2]]


def main(src, name):
    x, y, w, h = json.load(open(os.path.join(ROOT, 'video-inputs', 'boxes.json')))[name]
    vw, vh, _ = probe(src)
    k = vw / SW  # generators may return 720p or 1080p; the box scales with the frame
    assert abs(vh / SH - k) < .02, f'expected a 16:9 clip, got {vw}x{vh}'
    crop = f'crop={round(w * k) // 2 * 2}:{round(h * k) // 2 * 2}:{round(x * k)}:{round(y * k)}'
    out = os.path.join(ROOT, 'src', 'vid', f'{name}.mp4')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    flt = (f'[0:v]{crop},scale=720:-2:flags=lanczos,format=rgba,colorkey={BG}:0.06:0.04[fg];'
           f'color=c={BG}:s=16x16[bg];[bg][fg]scale2ref[bg][fg];[bg][fg]overlay=shortest=1,setsar=1,format=yuv420p')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', flt, '-an', '-c:v', 'libx264',
                    '-preset', 'slow', '-crf', '27', '-movflags', '+faststart', out], check=True)
    ow, oh, sar = probe(out)
    assert ow == 720 and sar in ('1:1', 'N/A') and abs(oh / ow - h / w) < .02, (ow, oh, sar)
    print(f'{out}  {ow}x{oh}  {os.path.getsize(out) // 1024} KB')


if __name__ == '__main__':
    main(*sys.argv[1:3])
