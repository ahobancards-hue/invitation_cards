"""Turn the cloned ak-4 script into the Muslim edition.  python tools/patch_js.py"""
import os
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site', 'js', 'main.js')
s = open(p, encoding='utf-8').read()
rep = [
    ("/* শুভ বৌভাত — সৌম্যজিৎ ও ঐশী */", "/* Nikah & Walima — Ayaan & Zoya */"),
    ("  const bnDigits = n => String(n).replace(/\\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);\n", ""),
    ("""    'bg-peacock', 'bg-arch', 'calli-bodhuboron', 'calli-names', 'env-closed', 'env-open', 'burst-big',
    'seal-broken', 'toran', 'divider', 'couple-sofa', 'scroll-rolled', 'alp-mandala'""",
     """    'env-closed', 'env-open', 'burst-big', 'seal-broken', 'divider', 'm-sit-soft', 'm-nikah-soft',
    'scroll-rolled', 'm-lanterns'"""),
    ("""    document.fonts.load('40px Rajon'), document.fonts.load('20px Kalpana'), document.fonts.load('20px Lipishree')
  ]).then(() => document.fonts.ready).then(startIntro);""",
     """    // web fonts: never let a slow network hold the invitation hostage
    Promise.race([Promise.all([document.fonts.load('60px "Pinyon Script"'), document.fonts.load('20px "Cormorant Garamond"'),
      document.fonts.load('30px Amiri'), document.fonts.load('16px Cinzel')]), new Promise(r => setTimeout(r, 4000))])
  ]).then(startIntro);"""),
    (""".from('.intro-toran', { y: -120, duration: 1.3, ease: 'back.out(1.4)' }, 0.3)
      .fromTo('.calli-bodhu', { clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0% 0 0)', duration: 1.6, ease: 'power2.inOut' }, 0.5)""",
     """.from('.mughal-arch', { opacity: 0, scale: 0.92, transformOrigin: 'bottom', duration: 1.6, ease: 'power3.out' }, 0.1)
      .from('.intro-lanterns', { y: -140, duration: 1.4, ease: 'back.out(1.4)' }, 0.3)
      .from('.intro-burst', { opacity: 0, y: 60, duration: 1.2, ease: 'power3.out', stagger: 0.1 }, 0.5)
      .fromTo('.bismillah', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1.6, ease: 'power2.inOut' }, 0.6)
      .from('.bis-en', { opacity: 0, y: 8, duration: 0.8 }, 1.4)
      .from('.intro-names', { opacity: 0, y: 24, filter: 'blur(8px)', duration: 1.2, ease: 'power3.out' }, 1.5)"""),
    (".to('.calli-bodhu, .intro-sub', { y: -30, opacity: 0, duration: 0.8 }, 1.2)",
     ".to('.bismillah, .bis-en, .intro-names, .intro-sub', { y: -30, opacity: 0, duration: 0.8, stagger: 0.06 }, 1.2)"),
    (".from('.hero-toran', { y: -100, duration: 1.2, ease: 'back.out(1.3)' }, 0.1)",
     ".from('.hero-lanterns', { y: -120, duration: 1.2, ease: 'back.out(1.3)' }, 0.1)\n      .from('.hero-arch-line path', { opacity: 0, duration: 1.4 }, 0.3)"),
    (".from('.kicker', { y: 24, opacity: 0, duration: 0.8 }, 0.4)",
     ".from('.kicker, .kicker-en', { y: 24, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.4)"),
    (".fromTo('.calli-names', { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.4, ease: 'power3.inOut' }, 0.6)",
     ".fromTo('.hero-names', { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.4, ease: 'power3.inOut' }, 0.6)"),
    (".from('.hero-sign', { scale: 0, rotation: -12, duration: 0.9, ease: 'back.out(1.8)' }, 1.8);",
     ".from('.hero-urdu', { opacity: 0, scale: 0.7, duration: 0.9, ease: 'back.out(1.8)' }, 1.8);"),
    ("gsap.from('.ev', { y: 40, opacity: 0, scale: 0.9, duration: 0.8, stagger: 0.12, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.event-row', start: 'top 88%' } });",
     "gsap.from('.ev-card', { y: 40, opacity: 0, scale: 0.94, duration: 0.9, stagger: 0.15, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.event-row', start: 'top 88%' } });"),
    ("""    ScrollTrigger.create({ trigger: '.map-frame', start: 'top bottom+=400', once: true, onEnter: () => { const f = $('#map'); f.src = f.dataset.src; } });
    initPalki();""",
     """    ScrollTrigger.create({ trigger: '.map-frame', start: 'top bottom+=400', once: true, onEnter: () => { mapReady = true; setVenue(curVenue); } });"""),
    ("const target = new Date('2026-12-12T19:00:00+05:30').getTime();", "const target = new Date('2027-04-23T16:30:00+05:30').getTime(); // Nikah"),
    ("const txt = bnDigits(String(v[k]).padStart(2, '0'));", "const txt = String(v[k]).padStart(2, '0');"),
]
for a, b in rep:
    assert a in s, 'missing: ' + a[:80]
    s = s.replace(a, b)

# palki animation -> venue tabs (Nikah / Walima share one map)
i = s.index('  /* ---------------- palki on the map path ---------------- */')
j = s.index('})();', i)
s = s[:i] + """  /* ---------------- venue tabs: Nikah / Walima ---------------- */
  const VENUES = [
    { name: 'Nakhoda Masjid', addr: 'Zakaria Street, Kolkata', q: 'Nakhoda Masjid, Zakaria Street, Kolkata' },
    { name: 'Taj Bengal', addr: 'Belvedere Road, Alipore, Kolkata', q: 'Taj Bengal, Alipore, Kolkata' }
  ];
  let curVenue = 0, mapReady = false;
  function setVenue(i) {
    curVenue = i;
    const v = VENUES[i], q = encodeURIComponent(v.q);
    $('#vcName').textContent = v.name; $('#vcAddr').textContent = v.addr;
    $('#vcGo').href = `https://www.google.com/maps/search/?api=1&query=${q}`;
    $$('.vc-tabs button').forEach(b => { const on = +b.dataset.ev === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    if (mapReady) $('#map').src = `https://maps.google.com/maps?q=${q}&z=15&output=embed`;
  }
  $$('.vc-tabs button').forEach(b => b.addEventListener('click', () => setVenue(+b.dataset.ev)));
  $$('.ev-card').forEach(c => c.addEventListener('click', () => {
    setVenue(+c.dataset.ev);
    $('.venue-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
  setVenue(0);
""" + s[j:]
assert 'initPalki' not in s and 'bnDigits' not in s and 'দ' not in s
open(p, 'w', encoding='utf-8').write(s)
print('patched')
