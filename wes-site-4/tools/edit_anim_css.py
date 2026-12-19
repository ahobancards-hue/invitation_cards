p = 'src/css/style.css'
c = open(p, encoding='utf-8').read()


def rep(a, b):
    global c
    assert a in c, a[:80]
    c = c.replace(a, b)


# ---------- letter: the paper hangs straight from the rod ----------
# (the old padding-top % was measured against the section width, so on desktop the paper dropped away from the rod)
rep('.scroll { position: relative; width: min(100%, 430px); margin: 4px auto 0; padding-top: 10%; cursor: pointer;',
    '.scroll { position: relative; width: min(100%, 430px); margin: 4px auto 0; cursor: pointer;')
rep('  position: relative;\n  margin: 0 15.7% 0 16.2%;', '  position: relative;\n  margin: 10.4% 15.7% 0 16.2%;')

# ---------- reveal: blur + rise, eyebrows open their letter spacing ----------
rep('.rv { opacity: 0; transform: translateY(34px) scale(.98); transition: opacity 1s ease, transform 1.3s cubic-bezier(.16, .8, .24, 1); transition-delay: var(--d, 0s); }',
    '''.rv { opacity: 0; transform: translateY(34px) scale(.98); transition: opacity 1s ease, transform 1.3s cubic-bezier(.16, .8, .24, 1), filter 1.2s ease, letter-spacing 1.6s cubic-bezier(.2, .7, .2, 1), clip-path 1.9s cubic-bezier(.45, 0, .2, 1); transition-delay: var(--d, 0s); }
.title.rv, .see.rv { filter: blur(8px); }
.title.rv.in, .see.rv.in { filter: blur(0); }
.eyebrow.rv { letter-spacing: .7em; }
.eyebrow.rv.in { letter-spacing: .32em; }
/* arch panels bloom open from their peak; what is inside follows */
.arch.rv { transform: none; clip-path: circle(0% at 50% 0%); }
.arch.rv.in { clip-path: circle(150% at 50% 0%); }
.arch.rv .rv { transition-delay: calc(var(--d, 0s) + .45s); }''')

# ---------- landing: everything enters once the pictures are ready ----------
rep('.opener.wait .op-pillar { animation-play-state: paused; }', '''.opener.wait .op-pillar { animation-play-state: paused; }
.opener:not(.wait) .op-kicker { animation: kickIn 1.5s cubic-bezier(.2, .7, .2, 1) .1s both; }
.opener:not(.wait) .op-names { animation: blurRise 1.6s cubic-bezier(.16, .8, .24, 1) .35s both; }
.opener:not(.wait) .op-date { animation: fadeUp 1s ease .85s both; }
.opener:not(.wait) .op-date::before, .opener:not(.wait) .op-date::after { animation: lineGrow 1.2s ease 1s both; }
.opener:not(.wait) .envelope:not(.open) { animation: envIn 1.5s cubic-bezier(.2, .9, .3, 1.1) .55s both, floaty 5s ease-in-out 2.1s infinite; }
.opener:not(.wait) .op-hint { animation: fadeUp 1s ease 1.7s both; }
@keyframes kickIn { from { opacity: 0; letter-spacing: .7em; transform: translateY(-10px); } }
@keyframes blurRise { from { opacity: 0; transform: translateY(24px) scale(.94); filter: blur(10px); } }
@keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } }
@keyframes lineGrow { from { width: 0; } }
@keyframes envIn { from { opacity: 0; transform: translateY(-46px) rotate(-4deg) scale(.9); } 60% { opacity: 1; } }
/* butterflies that cross the screen */
.op-bfly, .h-bfly { position: absolute; left: -12%; width: 38px; max-width: none; opacity: 0; pointer-events: none; }
.op-bfly { top: 30%; z-index: 4; animation: cross 15s linear 1.5s infinite, flap .3s ease-in-out infinite alternate; }
@keyframes cross {
  0% { transform: translate(0, 0) rotate(12deg); opacity: 0; }
  5% { opacity: 1; }
  25% { transform: translate(38vw, -70px) rotate(-6deg); }
  50% { transform: translate(66vw, 26px) rotate(10deg); }
  75% { transform: translate(96vw, -50px) rotate(-4deg); }
  90% { opacity: 1; }
  100% { transform: translate(128vw, -10px) rotate(8deg); opacity: 0; }
}''')

# ---------- hero: wait for the flash to clear, then build the scene ----------
rep('''  opacity: 0;
  transform: translateY(14%);
  transition: opacity 2.2s ease .3s, transform 3s cubic-bezier(.2, .7, .2, 1) .3s;
}
.hero.in .hm { opacity: 1; transform: none; }''', '''  opacity: 0;
  transform: translateY(12%) scale(.88);
  filter: blur(6px);
  transition: opacity 1.8s ease .6s, transform 2.6s cubic-bezier(.16, .8, .24, 1) .6s, filter 1.8s ease .6s;
}
.hero.in .hm { opacity: 1; transform: none; filter: none; }''')
rep('.hf { position: absolute; bottom: 0; z-index: 4; height: min(96%, 150vw); transition: transform 3s cubic-bezier(.2, .7, .2, 1) .4s; }',
    '.hf { position: absolute; bottom: 0; z-index: 4; height: min(96%, 150vw); opacity: 0; transition: transform 2.6s cubic-bezier(.16, .8, .24, 1) .4s, opacity 1.4s ease .4s; }')
rep('.hero.in .hf { transform: none; }', '''.hero.in .hf { transform: none; opacity: 1; }
.hc1 { translate: -60% 0; transition: translate 3s cubic-bezier(.16, .8, .24, 1) .7s; }
.hc2 { translate: 60% 0; transition: translate 3s cubic-bezier(.16, .8, .24, 1) .9s; }
.hero.in .h-cloud { translate: 0 0; }
.h-bfly { z-index: 5; width: 34px; }
.hb1 { top: 58%; }
.hb2 { top: 36%; width: 28px; }
.hero.in .hb1 { animation: cross 12s linear 2.4s infinite, flap .3s ease-in-out infinite alternate; }
.hero.in .hb2 { animation: cross 14s linear 5s infinite, flap .28s ease-in-out infinite alternate; }''')
for a, b in [('.hero.in .h-kicker { transition-delay: .5s; }', '.hero.in .h-kicker { transition-delay: .8s; }'),
             ('.hero.in .nm:first-child { transition-delay: .8s; }', '.hero.in .nm:first-child { transition-delay: 1.1s; }'),
             ('.hero.in .amp { transition-delay: 1.2s; }', '.hero.in .amp { transition-delay: 1.45s; }'),
             ('.hero.in .nm:last-child { transition-delay: 1.35s; }', '.hero.in .nm:last-child { transition-delay: 1.6s; }'),
             ('.hero.in .h-sub { transition-delay: 1.8s; }', '.hero.in .h-sub { transition-delay: 2.05s; }'),
             ('.hero.in .h-date { transition-delay: 2.05s; }', '.hero.in .h-date { transition-delay: 2.3s; }')]:
    rep(a, b)

# ---------- couple: name cards hang from gold threads and swing down ----------
rep('.label::after { content: "";', '''.label::before { content: ""; position: absolute; left: 50%; top: -38px; width: 1.5px; height: 38px; translate: -50% 0; background: linear-gradient(#f3d48c, #b98a3e); }
.label.rv { transform-origin: 50% -38px; transform: perspective(900px) rotateX(-80deg); transition: opacity .5s ease var(--d, 0s); }
.label.rv.in { animation: tagSwing 2s cubic-bezier(.3, .7, .3, 1) calc(var(--d, 0s) + .45s) both; }
@keyframes tagSwing {
  0% { transform: perspective(900px) rotateX(-80deg); }
  40% { transform: perspective(900px) rotateX(16deg); }
  62% { transform: perspective(900px) rotateX(-7deg); }
  82% { transform: perspective(900px) rotateX(2.5deg); }
  100% { transform: perspective(900px) rotateX(0); }
}
.label.in .lb-rose { animation: rosePop 1.1s cubic-bezier(.2, 1.4, .4, 1) calc(var(--d, 0s) + 1.2s) both; }
@keyframes rosePop { from { transform: scale(0) rotate(-140deg); } }
.weds.rv i { scale: 0; transition: scale 1.2s cubic-bezier(.2, .7, .2, 1) calc(var(--d, 0s) + .8s); }
.weds.rv.in i { scale: 1; }
.heart-beat { font-size: 15px; color: #f06b85; margin-left: -6px; animation: beat 1.3s ease-in-out infinite; }
@keyframes beat { 0%, 100% { transform: scale(1); } 15% { transform: scale(1.3); } 30% { transform: scale(1); } 45% { transform: scale(1.18); } }
.label::after { content: "";''')

# ---------- more butterflies ----------
rep('.bf6 { top: 22%; left: 7%; width: 40px; animation-delay: -4s; }', '''.bf6 { top: 22%; left: 7%; width: 40px; animation-delay: -4s; }
.bf7 { top: 38%; left: 4%; width: 38px; z-index: 3; animation-delay: -2.5s; }
.bf8 { top: 16%; right: 7%; width: 34px; z-index: 4; animation-delay: -6s; }
.bf9 { top: 120px; left: 7%; width: 36px; z-index: 3; animation-delay: -1.5s; }
.bf10 { top: 46%; right: 7%; width: 34px; animation-delay: -3s; }
.bf11 { top: 52%; left: 5%; width: 36px; z-index: 4; animation-delay: -4.5s; }
.bf12 { top: 30px; right: 8%; width: 44px; animation-delay: -2s; }
.bf13 { bottom: 14%; right: 5%; width: 40px; animation-delay: -5.5s; }''')

# ---------- save the date: countdown boxes pop in one by one ----------
c += '''
/* ---------- extra entrances ---------- */
.countdown.rv > div { opacity: 0; transform: translateY(16px) scale(.88); transition: opacity .6s ease, transform .8s cubic-bezier(.2, 1.3, .4, 1); }
.countdown.rv.in > div { opacity: 1; transform: none; }
.countdown.rv.in > div:nth-child(1) { transition-delay: .3s; }
.countdown.rv.in > div:nth-child(2) { transition-delay: .42s; }
.countdown.rv.in > div:nth-child(3) { transition-delay: .54s; }
.countdown.rv.in > div:nth-child(4) { transition-delay: .66s; }
.divider.rv i, .royal-sep.rv i { scale: 0 1; transition: scale 1.3s cubic-bezier(.2, .7, .2, 1) calc(var(--d, 0s) + .3s); }
.divider.rv.in i, .royal-sep.rv.in i { scale: 1 1; }
.closing .divider.rv i:first-child, .royal-sep.rv i:first-child { transform-origin: 100% 50%; }
.closing .divider.rv i:last-child, .royal-sep.rv i:last-child { transform-origin: 0 50%; }
'''

# ---------- the royal ending: divider, then a closing that fits one screen ----------
rep('.closing.royal { background: var(--veil), var(--pat), linear-gradient(#4e0a1f, #2c0512); padding: 30px 20px 0; }',
    '''.closing.royal { background: var(--veil), var(--pat), linear-gradient(#4e0a1f, #2c0512); padding: 26px 20px 0; min-height: var(--vh); display: flex; flex-direction: column; align-items: center; }
/* gold beaded edge + rose divider between venue and closing */
.closing.royal::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 8px; background: radial-gradient(circle, #d8b46a 2px, transparent 2.6px) 0 50% / 14px 8px repeat-x; opacity: .8; }
.royal-sep { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; margin: auto 0 22px; }
.royal-sep i { flex: 1; max-width: 150px; height: 1px; background: linear-gradient(90deg, transparent, #d8b46a); }
.royal-sep i:last-child { background: linear-gradient(270deg, transparent, #d8b46a); }
.royal-sep b { width: 7px; height: 7px; rotate: 45deg; background: #d8b46a; }
.royal-sep img { width: 34px; filter: drop-shadow(0 3px 6px rgba(0, 0, 0, .35)); }''')
rep('  position: relative;\n  width: min(62vw, 260px);\n  aspect-ratio: 4 / 5;\n  margin: 0 auto 22px;',
    '  position: relative;\n  width: min(58vw, 250px, 27vh);\n  aspect-ratio: 4 / 5;\n  margin: 0 auto 18px;\n  overflow: hidden;')
rep('.cl-lead { font-style: italic; font-size: 19px; color: #f1dccf; }', '''.cl-frame.in img { animation: breathe 9s ease-in-out 1.5s infinite alternate; }
@keyframes breathe { to { transform: scale(1.06); } }
.cl-lead { font-style: italic; font-size: clamp(16px, 2.4vh, 19px); color: #f1dccf; }''')
rep('.see { font: 400 clamp(52px, 15vw, 64px)/1.1 var(--script); color: #f6dca0; margin-top: 2px; }',
    '.see { font: 400 clamp(44px, min(15vw, 8.5vh), 92px)/1.1 var(--script); color: #f6dca0; margin-top: 2px; }')
rep('  margin: 34px -20px 0;\n  padding: 0 20px min(30vw, 150px);',
    '  align-self: stretch;\n  margin: auto -20px 0;\n  padding: 22px 20px calc(min(60vw, 40vh, 440px) * .42);')
rep('.ft-rose { position: absolute; bottom: -4px; width: min(60vw, 330px); max-width: none; }',
    '''.ft-rose { position: absolute; bottom: -4px; width: min(60vw, 40vh, 440px); max-width: none; transform: translateY(45%); opacity: 0; transition: transform 1.6s cubic-bezier(.16, .8, .24, 1) .3s, opacity 1.2s ease .3s; }
.credit.rv { transform: none; }
.credit.in .ft-rose { transform: none; opacity: 1; }''')
rep('''  .cl-frame { width: 300px; }
  .see { font-size: clamp(64px, 7vw, 92px); }
  .families { font-size: 21px; }
  .ft-rose { width: min(40vw, 460px); }
  .credit { padding-bottom: min(19vw, 210px); }
''', '''  .cl-frame { width: min(280px, 27vh); }
  .families { font-size: 20px; }
''')

# reduced motion: no flying or swinging, still fade in
rep('  .op-dove { display: none; }\n}', '''  .op-dove, .op-bfly, .h-bfly { display: none; }
  .label.rv.in, .label.in .lb-rose, .heart-beat, .cl-frame.in img { animation: none; }
  .label.rv { transform: none; }
}''')

open(p, 'w', encoding='utf-8').write(c)

h = open('src/index.html', encoding='utf-8').read()
assert '<footer class="credit">' in h
h = h.replace('<footer class="credit">', '<footer class="credit rv">')
open('src/index.html', 'w', encoding='utf-8').write(h)
print('ok')
