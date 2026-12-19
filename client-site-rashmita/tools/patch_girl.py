"""Rashmita (Puku) text pass on site/index.html. Each old string must appear exactly once."""
import os
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site', 'index.html')
s = open(P, encoding='utf-8').read()
R = [
('<title>গুবলুর মুখে ভাত · ঋদ্ধিমানের শুভ অন্নপ্রাশন</title>', '<title>পুকুর মুখে ভাত · রশ্মিতার শুভ অন্নপ্রাশন</title>'),
('content="ঋদ্ধিমান (গুবলু)-র শুভ অন্নপ্রাশন · রবিবার, ১৭ই জানুয়ারি ২০২৭ · আনন্দমেলা ভবন, কলকাতা"', 'content="রশ্মিতা (পুকু)-র শুভ অন্নপ্রাশন · রবিবার, ২৭শে ডিসেম্বর ২০২৬ · প্রীতিভোজ সন্ধ্যা ৭টা · The Royal Story Banquet"'),
('content="গুবলুর মুখে ভাত"', 'content="পুকুর মুখে ভাত"'),
('<img class="flybird" src="assets/img/bird.webp"', '<img class="flybird" src="assets/img/bunny-sanai.webp"'),
('<img class="cv-bird" src="assets/img/bird.webp"', '<img class="cv-bird" src="assets/img/bunny-sanai.webp"'),
('<em>ঋদ্ধিমান · গুবলু</em>', '<em>রশ্মিতা · পুকু</em>'),
('<span class="tag-date">রবিবার · ১৭ই জানুয়ারি ২০২৭</span>', '<span class="tag-date">রবিবার · ২৭শে ডিসেম্বর ২০২৬</span>\n      <span class="tag-date">১২ পৌষ ১৪৩৩</span>'),
('<p class="h-name">ঋদ্ধিমান <i>(গুবলু)</i></p>', '<p class="h-name">রশ্মিতা <i>(পুকু)</i></p>'),
('<b>১৭ই জানুয়ারি ২০২৭</b><span>৩রা মাঘ ১৪৩৩</span>', '<b>২৭শে ডিসেম্বর ২০২৬</b><span>১২ পৌষ ১৪৩৩</span>'),
('হাত নাড়ছে গুবলু', 'হাত নাড়ছে পুকু'),
("গুবলু সোনা চাঁদের কণা,<br>ছ'মাস হল আজ,", 'পুকু সোনা চাঁদের কণা,<br>পাঁচ মাস হল আজ,'),
('পাতা উল্টে পড়ো গুবলুর ছড়া', 'পাতা উল্টে পড়ো পুকুর ছড়া'),
('<p>টোপর মাথায় ধুতি পরে<br>', '<p>মুকুট মাথায় শাড়ি পরে<br>'),
('<img src="assets/img/teddy.webp" alt="">\n      <p>ঢাক বাজে', '<img src="assets/img/peacock.webp" alt="শাঁখ বাজাচ্ছে ময়ূর">\n      <p>ঢাক বাজে'),
('<img src="assets/img/bird.webp" alt="">\n      <p>পাখি গায় বাঁশি বাজায়,<br>বেলুন ওড়ে আকাশে,<br>পায়েস খেয়ে গুবলু বাবু<br>ফিক ফিক করে হাসে।</p>',
 '<img src="assets/img/bunny-sanai.webp" alt="সানাই বাজাচ্ছে খরগোশ">\n      <p>সানাই বাজায় খরগোশ ছানা,<br>পুকু সোনার মুখে ভাত,<br>লাল শাড়িতে ছোট্ট পরী,<br>জোছনা মাখা আজকে রাত।</p>'),
('alt="বাবা-মায়ের কোলে গুবলু"', 'alt="বাবা-মায়ের কোলে পুকু"'),
('<p>ঈশ্বরের অশেষ কৃপায় আমাদের একমাত্র পুত্র <b>শ্রীমান ঋদ্ধিমান (গুবলু)</b>-র শুভ অন্নপ্রাশন আগামী <b>৩রা মাঘ ১৪৩৩, রবিবার</b> (১৭ই জানুয়ারি ২০২৭) অনুষ্ঠিত হবে।</p>\n      <p>এই আনন্দের দিনে সপরিবারে উপস্থিত থেকে আমাদের সোনামণিকে আশীর্বাদ করলে আমরা অত্যন্ত আনন্দিত হব।</p>\n      <p class="sign">বিনীত<br><b>অনিন্দ্য ও পৌলমী</b></p>',
 '<p>ঈশ্বরের অশেষ কৃপায় আমাদের আদরের কন্যা <b>রশ্মিতা (পুকু)</b>-র শুভ অন্নপ্রাশন উপলক্ষে আগামী <b>১২ পৌষ ১৪৩৩, রবিবার</b> (২৭শে ডিসেম্বর ২০২৬) প্রীতিভোজের আয়োজন করা হয়েছে।</p>\n      <p>এই আনন্দের সন্ধ্যায় <b>সন্ধ্যা ৭টায়</b> সপরিবারে এসে আমাদের ছোট্ট পরীকে আশীর্বাদ করুন, এবং আমাদের সঙ্গে প্রীতিভোজে যোগ দিন। আপনাদের উপস্থিতিই ওর সবচেয়ে বড় উপহার।</p>\n      <p class="sign">বিনীত<br><b>রনিত ও অস্মিতা</b></p>'),
('alt="হাততালি দিচ্ছে গুবলু"', 'alt="হাততালি দিচ্ছে পুকু"'),
('''      <article class="jhabla c1"><small>বাবা ও মা</small><h3>শ্রী অনিন্দ্য সেনগুপ্ত</h3><h3>শ্রীমতী পৌলমী সেনগুপ্ত</h3></article>
      <article class="jhabla c2"><small>ঠাকুরদা ও ঠাকুমা</small><h3>শ্রী প্রদীপ সেনগুপ্ত</h3><h3>শ্রীমতী রত্না সেনগুপ্ত</h3></article>
    </div>
    <div class="line">
      <article class="jhabla c3"><small>দাদু ও দিদা</small><h3>শ্রী তপন রায়</h3><h3>শ্রীমতী কল্পনা রায়</h3></article>
      <article class="jhabla c4"><small>মামা</small><h3>শ্রী সৌরভ রায়</h3><p>প্রথম গ্রাস তুলে দেবেন মামা</p></article>
    </div>''',
'''      <article class="jhabla c1"><small>বাবা ও মা</small><h3>রনিত ভট্টাচার্য</h3><h3>অস্মিতা ভট্টাচার্য</h3></article>
      <article class="jhabla c2"><small>ঠাকুরদা ও ঠাকুমা</small><h3>অলোক ভট্টাচার্য্য</h3><h3>মুকুল ভট্টাচার্য্য</h3></article>
    </div>
    <div class="line">
      <article class="jhabla c3"><small>বড়দাদু ও বড়ঠাম্মি</small><h3>ননী গোপাল ভট্টাচার্য্য</h3><h3>বীণা ভট্টাচার্য্য</h3></article>
      <article class="jhabla c4"><small>দাদান ও দিদিন</small><h3>অশোক কুমার দে</h3><h3>স্বাতী দে</h3></article>
    </div>
    <div class="line">
      <article class="jhabla c2"><small>মামা ও মামি</small><h3>অরিত্র দে</h3><h3>কেয়া দে</h3><p>প্রথম গ্রাস তুলে দেবেন মামা</p></article>
      <article class="jhabla c1"><small>দিদিভাই</small><h3>অক্ষৈণী দে</h3></article>
    </div>'''),
('<b>১৭ই</b>', '<b>২৭শে</b>'), ('<b>জানুয়ারি</b>', '<b>ডিসেম্বর</b>'), ('<b>২০২৭</b>', '<b>২০২৬</b>'),
('<p class="din-more">রবিবার · ৩রা মাঘ ১৪৩৩<br><b>শুভ লগ্ন সকাল ১০টা ৩০</b></p>', '<p class="din-more">রবিবার · ১২ পৌষ ১৪৩৩<br><b>প্রীতিভোজ সন্ধ্যা ৭টা</b></p>'),
('দেখো গুবলু কী বলে', 'দেখো পুকু কী বলে'),
('alt="মাদুরে বসে গুবলু"', 'alt="মাদুরে বসে পুকু"'),
('data-say="বড় হয়ে পণ্ডিত হব!"', 'data-say="বড় হয়ে বিদুষী হব!"'),
('data-say="আমি লেখক হব!"', 'data-say="আমি লেখিকা হব!"'),
('data-say="লক্ষ্মীমন্ত হব, টাকা জমাব!"', 'data-say="লক্ষ্মীমেয়ে হব, টাকা জমাব!"'),
('data-say="সোনার মতো ভাগ্য আমার!"', 'data-say="সোনার গয়নায় সাজব আমি!"'),
('data-say="জমি-জায়গার মালিক হব!"', 'data-say="জমি-জায়গার মালকিন হব!"'),
('\n  <p class="pk-note">আসল উত্তর জানতে আসতেই হবে ১৭ই জানুয়ারি!</p>', ''),
(s[s.index('<!-- 7 · events ride a toy train -->'):s.index('<!-- 8 ·')],
'''<!-- 7 · Puku and her thalas: they turn clockwise on scroll -->
<section id="rail">
 <div class="pin">
  <div class="hills far" aria-hidden="true"></div>
  <header class="head">
    <h2 class="rj"><span aria-hidden="true">cyKyi AbœcÖvkb</span><span class="sr">পুকুর অন্নপ্রাশন</span></h2>
  </header>
  <p class="rl-date"><b>২৭শে ডিসেম্বর ২০২৬</b><span>রবিবার · সন্ধ্যা ৭টা</span></p>
  <div class="rl-stage">
    <img class="rl-baby" src="assets/img/baby-sit.webp" alt="থালার সামনে বসে পুকু">
    <figure class="th"><img src="assets/img/thala.webp" alt=""><figcaption>ভাতের থালা</figcaption></figure>
    <figure class="th"><img src="assets/img/payesh.webp" alt=""><figcaption>মিষ্টি পায়েস</figcaption></figure>
    <figure class="th"><img src="assets/img/thala.webp" alt=""><figcaption>পঞ্চব্যঞ্জন</figcaption></figure>
    <figure class="th"><img src="assets/img/payesh.webp" alt=""><figcaption>মিষ্টিমুখ</figcaption></figure>
  </div>
  <p class="rl-hint">নিচে টানো, থালা ঘুরবে</p>
  <div class="hills near" aria-hidden="true"></div>
 </div>
</section>

'''),
('alt="মামা গুবলুকে খাইয়ে দিচ্ছেন"', 'alt="মামা পুকুকে খাইয়ে দিচ্ছেন"'),
('alt="পায়েস খেয়ে খুশি গুবলু"', 'alt="পায়েস খেয়ে খুশি পুকু"'),
('<img src="assets/img/tiger.webp" alt="রসগোল্লার হাঁড়ি হাতে বাঘমামা">', '<img src="assets/img/bagh.webp" alt="রসগোল্লার হাঁড়ি হাতে বাঘমামা">'),
('<p>দুপুর ১টা থেকে<br>বাঘমামা', '<p>সন্ধ্যা ৭টা থেকে<br>বাঘমামা'),
('<p class="tk-co">গুবলু এক্সপ্রেস <i>· ১৭০১</i></p>', '<p class="tk-co">পুকু এক্সপ্রেস <i>· ২৭১২</i></p>'),
('<b>আনন্দমেলা ভবন</b>', '<b>The Royal Story Banquet</b>'),
('<dd>১৭.০১.২০২৭</dd>', '<dd>২৭.১২.২০২৬</dd>'),
('<dd>সকাল ১০টা ৩০</dd>', '<dd>সন্ধ্যা ৭টা</dd>'),
('<p class="tk-addr">১২ লেক গার্ডেনস, কলকাতা ৭০০ ০৪৫</p>', '<p class="tk-addr">122/1 GLT Road, near Bonhooghly Baine Hospital</p>'),
('<a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=Lake+Gardens+Kolkata+700045" target="_blank" rel="noopener">পথ দেখুন</a>\n        <a class="btn ghost" href="tel:+919830000000">ফোন করুন</a>',
 '<a class="btn" href="https://www.google.com/maps/place/The+Royal+Story+Banquet/@22.644378,88.374678,936m/data=!3m2!1e3!4b1!4m6!3m5!1s0x39f89d140804c0c7:0x31fb8c1dc0f2f1a5!8m2!3d22.644378!4d88.374678!16s%2Fg%2F11yqwrsr97" target="_blank" rel="noopener">পথ দেখুন</a>'),
('alt="মেঘের বিছানায় ঘুমিয়ে গুবলু"', 'alt="মেঘের বিছানায় ঘুমিয়ে পুকু"'),
('গুবলু সোনার গায়।', 'পুকু সোনার গায়।'),
('<p class="from">নিমন্ত্রণে<br><b>সেনগুপ্ত ও রায় পরিবার</b><br><span>যোগাযোগ: ৯৮৩০০ ০০০০০</span></p>\n  <p class="end">॥ শুভ অন্নপ্রাশন ॥</p>',
 '<p class="from">নিমন্ত্রণে<br><b>ভট্টাচার্য ও দে পরিবার</b></p>\n  <p class="end">॥ শুভ অন্নপ্রাশন ॥</p>\n  <p class="credit">Made with ❤️ by <a href="https://ahoban.vercel.app" target="_blank" rel="noopener">Ahoban</a></p>'),
]
for old, new in R:
    assert s.count(old) == 1, (s.count(old), old[:70])
    s = s.replace(old, new)
for bad in ('গুবলু', 'ঋদ্ধিমান', '২০২৭', 'মাঘ', 'অনিন্দ্য', 'সেনগুপ্ত', 'tiger.webp', 'bird.webp', 'teddy.webp" alt="">\n      <p>'):
    assert bad not in s, bad
open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('ok', len(R))
