(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  // Reduced motion stays animated, just quicker and softer.
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = RM ? 0.6 : 1;
  const bn = v => String(v).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  document.documentElement.classList.add('js');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* ---------- inline <use> motifs so each stitch can be animated ---------- */
  $$('use[href^="#m-"]').forEach(u => {
    const sym = $(u.getAttribute('href'));
    if (!sym) return;
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', sym.getAttribute('viewBox'));
    ['x', 'y', 'width', 'height', 'class'].forEach(a => u.hasAttribute(a) && s.setAttribute(a, u.getAttribute(a)));
    s.setAttribute('overflow', 'visible');
    s.innerHTML = sym.innerHTML;
    u.replaceWith(s);
  });

  /* ---------- the stitch engine: running stitches appear one by one ---------- */
  const sizeOf = el => {
    const h = el.closest('[data-s]');
    return [+(el.dataset.s || (h && h.dataset.s) || 4), +(el.dataset.g || (h && h.dataset.g) || 3)];
  };
  const dashes = (k, s, g, L) => (k > 0 ? `${s} ${g} `.repeat(k) : '') + `0 ${L + s + g}`;

  function stitch(el, dur, onStep) {
    if (el._sewn) return Promise.resolve();
    el._sewn = true;
    el.classList.add('sewing');
    const L = el.getTotalLength();
    const [s, g] = sizeOf(el);
    const n = Math.max(1, Math.ceil(L / (s + g)));
    dur = (dur || Math.min(1900, 450 + L * 2.4)) * T;
    return new Promise(done => {
      const t0 = performance.now();
      const frame = now => {
        const p = Math.min(1, (now - t0) / dur);
        el.style.strokeDasharray = dashes(Math.round(p * n), s, g, L);
        if (onStep) onStep(el.getPointAtLength(p * L), p);
        if (p < 1) requestAnimationFrame(frame);
        else { el.style.strokeDasharray = `${s} ${g}`; done(); }
      };
      requestAnimationFrame(frame);
    });
  }
  const sewAll = (root, gap = 70) => Promise.all($$('.st', root).map((p, i) =>
    new Promise(r => setTimeout(() => stitch(p).then(r), i * gap * T))));
  const wait = ms => new Promise(r => setTimeout(r, ms * T));

  /* ---------- lotus frame around the couple ---------- */
  const lotus = $('#lotus');
  const add = (tag, attrs, cls) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    e.setAttribute('class', 'st ' + cls);
    lotus.appendChild(e);
    return e;
  };
  const ring = add('circle', { cx: 200, cy: 200, r: 196, transform: 'rotate(-90 200 200)' }, 'ring1');
  add('circle', { cx: 200, cy: 200, r: 189 }, 'ring2');
  for (let k = 0; k < 16; k++) {
    const a = `translate(200 200) rotate(${k * 22.5})`;
    add('path', { d: 'M0 -132 C30 -146 25 -170 0 -184 C-25 -170 -30 -146 0 -132 Z', transform: a }, 'petal');
    add('path', { d: 'M0 -142 C16 -151 14 -165 0 -174 C-14 -165 -16 -151 0 -142 Z', transform: a }, 'echo');
    add('path', { d: 'M0 -150 V-166', transform: `translate(200 200) rotate(${k * 22.5 + 11.25})` }, 'tip');
  }
  const seeds = add('circle', { cx: 200, cy: 200, r: 127 }, 'seeds');
  seeds.dataset.s = '1'; seeds.dataset.g = '8';

  /* ---------- hero border sizing ---------- */
  const border = $('.hero-border');
  function sizeBorder() {
    const { width: w, height: h } = border.getBoundingClientRect();
    border.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const set = (el, i) => { el.setAttribute('x', i); el.setAttribute('y', i); el.setAttribute('width', Math.max(0, w - i * 2)); el.setAttribute('height', Math.max(0, h - i * 2)); el.setAttribute('rx', 5); };
    set($('.hb1'), 2); set($('.hb2'), 10); set($('.hb3'), 16);
  }
  sizeBorder();

  /* ---------- hero sequence, run once the bundle opens ---------- */
  const hero = $('.hero');
  const needle = $('.lotus-needle');
  const wrapEl = $('.lotus-wrap');
  async function playHero() {
    sewAll(border, 120);
    hero.classList.add('title-in');
    await wait(300);
    needle.style.opacity = 1;
    await stitch(ring, 1600, (pt, p) => {
      const m = lotus.getScreenCTM(), r = wrapEl.getBoundingClientRect();
      const x = m.a * pt.x + m.c * pt.y + m.e - r.left, y = m.b * pt.x + m.d * pt.y + m.f - r.top;
      needle.style.transform = `translate(${x - 2}px, ${y - 30}px) rotate(${Math.sin(p * 60) * 14}deg)`;
    });
    needle.style.opacity = 0;
    hero.classList.add('photo-in');
    sewAll(lotus, 28);
    await wait(900);
    hero.classList.add('names-in');
    $$('.corner').forEach((c, i) => setTimeout(() => sewAll(c, 120), i * 240 * T));
    await wait(1100);
    hero.classList.add('tag-in');
  }

  /* ---------- falling marigold petals ---------- */
  const COLORS = ['#f4a300', '#ffcf3f', '#ff8a1f', '#fff4dc', '#e63b2e'];
  $$('.petals').forEach(cv => {
    const ctx = cv.getContext('2d');
    const count = Math.round(+cv.dataset.count * (RM ? 0.5 : 1));
    let w = 0, h = 0, on = false, raf = 0;
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const mk = (top) => ({
      x: Math.random() * w, y: top ? Math.random() * h : -20,
      r: 4 + Math.random() * 6, vy: (0.35 + Math.random() * 0.7) * (RM ? 0.5 : 1),
      sway: Math.random() * Math.PI * 2, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.04,
      c: COLORS[Math.random() * COLORS.length | 0]
    });
    size();
    const ps = Array.from({ length: count }, () => mk(true));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y += p.vy; p.sway += 0.015; p.x += Math.sin(p.sway) * 0.5; p.rot += p.vr;
        if (p.y > h + 20) Object.assign(p, mk(false));
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      raf = on ? requestAnimationFrame(draw) : 0;
    };
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !raf) raf = requestAnimationFrame(draw);
    }).observe(cv);
    addEventListener('resize', size);
  });

  /* ---------- calendar ---------- */
  const grid = $('#calGrid');
  ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'].forEach(w => grid.insertAdjacentHTML('beforeend', `<span class="wd">${w}</span>`));
  const first = new Date(2027, 1, 1).getDay();
  for (let i = 0; i < first; i++) grid.insertAdjacentHTML('beforeend', '<span></span>');
  for (let d = 1; d <= 28; d++) {
    const wd = (first + d - 1) % 7;
    const hit = d === 12;
    grid.insertAdjacentHTML('beforeend', `<span class="d${wd === 6 ? ' sat' : ''}${hit ? ' hit' : ''}">${bn(d)}${hit ? '<svg viewBox="0 0 40 40" data-s="3" data-g="2" aria-hidden="true"><path class="st" d="M21 4 C34 4 38 14 37 22 C36 32 27 37 19 36 C9 35 3 27 5 17 C7 9 14 5 25 6"/><path class="st c2" d="M20 1 C35 1 41 13 40 22 C39 35 27 40 18 39 C6 38 0 28 2 16 C4 7 12 2 22 3"/></svg>' : ''}</span>`);
  }

  /* ---------- countdown on thread spools ---------- */
  const target = new Date('2027-02-12T23:00:00+05:30').getTime();
  const cells = $$('#countdown b');
  let last = [];
  function tick() {
    const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    v.forEach((n, i) => {
      if (n === last[i]) return;
      cells[i].textContent = bn(String(n).padStart(2, '0'));
      cells[i].classList.remove('tick'); void cells[i].offsetWidth; cells[i].classList.add('tick');
    });
    last = v;
  }
  tick(); setInterval(tick, 1000);

  /* ---------- reveal + stitch on scroll ---------- */
  $$('.patch').forEach((p, i) => p.style.setProperty('--i', i % 3));
  $$('.person').forEach((p, i) => p.style.setProperty('--i', i));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    setTimeout(() => sewAll(e.target, 90), 250 * T);
    io.unobserve(e.target);
  }), { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .heart-thread, .final-knot').forEach(el => io.observe(el));

  /* ---------- stitched scroll rail: red and yellow thread side by side ---------- */
  const railPaths = $$('.rail-path'), railSvg = $('.rail-svg'), railNeedle = $('.rail-needle');
  let railH = 0, railTick = false;
  function railSize() {
    railH = innerHeight;
    railSvg.setAttribute('viewBox', `0 0 16 ${railH}`);
    railPaths[0].setAttribute('d', `M6 0 V${railH}`);
    railPaths[1].setAttribute('d', `M11 6 V${railH}`);
  }
  function rail() {
    railTick = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    const s = 8, g = 6, n = Math.ceil(railH / (s + g));
    railPaths.forEach(el => { el.style.strokeDasharray = dashes(Math.round(p * n), s, g, railH); });
    railNeedle.style.transform = `translateY(${Math.max(0, p * railH - 30)}px)`;
  }
  railSize(); rail();
  addEventListener('scroll', () => { if (!railTick) { railTick = true; requestAnimationFrame(rail); } }, { passive: true });
  addEventListener('resize', () => { railSize(); rail(); sizeBorder(); });

  /* ---------- music ---------- */
  const music = $('#music'), musicBtn = $('#musicBtn');
  let autoPaused = false;
  const setMusic = on => {
    musicBtn.setAttribute('aria-pressed', on);
    musicBtn.setAttribute('aria-label', on ? 'গান বন্ধ করুন' : 'গান চালু করুন');
  };
  const pauseForBg = () => {
    if (!music.paused) {
      autoPaused = true;
      music.pause();
      setMusic(false);
    }
  };
  const resumeFromBg = () => {
    if (autoPaused && !document.hidden) {
      autoPaused = false;
      music.play().then(() => setMusic(true)).catch(() => setMusic(false));
    }
  };
  musicBtn.addEventListener('click', () => {
    autoPaused = false;
    if (music.paused) music.play().then(() => setMusic(true)).catch(() => setMusic(false));
    else { music.pause(); setMusic(false); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseForBg();
    else resumeFromBg();
  });
  addEventListener('pagehide', pauseForBg);
  addEventListener('blur', () => {
    if (document.activeElement?.tagName !== 'IFRAME') pauseForBg();
  });
  addEventListener('focus', resumeFromBg);

  /* ---------- open the bundle ---------- */
  const screen = $('#bundleScreen');
  $('#openBundle').addEventListener('click', async () => {
    if (screen.classList.contains('untie')) return;
    music.volume = 0.8;
    music.play().then(() => setMusic(true)).catch(() => setMusic(false));
    musicBtn.hidden = false;
    screen.classList.add('untie');
    await wait(450);
    screen.classList.add('open');
    await wait(1450);
    screen.classList.add('gone');
    document.body.classList.remove('locked');
    sizeBorder(); rail();
    playHero();
    await wait(1000);
    screen.remove();
  });

})();
