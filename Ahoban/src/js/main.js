(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // parallax only where it feels good: large screens with a mouse
  const desk = matchMedia('(min-width: 960px) and (hover: hover) and (pointer: fine)');

  /* ---------- whatsapp links carry a ready message ---------- */
  const msg = "Hi Ahoban! I'd like a digital invitation.";
  $$('a[href^="https://wa.me/918910093985"]').forEach(a => { a.href = `https://wa.me/918910093985?text=${encodeURIComponent(msg)}`; });
  $('.yr').textContent = new Date().getFullYear();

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
  const art = `<svg viewBox="-100 -100 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round">` +
    `<circle r="5"/>` + ring(8, a => dot(a, 9, 1.4)) + ring(8, a => petal(a, 12, 30, 7)) + ring(8, a => petal(a, 15, 26, 3)) +
    `<circle r="33"/>` + ring(16, a => petal(a + Math.PI / 16, 34, 46, 4.5)) + ring(24, a => dot(a, 51, 1.6)) + `<circle r="55"/>` +
    ring(12, a => petal(a, 57, 86, 11)) + ring(12, a => petal(a, 62, 80, 5)) + ring(12, a => dot(a + Math.PI / 12, 74, 2.2)) +
    scallop(36, 89, 5) + ring(36, a => dot(a + Math.PI / 36, 97, 1.5)) +
    `</g><style>.f{fill:currentColor;stroke:none}</style></svg>`;
  $$('.alpona').forEach(el => { el.innerHTML = art; });

  /* ---------- reveal on scroll ---------- */
  $$('.benefits, .steps').forEach(g => $$('.reveal', g).forEach((el, i) => el.style.setProperty('--i', i % 3)));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- gallery: chips are built from the .cat blocks, so a new occasion needs only new HTML ---------- */
  const cats = $$('.cat'), chipBar = $('.chips');
  cats.forEach(c => {
    const n = $$('.design', c).length;
    $('.count', c).textContent = `${n} design${n === 1 ? '' : 's'}`;
    $$('.design', c).forEach(d => d.setAttribute('aria-label', `Open ${c.dataset.cat} invitation, ${$('.d-name', d).textContent}, in a new tab`));
  });
  const chip = (label, n, key) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'chip', innerHTML: `${label} <b>${n}</b>` });
    b.dataset.key = key;
    return b;
  };
  chipBar.append(chip('All', $$('.design').length, ''), ...cats.map(c => chip(c.dataset.cat, $$('.design', c).length, c.dataset.cat)));
  const chips = $$('.chip', chipBar);
  const filter = key => {
    chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.key === key));
    cats.forEach(c => { c.hidden = !!key && c.dataset.cat !== key; });
  };
  chips.forEach(b => b.addEventListener('click', () => filter(b.dataset.key)));
  filter('');

  /* ---------- parallax (desktop only): scroll depth + pointer depth ---------- */
  const layers = $$('[data-depth]'), mouseLayers = $$('[data-mouse]'), hero = $('.hero');
  const reset = () => layers.forEach(l => ['--sy', '--mx', '--my'].forEach(p => l.style.removeProperty(p)));
  hero.addEventListener('pointermove', e => {
    if (RM || !desk.matches) return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    mouseLayers.forEach(l => { const m = +l.dataset.mouse; l.style.setProperty('--mx', `${(-x * m).toFixed(1)}px`); l.style.setProperty('--my', `${(-y * m).toFixed(1)}px`); });
  });
  hero.addEventListener('pointerleave', () => mouseLayers.forEach(l => { l.style.removeProperty('--mx'); l.style.removeProperty('--my'); }));
  desk.addEventListener('change', () => { if (!desk.matches) reset(); });

  /* ---------- scroll loop ---------- */
  const nav = $('.nav'), fab = $('.float-wa');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    nav.classList.toggle('scrolled', y > 20);
    fab.classList.toggle('show', y > hero.offsetHeight * 0.7);
    if (RM || !desk.matches) return;
    layers.forEach(l => {
      const r = l.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      l.style.setProperty('--sy', `${(-(r.top + r.height / 2 - vh / 2) * +l.dataset.depth).toFixed(1)}px`);
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
