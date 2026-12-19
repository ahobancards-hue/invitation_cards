p = 'src/css/style.css'
c = open(p, encoding='utf-8').read()


def rc(a, b):
    global c
    assert a in c, a[:70]
    c = c.replace(a, b)


# ---------- landing: names high in the sky, envelope centred in the space below ----------
rc('  justify-content: center;\n  padding: 40px 20px 60px;', '  justify-content: flex-start;\n  padding: max(5vh, 26px) 20px 40px;')
rc('.op-head { margin-bottom: clamp(14px, 3.5vh, 34px);', '.op-head { margin-bottom: 12px;')
rc('.op-pillar { position: absolute; bottom: -1%; height: min(80%, 132vw);', '.op-pillar { position: absolute; bottom: -1%; height: min(74%, 124vw);')
c += '''
/* the envelope and its hint share the space under the names, centred */
.op-inner .envelope { margin-top: auto; }
.op-inner .op-hint { margin-bottom: auto; }
'''

# ---------- hero intro: GSAP plays it now (main.js), CSS only keeps things hidden until then ----------
rc('''  transform: scale(1.12);
  transition: transform 4.5s cubic-bezier(.2, .7, .2, 1);
}
.hero.in .h-sky { transform: none; }''', '}')
a = c.index('.hero .ink { opacity: 0;')
b = c.index('.hero.in .h-date { transition-delay: 2.3s; }') + len('.hero.in .h-date { transition-delay: 2.3s; }')
c = c[:a] + '.hero .ink { opacity: 0; } /* revealed by the intro in main.js */' + c[b:]
rc('''  transform: translateY(12%) scale(.88);
  filter: blur(6px);
  transition: opacity 1.8s ease .6s, transform 2.6s cubic-bezier(.16, .8, .24, 1) .6s, filter 1.8s ease .6s;
''', '')
rc('.hero.in .hm { opacity: 1; transform: none; filter: none; }\n', '')
rc('height: min(96%, 150vw); opacity: 0; transition: transform 2.6s cubic-bezier(.16, .8, .24, 1) .4s, opacity 1.4s ease .4s; }', 'height: min(96%, 150vw); opacity: 0; }')
rc('.hf-l { left: 0; transform: translateX(-70%); }', '.hf-l { left: 0; }')
rc('.hf-r { right: 0; transform: translateX(70%); }', '.hf-r { right: 0; }')
rc('.hero.in .hf { transform: none; opacity: 1; }', '')
open(p, 'w', encoding='utf-8').write(c)

p = 'src/js/main.js'
j = open(p, encoding='utf-8').read()
a = '''    opener.remove();
    hero.classList.add('in');
    ScrollTrigger.refresh();
    setTimeout(() => $('#flash').remove(), 2200);
  }'''
assert a in j
j = j.replace(a, '''    opener.remove();
    hero.classList.add('in');
    ScrollTrigger.refresh();
    // GSAP, not CSS transitions: a ScrollTrigger refresh briefly re-inserts the pinned hero, which cancels CSS transitions
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo('.h-sky', { scale: 1.12 }, { scale: 1, duration: 4.2, ease: 'power2.out' }, 0)
      .fromTo('.hf-l', { xPercent: -70, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 2.4 }, .4)
      .fromTo('.hf-r', { xPercent: 70, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 2.4 }, .4)
      .fromTo('.hm', { yPercent: 12, scale: .88, autoAlpha: 0, filter: 'blur(6px)' },
        { yPercent: 0, scale: 1, autoAlpha: 1, filter: 'blur(0px)', duration: 2.4, clearProps: 'filter' }, .6)
      // names and lines drop in from above, top to bottom
      .fromTo('.hero .ink', { autoAlpha: 0, y: -30, scale: .96, filter: 'blur(10px)' },
        { autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 1.6, stagger: .26, clearProps: 'filter' }, .8);
    setTimeout(() => $('#flash').remove(), 2200);
  }''')
open(p, 'w', encoding='utf-8').write(j)
print('ok')
