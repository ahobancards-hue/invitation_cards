/* Satyabrat & Anindita — wedding invitation */
(() => {
  'use strict';
  gsap.registerPlugin(ScrollTrigger);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const gentle = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = gentle ? 0.5 : 1;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------------- preload ---------------- */
  const IMG = 'assets/img/';
  const petalSrc = Array.from({ length: 30 }, (_, i) => `${IMG}p${i}.webp`);
  const flowerSrc = Array.from({ length: 12 }, (_, i) => `${IMG}flower${i}.webp`);
  const critical = ['toran', 'env-closed', 'env-open', 'burst-big', 'seal-broken', 'divider', 'alp-mandala', 'heart', 'cp3', 'cp4', 'cp5', 'cp7']
    .map(n => `${IMG}${n}.webp`);
  const cache = {};
  const loadImg = src => new Promise(res => {
    const im = new Image();
    im.onload = im.onerror = () => res(im);
    im.src = src;
    cache[src] = im;
  });

  const all = [...critical, ...petalSrc, ...flowerSrc];
  let done = 0;
  const bar = $('.loader-bar i');
  // never let a slow web font hold the invitation hostage
  const fontsReady = Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]);
  Promise.all([
    ...all.map(s => loadImg(s).then(() => { bar.style.width = (++done / all.length * 100) + '%'; })),
    fontsReady
  ]).then(startIntro);

  const petals = petalSrc.map(s => cache[s]);
  const flowers = flowerSrc.map(s => cache[s]);

  /* ---------------- flying petals (DOM) ---------------- */
  function burst(x, y, n = 14, spread = 160) {
    for (let i = 0; i < n * M; i++) {
      const el = document.createElement('img');
      el.className = 'fly';
      el.src = petalSrc[(Math.random() * 30) | 0];
      el.alt = '';
      const s = 16 + Math.random() * 20;
      el.style.width = s + 'px';
      el.style.left = (x - s / 2) + 'px';
      el.style.top = (y - s / 2) + 'px';
      document.body.appendChild(el);
      const a = Math.random() * Math.PI * 2, d = (0.4 + Math.random() * 0.6) * spread;
      gsap.timeline({ onComplete: () => el.remove() })
        .fromTo(el, { scale: 0.3, rotation: Math.random() * 360 },
          { x: Math.cos(a) * d, y: Math.sin(a) * d - 30, scale: 1, rotation: '+=' + (Math.random() * 400 - 200), duration: 0.7, ease: 'power3.out' })
        .to(el, { y: '+=' + (90 + Math.random() * 80), x: '+=' + (Math.random() * 60 - 30), opacity: 0, rotation: '+=120', duration: 1.3, ease: 'sine.in' });
    }
  }

  /* ---------------- intro ---------------- */
  function startIntro() {
    gsap.to('#loader', { opacity: 0, duration: 0.7, onComplete: () => $('#loader').remove() });
    gsap.timeline({ delay: 0.2 })
      .from('#intro .toran-wrap', { y: -140, duration: 1.3, ease: 'back.out(1.4)' }, 0)
      .from('.intro-mandala', { scale: 0.6, opacity: 0, duration: 2.4, ease: 'power2.out' }, 0)
      .from('.intro-kicker', { y: 16, opacity: 0, duration: 0.9 }, 0.6)
      .from('.intro-names', { y: 24, opacity: 0, filter: 'blur(10px)', duration: 1.2 }, 0.8)
      .from('.envelope', { y: 70, scale: 0.7, opacity: 0, duration: 1.1, ease: 'back.out(1.6)' }, 1.3)
      .from('.tap-hint', { opacity: 0, y: 10, duration: 0.6 }, 2);
  }

  const envelope = $('#envelope');
  envelope.addEventListener('click', openEnvelope, { once: true });

  function openEnvelope() {
    startMusic();
    const r = envelope.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    envelope.style.animation = 'none';
    gsap.timeline()
      .to('.tap-hint', { opacity: 0, duration: 0.3 }, 0)
      .to(envelope, { scale: 1.08, duration: 0.25, ease: 'power2.out' }, 0)
      .set('.env-seal', { opacity: 1 }, 0.2)
      .to('.env-seal', { y: 120, rotation: 50, opacity: 0, duration: 0.9, ease: 'power2.in' }, 0.25)
      .to('.env-closed', { opacity: 0, duration: 0.35 }, 0.3)
      .to('.env-open', { opacity: 1, duration: 0.35 }, 0.3)
      .fromTo('.env-burst', { opacity: 0, scale: 0.2, y: 40 }, { opacity: 1, scale: 1, y: -30, duration: 1, ease: 'back.out(1.5)' }, 0.5)
      .add(() => burst(cx, cy - 30, 34, 280), 0.55)
      .to('.intro-kicker, .intro-names', { y: -30, opacity: 0, duration: 0.8 }, 1.2)
      .to('#intro', { scale: 1.25, opacity: 0, duration: 1.2, ease: 'power2.in' }, 1.8)
      .add(enterSite, 2.2);
  }

  /* ---------------- music ---------------- */
  const audio = $('#audio'), musicBtn = $('#music');
  function startMusic() {
    audio.volume = 0;
    audio.play().then(() => {
      gsap.to(audio, { volume: 0.8, duration: 3 });
      musicBtn.classList.add('playing'); musicBtn.setAttribute('aria-pressed', 'true');
    }).catch(() => {});
  }
  musicBtn.addEventListener('click', () => {
    if (audio.paused) startMusic();
    else { audio.pause(); musicBtn.classList.remove('playing'); musicBtn.setAttribute('aria-pressed', 'false'); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.paused) { audio.pause(); audio.dataset.resume = '1'; }
    else if (!document.hidden && audio.dataset.resume) { audio.play().catch(() => {}); delete audio.dataset.resume; }
  });

  /* ---------------- enter site ---------------- */
  function enterSite() {
    $('#intro').remove();
    document.body.classList.remove('locked');
    document.body.classList.add('opened');
    $('#site').removeAttribute('aria-hidden');
    window.scrollTo(0, 0);
    musicBtn.hidden = false;
    gsap.from(musicBtn, { scale: 0, duration: 0.6, ease: 'back.out(2)' });

    makeSparkles();
    buildMarquee();
    gsap.timeline()
      .from('.hero-mandala', { scale: 0.6, opacity: 0, duration: 2.4, ease: 'power2.out' }, 0)
      .from('.hero .toran-wrap', { y: -140, duration: 1.2, ease: 'back.out(1.3)' }, 0.1)
      .from('.kicker', { y: 20, opacity: 0, duration: 0.8 }, 0.4)
      .from('.n1', { x: -80, opacity: 0, filter: 'blur(10px)', duration: 1.1, ease: 'power3.out' }, 0.6)
      .from('.names .amp', { scale: 0, rotation: -30, duration: 0.9, ease: 'back.out(2.4)' }, 1)
      .from('.n2', { x: 80, opacity: 0, filter: 'blur(10px)', duration: 1.1, ease: 'power3.out' }, 0.8)
      .from('.hero-sub', { y: 16, opacity: 0, duration: 0.8 }, 1.4)
      .from('.art-arch', { scale: 0.7, opacity: 0, duration: 1.2, ease: 'power3.out' }, 0.5)
      .from('.art-couple', { y: 80, opacity: 0, duration: 1.4, ease: 'power3.out' }, 1)
      .from('.art-kalash, .art-flowers', { y: 60, scale: 0.6, opacity: 0, duration: 1, ease: 'back.out(1.6)', stagger: 0.15 }, 1.5)
      .from('.date-pill', { y: 30, opacity: 0, scale: 0.9, duration: 0.9, ease: 'back.out(1.5)' }, 1.6)
      .from('.hero-place, .scroll-cue', { opacity: 0, y: 14, duration: 0.7, stagger: 0.12 }, 2);

    startPetalRain();
    initScroll();
    initTapBloom();
    if (fine) initTilt();
  }

  function makeSparkles() {
    const box = $('.sparkles');
    const n = innerWidth > 760 ? 30 : 18;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.style.cssText = `left:${4 + Math.random() * 92}%;top:${6 + Math.random() * 88}%;--s:${4 + Math.random() * 6}px;--d:${(2.4 + Math.random() * 3) / M}s;--dl:${-Math.random() * 5}s`;
      box.appendChild(s);
    }
  }

  /* ---------------- petal rain (canvas) ---------------- */
  function startPetalRain() {
    const cv = $('#petals'), ctx = cv.getContext('2d');
    let W, H, dpr;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(); addEventListener('resize', size);
    const N = Math.min(46, Math.round((gentle ? 9 : 16) * Math.max(1, W / 420)));
    const mk = top => ({
      img: petals[(Math.random() * petals.length) | 0],
      x: Math.random() * W, y: top ? -40 - Math.random() * H : Math.random() * H,
      s: 14 + Math.random() * 16, vy: (0.35 + Math.random() * 0.6) * M, sway: 0.6 + Math.random() * 1.4,
      ph: Math.random() * 6.28, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.03 * M, tumble: Math.random() * 6.28
    });
    const P = Array.from({ length: N }, () => mk(false));
    let last = performance.now();
    (function loop(t) {
      const dt = Math.min((t - last) / 16.7, 3); last = t;
      if (!document.hidden) {
        ctx.clearRect(0, 0, W, H);
        for (const p of P) {
          p.y += p.vy * dt; p.ph += 0.02 * dt; p.r += p.vr * dt; p.tumble += 0.03 * dt * M;
          const x = p.x + Math.sin(p.ph) * 18 * p.sway;
          if (p.y > H + 40) Object.assign(p, mk(true), { y: -40 });
          ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.r); ctx.scale(Math.cos(p.tumble), 1);
          ctx.globalAlpha = 0.85;
          if (p.img.complete && p.img.naturalWidth) ctx.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s * p.img.naturalHeight / p.img.naturalWidth);
          ctx.restore();
        }
      }
      requestAnimationFrame(loop);
    })(last);
  }

  function initTapBloom() {
    $('#site').addEventListener('pointerdown', e => {
      if (e.target.closest('canvas, button, a, iframe, .ev-card')) return;
      burst(e.clientX, e.clientY, 7, 90);
    });
  }

  /* 3D tilt on the ceremony cards */
  function initTilt() {
    $$('[data-tilt]').forEach(card => {
      const inn = $('.ev-in', card);
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        inn.style.setProperty('--ry', (px * 14).toFixed(2) + 'deg');
        inn.style.setProperty('--rx', (-py * 12).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', () => { inn.style.setProperty('--rx', '0deg'); inn.style.setProperty('--ry', '0deg'); });
    });
  }

  /* illustration strips */
  function buildMarquee() {
    const card = (n, cls = '') => `<div class="m-card ${cls}"><img src="${IMG}${n}.webp" alt="" loading="lazy"></div>`;
    const rows = [
      ['cp0', 'cp1', 'cp2', 'pr3', 'cp4', 'cp5', 'cp6', 'pr0', 'cp7', 'cp8', 'cp9'],
      ['cp10', 'cp11', 'pr4', 'cp12', 'cp13', 'pr2', 'cp14', 'cp15', 'pr5', 'cp16', 'cp17']
    ];
    $$('.track').forEach((t, i) => {
      const html = rows[i].map(n => card(n, n.startsWith('pr') ? 'prop' : '')).join('');
      t.innerHTML = html + html; // doubled so translateX(-50%) loops seamlessly
    });
  }

  /* ---------------- scroll scenes ---------------- */
  function initScroll() {
    gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    gsap.to('.progress img', { left: '100%', rotation: 720, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    // hero parallax
    const hs = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.hero-mandala', { yPercent: 10 * M, ease: 'none', scrollTrigger: hs });
    gsap.to('.hero-head', { y: -50 * M, ease: 'none', scrollTrigger: hs });
    gsap.to('.hero-art', { y: 40 * M, ease: 'none', scrollTrigger: hs });

    // section headers
    $$('.sec-head').forEach(h => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 85%' } });
      tl.from($('.eyebrow', h), { y: 14, opacity: 0, duration: 0.7 })
        .from($('.title', h), { y: 40 * M, opacity: 0, filter: 'blur(10px)', duration: 1 }, 0.1)
        .from($('.divider', h), { scaleX: 0, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.3);
      const sub = $('.sec-sub', h);
      if (sub) tl.from(sub, { y: 14, opacity: 0, duration: 0.7 }, 0.6);
    });

    $$('.sec-vine').forEach(v => gsap.fromTo(v, { clipPath: 'inset(0 0 100% 0)' }, {
      clipPath: 'inset(0 0 0% 0)', ease: 'none', scrollTrigger: { trigger: v.parentElement, start: 'top 70%', end: 'bottom 60%', scrub: true }
    }));

    // families
    $$('.person-card').forEach(c => {
      const dir = c.dataset.from === 'left' ? -1 : 1;
      gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 85%' } })
        .from(c, { x: 90 * dir * M, rotation: 5 * dir * M, opacity: 0, duration: 1.1, ease: 'power3.out' })
        .from($('.pc-sprig', c), { scale: 0, rotation: '-=60', duration: 0.9, ease: 'back.out(1.7)' }, 0.4)
        .from($$('.pc-label, .pc-name, .mini-div, .pc-rel, .pc-par', c), { y: 18, opacity: 0, duration: 0.6, stagger: 0.09 }, 0.35);
    });
    gsap.timeline({ scrollTrigger: { trigger: '.fam-mid', start: 'top 85%' } })
      .from('.halo', { scale: 0, duration: 1, ease: 'power2.out' })
      .from('.mid-couple', { scale: 0.6, opacity: 0, y: 40, duration: 1.1, ease: 'back.out(1.4)' }, 0.1)
      .from('.mid-heart', { scale: 0, rotation: -180, duration: 0.8, ease: 'back.out(2)' }, 0.6);
    gsap.from('.tribute', { y: 50, opacity: 0, scale: 0.95, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.tribute', start: 'top 90%' } });
    gsap.from('.tribute .tr-diya', { scale: 0, duration: 0.8, stagger: 0.2, ease: 'back.out(2)', scrollTrigger: { trigger: '.tribute', start: 'top 85%' } });

    // date
    gsap.to('.alp-bg', { rotation: 120 * M, ease: 'none', scrollTrigger: { trigger: '.date', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.scratch-card', { y: 60 * M, opacity: 0, scale: 0.92, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.scratch-wrap', start: 'top 85%' } });
    gsap.from('.date-couple', { y: 90, rotation: 6, opacity: 0, duration: 1.2, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.date-couple', start: 'top 95%' } });
    initScratch();

    // letter
    gsap.from('.rolled', { y: 80 * M, rotation: -8, opacity: 0, duration: 1.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.scroll-stage', start: 'top 85%' } });

    // events
    $$('.ev-card').forEach((c, i) => {
      gsap.from(c, { y: 110 * M, opacity: 0, rotationX: 18, duration: 1.1, ease: 'power3.out', delay: (i % 3) * 0.08, scrollTrigger: { trigger: c, start: 'top 90%' } });
      gsap.from($('.ev-pic', c), { y: 60, scale: 0.5, opacity: 0, duration: 1.1, ease: 'back.out(1.7)', delay: 0.25 + (i % 3) * 0.08, scrollTrigger: { trigger: c, start: 'top 85%' } });
    });
    gsap.from('.ev-corner', { scale: 0, duration: 1, ease: 'back.out(1.7)', stagger: 0.2, scrollTrigger: { trigger: '.events', start: 'top 70%' } });

    // moments
    gsap.from('.marquee', { opacity: 0, y: 40, duration: 1, stagger: 0.2, scrollTrigger: { trigger: '.moments', start: 'top 70%' } });

    // venue
    gsap.from('.venue-card', { y: 60 * M, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.venue-card', start: 'top 88%' } });
    gsap.from('.vc-corner', { scale: 0, rotation: '+=90', duration: 1, ease: 'back.out(1.7)', stagger: 0.2, scrollTrigger: { trigger: '.venue-card', start: 'top 75%' } });
    gsap.from('.vc-info > *', { y: 20, opacity: 0, duration: 0.7, stagger: 0.08, scrollTrigger: { trigger: '.venue-card', start: 'top 75%' } });
    initPalki();

    // footer
    const ct = { trigger: '.closing', start: 'top 60%' };
    gsap.timeline({ scrollTrigger: ct })
      .from('.closing .eyebrow', { y: 14, opacity: 0, duration: 0.7 })
      .from('.closing h2', { y: 40, opacity: 0, filter: 'blur(10px)', duration: 1.1 }, 0.1)
      .from('.closing .divider', { scaleX: 0, duration: 0.8 }, 0.5)
      .from('.closing-line', { y: 20, opacity: 0, duration: 0.8 }, 0.6)
      .from('.closing-from, .closing-family, .closing-names', { y: 16, opacity: 0, duration: 0.7, stagger: 0.15 }, 0.9)
      .from('.closing-couple', { y: 160, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0.8)
      .from('.diyas img', { scale: 0, opacity: 0, duration: 0.8, stagger: 0.2, ease: 'back.out(2)' }, 1.2)
      .add(() => { const r = $('.closing-couple').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 60, 22, 220); }, 1.5);
  }

  /* ---------------- flower scratch-off ---------------- */
  function initScratch() {
    const card = $('#scratchCard'), cv = $('#scratch'), ctx = cv.getContext('2d', { willReadFrequently: true });
    const hint = $('#scratchHint'), clearBtn = $('#clearAll');
    let W, H, dpr, revealed = false, moves = 0, last = null, idleTimer;

    function paint() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = card.clientWidth; H = card.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H / 2, H * 0.7);
      g.addColorStop(0, '#ffe7a8'); g.addColorStop(1, '#d9a441');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const put = (img, s) => {
        const x = Math.random() * W, y = Math.random() * H;
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.random() * 6.28);
        ctx.drawImage(img, -s / 2, -s / 2, s, s * img.naturalHeight / img.naturalWidth); ctx.restore();
      };
      for (let i = 0; i < 70; i++) put(petals[(Math.random() * 30) | 0], 30 + Math.random() * 20);
      for (let i = 0; i < 46; i++) put(flowers[(Math.random() * 12) | 0], 58 + Math.random() * 30);
      for (let i = 0; i < 40; i++) put(petals[20 + ((Math.random() * 10) | 0)], 26 + Math.random() * 14);
    }
    paint();

    const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function scratch(p) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 52;
      ctx.beginPath(); ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      last = p;
    }
    function cleared() {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let c = 0, n = 0;
      for (let i = 3; i < d.length; i += 4 * 24) { n++; if (d[i] < 40) c++; }
      return c / n;
    }
    cv.addEventListener('pointerdown', e => {
      if (revealed) return;
      cv.setPointerCapture(e.pointerId); last = null; scratch(pos(e));
      gsap.to(hint, { opacity: 0, duration: 0.3 });
      clearTimeout(idleTimer); clearBtn.classList.remove('show');
    });
    cv.addEventListener('pointermove', e => {
      if (revealed || !cv.hasPointerCapture(e.pointerId)) return;
      scratch(pos(e));
      if (++moves % 5 === 0) burst(e.clientX, e.clientY, 2, 70);
      if (moves % 10 === 0 && cleared() > 0.45) reveal();
    });
    cv.addEventListener('pointerup', () => { last = null; if (!revealed && cleared() > 0.45) reveal(); armIdle(); });

    function armIdle() { clearTimeout(idleTimer); idleTimer = setTimeout(() => !revealed && clearBtn.classList.add('show'), 4500); }
    ScrollTrigger.create({ trigger: card, start: 'top 70%', once: true, onEnter: armIdle });
    clearBtn.addEventListener('click', reveal);

    function reveal() {
      if (revealed) return; revealed = true;
      clearBtn.classList.remove('show');
      const r = card.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 30, 230);
      gsap.timeline()
        .to(cv, { opacity: 0, scale: 1.15, duration: 0.9, ease: 'power2.in', onComplete: () => cv.remove() })
        .from('.d-month', { y: -20, opacity: 0, duration: 0.6 }, 0.4)
        .from('.d-day', { scale: 0.4, opacity: 0, duration: 1, ease: 'back.out(2)' }, 0.5)
        .from('.d-year, .d-meta', { y: 20, opacity: 0, duration: 0.6, stagger: 0.15 }, 0.8)
        .add(() => $('#countdown').classList.add('live'), 1);
      gsap.fromTo('.scratch-ring', { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 0.7, duration: 1.4, ease: 'elastic.out(1,0.5)' });
    }
  }

  /* ---------------- countdown (wedding: 9 Mar 2027, 6:30 PM IST) ---------------- */
  const target = new Date('2027-03-09T18:30:00+05:30').getTime();
  const cd = { d: $('[data-k=d]'), h: $('[data-k=h]'), m: $('[data-k=m]'), s: $('[data-k=s]') };
  function tick() {
    const t = Math.max(0, target - Date.now()) / 1000;
    const v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: Math.floor(t % 60) };
    for (const k in v) {
      const txt = String(v[k]).padStart(2, '0');
      if (cd[k].textContent !== txt) cd[k].textContent = txt;
    }
  }
  tick(); setInterval(tick, 1000);

  /* ---------------- letter unroll ---------------- */
  const rolled = $('#rolled'), letter = $('#letter');
  rolled.addEventListener('click', () => {
    rolled.setAttribute('aria-expanded', 'true');
    const r = rolled.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 18, 170);
    const paper = $('.paper', letter);
    gsap.timeline()
      .to(rolled, { scale: 0.6, rotation: 8, opacity: 0, duration: 0.6, ease: 'power2.in' })
      .add(() => {
        rolled.remove();
        letter.classList.add('on'); letter.removeAttribute('aria-hidden');
      })
      .from('.roller', { scaleX: 0.2, opacity: 0, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.05 })
      .to(paper, { height: () => $('.paper-inner', letter).offsetHeight, duration: 2.4 * (gentle ? 1.2 : 1), ease: 'power2.inOut' })
      .from('.paper-title', { opacity: 0, y: 20, filter: 'blur(8px)', duration: 0.8 }, '-=1.8')
      .from('.paper-div', { scaleX: 0, duration: 0.8 }, '-=1.4')
      .from($$('.line', letter), { opacity: 0, y: 22, duration: 0.8, stagger: 0.3 }, '-=1.2')
      .add(() => { paper.style.height = 'auto'; ScrollTrigger.refresh(); });
  });

  /* ---------------- palki on the map path ---------------- */
  function initPalki() {
    const path = $('#mp'), palki = $('.map-palki'), box = $('.map-path');
    const len = path.getTotalLength(), st = { t: 0 };
    let prev = 0;
    const place = () => {
      const p = path.getPointAtLength(st.t * len);
      const sx = box.clientWidth / 300, sy = box.clientHeight / 60;
      const dir = st.t >= prev ? 1 : -1; prev = st.t;
      palki.style.transform = `translate(${p.x * sx - 32}px, ${p.y * sy - 38}px) scaleX(${dir})`;
    };
    place();
    gsap.to(st, { t: 1, duration: 7 / M, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: place, scrollTrigger: { trigger: '.vc-map', start: 'top 90%', toggleActions: 'play pause resume pause' } });
  }
})();
