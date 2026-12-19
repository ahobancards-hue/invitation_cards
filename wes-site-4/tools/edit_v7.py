import re

# ---------------- HTML ----------------
p = 'src/index.html'
h = open(p, encoding='utf-8').read()


def rh(a, b):
    global h
    assert a in h, a[:70]
    h = h.replace(a, b)


rh('    <img class="op-bfly" src="assets/bfly-2.webp" alt="" width="220" height="149">\n', '')
# letter hint sits above the scroll, so the scroll can never cover it
rh('  <p class="hint sc-hint rv">Tap the letter to open it</p>\n', '')
rh('  <div class="scroll rv" id="scroll"', '  <p class="sc-hint rv"><span class="dot"></span>Tap the letter to open it</p>\n  <div class="scroll rv" id="scroll"')
# date: "Save the Date" is the heading, Saturday sits under the date
rh('''  <p class="eyebrow rv">Save the Date</p>
  <h2 class="title rv">Saturday</h2>''', '''  <p class="eyebrow rv">Mark your calendar</p>
  <h2 class="title rv">Save the Date</h2>''')
rh('  <p class="when rv">Wedding ceremony at 7:30 PM onwards</p>', '  <p class="day rv">Saturday</p>\n  <p class="when rv">Wedding ceremony at 7:30 PM onwards</p>')
open(p, 'w', encoding='utf-8').write(h)

# ---------------- CSS ----------------
p = 'src/css/style.css'
c = open(p, encoding='utf-8').read()


def rc(a, b):
    global c
    assert a in c, a[:70]
    c = c.replace(a, b)


# phone: envelope fits in the gap between the pillars
rc('  --w: min(72vw, 380px, 44vh);', '  --w: min(58vw, 380px, 44vh);')
rc('@media (min-aspect-ratio: 1/1) {', '@media (min-aspect-ratio: 1/1) {\n  .op-inner { --w: min(72vw, 380px, 44vh); }')

# landing butterfly gone
c = re.sub(r'\.op-bfly, \.h-bfly \{', '.h-bfly {', c)
c = re.sub(r'\.op-bfly \{ top: 30%;[^\n]*\n', '', c)
c = c.replace('.op-dove, .op-bfly, .h-bfly { display: none; }', '.op-dove, .h-bfly { display: none; }')

# hero lines drop in from above, one after another
rc('.hero .ink { opacity: 0; transform: translateY(28px) scale(.96);', '.hero .ink { opacity: 0; transform: translateY(-30px) scale(.96);')

# phones: when the address bar slides away the screen grows by --bar; pinned scenes are made that much
# taller with their content kept clear of the bottom, so no white strip shows under them
rc('@supports (height: 100svh) { :root { --vh: 100svh; } }',
   '@supports (height: 100svh) { :root { --vh: 100svh; } }\n:root { --bar: 0px; }\n@supports (height: 100lvh) { :root { --bar: calc(100lvh - 100svh); } }')
rc('.hero .stage, .scene .stage { position: relative; height: var(--vh); overflow: hidden; }',
   '.hero .stage, .scene .stage { position: relative; height: var(--vh); overflow: hidden; }\n.hero .stage, .firstlook .stage { height: calc(var(--vh) + var(--bar)); }')
rc('  bottom: 4%;\n  z-index: 3;\n  opacity: 0;', '  bottom: calc(4% + var(--bar));\n  z-index: 3;\n  opacity: 0;')
rc('.hf { position: absolute; bottom: 0;', '.hf { position: absolute; bottom: var(--bar);')
rc('  padding: 56px 12px 20px;', '  padding: 56px 12px calc(20px + var(--bar));')
rc('  bottom: 14px;\n  z-index: 6;', '  bottom: calc(14px + var(--bar));\n  z-index: 6;')
rc('.fl-bride, .fl-groom { position: absolute; bottom: 8%;', '.fl-bride, .fl-groom { position: absolute; bottom: calc(8% + var(--bar));')
rc('.firstlook .stage::after, .varmala .stage::after {', '.firstlook .stage::after { bottom: calc(-1% + var(--bar)) !important; }\n.firstlook .stage::after, .varmala .stage::after {')
# the wrap behind everything is no longer plain white, so any sub-pixel gap blends in
rc('.wrap {\n  position: relative;\n  background: var(--ivory);', '.wrap {\n  position: relative;\n  background: #f6e6d6;')

# reveals start a little before an element reaches the screen (see main.js) and arches open faster
rc('.arch.rv .rv { transition-delay: calc(var(--d, 0s) + .45s); }', '.arch.rv .rv { transition-delay: calc(var(--d, 0s) + .3s); }\n.arch.rv { transition-duration: 1s, 1.3s, 1.2s, 1.6s, 1.3s; }')

# letter hint: a clear pill above the scroll, gone once it is open
rc('.sc-hint { margin: 44px 0 0; transition: opacity .6s; }\n.scroll.open + .sc-hint { opacity: 0; }',
   '.sc-hint { display: inline-flex; align-items: center; gap: 9px; margin: -12px 0 18px; padding: 7px 16px; border-radius: 99px; background: rgba(255, 250, 243, .85); box-shadow: 0 4px 14px rgba(120, 60, 30, .12); font-style: italic; font-size: 16px; color: var(--rose-d); }\n.letter-sec:has(.scroll.open) .sc-hint { opacity: 0; transition: opacity .6s; }')

# date: Saturday under the buds
rc('.when { font-style: italic; font-size: 19px; margin-top: 26px; }',
   '.day { font: 400 clamp(38px, 11vw, 50px)/1.1 var(--script); color: var(--rose-d); margin-top: 18px; }\n.when { font-style: italic; font-size: 19px; margin-top: 4px; }')

# phones: butterflies drift less
c += '''
/* phones: calmer butterflies */
@media (max-width: 767px) {
  .fly { animation-name: flutterSm; animation-duration: 9s; }
  .fly.flap { animation-name: flutterSm, flapSm; }
  .hero.in .h-bfly { animation-name: crossSm, flapSm; }
}
@keyframes flutterSm {
  0% { transform: translate(0, 0) rotate(-3deg); }
  50% { transform: translate(-5px, -7px) rotate(3deg); }
  100% { transform: translate(3px, -2px) rotate(-1deg); }
}
@keyframes flapSm { to { scale: .78 1; } }
@keyframes crossSm {
  0% { transform: translate(0, 0) rotate(6deg); opacity: 0; }
  6% { opacity: 1; }
  33% { transform: translate(42vw, -24px) rotate(-3deg); }
  66% { transform: translate(84vw, 10px) rotate(4deg); }
  92% { opacity: 1; }
  100% { transform: translate(126vw, -6px) rotate(2deg); opacity: 0; }
}
'''
open(p, 'w', encoding='utf-8').write(c)

# ---------------- JS ----------------
p = 'src/js/main.js'
j = open(p, encoding='utf-8').read()


def rj(a, b):
    global j
    assert a in j, a[:70]
    j = j.replace(a, b)


# music stops the moment the guest leaves the page or the screen turns off; resumes on return if it was on
rj('''  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isOn() && music.paused) music.play().catch(() => {});
  });''', '''  document.addEventListener('visibilitychange', () => {
    if (document.hidden) music.pause();
    else if (isOn() && music.paused) music.play().catch(() => {});
  });
  addEventListener('pagehide', () => music.pause());''')
# reveal a little before the element is on screen, so no empty area shows first
rj("}), { rootMargin: '0px 0px -12% 0px' });", "}), { rootMargin: '0px 0px 8% 0px' });")
open(p, 'w', encoding='utf-8').write(j)
print('ok')
