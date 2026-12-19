(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- smooth scrolling (Lenis + GSAP ScrollTrigger) ---------- */
  let lenis = null;
  if (!RM && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.15
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    if (document.body.classList.contains('locked')) lenis.stop();
  }

  /* ---------- falling petals (only run while their section is on screen) ---------- */
  const petalIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)));
  $$('.petals').forEach((box, k) => {
    const n = [8, 7, 8, 9][k] || 7;
    for (let i = 0; i < n; i++) {
      const p = new Image();
      p.src = `assets/petal-${(i % 8) + 1}.webp`;
      p.alt = '';
      const s = 14 + Math.random() * 14;
      p.style.cssText = `left:${(Math.random() * 94).toFixed(1)}%;width:${s.toFixed(0)}px;` +
        `--dx:${(Math.random() * 120 - 60).toFixed(0)}px;--r:${(Math.random() * 540 - 270).toFixed(0)}deg;` +
        `animation-duration:${(9 + Math.random() * 7).toFixed(1)}s;animation-delay:-${(Math.random() * 12).toFixed(1)}s`;
      box.appendChild(p);
    }
    petalIO.observe(box);
  });

  /* ---------- music ---------- */
  const music = $('#music'), btn = $('#musicBtn');
  const setBtn = on => {
    btn.setAttribute('aria-pressed', on);
    btn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
    btn.classList.toggle('playing', on);
  };
  const isOn = () => btn.getAttribute('aria-pressed') === 'true';
  btn.addEventListener('click', () => {
    if (music.paused) music.play().then(() => setBtn(true)).catch(() => {});
    else { setBtn(false); music.pause(); }
  });
  // phones sometimes pause audio on their own (calls, notifications); resume if the guest wanted music
  music.addEventListener('pause', () => {
    if (isOn() && !document.hidden) setTimeout(() => music.paused && isOn() && music.play().catch(() => {}), 300);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) music.pause();
    else if (isOn() && music.paused) music.play().catch(() => {});
  });
  addEventListener('pagehide', () => music.pause());

  /* ---------- 0 · envelope ---------- */
  const opener = $('#opener'), env = $('#envelope'), hero = $('#hero'), seal = $('#seal');
  let opened = false;
  // rose petals burst out of the broken seal
  const burst = () => {
    const b = $('.burst'), r = seal.getBoundingClientRect();
    b.style.left = `${r.left + r.width / 2}px`;
    b.style.top = `${r.top + r.height / 2}px`;
    for (let i = 0; i < 16; i++) {
      const p = new Image(), a = (i / 16) * Math.PI * 2 + Math.random() * .4, d = 90 + Math.random() * 110;
      p.src = `assets/petal-${(i % 8) + 1}.webp`; p.alt = '';
      p.style.cssText = `--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d + 40).toFixed(0)}px;` +
        `--r:${(Math.random() * 400 - 200).toFixed(0)}deg;animation-delay:${(Math.random() * .15).toFixed(2)}s`;
      b.appendChild(p);
    }
  };
  seal.addEventListener('click', () => {
    if (opened) return;
    opened = true;
    music.currentTime = 0;
    music.play().then(() => setBtn(true)).catch(() => setBtn(false));
    btn.hidden = false;
    burst();
    env.classList.add('open');
    opener.classList.add('opening');
    // flap lifts, light pours out, and the guest is carried straight into the hero
    setTimeout(() => $('#flash').classList.add('on'), RM ? 500 : 2300);
    setTimeout(enter, RM ? 1250 : 3100);
  });
  function enter() {
    document.body.classList.remove('locked');
    scrollTo(0, 0);
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
      lenis.start();
    }
    opener.remove();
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
  }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px 8% 0px' });
  // items of one section come in one after another
  $$('.sec').forEach(s => $$('.rv', s).forEach((el, i) => el.style.setProperty('--d', `${Math.min(i, 5) * .1}s`)));
  $$('.rv, .ev').forEach(el => io.observe(el));

  /* ---------- 3b · the family letter unrolls on tap (or by itself after a while) ---------- */
  const scroll = $('#scroll');
  let scWait;
  const unroll = () => {
    if (scroll.classList.contains('open')) return;
    scIO.disconnect();
    scroll.classList.add('open');
    scroll.setAttribute('aria-expanded', 'true');
    setTimeout(() => ScrollTrigger.refresh(), 2400); // the page grew: re-measure the pinned scenes below
  };
  scroll.addEventListener('click', unroll);
  scroll.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), unroll()));
  // opens by itself only if the guest lingers on it, so the page never jumps while they scroll on
  const scIO = new IntersectionObserver(([e]) => {
    clearTimeout(scWait);
    if (e.isIntersecting) scWait = setTimeout(unroll, 4500);
  }, { threshold: .6 });
  scIO.observe(scroll);

  /* ---------- 5 · buds bloom on tap (and on their own if nobody taps) ---------- */
  const buds = $$('.bud');
  buds.forEach(b => b.addEventListener('click', () => b.classList.add('open')));
  const budIO = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    budIO.disconnect();
    setTimeout(() => buds.filter(b => !b.classList.contains('open'))
      .forEach((b, i) => setTimeout(() => b.classList.add('open'), i * 500)), 6000);
  }, { threshold: .6 });
  budIO.observe($('.buds'));

  /* ---------- countdown ---------- */
  const cd = $('#countdown'), target = new Date(cd.dataset.date).getTime();
  const U = Object.fromEntries($$('[data-u]', cd).map(b => [b.dataset.u, b]));
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    U.d.textContent = pad(Math.floor(s / 86400)); s %= 86400;
    U.h.textContent = pad(Math.floor(s / 3600)); s %= 3600;
    U.m.textContent = pad(Math.floor(s / 60));
    U.s.textContent = pad(s % 60);
  };
  tick();
  setInterval(tick, 1000);

  /* ---------- 8 · dove flies along the story trail ---------- */
  const trail = $('#trail'), path = $('#trailPath'), svg = $('.trail-svg'), dove = $('#trailDove');
  let len = 0, lastX = 0;
  const buildTrail = () => {
    const tb = trail.getBoundingClientRect(), W = tb.width, H = tb.height;
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // weave beside each photo, on the side it leaves empty
    const pts = [[W / 2, 0], ...$$('.chapter', trail).map((c, i) => {
      const r = $('.photo', c).getBoundingClientRect();
      return [i % 2 ? W * .14 : W * .86, r.top - tb.top + r.height / 2];
    })];
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = (y1 - y0) / 2;
      d += ` C${x0} ${y0 + m} ${x1} ${y1 - m} ${x1} ${y1}`;
    }
    path.setAttribute('d', d);
    len = path.getTotalLength();
  };
  const placeDove = p => {
    if (!len) return;
    const pt = path.getPointAtLength(p * len);
    const flip = pt.x < lastX - .5 ? -1 : pt.x > lastX + .5 ? 1 : (dove._f || 1);
    dove._f = flip; lastX = pt.x;
    dove.style.transform = `translate(${pt.x}px,${pt.y}px) translate(-50%,-60%) scaleX(${flip})`;
  };
  buildTrail();
  placeDove(0);
  ScrollTrigger.create({
    trigger: trail, start: 'top 65%', end: 'bottom 55%', refreshPriority: -1, // after the pins above it
    onUpdate: st => placeDove(st.progress),
    onRefresh: st => { buildTrail(); placeDove(st.progress); }
  });

  /* ---------- 4 · heart of petals ---------- */
  const heart = $('.heart');
  for (let i = 0; i < 14; i++) {
    const t = (i / 14) * Math.PI * 2, p = new Image();
    p.src = `assets/petal-${[1, 2, 5, 6][i % 4]}.webp`; p.alt = '';
    const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    p.style.left = `${(x * 2.6).toFixed(1)}px`;
    p.style.top = `${(-y * 2.6).toFixed(1)}px`;
    heart.appendChild(p);
  }

  /* ---------- scroll scenes (driven by the guest's own scrolling, so kept under reduced motion) ---------- */
  {
    // 1 · walk down the aisle into the mandap
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: hero, start: 'top top', end: '+=190%', pin: true, scrub: .5 }
    })
      .to('.h-names', { yPercent: -45, autoAlpha: 0, duration: .3 }, 0)
      .to('.h-hint, .h-cloud', { autoAlpha: 0, duration: .12 }, 0)
      .to('.hf-l img', { xPercent: -75, scale: 1.6, transformOrigin: '0% 100%', duration: .7 }, 0)
      .to('.hf-r img', { xPercent: 75, scale: 1.6, transformOrigin: '100% 100%', duration: .7 }, 0)
      .to('.h-mandap', { scale: 3.4, transformOrigin: '50% 44%', duration: .85 }, 0)
      // inside the mandap: the blessing
      .to('.h-bless', { autoAlpha: 1, duration: .2 }, .6)
      // the maroon arch blooms open from its peak, garlands drop in, Ganesha glows in, then each line
      .fromTo('.bless-arch', { clipPath: 'circle(0% at 50% 0%)', y: 30 }, { clipPath: 'circle(150% at 50% 0%)', y: 0, duration: .22 }, .62)
      .from('.h-bless .hang', { yPercent: -100, duration: .14 }, .64)
      .from('.bless-arch .ganesh', { autoAlpha: 0, scale: .4, rotation: -15, duration: .1 }, .72)
      .from('.bless-arch > :not(.ganesh)', { autoAlpha: 0, y: 24, stagger: .02, duration: .1 }, .76)
      .to({}, { duration: .12 });

    // 4 · the first look: petals gather into a heart
    gsap.set('.heart img', {
      x: () => gsap.utils.random(-140, 140), y: () => gsap.utils.random(-160, 60),
      rotation: () => gsap.utils.random(-180, 180), scale: .4, autoAlpha: 0
    });
    // no pin or scrub here: the scene scrolls normally and the heart gathers once, when it comes into view
    gsap.to('.heart img', {
      x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 1.6, ease: 'power2.out', stagger: .08,
      scrollTrigger: { trigger: '#firstlook', start: 'top 45%', once: true }
    });

    // 6 · the rose stem grows as you read
    gsap.fromTo('.stem-line', { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.stem', start: 'top 72%', end: 'bottom 70%', scrub: .4 }
    });

    // 7 · the varmala
    gsap.from('.vm-arch', {
      autoAlpha: 0, scale: .85, transformOrigin: '50% 100%', ease: 'none',
      scrollTrigger: { trigger: '#varmala', start: 'top 85%', end: 'top 20%', scrub: .5 }
    });
    gsap.timeline({
      defaults: { ease: 'none' },
      // no pin: the scene is compact, the couple meets while it scrolls into view
      scrollTrigger: { trigger: '#varmala', start: 'top 80%', end: 'top 8%', scrub: .5 }
    })
      .from('.vm-text', { autoAlpha: 0, y: 30, duration: .3 }, 0)
      .from('.vm-groom', { xPercent: -90, autoAlpha: 0, duration: .6 }, .15)
      .from('.vm-bride', { xPercent: 90, autoAlpha: 0, duration: .6 }, .15);

    // 9 · the wedding car drives up to the venue
    gsap.fromTo('#car', { xPercent: -140 }, {
      xPercent: 0, ease: 'power1.out',
      scrollTrigger: { trigger: '.road', start: 'top 92%', end: 'top 45%', scrub: .5 }
    });
  }

  /* ---------- load the rest quietly once the page is up ---------- */
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => {
    music.preload = 'auto';
    ScrollTrigger.refresh();
    Promise.all($$('img[loading=lazy]').map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); }))
      .then(() => ScrollTrigger.refresh());
  });
})();
