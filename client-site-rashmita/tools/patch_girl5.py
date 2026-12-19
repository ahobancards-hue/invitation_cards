"""Rashmita pass 5: bigger/bolder body text, rhyme scroll hint, family names, venue phone, ticket subheading, Joy Boroma."""
import os
SITE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site')


def patch(rel, pairs):
    p = os.path.join(SITE, rel)
    s = open(p, encoding='utf-8').read()
    for o, n in pairs:
        assert s.count(o) == 1, (rel, o[:70])
        s = s.replace(o, n)
    open(p, 'w', encoding='utf-8', newline='\n').write(s)


patch('index.html', [
    ('<p>পুকু সোনা চাঁদের কণা,', '<p>পুকু সোনা চাঁদের কণা,'),  # anchor check only
    ('ঝলমলে তার সাজ।</p>\n  </div>', 'ঝলমলে তার সাজ।</p>\n    <span class="rh-up">ওপরে ওঠাও<i aria-hidden="true"></i></span>\n  </div>'),
    ('<h3>ননী গোপাল ভট্টাচার্য্য</h3><h3>বীণা ভট্টাচার্য্য</h3>', '<h3>স্বর্গীয় ননী গোপাল ভট্টাচার্য্য</h3><h3>স্বর্গীয় বীণা ভট্টাচার্য্য</h3>'),
    ('<h3>অক্ষৈণী দে</h3>', '<h3>অক্ষয়িনী দে</h3>'),
    ('<span>122/1 GLT Road, near Bonhooghly Baine Hospital</span></div>',
     '<span>122/1 GLT Road, near Bonhooghly Baine Hospital</span><em>যোগাযোগ: <a href="tel:+917980680793">৭৯৮০৬ ৮০৭৯৩</a></em></div>'),
    ('target="_blank" rel="noopener">পথ দেখুন</a>',
     'target="_blank" rel="noopener">পথ দেখুন</a>\n        <a class="btn call" href="tel:+917980680793">যোগাযোগ করুন</a>'),
    ('<p class="end">॥ শুভ অন্নপ্রাশন ॥</p>', '<p class="end">॥ শুভ অন্নপ্রাশন ॥<br>॥ জয় বড়মা ॥</p>'),
])

patch('css/style.css', [
    # all rem sizes grow ~10%; body copy 18px -> 20px; a hair of stroke thickens the single-weight Bengali fonts
    ('html{-webkit-text-size-adjust:100%;overflow-x:clip}', 'html{-webkit-text-size-adjust:100%;overflow-x:clip;font-size:110%}'),
    ('body{font-family:var(--b);color:var(--navy);font-size:18px;', 'body{font-family:var(--b);color:var(--navy);font-size:20px;-webkit-text-stroke:.35px currentColor;'),
    # headings keep their own look (hero h1 / section h2 still get the white outline rule below)
    ('.rj{font-family:"Rajon",serif;font-weight:400;line-height:1.35}', '.rj{font-family:"Rajon",serif;font-weight:400;line-height:1.35;-webkit-text-stroke:0}'),
    ('.h-hint i+i{animation-delay:.2s}',
     '.h-hint i+i{animation-delay:.2s}\n'
     '.rh-up{display:inline-flex;align-items:center;gap:10px;margin-top:8px;font-size:1rem;line-height:1.5;color:var(--red)}\n'
     '.rh-up i{width:12px;height:12px;border:solid var(--red);border-width:3px 0 0 3px;rotate:45deg;margin-top:7px;animation:up 1.3s ease-in-out infinite}\n'
     '@keyframes up{0%,100%{opacity:.35;translate:0 3px}50%{opacity:1;translate:0 -4px}}'),
    ('#ticket{padding-bottom:70px}', '#ticket{padding-bottom:70px}\n#ticket .head p{color:#fff}'),
    ('.btn.ghost{', '.btn.call{background:var(--coral)}\n.btn.ghost{'),
])

# venue card phone line sits under the address
p = os.path.join(SITE, 'css', 'style.css')
s = open(p, encoding='utf-8').read()
anchor = '@keyframes vglow'
assert s.count(anchor) == 1
s = s.replace(anchor, '.tk-venue em{display:block;margin-top:6px;font-style:normal;font-family:var(--h);font-size:1.05rem;color:var(--navy)}\n'
              '.tk-venue em a{color:var(--red);text-decoration:none;white-space:nowrap}\n' + anchor)
open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('ok')
