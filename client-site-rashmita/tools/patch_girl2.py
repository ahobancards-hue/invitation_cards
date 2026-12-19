"""Rashmita pass 2: countdown, bless line, thala ring (js + css), music button bottom right, credit style."""
import os
SITE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site')


def patch(rel, pairs):
    p = os.path.join(SITE, rel)
    s = open(p, encoding='utf-8').read()
    for o, n in pairs(s):
        assert s.count(o) == 1, (rel, o[:60])
        s = s.replace(o, n)
    open(p, 'w', encoding='utf-8', newline='\n').write(s)


def block(s, a, b):
    return s[s.index(a):s.index(b)]


JS_RING = '''/* ---------- Puku's thalas: a ring that turns clockwise, one thala to the front per scroll step ---------- */
const stage = $('.rl-stage'), ths = $$('.th'), N = ths.length, ring = { a: 0 };
const place = () => {
  const rx = stage.clientWidth * .38, ry = stage.clientHeight * .11;
  ths.forEach((t, i) => {
    const r = (ring.a - i * 360 / N + 90) * Math.PI / 180, z = Math.sin(r); // 90deg is the front; angle grows clockwise on screen
    t.style.transform = `translate(-50%,-50%) translate(${Math.cos(r) * rx}px,${z * ry}px) scale(${.55 + .45 * (z + 1) / 2})`;
    t.style.zIndex = z > 0 ? 3 : 1;
    t.style.setProperty('--on', Math.max(0, z) ** 8);
  });
};
place();
addEventListener('resize', place);
gsap.to(ring, { a: 360 / N * (N - 1), ease: 'none', onUpdate: place,
  scrollTrigger: { trigger: '#rail', start: 'top top', end: 'bottom bottom', scrub: .6, snap: { snapTo: 1 / (N - 1), duration: .5 } } });

'''

CSS_RING = '''/* ---------- Puku's thala ring ---------- */
#rail{position:relative;height:calc(max(100svh,600px) + 1500px)}
#rail .pin{position:sticky;top:0;height:100vh;height:100svh;min-height:600px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px 0 4svh}
#rail .head{margin-bottom:0;padding:0 16px;text-align:center;position:relative;z-index:2}
.hills{position:absolute;left:0;width:100%;pointer-events:none}
.hills.far{bottom:16%;height:42%;background:radial-gradient(ellipse 50% 70% at 25% 100%,#9fe3c6 0 98%,transparent 100%) 0 0/600px 100% repeat-x,radial-gradient(ellipse 45% 60% at 75% 100%,#b8ecd4 0 98%,transparent 100%) 0 0/600px 100% repeat-x}
.hills.near{bottom:0;height:20%;background:radial-gradient(ellipse 40% 80% at 50% 100%,#6FD3B8 0 98%,transparent 100%) 0 0/360px 100% repeat-x,linear-gradient(transparent 60%,#6FD3B8 60%)}
.rl-date{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;line-height:1.35;margin-top:2px}
.rl-date b{font-family:var(--h);font-weight:400;font-size:clamp(2rem,9.5vw,3.4rem);color:var(--red);text-shadow:0 3px 0 #fff}
.rl-date span{font-family:var(--h);font-size:clamp(1.25rem,5.6vw,1.8rem);color:#fff;background:var(--coral);border-radius:30px;padding:2px 18px;margin-top:4px}
.rl-stage{position:relative;z-index:2;width:min(94vw,560px);height:min(52svh,440px);margin-top:auto}
.rl-baby{position:absolute;left:50%;bottom:24%;translate:-50% 0;height:74%;width:auto;max-width:none;z-index:2;filter:drop-shadow(0 10px 12px rgba(37,52,95,.25))}
.th{position:absolute;left:50%;top:80%;width:min(30vw,160px);margin:0;will-change:transform}
.th img{width:100%;filter:drop-shadow(0 8px 8px rgba(37,52,95,.25))}
.th figcaption{position:absolute;left:50%;top:96%;translate:-50% 0;white-space:nowrap;font-family:var(--h);font-size:clamp(1rem,4.4vw,1.25rem);line-height:1.5;color:var(--red);background:#fff;border-radius:20px;padding:1px 12px;box-shadow:0 0 0 3px var(--sun);opacity:var(--on,0)}
.rl-hint{position:relative;z-index:4;margin-top:6px;font-family:var(--h);font-size:1rem;color:var(--navy);opacity:.8}

'''

patch('js/main.js', lambda s: [
    ("new Date('2027-01-17T10:30:00+05:30')", "new Date('2026-12-27T19:00:00+05:30')"),
    ("'আশীর্বাদ পৌঁছে গেল গুবলুর কাছে · '", "'আশীর্বাদ পৌঁছে গেল পুকুর কাছে · '"),
    (block(s, '/* ---------- toy train ---------- */', '/* ---------- first bite ---------- */'), JS_RING),
])
patch('css/style.css', lambda s: [
    ('#sound{position:fixed;right:12px;top:12px;', '#sound{position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));'),
    (block(s, '/* ---------- toy train ---------- */', '/* ---------- first bite ---------- */'), CSS_RING),
    ('.end{margin-top:22px;font-family:var(--h);opacity:.8}',
     '.end{margin-top:22px;font-family:var(--h);opacity:.8}\n.credit{margin-top:14px;font-size:.95rem;opacity:.9}\n.credit a{color:#ffe28a;font-weight:700;text-decoration:none}'),
])
print('ok')
