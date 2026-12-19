import os

SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src')


def patch(rel, pairs):
    p = os.path.join(SRC, rel)
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (rel, a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)


# 1 · the illustrations move for every guest: no reduced-motion switch-off
patch('js/main.js', [
    ("  if (matchMedia('(prefers-reduced-motion: reduce)').matches && !/motion/.test(location.search)) root.classList.add('rm');\n", ''),
    ("    const rm = root.classList.contains('rm');\n", ''),
    ('    }, rm ? 600 : 2300);', '    }, 2300);'),
    ('    setTimeout(() => opener.remove(), rm ? 1600 : 3300);', '    setTimeout(() => opener.remove(), 3300);'),
    # the Shubho Drishti pair sways like the other event art
    ('<button class="art drishti" type="button"', '<button class="art drishti sway" type="button"'),
])
patch('css/style.css', [
    ('''/* reduced motion: no looping motion, quick reveals */
.rm *, .rm *::before { animation-duration: .01s !important; animation-iteration-count: 1 !important; }
.rm .rv, .rm .hv, .rm .taxi { transition-duration: .3s !important; transition-delay: 0s !important; }
.rm .op-petals { display: none; }
''', ''),
    # 2 · bigger, livelier idle motion
    ('.sway { transform-origin: 50% 100%; animation: sway 4.5s ease-in-out infinite alternate; }\n'
     '@keyframes sway { from { transform: rotate(-1.3deg); } to { transform: rotate(1.3deg); } }',
     '.sway { transform-origin: 50% 100%; animation: sway 3.4s ease-in-out infinite alternate; }\n'
     '@keyframes sway { from { transform: rotate(-2.6deg); } 50% { transform: rotate(0deg) translateY(-5px); } to { transform: rotate(2.6deg); } }\n'
     '.ev:nth-child(even) .sway, .watch, .wave { animation-duration: 2.8s; animation-direction: alternate-reverse; }'),
    ('@keyframes bob { to { transform: translateY(-5px) rotate(.7deg); } }',
     '@keyframes bob { to { transform: translateY(-9px) rotate(1.2deg); } }'),
    ('.float { animation: float 5s ease-in-out infinite alternate; }\n@keyframes float { to { transform: translateY(-7px); } }',
     '.float { animation: float 3.2s ease-in-out infinite alternate; }\n@keyframes float { to { transform: translateY(-14px) rotate(-1deg); } }'),
    ('.breathe { animation: breathe 4s ease-in-out infinite alternate; }\n@keyframes breathe { to { transform: scale(1.025); } }',
     '.breathe { animation: breathe 3s ease-in-out infinite alternate; }\n@keyframes breathe { from { transform: rotate(-1.5deg); } to { transform: scale(1.05) rotate(1.5deg); } }'),
    # the peeking couple keeps bobbing over the envelope until it opens
    ('.opener:not(.wait) .peek { animation: peekUp 1.1s cubic-bezier(.3, 1.4, .5, 1) .5s both; }',
     '.opener:not(.wait) .peek { animation: peekUp 1.1s cubic-bezier(.3, 1.4, .5, 1) .5s both, peekIdle 2.4s ease-in-out 1.6s infinite alternate; }\n'
     '@keyframes peekIdle { to { transform: translateY(-6%) rotate(.8deg); } }'),
    ('@keyframes swing { from { transform: rotate(-2.5deg); } to { transform: rotate(2.5deg); } }',
     '@keyframes swing { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }'),
    ('@keyframes idle { to { transform: translateY(-1.5px); } }', '@keyframes idle { to { transform: translateY(-2.5px); } }'),
    # the sitting couple rocks on the card; the wrapper keeps its drop-in reveal
    ('.ledge { position: absolute; left: 50%; bottom: calc(100% - 58px); width: min(72%, 300px); translate: -50% 0; }',
     '.ledge { position: absolute; left: 50%; bottom: calc(100% - 58px); width: min(72%, 300px); translate: -50% 0; }\n'
     '.ledge img { transform-origin: 50% 85%; animation: sway 3s ease-in-out infinite alternate; }'),
])
patch('index.html', [
    ('<img class="ledge rv" data-a="drop" src="img/ledge.webp" alt="The couple sitting on the card sharing jhalmuri" width="379" height="319" loading="lazy">',
     '<div class="ledge rv" data-a="drop"><img src="img/ledge.webp" alt="The couple sitting on the card sharing jhalmuri" width="379" height="319" loading="lazy"></div>'),
])
print('ok')
