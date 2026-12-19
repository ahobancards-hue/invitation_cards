# raw images/ -> compressed site/assets/ (run from site5)
import glob, subprocess
from PIL import Image
NAMES = {'6330c18b':None,'8ab37b7b':('day-wide',1672),'e0ca78ec':('day',941),'e90a2c2d':('night',941),
         'e90b4574':('night-wide',1672),'b0ab8364':('venue',900),
         '05e5ac0e':('c1',800),'9b5801f8':('c2',800),'60bf1fda':('c3',800),'e771d557':('c4',800),'12d390c5':('c5',800)}
src = lambda k: glob.glob('images/%s*' % k)[0]
for k, v in NAMES.items():
    if not v: continue
    im = Image.open(src(k)).convert('RGB'); im.thumbnail((v[1], 4000))
    im.save('site/assets/img/%s.webp' % v[0], quality=80, method=6)
# emblem: white paper -> transparent, flat gold (alpha taken from the blue channel)
b = Image.open(src('f0dea28d')).convert('RGB').split()[2]
a = b.point(lambda p: max(0, min(255, int((245 - p) * 255 / 200))))
em = Image.new('RGBA', b.size, (217, 169, 62, 0)); em.putalpha(a); em = em.crop(a.getbbox()); em.thumbnail((600, 600))
em.save('site/assets/img/emblem.webp', quality=90)
subprocess.run(['ffmpeg','-v','error','-y','-i','audio.mp3','-af','volume=-6dB','-b:a','128k','site/assets/audio/music.mp3'], check=True)  # song is very loud; phones may ignore bgm.volume
v = 'images/envelop-open.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-vf','scale=720:-2','-c:v','libx264','-crf','25','-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart','site/assets/video/open.mp4'], check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-frames:v','1','-vf','scale=720:-2','-q:v','4','site/assets/img/cover.jpg'], check=True)
