"""Rashmita pass 4: spacing polish, hint removals, lazy images."""
import os, re
SITE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site')


def patch(rel, pairs, fn=None):
    p = os.path.join(SITE, rel)
    s = open(p, encoding='utf-8').read()
    for o, n in pairs:
        assert s.count(o) == 1, (rel, o[:70])
        s = s.replace(o, n)
    if fn:
        s = fn(s)
    open(p, 'w', encoding='utf-8', newline='\n').write(s)


def lazy(s):
    """every <img> after the hero waits until it is near the screen; cover + hero stay eager."""
    cut = s.index('<!-- 2 · rhyme picture book -->')
    head, tail = s[:cut], s[cut:]
    tail, n = re.subn(r'<img (?![^>]*loading=)', '<img loading="lazy" decoding="async" ', tail)
    assert n > 15, n
    return head + tail


patch('index.html', [
    ('\n  <p class="rl-hint">নিচে টানো, মিষ্টি ঘুরবে</p>', ''),
], lazy)

patch('js/main.js', [
    ("hint($('.jhabla.c1').parentElement, 'left:10%;top:-6px', $('.lines'), 'ছুঁলেই দুলবে');\n", ''),
])

patch('css/style.css', [
    # hero: আমার sits tight on মুখে ভাত, name a little larger
    ('.h-my{font-family:var(--h);font-size:1.4rem;line-height:1.5;color:var(--navy)}',
     '.h-my{font-family:var(--h);font-size:1.4rem;line-height:1.3;color:var(--navy);margin-bottom:-.15em}'),
    ('#hero h1{font-size:clamp(4rem,min(21vw,13vh),8rem);color:var(--red);line-height:1.2;margin:0;',
     '#hero h1{font-size:clamp(4rem,min(21vw,13vh),8rem);color:var(--red);line-height:1.05;margin:0;'),
    ('.h-name{font-family:var(--h);font-size:clamp(1.6rem,7.5vw,2.6rem);',
     '.h-name{font-family:var(--h);font-size:clamp(1.95rem,9vw,3rem);'),
    # section headings breathe a little more everywhere
    ('.head{position:relative;z-index:2;margin-bottom:16px}', '.head{position:relative;z-index:2;margin-bottom:24px}'),
    ('.head p{font-family:var(--h);font-size:1.12rem;line-height:1.55;margin-top:6px}',
     '.head p{font-family:var(--h);font-size:1.12rem;line-height:1.55;margin-top:8px}'),
    # pick: room for the "একটা বেছে দাও" tag above the circle and the speech bubble below it
    ('#pick{padding-bottom:56px}', '#pick{padding-bottom:120px}\n#pick .head{margin-bottom:44px}'),
    # thala ring: whole block centred, no dead gap under the heading, bigger bowls
    ('.rl-stage{position:relative;z-index:2;width:min(94vw,560px);height:min(60svh,520px);margin-top:auto;margin-bottom:28px}',
     '.rl-stage{position:relative;z-index:2;width:min(94vw,600px);height:min(60svh,540px);margin:clamp(8px,2.5svh,24px) 0 34px}'),
    ('.th{position:absolute;left:50%;top:72%;width:clamp(104px,30vw,190px);',
     '.th{position:absolute;left:50%;top:72%;width:clamp(118px,34vw,220px);'),
    # new portrait family photo and round payesh-eating photo
    ('.lt-fam{width:62%;', '.lt-fam{width:auto;height:clamp(220px,62vw,320px);'),
    ('.fd-eat{position:absolute;right:-4%;top:-10%;width:42%;',
     '.fd-eat{position:absolute;right:-4%;top:-10%;width:42%;aspect-ratio:1;object-fit:cover;object-position:50% 18%;'),
])
print('ok')
