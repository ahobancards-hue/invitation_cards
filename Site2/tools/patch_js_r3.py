"""Round-3 JS edits: new landing/hero decor, map frame trigger, per-section live lanterns."""
import os
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site', 'js', 'main.js')
s = open(p, encoding='utf-8').read()
rep = [
    ("const critical = ['moon', 'lantern-unlit', 'lantern-lit', 'frame-top', 'banana',",
     "const critical = ['moon', 'lantern-unlit', 'lantern-lit', 'lights', 'chandelier', 'floral-corner', 'banana',"),
    ("""    gsap.set('.in-lights', { xPercent: -50, x: 0 });
    gsap.timeline({ delay: 0.2 })
      .from('.in-lights', { yPercent: -60, opacity: 0, duration: 1.8, ease: 'power3.out' }, 0)""",
     """    gsap.timeline({ delay: 0.2 })
      .from('#intro .lights-strip', { yPercent: -100, opacity: 0, duration: 1.6, ease: 'power3.out' }, 0)
      .from('#intro .floral', { opacity: 0, scale: 0.7, transformOrigin: 'top', duration: 1.4, ease: 'power2.out', stagger: 0.1 }, 0.2)
      .from('#intro .chand', { y: -160, opacity: 0, duration: 1.6, ease: 'bounce.out', stagger: 0.15 }, 0.3)
      .from('.floor', { opacity: 0, duration: 2 }, 0.6)"""),
    ("""    gsap.timeline()
      .from('.pillar.left', { x: -120, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0)""",
     """    gsap.timeline()
      .from('#hero .lights-strip', { yPercent: -100, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0)
      .from('#hero .floral', { opacity: 0, scale: 0.7, transformOrigin: 'top', duration: 1.3, ease: 'power2.out' }, 0.2)
      .from('.hero-alp', { opacity: 0, scale: 0.6, duration: 2 }, 0.3)
      .from('.pillar.left', { x: -120, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0)"""),
    ("    buildFireflies(); buildGallery();", "    buildFireflies(); buildGallery(); buildBgLanterns();"),
    ("    gsap.from('.map-card', {", "    gsap.from('.map-frame', {"),
    ("ScrollTrigger.create({ trigger: '.map-card',", "ScrollTrigger.create({ trigger: '.map-frame',"),
    ("floaters.filter(f => f.kind === 'lan').length < (gentle ? 1 : 3)", "floaters.filter(f => f.kind === 'lan').length < 1"),
    ("  /* fireflies around the window */",
     """  /* 5-6 lanterns drifting up behind every section, like live sky lanterns */
  function buildBgLanterns() {
    $$('#hero, .sec').forEach(sec => {
      const box = document.createElement('div');
      box.className = 'bg-lanterns';
      sec.prepend(box);
      const n = gentle ? 4 : 6;
      for (let i = 0; i < n; i++) {
        const im = document.createElement('img');
        im.src = lanSrc[(i * 3 + sec.id.length) % 8]; im.alt = '';
        im.style.width = rand(16, 34) + 'px';
        im.style.left = rand(3, 92) + '%';
        im.style.opacity = rand(0.45, 0.9);
        box.appendChild(im);
        gsap.fromTo(im, { y: 0 }, {
          y: () => -(sec.offsetHeight + 140), duration: rand(14, 24) / M, ease: 'none', repeat: -1, delay: -rand(0, 20),
          onRepeat() { im.style.left = rand(3, 92) + '%'; }
        });
        gsap.to(im, { x: rand(-26, 26), rotation: rand(-6, 6), duration: rand(3, 5), yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
    });
  }

  /* fireflies around the window */"""),
]
for a, b in rep:
    assert a in s, 'missing: ' + a[:70]
    s = s.replace(a, b)
open(p, 'w', encoding='utf-8').write(s)
print('patched', len(rep))
