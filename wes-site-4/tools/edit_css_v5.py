import re
p = 'src/css/style.css'
c = open(p, encoding='utf-8').read()


def rep(a, b):
    global c
    assert a in c, a[:70]
    c = c.replace(a, b)


def cut(a, b, new):
    """replace from marker a up to (not including) marker b"""
    global c
    i = c.index(a)
    j = c.index(b, i)
    c = c[:i] + new + c[j:]


# alpana pattern instead of the checked lattice
c = re.sub(r'  --pat: url\("data:image/svg\+xml,[^\n]*\n', '  --pat: url(../assets/alpana.webp) center top / 620px auto repeat;\n', c)

# reveal: softer, and staggered inside a section
rep('.rv { opacity: 0; transform: translateY(26px); transition: opacity .9s ease, transform 1.1s cubic-bezier(.2, .7, .2, 1); }',
    '.rv { opacity: 0; transform: translateY(34px) scale(.98); transition: opacity 1s ease, transform 1.3s cubic-bezier(.16, .8, .24, 1); transition-delay: var(--d, 0s); }')

# hero: bigger sub line and date, names rise out of a soft blur instead of the clip wipe
rep('.h-sub { font: italic 400 21px/1.4 var(--serif); color: var(--ink); }', '.h-sub { font: italic 500 clamp(24px, 6.6vw, 28px)/1.35 var(--serif); color: var(--ink); text-shadow: 0 1px 10px rgba(255, 255, 255, .8); }')
rep('''  margin-top: 10px;
  padding: 6px 14px;
  font: 600 clamp(9.5px, 2.9vw, 11px)/1.4 var(--caps);''', '''  margin-top: 12px;
  padding: 8px 16px;
  font: 600 clamp(11.5px, 3.5vw, 13.5px)/1.4 var(--caps);''')
cut('.hero .ink {', '\n.hm {', '''.hero .ink { opacity: 0; transform: translateY(28px) scale(.96); filter: blur(10px); transition: opacity 1.6s ease, transform 2.2s cubic-bezier(.16, .8, .24, 1), filter 1.6s ease; }
.hero.in .ink { opacity: 1; transform: none; filter: blur(0); }
.hero.in .h-kicker { transition-delay: .5s; }
.hero.in .nm:first-child { transition-delay: .8s; }
.hero.in .amp { transition-delay: 1.2s; }
.hero.in .nm:last-child { transition-delay: 1.35s; }
.hero.in .h-sub { transition-delay: 1.8s; }
.hero.in .h-date { transition-delay: 2.05s; }
''')
rep('transition: opacity 1s ease 4.2s;\n}\n.hero.in .h-hint', 'transition: opacity 1s ease 2.8s;\n}\n.hero.in .h-hint')

# butterflies: drift + wing beat (scale runs separately from the drift transform)
rep('.bf1 { top: 26px; left: 8%; width: 50px; }\n.bf2 { top: 52%; left: 5%; width: 46px; animation-delay: -3.5s; }', '''.fly.flap { animation: flutter 7s ease-in-out infinite alternate, flap .32s ease-in-out infinite alternate; }
@keyframes flap { to { scale: .6 1; } }
.bf1 { top: 26px; left: 8%; width: 50px; }
.bf2 { top: 52%; left: 5%; width: 40px; animation-delay: -3.5s; }
.bf3 { top: 34px; right: 9%; width: 44px; animation-delay: -2s; }
.bf4 { top: 30px; left: 6%; width: 38px; z-index: 3; animation-delay: -5s; }
.bf5 { top: 30px; right: 8%; width: 44px; animation-delay: -1s; }
.bf6 { top: 22%; left: 7%; width: 40px; animation-delay: -4s; }''')

# couple: parents on separate lines, card catches a gold shine as it lands
rep('.p-parents { font-size: 17px; font-weight: 500; }', '''.p-rel { margin-bottom: 2px; }
.p-parents { font-size: 17px; font-weight: 500; line-height: 1.4; }
.label::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(105deg, transparent 40%, rgba(255, 255, 255, .75) 50%, transparent 60%) -150% 0 / 250% 100% no-repeat; }
.label.in::after { animation: shine 1.8s ease .9s both; }
@keyframes shine { to { background-position: 150% 0; } }
.p-city { margin-top: 4px; }''')

# letter section: the parchment unrolls downward
rep('/* ---------- 4 · first look ---------- */', '''/* ---------- 3b · letter from both families ---------- */
.letter-sec { background: var(--pat), linear-gradient(#f7e9e4, #f4e2cd); padding: 72px 14px 64px; }
.scroll { position: relative; width: min(100%, 430px); margin: 4px auto 0; padding-top: 10%; cursor: pointer; outline-offset: 6px; }
.sc-top { position: absolute; top: 0; left: 0; width: 100%; z-index: 3; pointer-events: none; }
.sc-paper {
  position: relative;
  margin: 0 15.7% 0 16.2%;
  display: grid;
  grid-template-rows: 0fr;
  background: radial-gradient(ellipse at 50% 40%, #fff8e6, #f6e4bf 70%, #ecd3a4);
  box-shadow: inset 6px 0 10px -6px rgba(120, 70, 20, .35), inset -6px 0 10px -6px rgba(120, 70, 20, .35);
  transition: grid-template-rows 2.2s cubic-bezier(.45, 0, .2, 1);
}
.scroll.open .sc-paper { grid-template-rows: 1fr; }
.sc-in { min-height: 0; overflow: hidden; padding: 0 9%; opacity: 0; transition: opacity 1.2s ease .9s; }
.scroll.open .sc-in { opacity: 1; }
.sc-in::before, .sc-in::after { content: ""; display: block; height: 26px; }
.sc-ganesh { width: 40px; margin-bottom: 8px; }
.sc-dear { font: 400 clamp(28px, 8vw, 34px)/1.15 var(--script); color: var(--rose-d); margin-bottom: 8px; }
.sc-msg { font-size: clamp(15.5px, 4.3vw, 18px); line-height: 1.55; margin-bottom: 10px; }
.sc-sign { font-style: italic; color: var(--muted); font-size: 16px; margin-top: 6px; }
.sc-sign span { display: block; margin-top: 4px; font: 600 10.5px/1.5 var(--caps); letter-spacing: .14em; text-transform: uppercase; color: var(--rose-d); font-style: normal; }
.sc-bottom { position: relative; z-index: 3; width: 100%; margin-top: -3%; filter: drop-shadow(0 10px 12px rgba(80, 30, 10, .25)); }
.sc-seal { position: absolute; z-index: 4; left: 50%; top: 0; margin-top: 7%; width: 24%; translate: -58% 0; transition: transform .8s cubic-bezier(.3, .6, .4, 1), opacity .6s ease; animation: floaty 3s ease-in-out infinite; }
.scroll.open .sc-seal { transform: scale(1.3) rotate(-10deg); opacity: 0; pointer-events: none; }
.sc-hint { margin: 18px 0 0; transition: opacity .6s; }
.scroll.open + .sc-hint { opacity: 0; }

/* ---------- 4 · first look ---------- */''')

# event cards: one colour per ceremony, each with its prop
rep('.main-ev { background: #fff; border-color: rgba(179, 18, 58, .45); }', '''.ev-card { position: relative; padding-right: 98px; }
.ev-prop { position: absolute; right: 8px; top: 50%; width: 84px; translate: 0 -50%; filter: drop-shadow(0 6px 8px rgba(60, 20, 0, .2)); opacity: 0; transform: scale(.6) rotate(-12deg); transition: transform 1s cubic-bezier(.2, 1.3, .4, 1) .55s, opacity .6s ease .55s; }
.ev.in .ev-prop { opacity: 1; transform: none; }
.ev-haldi { background: linear-gradient(160deg, #fff7d9, #fde49a); border-color: rgba(214, 160, 20, .55); }
.ev-haldi h3 { color: #a06a00; }
.ev-mehendi, .ev-wedding { color: #fbeee4; border-color: rgba(235, 201, 127, .7); }
.ev-mehendi { background: linear-gradient(160deg, #7e1733, #560b21); }
.ev-wedding { background: linear-gradient(160deg, #c91f47, #8f1032); }
.ev-mehendi h3, .ev-wedding h3 { color: #f8dc9c; }
.ev-mehendi .ev-when, .ev-wedding .ev-when { color: #f1cf8a; }
.ev-mehendi .dress, .ev-wedding .dress { color: #f3dccf; }
.ev-sangeet { background: linear-gradient(160deg, #ffeef3, #f9c6d5); border-color: rgba(214, 90, 130, .5); }
.ev-sangeet h3 { color: #b0275a; }
.ev-reception { background: linear-gradient(160deg, #fffaf1, #f3e3c6); }''')

# varmala: shorter scene on phones, heading close to the arch, no pin
rep('.varmala .stage { background: var(--pat), linear-gradient(#fde3bf, #f8cdbf); }', '''.varmala .stage { height: min(var(--vh), 162vw); background: var(--pat), linear-gradient(#fde3bf, #f8cdbf); }
.varmala .eyebrow { top: 30px; }
.varmala .script-line { font-size: clamp(30px, 8.8vw, 42px); }''')
rep('.vm-text { position: absolute; left: 0; right: 0; top: calc(max(8%, 56px) + 26px);', '.vm-text { position: absolute; left: 0; right: 0; top: 54px;')

# venue + closing: one royal maroon ending
cut('/* ---------- 9 · venue ---------- */', '/* ---------- wide screens', '''/* ---------- 9 & 10 · the royal ending: venue, blessing, footer ---------- */
.royal { --veil: linear-gradient(rgba(58, 5, 20, .62), rgba(58, 5, 20, .62)); color: #f6eadb; }
.royal .eyebrow { color: #ebc97f; }
.royal .title { color: #f6dca0; }
.venue.royal { background: var(--veil), var(--pat), linear-gradient(#5e0d26, #4e0a1f); padding: 78px 20px 46px; }
/* lace edge where the story ends and the maroon begins */
.venue.royal::before { content: ""; position: absolute; top: -1px; left: 0; right: 0; height: 22px; z-index: 1; background: radial-gradient(circle at 50% 0, #ddcbe8 13px, transparent 14px) 0 0 / 30px 22px repeat-x; }
.venue.royal::after { content: ""; position: absolute; top: 26px; left: 50%; width: min(70%, 420px); height: 1px; translate: -50% 0; background: linear-gradient(90deg, transparent, #c9a35b, transparent); }
.road { position: relative; height: 150px; margin: 0 -20px 22px; }
.road::before { content: ""; position: absolute; left: 0; right: 0; bottom: 12px; height: 30px; background: rgba(0, 0, 0, .28); }
.lane { position: absolute; left: 0; right: 0; bottom: 26px; height: 2px; background: repeating-linear-gradient(90deg, rgba(235, 201, 127, .8) 0 18px, transparent 18px 34px); }
.car { position: absolute; left: 8%; bottom: 20px; width: 60%; z-index: 2; }
.pin { position: absolute; right: 9%; bottom: 34px; width: 44px; z-index: 1; animation: bob 2.4s ease-in-out infinite; }
.pin::before { content: ""; position: absolute; left: 50%; top: 30px; width: 2px; height: 44px; margin-left: -1px; background: #ebc97f; }
.pin img { position: relative; width: 44px; }
@keyframes bob { 50% { transform: translateY(-6px); } }
.venue-card { --aw: min(calc(100vw - 40px), 440px); padding-bottom: 34px; color: var(--ink); box-shadow: none; filter: drop-shadow(0 18px 30px rgba(0, 0, 0, .35)); }
.v-label { font: 600 11px/1.5 var(--caps); letter-spacing: .26em; text-transform: uppercase; color: var(--rose-d); margin-bottom: 6px; }
.v-addr { font-size: 20px; font-weight: 500; line-height: 1.4; }
.v-time { font: 600 10.5px/1.6 var(--caps); letter-spacing: .12em; color: var(--gold-d); margin-top: 8px; }
.btns { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 18px; }
.btn {
  padding: 12px 20px;
  border-radius: 999px;
  border: 1px solid var(--rose);
  background: linear-gradient(#c21d45, #8f1032);
  color: #fff;
  font: 600 11px/1 var(--caps);
  letter-spacing: .14em;
  text-transform: uppercase;
  text-decoration: none;
  box-shadow: 0 6px 14px rgba(143, 16, 50, .3);
}
.btn.ghost { background: transparent; color: var(--rose); box-shadow: none; }

.closing.royal { background: var(--veil), var(--pat), linear-gradient(#4e0a1f, #2c0512); padding: 30px 20px 0; }
.cl-frame {
  position: relative;
  width: min(62vw, 260px);
  aspect-ratio: 4 / 5;
  margin: 0 auto 22px;
  padding: 5px;
  border-radius: 50% 50% 14px 14px / 38% 38% 14px 14px;
  background: linear-gradient(#f6dc98, #b98a3e 40%, #f3d48c 70%, #a67a33);
  box-shadow: 0 0 0 7px rgba(246, 220, 152, .1), 0 22px 44px rgba(0, 0, 0, .4);
}
.cl-frame img { width: 100%; height: 100%; object-fit: contain; object-position: 50% 100%; padding: 14% 6% 0; border-radius: inherit; background: radial-gradient(ellipse at 50% 30%, #fffaf0, #f3dcc0); }
.cl-lead { font-style: italic; font-size: 19px; color: #f1dccf; }
.see { font: 400 clamp(52px, 15vw, 64px)/1.1 var(--script); color: #f6dca0; margin-top: 2px; }
.closing .divider { margin: 6px 0 10px; }
.families { font-style: italic; font-size: 18px; color: #e9d6c8; }
.families span { display: block; margin-top: 6px; font: 600 11.5px/1.5 var(--caps); letter-spacing: .18em; text-transform: uppercase; font-style: normal; color: #ebc97f; }
/* footer: credit line resting on a bed of roses */
.credit {
  position: relative;
  margin: 34px -20px 0;
  padding: 0 20px min(30vw, 150px);
  font: 600 10px/1.6 var(--caps);
  letter-spacing: .2em;
  text-transform: uppercase;
  color: rgba(255, 240, 225, .6);
}
.credit p { position: relative; z-index: 2; }
.credit a { color: #f6dca0; text-decoration: none; }
.ft-rose { position: absolute; bottom: -4px; width: min(60vw, 330px); max-width: none; }
.ft-l { left: -6%; }
.ft-r { right: -6%; scale: -1 1; }

''')

# wide screens
rep('''  /* venue */
  .road { max-width: 940px; height: 210px; margin: 0 auto 34px; }''', '''  /* event props sit on the side away from the stem */
  .ev:nth-of-type(odd) .ev-card { padding: 16px 18px 15px 110px; }
  .ev:nth-of-type(odd) .ev-prop { right: auto; left: 12px; }
  .ev-prop { width: 92px; }
  .varmala .eyebrow { top: max(7%, 46px); }
  .vm-text { top: calc(max(7%, 46px) + 26px); }

  /* venue */
  .road { max-width: 940px; height: 210px; margin: 0 auto 34px; }''')
cut('  /* closing */\n', '}\n\n/* reduced motion', '''  /* closing */
  .cl-frame { width: 300px; }
  .see { font-size: clamp(64px, 7vw, 92px); }
  .families { font-size: 21px; }
  .ft-rose { width: min(40vw, 460px); }
  .credit { padding-bottom: min(19vw, 210px); }
''')
rep('  .op-hang, .hang { width: 84px; }', '  .hang { width: 84px; }')
rep('.op-cloud, .op-hang, .op-dove, .envelope, .ganesh,', '.op-cloud, .op-pillar, .op-dove, .envelope, .ganesh, .sc-seal, .label::after,')

open(p, 'w', encoding='utf-8').write(c)
print('ok')
