p = 'src/index.html'
h = open(p, encoding='utf-8').read()


def rep(a, b):
    global h
    assert a in h, a[:60]
    h = h.replace(a, b)


# the opener's own pictures load first; the hero's come right after
rep('''<link rel="preload" as="image" href="assets/sky.webp">
<link rel="preload" as="image" href="assets/sky-lake.webp">
<link rel="preload" as="image" href="assets/mandap.webp">''', '''<link rel="preload" as="image" href="assets/sky.webp" fetchpriority="high">
<link rel="preload" as="image" href="assets/env-back.webp" fetchpriority="high">
<link rel="preload" as="image" href="assets/env-front.webp" fetchpriority="high">
<link rel="preload" as="image" href="assets/env-flap.webp" fetchpriority="high">
<link rel="preload" as="image" href="assets/seal.webp" fetchpriority="high">
<link rel="preload" as="image" href="assets/pillar.webp" fetchpriority="high">''')
# 600 KB of music should not compete with the first screen; main.js starts it loading after the page is up
rep('<audio id="music" src="assets/music.mp3" preload="auto" loop playsinline></audio>',
    '<audio id="music" src="assets/music.mp3" preload="none" loop playsinline></audio>')
rep('<div class="opener" id="opener"', '<div class="opener wait" id="opener"')
# show the whole opener at once, as soon as its pictures are decoded (never wait more than 2.5 s)
rep('''  <div class="burst" aria-hidden="true"></div>
</div>''', '''  <div class="burst" aria-hidden="true"></div>
</div>
<script>
(() => {
  const o = document.getElementById('opener'), show = () => o.classList.remove('wait');
  Promise.all([...o.querySelectorAll('.op-pillar, .envelope img, .op-sky')].map(i => i.decode().catch(() => {}))).then(show);
  setTimeout(show, 2500);
})();
</script>''')
open(p, 'w', encoding='utf-8').write(h)

p = 'src/css/style.css'
c = open(p, encoding='utf-8').read()


def rc(a, b):
    global c
    assert a in c, a[:60]
    c = c.replace(a, b)


# head, envelope and hint stack in normal flow, so they can never overlap
rc('  --w: min(72vw, 380px, 50vh);', '  --w: min(72vw, 380px, 44vh);')
rc('  transition: transform 2.8s cubic-bezier(.3, 0, .2, 1), filter 2.4s ease;\n}',
   '  transition: transform 2.8s cubic-bezier(.3, 0, .2, 1), filter 2.4s ease, opacity .9s ease;\n}\n'
   '.opener.wait .op-inner, .opener.wait .op-pillar { opacity: 0; }\n'
   '.opener.wait .op-pillar { animation-play-state: paused; }')
rc('.op-head { position: absolute; left: 0; right: 0; top: max(9%, 50px); transition:',
   '.op-head { margin-bottom: clamp(14px, 3.5vh, 34px); transition:')
rc('''  color: var(--ink);
  margin-bottom: 34px;
}
.op-date::before''', '''  color: var(--ink);
}
.op-date::before''')
rc('''  display: flex;
  position: absolute;
  left: 0; right: 0;
  top: calc(50% + var(--w) * .44 + 22px); /* under the envelope */
  justify-content: center;''', '''  display: flex;
  margin-top: clamp(16px, 3vh, 26px);
  justify-content: center;''')
rc('  .op-names { font-size: clamp(56px, 6vw, 88px); }', '  .op-names { font-size: clamp(44px, min(6vw, 11vh), 88px); }')
open(p, 'w', encoding='utf-8').write(c)

p = 'src/js/main.js'
j = open(p, encoding='utf-8').read()
a = "  addEventListener('load', () => {\n    ScrollTrigger.refresh();"
assert a in j
j = j.replace(a, "  addEventListener('load', () => {\n    music.preload = 'auto';\n    ScrollTrigger.refresh();")
open(p, 'w', encoding='utf-8').write(j)
print('ok')
