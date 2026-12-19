p = 'src/js/main.js'
c = open(p, encoding='utf-8').read()


def rep(a, b):
    global c
    assert a in c, a[:50]
    c = c.replace(a, b)


a = c.index("    env.classList.add('open');")
b = c.index("  /* ---------- reveal on scroll ---------- */")
c = c[:a] + '''    env.classList.add('open');
    opener.classList.add('opening');
    // flap lifts, light pours out, and the guest is carried straight into the hero
    setTimeout(() => $('#flash').classList.add('on'), RM ? 500 : 1150);
    setTimeout(enter, RM ? 1250 : 1950);
  });
  function enter() {
    document.body.classList.remove('locked');
    scrollTo(0, 0);
    opener.remove();
    hero.classList.add('in');
    ScrollTrigger.refresh();
    setTimeout(() => $('#flash').remove(), 2200);
  }

''' + c[b:]

rep("  $$('.rv, .ev').forEach(el => io.observe(el));", """  // items of one section come in one after another
  $$('.sec').forEach(s => $$('.rv', s).forEach((el, i) => el.style.setProperty('--d', `${Math.min(i, 5) * .1}s`)));
  $$('.rv, .ev').forEach(el => io.observe(el));

  /* ---------- 3b · the family letter unrolls on tap (or by itself after a while) ---------- */
  const scroll = $('#scroll');
  const unroll = () => { scroll.classList.add('open'); scroll.setAttribute('aria-expanded', 'true'); };
  scroll.addEventListener('click', unroll);
  scroll.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), unroll()));
  const scIO = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    scIO.disconnect();
    setTimeout(unroll, 5000);
  }, { threshold: .7 });
  scIO.observe(scroll);""")

rep("""      .to('.b-veil', { autoAlpha: 0, duration: .2 }, .1)
      .from('.b-look', { autoAlpha: 0, duration: .2 }, .1)
""", "")

open(p, 'w', encoding='utf-8').write(c)
print('ok')
