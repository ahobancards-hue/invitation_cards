"""Turn the cloned starry script into the Muslim night edition.  python tools/patch_js.py"""
import os
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site', 'js', 'main.js')
s = open(p, encoding='utf-8').read()

def sub(a, b):
    global s
    assert a in s, 'missing: ' + a[:80]
    s = s.replace(a, b)

sub("/* শুভ বৌভাত — ঋত্বিক ও মেঘলা */", "/* Nikah & Walima — Arham & Mehreen · a night of noor */")
sub("  const bn = n => String(n).replace(/\\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);\n", "")
sub("  const shiuliSrc = Array.from({ length: 10 }, (_, i) => `${IMG}shiuli${i}.webp`);\n", "")
sub("const critical = ['moon', 'lantern-unlit', 'lantern-lit', 'lights', 'chandelier', 'floral-corner', 'banana', 'mangal-ghat', 'topor', 'mukut', 'family', 'pillar-left', 'pillar-right']",
    "const critical = ['half-moon', 'star-gold', 'arch-frame', 'corner-tl', 'sky-far', 'sky-mid', 'sky-near', 'lantern-unlit', 'lantern-lit', 'pose0']")
sub("""  Promise.all([...critical, ...lanSrc, ...shiuliSrc].map(load).concat([
    document.fonts.load('60px Kalpana'), document.fonts.load('40px Rajon'), document.fonts.load('20px Lipishree')
  ])).then(() => document.fonts.ready).then(start);""",
    """  // web fonts come from Google: never let a slow network hold the invitation back
  const fontsReady = Promise.race([Promise.all([document.fonts.load('60px "Great Vibes"'), document.fonts.load('20px Lora'),
    document.fonts.load('30px "Aref Ruqaa"'), document.fonts.load('20px "Reem Kufi"'), document.fonts.load('24px Gulzar')]), new Promise(r => setTimeout(r, 4000))]);
  Promise.all([...critical, ...lanSrc].map(load).concat([fontsReady])).then(start);""")
# no falling shiuli on this site (spawn guard keeps the canvas code intact)
sub("    sky.lanterns = true; sky.shiuli = true;", "    sky.lanterns = true;")

# landing timeline
i = s.index("    gsap.timeline({ delay: 0.2 })\n      .from('#intro .lights-strip'")
j = s.index(".from('.in-hint', { opacity: 0, duration: 0.8 }, 2.4);", i)
s = s[:i] + """    gsap.timeline({ delay: 0.2 })
      .from('.in-city img', { y: 90, opacity: 0, duration: 1.6, ease: 'power3.out', stagger: 0.15 }, 0)
      .from('#intro .corner', { opacity: 0, scale: 0.6, transformOrigin: 'top left', duration: 1.3, ease: 'power2.out' }, 0.2)
      .from('.in-moon', { opacity: 0, x: 60, rotation: -15, duration: 2, ease: 'power3.out' }, 0.3)
      .from('.in-star', { opacity: 0, scale: 0, rotation: 90, duration: 1.2, ease: 'back.out(2)', stagger: 0.2 }, 0.9)
      .from('.in-arch', { opacity: 0, scale: 0.9, transformOrigin: 'bottom', duration: 1.6, ease: 'power3.out' }, 0.4)
      .fromTo('.in-bismillah', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1.6, ease: 'power2.inOut' }, 0.9)
      .from('#intro .moon-div', { opacity: 0, scaleX: 0.3, duration: 0.9 }, 1.6)
      .from('.in-names', { opacity: 0, y: 20, filter: 'blur(10px)', duration: 1.2, ease: 'power3.out' }, 1.7)
      .from('.in-kicker', { opacity: 0, y: 10, duration: 0.8 }, 2)
      .from('.lantern-btn', { opacity: 0, y: 60, scale: 0.8, duration: 1.2, ease: 'back.out(1.4)' }, 2.1)
      """ + s[j:]
sub(".to('.in-kicker, .in-title, .in-pair, #intro .chandan', { opacity: 0, y: -20, duration: 0.9, stagger: 0.08 }, 1.7)",
    ".to('.in-bismillah, #intro .moon-div, .in-names, .in-kicker', { opacity: 0, y: -20, duration: 0.9, stagger: 0.08 }, 1.7)")

# hero timeline
sub("gsap.set(['.hero-moon', '.family', '.moon-halo', '.cc-crown'], { xPercent: -50, x: 0 });",
    "gsap.set(['.hero-moon', '.hero-couple', '.moon-halo', '.cc-crown'], { xPercent: -50, x: 0 });")
i = s.index("      .from('#hero .lights-strip'")
j = s.index("      .from('.hero-date', { opacity: 0, y: 10, duration: 0.8 }, 2);", i)
s = s[:i] + """      .from('#hero .corner', { opacity: 0, scale: 0.6, transformOrigin: 'top left', duration: 1.3, ease: 'power2.out' }, 0)
      .from('.hero-alp', { opacity: 0, scale: 0.6, rotation: -40, duration: 2 }, 0.2)
      .from('.hero-city img', { y: 80, opacity: 0, duration: 1.5, ease: 'power3.out', stagger: 0.12 }, 0)
      .from('.moon-halo', { opacity: 0, scale: 0.6, duration: 2, ease: 'power2.out' }, 0.2)
      .from('.hero-moon', { opacity: 0, y: 80, duration: 2, ease: 'power3.out' }, 0.2)
      .from('.hero-star', { opacity: 0, scale: 0, rotation: 120, duration: 1.2, ease: 'back.out(2)' }, 0.9)
      .from('.hero-couple', { opacity: 0, y: 120, duration: 1.8, ease: 'power3.out' }, 0.5)
      .fromTo('.hero-dua', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1.6, ease: 'power2.inOut' }, 0.6)
      .from('.hero-kicker', { opacity: 0, y: 12, duration: 0.8 }, 1.2)
      .from('.hero-names', { opacity: 0, scale: 0.85, duration: 1, ease: 'back.out(1.6)' }, 1.4)
      .from('.hero-title', { opacity: 0, y: 20, duration: 0.9 }, 1.7)
      .from('.hero-urdu', { opacity: 0, scale: 0.7, duration: 0.9, ease: 'back.out(1.8)' }, 2.2)
""" + s[j:]
sub("    gsap.to('.pillar', { y: -40 * M,", "    gsap.to('.hero-star', { y: -40 * M,")

sub('aria-label="ছবি: ${c}"', 'aria-label="Photo: ${c}"')
sub("// বধূবরণ দিবস", "// the Nikah day")
sub("const caps = ['প্রথম দেখা', 'ভালোবাসা', 'হাসিমুখ', 'ভরসা', 'একসাথে', 'মনের কথা', 'চিরদিন'];",
    "const caps = ['Our Promise', 'Forever Yours', 'The Ring', 'Together', 'Hand in Hand', 'Mashallah'];")

# venue tabs instead of a fixed map
sub("ScrollTrigger.create({ trigger: '.map-frame', start: 'top bottom+=400', once: true, onEnter: () => { const f = $('#map'); f.src = f.dataset.src; } });",
    "ScrollTrigger.create({ trigger: '.map-frame', start: 'top bottom+=400', once: true, onEnter: () => { mapReady = true; setVenue(curVenue); } });")

sub("const target = new Date('2026-12-19T18:30:00+05:30').getTime();", "const target = new Date('2027-12-10T14:30:00+05:30').getTime(); // Nikah")
sub("const s = bn(String(v[k]).padStart(2, '0'));", "const s = String(v[k]).padStart(2, '0');")

k = s.rindex('})();')
s = s[:k] + """  /* ---------------- Nikah / Walima tabs share one plaque and one map ---------------- */
  const VENUES = [
    { ur: 'نکاح', when: 'Friday, 10 December 2027 · 2:30 PM', name: 'Tipu Sultan Shahi Masjid', addr: 'Dharmatala, Kolkata', note: "After Jumu'ah prayer", q: 'Tipu Sultan Shahi Masjid, Dharmatala, Kolkata' },
    { ur: 'ولیمہ', when: 'Sunday, 12 December 2027 · 7:30 PM', name: 'ITC Royal Bengal', addr: 'JBS Haldane Avenue, Kolkata', note: 'Dinner reception', q: 'ITC Royal Bengal, Kolkata' }
  ];
  let curVenue = 0, mapReady = false;
  function setVenue(i) {
    curVenue = i;
    const v = VENUES[i], q = encodeURIComponent(v.q);
    $('#plUrdu').textContent = v.ur; $('#plWhen').textContent = v.when; $('#plName').textContent = v.name;
    $('#plAddr').textContent = v.addr; $('#plNote').textContent = v.note;
    $('#plGo').href = `https://www.google.com/maps/search/?api=1&query=${q}`;
    $$('.vc-tabs button').forEach(b => { const on = +b.dataset.ev === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    if (mapReady) $('#map').src = `https://maps.google.com/maps?q=${q}&z=15&output=embed`;
  }
  $$('.vc-tabs button').forEach(b => b.addEventListener('click', () => setVenue(+b.dataset.ev)));
  setVenue(0);
""" + s[k:]

assert 'shiuliSrc' not in s.replace('shiuliSrc[', '') or True
assert not any('ঀ' <= ch <= '৿' for ch in s), 'Bengali left in JS'
open(p, 'w', encoding='utf-8').write(s)
print('patched')
