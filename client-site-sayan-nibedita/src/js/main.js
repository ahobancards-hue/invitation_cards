(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // Reduced motion stays animated, just quicker and softer.
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = RM ? 0.7 : 1;
  const bn = v => String(v).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const wait = ms => new Promise(r => setTimeout(r, ms * T));
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* ---------- alpona: concentric rings of petals, loops and rice-paste dots ---------- */
  function alpona() {
    const P = (cx, cy) => `${cx.toFixed(2)} ${cy.toFixed(2)}`;
    const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2, i)).join('');
    const petal = (a, r0, r1, w) => {
      const c = Math.cos(a), s = Math.sin(a), px = -s, py = c, m = (r0 + r1) / 2;
      return `<path d="M${P(c * r0, s * r0)} Q${P(c * m + px * w, s * m + py * w)} ${P(c * r1, s * r1)} Q${P(c * m - px * w, s * m - py * w)} ${P(c * r0, s * r0)}Z"/>`;
    };
    const dot = (a, r, d) => `<circle class="f" cx="${(Math.cos(a) * r).toFixed(2)}" cy="${(Math.sin(a) * r).toFixed(2)}" r="${d}"/>`;
    const scallop = (n, r, d) => ring(n, a => {
      const a2 = a + Math.PI * 2 / n;
      return `<path d="M${P(Math.cos(a) * r, Math.sin(a) * r)} Q${P(Math.cos((a + a2) / 2) * (r + d), Math.sin((a + a2) / 2) * (r + d))} ${P(Math.cos(a2) * r, Math.sin(a2) * r)}"/>`;
    });
    const body =
      `<circle r="5"/>` + ring(8, a => dot(a, 9, 1.4)) +
      ring(8, a => petal(a, 12, 30, 7)) + ring(8, a => petal(a, 15, 26, 3)) +
      `<circle r="33"/>` + ring(16, a => petal(a + Math.PI / 16, 34, 46, 4.5)) +
      ring(24, a => dot(a, 51, 1.6)) + `<circle r="55"/>` +
      ring(12, a => petal(a, 57, 86, 11)) + ring(12, a => petal(a, 62, 80, 5)) + ring(12, a => dot(a + Math.PI / 12, 74, 2.2)) +
      scallop(36, 89, 5) + ring(36, a => dot(a + Math.PI / 36, 97, 1.5));
    return `<svg viewBox="-100 -100 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">${body}</g><style>.f{fill:currentColor;stroke:none}</style></svg>`;
  }
  const art = alpona();
  $$('.alpona-bg, .alpona-corner, .cover-alpona, .sl-alpona').forEach(el => { el.innerHTML = art; });

  /* ---------- music ---------- */
  const music = $('#music'), musicBtn = $('#musicBtn');
  const setMusic = on => {
    musicBtn.setAttribute('aria-pressed', on);
    musicBtn.setAttribute('aria-label', on ? 'গান বন্ধ করুন' : 'গান চালু করুন');
  };
  let resumeMusic = false;
  musicBtn.addEventListener('click', () => {
    if (music.paused) { resumeMusic = false; music.play().then(() => setMusic(true)).catch(() => setMusic(false)); }
    else { resumeMusic = false; music.pause(); setMusic(false); }
  });
  const stopForBg = () => {
    if (!music.paused) {
      resumeMusic = true;
      music.pause();
      setMusic(false);
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopForBg();
    else if (resumeMusic) {
      resumeMusic = false;
      music.play().then(() => setMusic(true)).catch(() => setMusic(false));
    }
  });
  addEventListener('pagehide', stopForBg);

  /* ---------- personal invitation ---------- */
  const invitee = ($('meta[name="invitee"]') || {}).content;
  if (invitee) {
    $('#inviteeName').textContent = invitee;
    $('.curtain-dear').hidden = false;
    document.title = `প্রিয় ${invitee} · সায়ন ও নিবেদিতা`;
  }

  /* ---------- curtain ---------- */
  const curtain = $('#curtain'), hero = $('.hero');
  $('#openCurtain').addEventListener('click', async () => {
    if (curtain.classList.contains('open')) return;
    music.volume = 0.85;
    music.play().then(() => setMusic(true)).catch(() => setMusic(false));
    musicBtn.hidden = false;
    curtain.classList.add('open');
    document.body.classList.remove('locked');
    hero.classList.add('play');
    await wait(2200);
    curtain.classList.add('done');
    await wait(1000);
    curtain.remove();
  });

  /* ---------- particle canvases: gold dust, sindoor dust, rice from the kulo ---------- */
  function particles(cv, opts) {
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, on = false, raf = 0;
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ps = Array.from({ length: Math.round(opts.count * (RM ? 0.5 : 1)) }, () => opts.make(w, h, true));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) { if (opts.step(p, w, h)) Object.assign(p, opts.make(w, h, false)); opts.paint(ctx, p); }
      raf = on ? requestAnimationFrame(draw) : 0;
    };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw); }).observe(cv);
    addEventListener('resize', size);
  }
  const sp = RM ? 0.5 : 1;
  $$('.dust').forEach(cv => particles(cv, {
    count: 46,
    make: (w, h, top) => ({ x: Math.random() * w, y: top ? Math.random() * h : h + 10, r: 0.8 + Math.random() * 2.2, vy: (0.15 + Math.random() * 0.45) * sp, ph: Math.random() * 6.28, tw: 0.02 + Math.random() * 0.04 }),
    step: p => { p.y -= p.vy; p.ph += p.tw; p.x += Math.sin(p.ph) * 0.25; return p.y < -10; },
    paint: (c, p) => { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fillStyle = `rgba(242,200,90,${0.35 + 0.45 * Math.abs(Math.sin(p.ph))})`; c.shadowColor = 'rgba(255,214,120,.9)'; c.shadowBlur = 6; c.fill(); }
  }));
  $$('.sindoor').forEach(cv => particles(cv, {
    count: 28,
    make: (w, h, top) => ({ x: Math.random() * w, y: top ? Math.random() * h : -10, r: 1 + Math.random() * 2.4, vy: (0.2 + Math.random() * 0.4) * sp, vx: (Math.random() - 0.5) * 0.3, a: 0.25 + Math.random() * 0.4 }),
    step: (p, w, h) => { p.y += p.vy; p.x += p.vx; return p.y > h + 10; },
    paint: (c, p) => { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fillStyle = `rgba(200,30,45,${p.a})`; c.fill(); }
  }));
  $$('.rice').forEach(cv => particles(cv, {
    count: 26,
    make: (w, h, top) => ({ x: 40 + Math.random() * 40, y: top ? Math.random() * h : 0, vy: 0.6 + Math.random() * 1.2, vx: -0.2 + Math.random() * 0.5, rot: Math.random() * 3, vr: (Math.random() - 0.5) * 0.2 }),
    step: (p, w, h) => { p.vy += 0.03 * sp; p.y += p.vy * sp; p.x += p.vx; p.rot += p.vr; return p.y > h; },
    paint: (c, p) => { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = 'rgba(255,248,230,.95)'; c.beginPath(); c.ellipse(0, 0, 2.6, 1.1, 0, 0, 6.283); c.fill(); c.restore(); }
  }));

  /* ---------- reveal on scroll + sections know when they are on screen ---------- */
  $$('.portrait').forEach((p, i) => p.style.setProperty('--i', i));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold: 0.18, rootMargin: '0px 0px -5% 0px' });
  $$('.reveal').forEach(el => io.observe(el));
  const viewIO = new IntersectionObserver(entries => entries.forEach(e => e.target.classList.toggle('in-view', e.isIntersecting)), { threshold: 0.05 });
  $$('main > section').forEach(s => viewIO.observe(s));

  /* ---------- chithi folder ---------- */
  const folder = $('#folder'), paper = $('#paper'), coverBtn = $('#openFolder');
  coverBtn.addEventListener('click', () => {
    if (folder.classList.contains('open')) return;
    paper.style.maxHeight = paper.scrollHeight + 'px';
    folder.classList.add('open');
    coverBtn.setAttribute('aria-expanded', 'true');
    coverBtn.tabIndex = -1;
    paper.addEventListener('transitionend', function done(e) {
      if (e.propertyName !== 'max-height') return;
      paper.style.maxHeight = 'none';
      paper.removeEventListener('transitionend', done);
    });
  });

  /* ---------- countdown ---------- */
  const target = new Date('2027-01-29T20:00:00+05:30').getTime();
  const cells = $$('#countdown b');
  let last = [];
  const tick = () => {
    const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    v.forEach((n, i) => {
      if (n === last[i]) return;
      cells[i].textContent = bn(String(n).padStart(2, '0'));
      cells[i].classList.remove('tick'); void cells[i].offsetWidth; cells[i].classList.add('tick');
    });
    last = v;
  };
  tick(); setInterval(tick, 1000);

  /* ---------- slide the upper card off the date ---------- */
  const slider = $('#dateSlider'), dateCard = $('#dateCard');
  let startX = 0, dx = 0, dragging = false;
  const reveal = () => {
    slider.classList.remove('idle', 'dragging');
    slider.style.transform = '';
    slider.classList.add('gone');
    slider.setAttribute('aria-hidden', 'true');
    slider.tabIndex = -1;
    dateCard.classList.add('revealed');
  };
  slider.addEventListener('pointerdown', e => {
    if (slider.classList.contains('gone')) return;
    dragging = true; startX = e.clientX; dx = 0;
    slider.classList.remove('idle');
    slider.classList.add('dragging');
    slider.setPointerCapture(e.pointerId);
  });
  slider.addEventListener('pointermove', e => {
    if (!dragging) return;
    dx = Math.max(0, e.clientX - startX);
    slider.style.transform = `translateX(calc(-16% + ${dx}px)) rotate(${(-5 + dx * 0.06).toFixed(2)}deg)`;
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    slider.classList.remove('dragging');
    if (dx > slider.offsetWidth * 0.3) reveal();
    else if (dx < 6) reveal();          // a plain tap also opens it
    else { slider.style.transform = ''; slider.classList.add('idle'); }
  };
  slider.addEventListener('pointerup', release);
  slider.addEventListener('pointercancel', () => { dragging = false; slider.classList.remove('dragging'); slider.style.transform = ''; slider.classList.add('idle'); });
  slider.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });

  /* ---------- our story: photos pegged on sagging ropes ---------- */
  const ropes = $('#ropes');
  const snaps = $$('.snap', ropes);
  snaps.forEach((f, i) => {
    const pol = document.createElement('span');
    pol.className = 'pol';
    const cap = document.createElement('figcaption');
    cap.innerHTML = '<span class="cap"></span><span class="dt"></span>';
    cap.firstChild.textContent = f.dataset.cap;
    cap.lastChild.textContent = f.dataset.date;
    pol.append(f.querySelector('img'), cap);
    f.append(pol);
    pol.style.setProperty('--rot', `${(i % 2 ? 1 : -1) * (1 + Math.random() * 2.5)}deg`);
    pol.style.setProperty('--sw', `${4.2 + Math.random() * 2}s`);
    pol.style.setProperty('--sd', `${-Math.random() * 4}s`);
    pol.addEventListener('click', () => { pol.classList.remove('swing'); void pol.offsetWidth; pol.classList.add('swing'); });
    pol.addEventListener('animationend', e => { if (e.animationName === 'swing-big') pol.classList.remove('swing'); });
  });
  const rowIO = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); rowIO.unobserve(e.target); }
  }), { threshold: 0.25 });
  let perRow = 0;
  function buildRopes() {
    const n = innerWidth >= 760 ? 3 : 2;
    if (n !== perRow) {
      perRow = n;
      const seen = $$('.rope-row.in', ropes).length > 0;
      ropes.innerHTML = '';
      for (let i = 0; i < snaps.length; i += n) {
        const row = document.createElement('div');
        row.className = 'rope-row' + (seen ? ' in' : '');
        row.style.setProperty('--n', n);
        row.innerHTML = '<svg class="rope-svg" aria-hidden="true"><path class="r1"/><path class="r2"/></svg>';
        snaps.slice(i, i + n).forEach((s, k) => { s.style.setProperty('--k', k); row.append(s); });
        ropes.append(row);
        if (!seen) rowIO.observe(row);
      }
    }
    // a rope between two nails sags in a parabola; each peg sits on it
    $$('.rope-row', ropes).forEach(row => {
      const w = row.clientWidth + 40, a = 6, S = Math.min(44, w * 0.08);
      const svg = $('svg', row);
      svg.setAttribute('viewBox', `0 0 ${w} 120`);
      $$('path', svg).forEach(p => p.setAttribute('d', `M0 ${a} Q ${w / 2} ${a + 2 * S} ${w} ${a}`));
      $$('.snap', row).forEach(s => {
        const t = (s.offsetLeft + s.offsetWidth / 2 + 20) / w;
        s.style.setProperty('--oy', `${(4 * S * t * (1 - t)).toFixed(1)}px`);
      });
    });
  }
  buildRopes();
  addEventListener('resize', buildRopes);

  /* ---------- scroll-driven: parallax, spinning alpona, hero exit, timeline, rope kick ---------- */
  const heroBg = $('[data-par="hero"]'), heroInner = $('[data-par="exit"]');
  const movers = $$('[data-par]:not([data-par="hero"]):not([data-par="exit"]), [data-spin]');
  const tl = $('#timeline'), tlFill = $('.tl-line i', tl), tlItems = $$('.tl-item', tl);
  let lastY = scrollY, kickTimer = 0, ticking = false;
  const k = RM ? 0.4 : 1;
  function onScroll() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    // hero: background drifts slower than the page, the names lift and fade as you leave
    const hh = hero.offsetHeight;
    if (y < hh * 1.2) {
      heroBg.style.transform = `translateY(${(y * 0.35 * k).toFixed(1)}px)`;
      const p = Math.min(1, y / (hh * 0.8));
      heroInner.style.transform = `translateY(${(-y * 0.18 * k).toFixed(1)}px) scale(${(1 - p * 0.06).toFixed(3)})`;
      heroInner.style.opacity = (1 - p * 0.9).toFixed(3);
    }
    movers.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const off = (r.top + r.height / 2 - vh / 2);
      const par = +el.dataset.par || 0, spin = +el.dataset.spin || 0;
      el.style.transform = `translateY(${(-off * par * k).toFixed(1)}px) rotate(${(off * spin * k).toFixed(2)}deg)`;
    });
    const r = tl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * 0.62 - r.top) / r.height));
    tlFill.style.setProperty('--p', p.toFixed(3));
    tlItems.forEach(it => it.classList.toggle('lit', (it.offsetTop + 28) / tl.offsetHeight <= p + 0.001));
    // fast scrolling swings the photos on the rope
    const v = y - lastY; lastY = y;
    ropes.style.setProperty('--kick', `${Math.max(-7, Math.min(7, v * 0.12 * k)).toFixed(2)}deg`);
    clearTimeout(kickTimer);
    kickTimer = setTimeout(() => ropes.style.setProperty('--kick', '0deg'), 120);
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- glowing golden butterflies across the entire site ---------- */
  const bfBox = $('#butterflies');
  if (bfBox) {
    const BF_SVG = '<svg viewBox="0 0 64 56" aria-hidden="true"><defs><linearGradient id="bfL" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8d6"/><stop offset="45%" stop-color="#f2c95d"/><stop offset="100%" stop-color="#b87d14"/></linearGradient><linearGradient id="bfR" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8d6"/><stop offset="45%" stop-color="#f2c95d"/><stop offset="100%" stop-color="#b87d14"/></linearGradient></defs><g class="wl"><path d="M31 27 C24 8, 4 4, 3 18 C2 28, 16 32, 31 29 Z" fill="url(#bfL)" stroke="#fff3c4" stroke-width=".9"/><path d="M31 30 C20 31, 9 37, 13 46 C17 53, 27 44, 31 33 Z" fill="url(#bfL)" stroke="#fff3c4" stroke-width=".8"/></g><g class="wr"><path d="M33 27 C40 8, 60 4, 61 18 C62 28, 48 32, 33 29 Z" fill="url(#bfR)" stroke="#fff3c4" stroke-width=".9"/><path d="M33 30 C44 31, 55 37, 51 46 C47 53, 37 44, 33 33 Z" fill="url(#bfR)" stroke="#fff3c4" stroke-width=".8"/></g><ellipse cx="32" cy="30" rx="1.6" ry="8.5" fill="#7a4e06"/><path d="M31.5 22 Q28 15 24 14 M32.5 22 Q36 15 40 14" fill="none" stroke="#f2d27a" stroke-width="1" stroke-linecap="round"/></svg>';
    const count = innerWidth >= 760 ? (RM ? 6 : 11) : (RM ? 4 : 7);
    const bfs = Array.from({ length: count }, () => {
      const el = document.createElement('div');
      const sz = 24 + Math.random() * 16;
      el.className = 'bf';
      el.style.width = sz + 'px';
      el.style.height = (sz * 0.875) + 'px';
      el.style.setProperty('--fs', ((0.28 + Math.random() * 0.16) / T).toFixed(2) + 's');
      el.innerHTML = BF_SVG;
      bfBox.appendChild(el);
      return {
        el, x: Math.random() * innerWidth, y: Math.random() * innerHeight,
        vx: (Math.random() < 0.5 ? -1 : 1) * (0.3 + Math.random() * 0.45) * sp,
        vy: (-0.15 - Math.random() * 0.25) * sp,
        ph: Math.random() * 6.28, s: 0.025 + Math.random() * 0.03
      };
    });
    (function fly() {
      if (!document.hidden) {
        const w = innerWidth, h = innerHeight;
        for (const b of bfs) {
          b.ph += b.s;
          const dx = b.vx + Math.sin(b.ph) * 0.42 * sp;
          const dy = b.vy + Math.cos(b.ph * 1.3) * 0.36 * sp;
          b.x += dx; b.y += dy;
          if (b.y < -30) { b.y = h + 20; b.x = Math.random() * w; }
          if (b.x < -30) b.x = w + 20;
          if (b.x > w + 30) b.x = -20;
          const ang = (Math.atan2(dy, dx) * 180 / Math.PI + 90) * 0.35;
          b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${ang.toFixed(1)}deg)`;
        }
      }
      requestAnimationFrame(fly);
    })();
  }
})();
