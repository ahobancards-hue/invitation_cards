"""v5: music, clips preloaded in page order, couple ducks before the flap opens, richer hero, no unused stills."""
import os, re

SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src')


def patch(rel, pairs):
    p = os.path.join(SRC, rel)
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (rel, a[:80])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)


patch('js/main.js', [
    # Shubho Drishti: the clip shows the leaves lowering, so the tap-to-reveal version is gone
    ("      map: 'ম্যাপ দেখুন', cal: 'ক্যালেন্ডারে রাখুন', tapHaldi: 'ছুঁয়ে হলুদ ছড়ান', tapDrishti: 'ছুঁয়ে দেখুন শুভদৃষ্টি',",
     "      map: 'ম্যাপ দেখুন', cal: 'ক্যালেন্ডারে রাখুন', tapHaldi: 'ছুঁয়ে হলুদ ছড়ান',"),
    ("      map: 'View map', cal: 'Add to calendar', tapHaldi: 'Tap to sprinkle haldi', tapDrishti: 'Tap for Shubho Drishti',",
     "      map: 'View map', cal: 'Add to calendar', tapHaldi: 'Tap to sprinkle haldi',"),
    ("    const side = i % 2 ? 'right' : 'left', tapDrishti = e.id === 'bibaho' && !C.videos['drishti-1'];\n",
     "    const side = i % 2 ? 'right' : 'left', pic = e.id === 'bibaho' ? 'drishti-1' : e.id;\n"),
    ("      ? `<button class=\"art haldi\" type=\"button\" aria-label=\"${T.en.tapHaldi}\"><img class=\"sway fade-b\" src=\"img/haldi.webp\"",
     "      ? `<button class=\"art haldi\" type=\"button\" aria-label=\"${T.en.tapHaldi}\"><img class=\"sway fade-b\" src=\"vid/haldi.webp\""),
    ("      : tapDrishti\n"
     "        ? `<button class=\"art drishti sway\" type=\"button\" aria-label=\"${T.en.tapDrishti}\"><img src=\"img/drishti-1.webp\" alt=\"Shubho Drishti: the bride hiding behind betel leaves\" width=\"475\" height=\"326\" loading=\"lazy\"><img class=\"d2\" src=\"img/drishti-2.webp\" alt=\"\" width=\"468\" height=\"326\" loading=\"lazy\"></button>`\n"
     "        : `<div class=\"art\"><img class=\"sway${e.id === 'aiburobhat' || e.id === 'bibaho' ? '' : ' fade-b'}\" src=\"img/${e.id === 'bibaho' ? 'drishti-1' : e.id}.webp\" alt=\"${T.en[e.id][0]}\" loading=\"lazy\"></div>`;\n"
     "    const tap = e.id === 'haldi' ? 'tapHaldi' : tapDrishti ? 'tapDrishti' : '';\n",
     "      : `<div class=\"art\"><img class=\"sway${e.id === 'aiburobhat' || e.id === 'bibaho' ? '' : ' fade-b'}\" src=\"vid/${pic}.webp\" alt=\"${T.en[e.id][0]}\" loading=\"lazy\"></div>`;\n"
     "    const tap = e.id === 'haldi' ? 'tapHaldi' : '';\n"),
    ("  /* ---------- shubho drishti: tap (or wait) and the betel leaves lower ---------- */\n"
     "  const dr = $('.drishti');\n  if (dr) {\n"
     "  dr.addEventListener('click', () => { dr.classList.toggle('seen'); dr.dataset.tapped = 1; });\n"
     "  new IntersectionObserver(([e], o) => {\n    if (!e.isIntersecting) return;\n    o.disconnect();\n"
     "    setTimeout(() => dr.dataset.tapped || dr.classList.add('seen'), 2600);\n  }, { threshold: .7 }).observe(dr);\n  }\n\n", ""),
    # clips: on screen -> stream at once; meanwhile fetch the rest one by one, in page order, so later sections
    # (blessings, the ending) are already in memory by the time the guest scrolls there
    ("  const vio = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {\n"
     "    if (!isIntersecting) return v.pause();\n"
     "    if (!v.src) { v.poster = v.dataset.poster; v.src = v.dataset.src; }\n"
     "    v.play().catch(() => {});\n"
     "  }), { rootMargin: '60% 0px' });\n",
     "  const clips = [];\n"
     "  const fetchClip = v => v.job ||= fetch(v.dataset.src).then(r => { if (!r.ok) throw r.status; return r.blob(); })\n"
     "    .then(b => { v.src ||= URL.createObjectURL(b); }, () => { v.src ||= v.dataset.src; });\n"
     "  const vio = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {\n"
     "    v.on = isIntersecting;\n"
     "    if (!isIntersecting) return v.pause();\n"
     "    if (!v.job && !v.src) v.src = v.dataset.src; // reached before its turn in the queue: stream it now\n"
     "    (v.job || Promise.resolve()).then(() => v.on && v.play().catch(() => {}));\n"
     "  }), { rootMargin: '30% 0px' });\n"
     "  const next = () => { const v = clips.find(c => !c.job && !c.src); if (v) fetchClip(v).then(next); };\n"
     "  addEventListener('load', next);\n"),
    ("    const n = (img.getAttribute('src').match(/^img\\/([\\w-]+)\\.webp$/) || [])[1], wh = C.videos[n];\n",
     "    const n = (img.getAttribute('src').match(/^vid\\/([\\w-]+)\\.webp$/) || [])[1], wh = C.videos[n];\n"),
    ("    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' });\n",
     "    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: img.getAttribute('src') });\n"),
    ("    Object.assign(v.dataset, { src: `vid/${n}.mp4`, poster: `vid/${n}.webp`, a: img.dataset.a || '' });\n",
     "    Object.assign(v.dataset, { src: `vid/${n}.mp4`, a: img.dataset.a || '' });\n"),
    ("    img.replaceWith(v);\n    vio.observe(v);\n", "    img.replaceWith(v);\n    clips.push(v);\n    vio.observe(v);\n"),
    # music: starts with the seal tap (a tap is needed before browsers allow sound), toggled by the button
    ("  $('#seal').addEventListener('click', () => {\n    if (env.classList.contains('open')) return;\n",
     "  /* ---------- music ---------- */\n"
     "  const music = $('#music'), mbtn = $('#mbtn');\n"
     "  const setMusic = on => { (on ? music.play() : Promise.resolve(music.pause())).catch(() => {}); };\n"
     "  music.addEventListener('play', () => mbtn.classList.add('on'));\n"
     "  music.addEventListener('pause', () => mbtn.classList.remove('on'));\n"
     "  mbtn.addEventListener('click', () => { mbtn.dataset.off = music.paused ? '' : 1; setMusic(music.paused); });\n"
     "  // pause while the guest is in another app/tab, resume when they come back (unless they turned it off)\n"
     "  document.addEventListener('visibilitychange', () => document.hidden ? music.pause() : env.classList.contains('open') && !mbtn.dataset.off && setMusic(true));\n\n"
     "  $('#seal').addEventListener('click', () => {\n    if (env.classList.contains('open')) return;\n    setMusic(true);\n"),
])

patch('index.html', [
    ('<meta property="og:image" content="img/run.webp">', '<meta property="og:image" content="vid/run.webp">'),
    ('<button class="lang" id="lang"',
     '<audio id="music" src="music.m4a" loop preload="none"></audio>\n'
     '<button class="mbtn" id="mbtn" type="button" aria-label="Music on / off"><i></i><i></i><i></i><i></i></button>\n'
     '<button class="lang" id="lang"'),
    ('<img class="peek" src="img/peek.webp" alt="" width="484" height="226">', '<img class="peek" src="vid/peek.webp" alt="" width="720" height="340">'),
    ('    <div class="toran" aria-hidden="true"></div>\n    <div class="hv" data-a="right">',
     '    <div class="toran" aria-hidden="true"></div>\n'
     '    <div class="hero-deco" aria-hidden="true">\n'
     '      <i class="alp mandala"></i>\n'
     '      <i class="alp corner c1"></i><i class="alp corner c2"></i><i class="alp corner c3"></i><i class="alp corner c4"></i>\n'
     '      <img class="diya dl" src="img/diya.webp" alt="" width="150" height="137"><img class="diya dr" src="img/diya.webp" alt="" width="150" height="137">\n'
     '    </div>\n'
     '    <div class="hv" data-a="right">'),
    ('<p class="h-bdate hv" data-a="up" data-k="dateBn"></p>',
     '<p class="h-bdate hv" data-a="up" data-k="dateBn"></p>\n    <div class="sari hv" data-a="fade" aria-hidden="true"></div>'),
])
s = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
s = re.sub(r'src="img/(run|ledge|watch|rock|frame|namaskar|wave)\.webp"', r'src="vid/\1.webp"', s)
assert s.count('src="vid/') == 8, s.count('src="vid/')
open(os.path.join(SRC, 'index.html'), 'w', encoding='utf-8').write(s)

patch('css/style.css', [
    # the couple duck into the envelope before the flap swings up, so the open flap never shows through their faces
    (".env.open .peek { animation: hop .9s cubic-bezier(.3, 1.6, .5, 1) 1.1s both; }\n@keyframes hop { 40% { transform: translateY(-14%); } }",
     ".env.open .peek { animation: duck .65s cubic-bezier(.5, 0, .75, .2) forwards; }\n"
     "@keyframes duck { 30% { transform: translateY(-7%); opacity: 1; } to { transform: translateY(60%); opacity: 0; } }"),
    ("  transition: transform 1.3s cubic-bezier(.45, .05, .2, 1) .45s, z-index 0s 1.1s;",
     "  transition: transform 1.3s cubic-bezier(.45, .05, .2, 1) .6s, z-index 0s 1.25s;"),
    (".drishti .d2 { position: absolute; inset: 0; opacity: 0; transition: opacity 1s ease; }\n.drishti.seen .d2 { opacity: 1; }\n", ""),
])
s = open(os.path.join(SRC, 'css/style.css'), encoding='utf-8').read().rstrip('\n')
s += '''

/* hero: full-width garland and a decorated frame on every screen size */
.hero .toran { left: 50%; right: auto; width: 100vw; translate: -50% 0; }
.hero-deco { position: absolute; z-index: -1; inset: 0 auto; left: 50%; width: 100vw; translate: -50% 0; pointer-events: none; }
.hero-deco .mandala { left: 50%; top: 52%; width: min(120vw, 760px); translate: -50% -50%; background: var(--gold); opacity: .13; }
.hero-deco .corner { --cs: clamp(80px, 15vw, 170px); background: var(--maroon); opacity: .2; }
.hero-deco .c1, .hero-deco .c2 { top: calc(clamp(64px, 9vw, 104px) + 6px); } .hero-deco .c3, .hero-deco .c4 { bottom: 10px; }
.hero-deco .c1, .hero-deco .c3 { left: 10px; } .hero-deco .c2, .hero-deco .c4 { right: 10px; }
.hero-deco .diya { position: absolute; bottom: 18px; }
.hero-deco .dl { left: 6%; } .hero-deco .dr { right: 6%; animation-delay: -1.1s; }
.hero .sari { margin-top: 14px; width: min(86%, 420px); }
.hero .h-title { text-shadow: 0 2px 0 rgba(255, 255, 255, .6); }
@media (min-width: 900px) {
  .run { width: min(52vw, 620px); }
  .h-title { font-size: 72px; } .en .h-title { font-size: 60px; }
  .h-names { font-size: 40px; }
}

/* music button */
.mbtn {
  position: fixed; top: max(12px, env(safe-area-inset-top)); left: 12px; z-index: 200;
  display: flex; align-items: flex-end; justify-content: center; gap: 3px; width: 38px; height: 38px; padding: 11px 0;
  border-radius: 50%; background: rgba(255, 250, 243, .9); box-shadow: 0 2px 10px rgba(80, 20, 20, .12);
}
.mbtn i { width: 3px; height: 30%; border-radius: 2px; background: var(--maroon); transition: height .3s; }
.mbtn.on i { animation: eq .9s ease-in-out infinite alternate; }
.mbtn.on i:nth-child(2) { animation-delay: -.3s; } .mbtn.on i:nth-child(3) { animation-delay: -.6s; } .mbtn.on i:nth-child(4) { animation-delay: -.15s; }
@keyframes eq { from { height: 25%; } to { height: 100%; } }
'''
open(os.path.join(SRC, 'css/style.css'), 'w', encoding='utf-8').write(s + '\n')
print('ok')
