(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const k = RM ? 0.4 : 1;

  /* ---------- whatsapp links carry a ready message ---------- */
  const msg = "Hi Nimontron! I'd like a digital wedding invitation.";
  $$('a[href^="https://wa.me/919330833711"]').forEach(a => { a.href = `https://wa.me/919330833711?text=${encodeURIComponent(msg)}`; });

  /* ---------- alpona: concentric rings of petals, loops and rice-paste dots ---------- */
  const P = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2)).join('');
  const petal = (a, r0, r1, w) => {
    const c = Math.cos(a), s = Math.sin(a), m = (r0 + r1) / 2;
    return `<path d="M${P(c * r0, s * r0)} Q${P(c * m - s * w, s * m + c * w)} ${P(c * r1, s * r1)} Q${P(c * m + s * w, s * m - c * w)} ${P(c * r0, s * r0)}Z"/>`;
  };
  const dot = (a, r, d) => `<circle class="f" cx="${(Math.cos(a) * r).toFixed(2)}" cy="${(Math.sin(a) * r).toFixed(2)}" r="${d}"/>`;
  const scallop = (n, r, d) => ring(n, a => {
    const b = a + Math.PI * 2 / n, m = (a + b) / 2;
    return `<path d="M${P(Math.cos(a) * r, Math.sin(a) * r)} Q${P(Math.cos(m) * (r + d), Math.sin(m) * (r + d))} ${P(Math.cos(b) * r, Math.sin(b) * r)}"/>`;
  });
  const art = `<svg viewBox="-100 -100 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">` +
    `<circle r="5"/>` + ring(8, a => dot(a, 9, 1.4)) + ring(8, a => petal(a, 12, 30, 7)) + ring(8, a => petal(a, 15, 26, 3)) +
    `<circle r="33"/>` + ring(16, a => petal(a + Math.PI / 16, 34, 46, 4.5)) + ring(24, a => dot(a, 51, 1.6)) + `<circle r="55"/>` +
    ring(12, a => petal(a, 57, 86, 11)) + ring(12, a => petal(a, 62, 80, 5)) + ring(12, a => dot(a + Math.PI / 12, 74, 2.2)) +
    scallop(36, 89, 5) + ring(36, a => dot(a + Math.PI / 36, 97, 1.5)) +
    `</g><style>.f{fill:currentColor;stroke:none}</style></svg>`;
  $$('.alpona').forEach(el => { el.innerHTML = art; });

  /* ---------- marigold and jasmine petals over the hero ---------- */
  const cv = $('.petals'), ctx = cv.getContext('2d');
  let w = 0, h = 0, on = true, raf = 0;
  const COLORS = ['#f4a300', '#ffc94d', '#ff8a1f', '#e8818f', '#c8283a'];
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  const mk = top => ({ x: Math.random() * w, y: top ? Math.random() * h : -20, r: 3 + Math.random() * 5, vy: (0.35 + Math.random() * 0.7) * k, sw: Math.random() * 6.28, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.05, c: COLORS[Math.random() * COLORS.length | 0] });
  size();
  const ps = Array.from({ length: RM ? 14 : 30 }, () => mk(true));
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of ps) {
      p.y += p.vy; p.sw += 0.015; p.x += Math.sin(p.sw) * 0.5; p.rot += p.vr;
      if (p.y > h + 20) Object.assign(p, mk(false));
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = 0.6; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, 6.283); ctx.fill(); ctx.restore();
    }
    raf = on ? requestAnimationFrame(draw) : 0;
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw); }).observe(cv);
  addEventListener('resize', size);

  /* ---------- reveal on scroll ---------- */
  $$('.benefit').forEach((b, i) => b.style.setProperty('--i', i % 3));
  $$('.demo').forEach((d, i) => d.style.setProperty('--i', i));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- live demos: load each site into its phone only when it comes into view ---------- */
  const fit = () => $$('.screen').forEach(s => s.style.setProperty('--s', (s.clientWidth / 390).toFixed(4)));
  fit(); addEventListener('resize', fit);
  const frameIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const f = $('iframe', e.target);
    f.addEventListener('load', () => { f.classList.add('ready'); $('.loading', e.target).remove(); }, { once: true });
    f.src = f.dataset.src;
    frameIO.unobserve(e.target);
  }), { rootMargin: '200px' });
  $$('.screen').forEach(s => frameIO.observe(s));

  /* ---------- scroll: top bar, floating whatsapp, hero exit, parallax, spinning alpona ---------- */
  const bar = $('.topbar'), fab = $('.float-wa'), hero = $('.hero'), heroInner = $('.hero-copy');
  const movers = $$('[data-par], [data-spin]');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight, hh = hero.offsetHeight;
    bar.classList.toggle('scrolled', y > 40);
    fab.classList.toggle('show', y > hh * 0.7);
    if (y < hh) {
      const p = y / hh;
      heroInner.style.transform = `translateY(${(-y * 0.2 * k).toFixed(1)}px)`;
      heroInner.style.opacity = (1 - p * 0.9).toFixed(3);
    }
    movers.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const off = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translateY(${(-off * (+el.dataset.par || 0) * k).toFixed(1)}px) rotate(${(off * (+el.dataset.spin || 0) * k).toFixed(2)}deg)`;
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
