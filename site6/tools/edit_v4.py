"""v4: real names, clips with multiply blending, decorations, slower dividers, smoother reveals."""
import os

SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src')


def patch(rel, pairs):
    p = os.path.join(SRC, rel)
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (rel, a[:80])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)


patch('js/main.js', [
    ("    groom: { bn: 'অরিত্র', en: 'Aritra' },\n    bride: { bn: 'সৃজা', en: 'Srija' },",
     "    groom: { bn: 'কৌসাম্ভ', en: 'Koushambha' },\n    bride: { bn: 'অদ্রিজা', en: 'Adrija' },"),
    ("    // poses that have a looping clip in vid/<name>.mp4 (made by tools/vid.py); each replaces its still image\n    videos: [],",
     "    // poses with a looping clip in vid/<name>.mp4 + .webp poster, and its size (both printed by tools/vid.py)\n"
     "    videos: { peek: [720, 340], run: [720, 442], ledge: [720, 622], watch: [720, 508], haldi: [720, 442], aiburobhat: [720, 486],\n"
     "      mehendi: [720, 442], 'drishti-1': [720, 506], rock: [720, 496], reception: [720, 480], frame: [720, 502], namaskar: [720, 562], wave: [720, 476] },"),
    # bibaho: with a clip, the leaves lower inside the clip itself, so no tap-to-reveal overlay
    ("    const side = i % 2 ? 'right' : 'left';\n",
     "    const side = i % 2 ? 'right' : 'left', tapDrishti = e.id === 'bibaho' && !C.videos['drishti-1'];\n"),
    ("      : e.id === 'bibaho'\n", "      : tapDrishti\n"),
    ("        : `<div class=\"art\"><img class=\"sway${e.id === 'aiburobhat' ? '' : ' fade-b'}\" src=\"img/${e.id}.webp\" alt=\"${T.en[e.id][0]}\" loading=\"lazy\"></div>`;\n"
     "    const tap = e.id === 'haldi' ? 'tapHaldi' : e.id === 'bibaho' ? 'tapDrishti' : '';\n",
     "        : `<div class=\"art\"><img class=\"sway${e.id === 'aiburobhat' || e.id === 'bibaho' ? '' : ' fade-b'}\" src=\"img/${e.id === 'bibaho' ? 'drishti-1' : e.id}.webp\" alt=\"${T.en[e.id][0]}\" loading=\"lazy\"></div>`;\n"
     "    const tap = e.id === 'haldi' ? 'tapHaldi' : tapDrishti ? 'tapDrishti' : '';\n"),
    # clips: load as they come near, play only on screen; the reveal moves onto the clip itself, because a
    # fading/moving parent is its own layer and the white background would stop blending into the paper
    ("  const vio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()));\n"
     "  $$('img').forEach(img => {\n"
     "    const n = (img.getAttribute('src').match(/^img\\/([\\w-]+)\\.webp$/) || [])[1];\n"
     "    if (!C.videos.includes(n)) return;\n"
     "    const v = document.createElement('video');\n"
     "    v.className = img.className.replace(/\\b(sway|bob|float|breathe)\\b/g, '').trim();\n"
     "    ['width', 'height'].forEach(a => img.hasAttribute(a) && v.setAttribute(a, img.getAttribute(a)));\n"
     "    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');\n"
     "    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: img.src, src: `vid/${n}.mp4` });\n"
     "    if (img.alt) { v.setAttribute('role', 'img'); v.setAttribute('aria-label', img.alt); }\n"
     "    img.parentNode.classList.remove('sway'); // the clip moves the characters, so the frame itself stays put\n"
     "    img.replaceWith(v);\n"
     "    vio.observe(v);\n"
     "  });\n",
     "  const vio = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {\n"
     "    if (!isIntersecting) return v.pause();\n"
     "    if (!v.src) { v.poster = v.dataset.poster; v.src = v.dataset.src; }\n"
     "    v.play().catch(() => {});\n"
     "  }), { rootMargin: '60% 0px' });\n"
     "  $$('img').forEach(img => {\n"
     "    const n = (img.getAttribute('src').match(/^img\\/([\\w-]+)\\.webp$/) || [])[1], wh = C.videos[n];\n"
     "    if (!wh) return;\n"
     "    const v = document.createElement('video');\n"
     "    v.className = img.className.replace(/\\b(sway|bob|float|breathe)\\b/g, '').trim() + ' vid';\n"
     "    v.setAttribute('width', wh[0]); v.setAttribute('height', wh[1]);\n"
     "    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('loop', '');\n"
     "    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' });\n"
     "    Object.assign(v.dataset, { src: `vid/${n}.mp4`, poster: `vid/${n}.webp`, a: img.dataset.a || '' });\n"
     "    if (img.alt) { v.setAttribute('role', 'img'); v.setAttribute('aria-label', img.alt); }\n"
     "    const wrap = img.parentNode.closest('.rv, .hv');\n"
     "    if (wrap && !wrap.matches('section, .card')) {\n"
     "      v.classList.add(wrap.classList.contains('hv') ? 'hv' : 'rv'); v.dataset.a = wrap.dataset.a;\n"
     "      wrap.classList.remove('rv', 'hv');\n"
     "    }\n"
     "    img.parentNode.classList.remove('sway');\n"
     "    img.replaceWith(v);\n"
     "    vio.observe(v);\n"
     "  });\n"),
    # dividers: draw over most of the screen and ease after the scroll, so even a quick flick shows the line drawing
    ("      const p = Math.min(1, Math.max(0, (vh * 0.95 - top) / (vh * 0.55)));\n",
     "      const p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.75)));\n"),
    ("  const dr = $('.drishti');\n  dr.addEventListener", "  const dr = $('.drishti');\n  if (dr) {\n  dr.addEventListener"),
    ("  }, { threshold: .7 }).observe(dr);\n", "  }, { threshold: .7 }).observe(dr);\n  }\n"),
    # staggered reveals: a touch slower so each element is seen arriving
    ("el.style.setProperty('--d', `${Math.min(i, 5) * 0.12}s`)", "el.style.setProperty('--d', `${Math.min(i, 5) * 0.15}s`)"),
])

patch('css/style.css', [
    (":root {\n  --bg: #fbf6f0;\n", ":root {\n  --bg: #f6ecdd;\n"),
    # handmade paper: fine grain + soft warm blooms
    ("body {\n  background: var(--bg) radial-gradient(120% 60% at 50% 0%, #fdecec 0%, transparent 70%) no-repeat;\n",
     "body, .opener {\n  background-color: var(--bg);\n"
     "  background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .3 0 0 0 0 .18 0 0 0 .2 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E\"),\n"
     "    url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .7 0 0 0 0 .45 0 0 0 0 .3 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='600' height='600' filter='url(%23f)'/%3E%3C/svg%3E\");\n"
     "}\n"
     "body {\n"),
    ("  background: var(--bg) radial-gradient(90% 55% at 50% 45%, #fdeee9, transparent 75%);\n  transition: opacity .9s ease, transform 1.1s ease;\n",
     "  transition: opacity .9s ease, transform 1.1s ease;\n"),
    ("img, video { display: block; max-width: 100%; height: auto; }",
     "img, video { display: block; max-width: 100%; height: auto; }\n"
     "/* clips have a pure white background: multiply lets the paper show through it, like ink on paper */\n"
     ".vid { mix-blend-mode: multiply; }"),
    # the flap keeps its own perspective so the envelope is not a separate layer (the peeking clip blends with the page)
    (".env { position: relative; width: var(--w); aspect-ratio: 437 / 243; perspective: 1100px; }\n"
     ".opener:not(.wait) .env { animation: envIn 1.2s cubic-bezier(.2, .8, .2, 1) both; }",
     ".env { position: relative; z-index: 1; width: var(--w); aspect-ratio: 437 / 243; }\n"
     ".opener:not(.wait) .env { animation: envIn 1.2s cubic-bezier(.2, .8, .2, 1) backwards; }"),
    ("  transform-origin: 50% 1%; transform-style: preserve-3d;\n", "  transform-origin: 50% 1%; transform-style: preserve-3d; transform: perspective(1100px) rotateX(0);\n"),
    (".env.open .env-flap { transform: rotateX(180deg); z-index: 1; }", ".env.open .env-flap { transform: perspective(1100px) rotateX(180deg); z-index: 1; }"),
    # reveals: longer, softer arrival
    (".rv, .hv { opacity: 0; transition: opacity .9s ease var(--d, 0s), transform 1.1s cubic-bezier(.2, .8, .2, 1) var(--d, 0s); }\n"
     "[data-a=up] { transform: translateY(28px); }",
     ".rv, .hv { opacity: 0; transition: opacity 1.1s ease var(--d, 0s), transform 1.4s cubic-bezier(.16, .84, .3, 1) var(--d, 0s); }\n"
     "[data-a=up] { transform: translateY(34px); }"),
    # dividers: thicker, and ease after the scroll position
    (".divider path { fill: none; stroke: var(--line); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: var(--p, 1); }",
     ".divider path { fill: none; stroke: var(--line); stroke-width: 2.1; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: var(--p, 1); transition: stroke-dashoffset 1.2s cubic-bezier(.3, .6, .3, 1); }"),
    # the sitting couple is now a sibling of the card (not inside it), placed so their legs hang over its top edge
    (".letter { padding-top: 120px; }", ".letter { padding-top: 150px; }"),
    (".ledge { position: absolute; left: 50%; bottom: calc(100% - 58px); width: min(72%, 300px); translate: -50% 0; }",
     ".ledge { position: absolute; z-index: 2; left: 0; right: 0; top: 208px; width: min(72%, 300px); margin: 0 auto; translate: 0 -100%; }"),
    ("  position: relative; padding: 92px 22px 34px; border-radius: 18px; background: var(--paper);",
     "  position: relative; padding: 96px 26px 38px; border-radius: 18px; background: var(--paper);"),
])
print('ok')
