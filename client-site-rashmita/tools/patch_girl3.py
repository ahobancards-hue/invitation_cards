"""Rashmita pass 3: family titles, bagh line, food ring, highlighted venue."""
import os
SITE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site')


def patch(rel, pairs):
    p = os.path.join(SITE, rel)
    s = open(p, encoding='utf-8').read()
    for o, n in pairs:
        assert s.count(o) == 1, (rel, o[:60])
        s = s.replace(o, n)
    open(p, 'w', encoding='utf-8', newline='\n').write(s)


patch('index.html', [
    ('<h3>রনিত ভট্টাচার্য</h3><h3>অস্মিতা ভট্টাচার্য</h3>', '<h3>রনিত ভট্টাচার্য্য</h3><h3>অস্মিতা ভট্টাচার্য্য</h3>'),
    ('''    <div class="line">
      <article class="jhabla c2"><small>মামা ও মামি</small><h3>অরিত্র দে</h3><h3>কেয়া দে</h3><p>প্রথম গ্রাস তুলে দেবেন মামা</p></article>
      <article class="jhabla c1"><small>দিদিভাই</small><h3>অক্ষৈণী দে</h3></article>
    </div>''', '''    <div class="line">
      <article class="jhabla c2"><small>মামা, মামি ও দিদিভাই</small><h3>অরিত্র দে</h3><h3>কেয়া দে</h3><h3>অক্ষৈণী দে</h3></article>
    </div>'''),
    ('alt="রসগোল্লার হাঁড়ি হাতে বাঘমামা"', 'alt="পান্তুয়ার হাঁড়ি হাতে বাঘমামা"'),
    ('বাঘমামা রসগোল্লা নিয়ে অপেক্ষায়!', 'বাঘমামা পান্তুয়া নিয়ে রেডি!'),
    ('''    <figure class="th"><img src="assets/img/thala.webp" alt=""><figcaption>ভাতের থালা</figcaption></figure>
    <figure class="th"><img src="assets/img/payesh.webp" alt=""><figcaption>মিষ্টি পায়েস</figcaption></figure>
    <figure class="th"><img src="assets/img/thala.webp" alt=""><figcaption>পঞ্চব্যঞ্জন</figcaption></figure>
    <figure class="th"><img src="assets/img/payesh.webp" alt=""><figcaption>মিষ্টিমুখ</figcaption></figure>''',
     '''    <figure class="th"><img src="assets/img/food-icecream.webp" alt=""><figcaption>আইসক্রিম</figcaption></figure>
    <figure class="th"><img src="assets/img/food-chocolate.webp" alt=""><figcaption>চকোলেট</figcaption></figure>
    <figure class="th"><img src="assets/img/food-pantua.webp" alt=""><figcaption>পান্তুয়া</figcaption></figure>
    <figure class="th"><img src="assets/img/food-payesh.webp" alt=""><figcaption>পায়েস</figcaption></figure>'''),
    ('<p class="rl-hint">নিচে টানো, থালা ঘুরবে</p>', '<p class="rl-hint">নিচে টানো, মিষ্টি ঘুরবে</p>'),
    ('<div><small>গন্তব্য</small><b>The Royal Story Banquet</b></div>', '<div><small>গন্তব্য</small><b>পুকুর অন্নপ্রাশন</b></div>'),
    ('<p class="tk-addr">122/1 GLT Road, near Bonhooghly Baine Hospital</p>',
     '<div class="tk-venue"><small>অনুষ্ঠানস্থল</small><b>The Royal Story Banquet</b><span>122/1 GLT Road, near Bonhooghly Baine Hospital</span></div>'),
])

patch('css/style.css', [
    # food bowls: one size rule that reads well from a 360px phone to a laptop
    ('.th{position:absolute;left:50%;top:72%;width:min(30vw,160px);', '.th{position:absolute;left:50%;top:72%;width:clamp(104px,30vw,190px);'),
    ('.th img{width:100%;', '.th img{width:100%;aspect-ratio:1;object-fit:contain;'),
    ('.tk-addr{font-size:.98rem}',
     '.tk-venue{margin:16px 0 4px;padding:14px 12px 12px;border-radius:16px;background:#fff;text-align:center;box-shadow:0 0 0 3px var(--coral);animation:vglow 1.8s ease-in-out infinite alternate}\n'
     '.tk-venue small{display:block;width:max-content;margin:-26px auto 6px;font-family:var(--h);font-size:.95rem;line-height:1.6;color:#fff;background:var(--coral);border-radius:20px;padding:0 12px}\n'
     '.tk-venue b{display:block;font-family:Georgia,"Times New Roman",serif;font-size:clamp(1.35rem,6.2vw,1.75rem);line-height:1.2;color:var(--red)}\n'
     '.tk-venue span{display:block;margin-top:6px;font-family:Georgia,"Times New Roman",serif;font-size:clamp(.95rem,4.2vw,1.08rem);line-height:1.45;color:var(--navy)}\n'
     '@keyframes vglow{to{box-shadow:0 0 0 3px var(--coral),0 0 20px 4px rgba(255,107,107,.45)}}'),
])
print('ok')
