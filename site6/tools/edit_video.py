import os

SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src')


def patch(rel, pairs):
    p = os.path.join(SRC, rel)
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (rel, a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)


patch('js/main.js', [
    ("    photos: ['img/malabadal.webp', 'img/tattwa.webp', 'img/postbox.webp'],\n",
     "    photos: ['img/malabadal.webp', 'img/tattwa.webp', 'img/postbox.webp'],\n"
     "    // poses that have a looping clip in vid/<name>.mp4 (made by tools/vid.py); each replaces its still image\n"
     "    videos: [],\n"),
    ("  /* ---------- language ---------- */\n",
     "  /* ---------- character motion: listed poses become looping clips that play only while on screen ---------- */\n"
     "  const vio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()));\n"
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
     "  });\n\n"
     "  /* ---------- language ---------- */\n"),
])

patch('css/style.css', [
    ('img { display: block; max-width: 100%; height: auto; }',
     'img, video { display: block; max-width: 100%; height: auto; }'),
    # back to the gentle whole-picture idle for poses still waiting on their clip
    ('.opener:not(.wait) .peek { animation: peekUp 1.1s cubic-bezier(.3, 1.4, .5, 1) .5s both, peekIdle 2.4s ease-in-out 1.6s infinite alternate; }\n'
     '@keyframes peekIdle { to { transform: translateY(-6%) rotate(.8deg); } }',
     '.opener:not(.wait) .peek { animation: peekUp 1.1s cubic-bezier(.3, 1.4, .5, 1) .5s both; }'),
    ('.sway { transform-origin: 50% 100%; animation: sway 3.4s ease-in-out infinite alternate; }\n'
     '@keyframes sway { from { transform: rotate(-2.6deg); } 50% { transform: rotate(0deg) translateY(-5px); } to { transform: rotate(2.6deg); } }\n'
     '.ev:nth-child(even) .sway, .watch, .wave { animation-duration: 2.8s; animation-direction: alternate-reverse; }',
     '.sway { transform-origin: 50% 100%; animation: sway 4.5s ease-in-out infinite alternate; }\n'
     '@keyframes sway { from { transform: rotate(-1.3deg); } to { transform: rotate(1.3deg); } }'),
    ('@keyframes bob { to { transform: translateY(-9px) rotate(1.2deg); } }',
     '@keyframes bob { to { transform: translateY(-5px) rotate(.7deg); } }'),
    ('.float { animation: float 3.2s ease-in-out infinite alternate; }\n@keyframes float { to { transform: translateY(-14px) rotate(-1deg); } }',
     '.float { animation: float 5s ease-in-out infinite alternate; }\n@keyframes float { to { transform: translateY(-7px); } }'),
    ('.breathe { animation: breathe 3s ease-in-out infinite alternate; }\n@keyframes breathe { from { transform: rotate(-1.5deg); } to { transform: scale(1.05) rotate(1.5deg); } }',
     '.breathe { animation: breathe 4s ease-in-out infinite alternate; }\n@keyframes breathe { to { transform: scale(1.025); } }'),
    ('@keyframes swing { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }',
     '@keyframes swing { from { transform: rotate(-2.5deg); } to { transform: rotate(2.5deg); } }'),
    ('.ledge img { transform-origin: 50% 85%; animation: sway 3s ease-in-out infinite alternate; }\n', ''),
])
print('ok')
