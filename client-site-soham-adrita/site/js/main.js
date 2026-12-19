/* Wedding Reception — Soham & Adrita */
(() => {
  'use strict';
  gsap.registerPlugin(ScrollTrigger);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // user has reduced-motion on: keep animations, just calmer
  const gentle = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = gentle ? 0.5 : 1;

  /* ---------------- preload ---------------- */
  const IMG = 'assets/img/';
  const petalSrc = Array.from({ length: 30 }, (_, i) => `${IMG}p${i}.webp`);
  const flowerSrc = Array.from({ length: 12 }, (_, i) => `${IMG}flower${i}.webp`);
  const critical = [
    'bg-peacock', 'bg-arch', 'landing', 'hero-name', 'hero-rec', 'env-closed', 'env-open', 'burst-big',
    'seal-broken', 'toran', 'divider', 'couple-sofa', 'scroll-rolled', 'alp-mandala'
  ].map(n => `${IMG}${n}.webp`);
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
  Promise.all([
    ...all.map(s => loadImg(s).then(() => { bar.style.width = (++done / all.length * 100) + '%'; })),
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))])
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

  /* personal invitation: the server only adds this meta after verifying the signed link */
  const invitee = ($('meta[name="invitee"]') || {}).content;
  if (invitee) {
    $('#inviteeName').textContent = invitee;
    $('.intro-dear').hidden = false;
    document.title = `Dear ${invitee} · Soham & Adrita`;
  }

  /* ---------------- intro ---------------- */
  function startIntro() {
    gsap.to('#loader', { opacity: 0, duration: 0.7, onComplete: () => $('#loader').remove() });
    const tl = gsap.timeline({ delay: 0.2 });
    tl.from('.intro-bg', { scale: 1.18, duration: 2.4, ease: 'power2.out' }, 0)
      .from('.intro-toran', { y: -120, duration: 1.3, ease: 'back.out(1.4)' }, 0.3)
      .fromTo('.calli-bodhu', { clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: 'power2.inOut' }, 0.5)
      .from('.intro-sub', { y: 20, opacity: 0, filter: 'blur(6px)', duration: 0.9 }, 1.5)
      .from('.intro-dear:not([hidden])', { y: -14, opacity: 0, duration: 0.9 }, 0.4)
      .from('.envelope', { y: 60, scale: 0.7, opacity: 0, duration: 1.1, ease: 'back.out(1.6)' }, 1.7)
      .from('.tap-hint', { opacity: 0, y: 10, duration: 0.6 }, 2.25);
  }

  const envelope = $('#envelope');
  envelope.addEventListener('click', openEnvelope, { once: true });

  function openEnvelope() {
    startMusic();
    const r = envelope.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    envelope.style.animation = 'none';
    const tl = gsap.timeline();
    tl.to('.tap-hint', { opacity: 0, duration: 0.3 }, 0)
      .to(envelope, { scale: 1.08, duration: 0.25, ease: 'power2.out' }, 0)
      .set('.env-seal', { opacity: 1 }, 0.2)
      .to('.env-seal', { y: 120, rotation: 50, opacity: 0, duration: 0.9, ease: 'power2.in' }, 0.25)
      .to('.env-closed', { opacity: 0, duration: 0.35 }, 0.3)
      .to('.env-open', { opacity: 1, duration: 0.35 }, 0.3)
      .fromTo('.env-burst', { opacity: 0, scale: 0.2, y: 40 }, { opacity: 1, scale: 1, y: -30, duration: 1, ease: 'back.out(1.5)' }, 0.5)
      .add(() => { burst(cx, cy - 30, 34, 260); }, 0.55)
      .to('.intro-dear, .calli-bodhu, .intro-sub', { y: -30, opacity: 0, duration: 0.8 }, 1.2)
      .to('#intro', { scale: 1.25, opacity: 0, duration: 1.2, ease: 'power2.in' }, 1.8)
      .add(enterSite, 2.2);
  }

  /* ---------------- music (smooth loop fade-out / fade-in) ---------------- */
  const audio = $('#audio'), musicBtn = $('#music');
  const MAX_VOL = 0.8, FADE_IN = 1.4, FADE_OUT = 2.8;
  let audioTimer = 0;
  function syncAudioVolume() {
    if (audio.paused || !audio.duration || !isFinite(audio.duration)) return;
    const t = audio.currentTime, rem = audio.duration - t;
    let v = MAX_VOL;
    if (t < FADE_IN) v = MAX_VOL * Math.max(0.05, t / FADE_IN);
    else if (rem < FADE_OUT) v = MAX_VOL * Math.max(0, rem / FADE_OUT);
    audio.volume = Math.min(1, Math.max(0, v));
  }
  function startMusic() {
    audio.volume = 0.04;
    audio.play().then(() => {
      clearInterval(audioTimer);
      audioTimer = setInterval(syncAudioVolume, 60);
      musicBtn.classList.add('playing'); musicBtn.setAttribute('aria-pressed', 'true');
    }).catch(() => {});
  }
  musicBtn.addEventListener('click', () => {
    if (audio.paused) startMusic();
    else { clearInterval(audioTimer); audio.pause(); musicBtn.classList.remove('playing'); musicBtn.setAttribute('aria-pressed', 'false'); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.paused) { clearInterval(audioTimer); audio.pause(); audio.dataset.resume = '1'; }
    else if (!document.hidden && audio.dataset.resume) { startMusic(); delete audio.dataset.resume; }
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
    // GSAP owns these transforms, so centre them with xPercent instead of the CSS translate
    gsap.set(['.hero-frame', '.hf-couple'], { xPercent: -50, x: 0 });
    gsap.timeline()
      .from('.hero-bg', { scale: 1.2, duration: 2, ease: 'power2.out' }, 0)
      .from('.hero-frame', { scale: 0.86, y: 40, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0.05)
      .from('.hf-mandala', { opacity: 0, scale: 0.6, duration: 2, ease: 'power2.out' }, 0.4)
      .fromTo('.hf-vine', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.6, ease: 'power2.out', stagger: 0.15 }, 0.6)
      .from('.hf-couple', { opacity: 0, y: 60, duration: 2, ease: 'power2.out' }, 0.9)
      .from('.hf-burst', { opacity: 0, filter: 'blur(6px)', duration: 1.1, stagger: 0.15 }, 1.2)
      .from('.hero-toran', { y: -100, duration: 1.2, ease: 'back.out(1.3)' }, 0.1)
      .from('.kicker', { y: 20, opacity: 0, duration: 0.7 }, 0.4)
      .fromTo('.calli-names', { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.35, ease: 'power3.inOut' }, 0.6)
      .from('.hero-title', { y: 24, opacity: 0, filter: 'blur(8px)', duration: 0.9 }, 1.2)
      .from('.hero-date', { y: 14, opacity: 0, duration: 0.7 }, 1.45)
      .from('.hero-venue', { y: 14, opacity: 0, duration: 0.7 }, 1.6)
      .from('.hero-sign', { scale: 0, rotation: -8, duration: 0.9, ease: 'back.out(1.7)' }, 1.75)
      .from('.scroll-cue', { opacity: 0, y: -12, duration: 0.8 }, 2.2);
    $('.scroll-cue').addEventListener('click', e => { e.preventDefault(); $('#couple').scrollIntoView({ behavior: 'smooth' }); });

    startPetalRain();
    initScroll();
    initTapBloom();
  }

  /* gold twinkles scattered over the hero */
  function makeSparkles() {
    const box = $('.sparkles');
    const n = innerWidth > 760 ? 26 : 16;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      const size = 4 + Math.random() * 6;
      s.style.cssText = `left:${4 + Math.random() * 92}%;top:${10 + Math.random() * 82}%;--s:${size}px;--d:${(2.4 + Math.random() * 3) / M}s;--dl:${-Math.random() * 5}s`;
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
    // scale density with screen width so desktop isn't sparse
    const N = Math.min(42, Math.round((gentle ? 9 : 16) * Math.max(1, W / 420)));
    const mk = (top) => ({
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

  /* tap anywhere = tiny bloom */
  function initTapBloom() {
    $('#site').addEventListener('pointerdown', e => {
      if (e.target.closest('canvas, button, a, iframe, .polaroid')) return;
      burst(e.clientX, e.clientY, 7, 90);
    });
  }

  /* ---------------- scroll scenes ---------------- */
  function initScroll() {
    // progress
    gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    gsap.to('.progress img', { left: '100%', rotation: 720, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    // hero parallax
    gsap.to('.hero-bg', { yPercent: 14 * M, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-content', { y: -120 * M, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-frame', { y: -50 * M, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hf-couple', { y: 40 * M, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // section headers
    $$('.sec-head').forEach(h => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 85%' } });
      tl.from($('.divider', h), { scaleX: 0, opacity: 0, duration: 0.9, ease: 'power3.out' })
        .from($('h2', h), { y: 40 * M, opacity: 0, filter: 'blur(10px)', duration: 1 }, 0.15);
      const sub = $('.sec-sub', h);
      if (sub) tl.from(sub, { y: 14, opacity: 0, duration: 0.7 }, 0.5);
    });

    // vines grow
    $$('.sec-vine').forEach(v => gsap.fromTo(v, { clipPath: 'inset(0 0 100% 0)' }, {
      clipPath: 'inset(0 0 0% 0)', ease: 'none', scrollTrigger: { trigger: v.parentElement, start: 'top 70%', end: 'bottom 60%', scrub: true }
    }));

    // couple cards
    $$('.arch-card').forEach(c => {
      const dir = c.dataset.from === 'left' ? -1 : 1;
      gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 82%' } })
        .from(c, { x: 90 * dir * M, rotation: 6 * dir * M, opacity: 0, duration: 1.1, ease: 'power3.out' })
        .from($$('.card-sprig', c), { scale: 0, rotation: '-=60', duration: 0.9, ease: 'back.out(1.7)', stagger: 0.15 }, 0.4)
        .from($$('.card-label, .person, .mini-div, .rel, .parents', c), { y: 18, opacity: 0, duration: 0.6, stagger: 0.09 }, 0.35);
    });
    gsap.timeline({ scrollTrigger: { trigger: '.couple-mid', start: 'top 80%' } })
      .from('.halo', { scale: 0, duration: 1, ease: 'power2.out' })
      .from('.couple-art', { scale: 0.6, opacity: 0, y: 40, duration: 1.1, ease: 'back.out(1.4)' }, 0.1)
      .from('.and', { scale: 0, rotation: -180, duration: 0.8, ease: 'back.out(2)' }, 0.6);

    // date
    gsap.to('.alp-bg', { rotation: 120 * M, ease: 'none', scrollTrigger: { trigger: '.date', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.scratch-card', { y: 60 * M, opacity: 0, scale: 0.92, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.scratch-wrap', start: 'top 85%' } });
    gsap.from('.date-couple', { y: 90, rotation: 8, opacity: 0, duration: 1.2, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.date-couple', start: 'top 95%' } });
    initScratch();

    // event cards
    $$('.ev-card').forEach((c, i) => gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 85%' } })
      .from(c, { y: 70 * M, opacity: 0, scale: 0.94, duration: 1, delay: i * 0.12, ease: 'power3.out' })
      .from($('.evc-icon', c), { scale: 0, rotation: -20, duration: 0.8, ease: 'back.out(2)' }, 0.35)
      .from($$('.evc-title, .mini-div, p, .evc-btn', c), { y: 14, opacity: 0, duration: 0.5, stagger: 0.08 }, 0.45));

    // ritual cards
    $$('.ritual-card').forEach((c, i) => gsap.from(c, {
      y: 36 * M, opacity: 0, scale: 0.95, duration: 0.85, delay: i * 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: c, start: 'top 90%' }
    }));

    // chithi
    gsap.from('.rolled', { y: 80 * M, rotation: -8, opacity: 0, duration: 1.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.scroll-stage', start: 'top 85%' } });
    gsap.from('.chithi-couple', { y: 80, opacity: 0, duration: 1.1, scrollTrigger: { trigger: '.chithi-couple', start: 'top 92%' } });

    // story board
    gsap.from('.board', { y: 50 * M, opacity: 0, duration: 1, scrollTrigger: { trigger: '.board', start: 'top 85%' } });
    $$('.polaroid').forEach((p, i) => {
      gsap.from(p, {
        y: -140 * M, rotation: (i % 2 ? 25 : -25) * M, opacity: 0, duration: 1.3, ease: 'elastic.out(1, 0.55)', delay: (i % 2) * 0.15,
        scrollTrigger: { trigger: p, start: 'top 90%' },
        onComplete: () => gsap.to(p, { rotation: `+=${(i % 2 ? -2 : 2) * M}`, duration: 2.6 + i * 0.3, yoyo: true, repeat: -1, ease: 'sine.inOut' })
      });
    });

    // venue
    gsap.from('.ev', { y: 40, opacity: 0, scale: 0.9, duration: 0.8, stagger: 0.12, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.event-row', start: 'top 88%' } });
    gsap.from('.venue-card', { y: 60 * M, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.venue-card', start: 'top 88%' } });
    gsap.from('.vc-corner', { scale: 0, rotation: '+=90', duration: 1, ease: 'back.out(1.7)', stagger: 0.2, scrollTrigger: { trigger: '.venue-card', start: 'top 75%' } });
    gsap.from('.venue-couple', { y: 80, opacity: 0, duration: 1.1, scrollTrigger: { trigger: '.venue-couple', start: 'top 95%' } });
    ScrollTrigger.create({ trigger: '.map-frame', start: 'top bottom+=400', once: true, onEnter: () => { const f = $('#map'); f.src = f.dataset.src; } });
    initPalki();

    // closing
    gsap.to('.closing-bg', { yPercent: -8 * M, ease: 'none', scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.timeline({ scrollTrigger: { trigger: '.closing', start: 'top 55%' } })
      .from('.closing h2', { y: 40, opacity: 0, filter: 'blur(10px)', duration: 1.1 })
      .from('.closing-line', { y: 20, opacity: 0, duration: 0.8 }, 0.35)
      .from('.no-gifts', { y: 20, opacity: 0, scale: 0.96, duration: 0.85, ease: 'power2.out' }, 0.55)
      .from('.closing .divider', { scaleX: 0, duration: 0.8 }, 0.75)
      .from('.closing-from, .closing-family, .closing-parents', { y: 16, opacity: 0, duration: 0.7, stagger: 0.13 }, 0.9)
      .from('.closing-couple', { y: 200, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0.5)
      .from('.closing-diya', { scale: 0, opacity: 0, duration: 0.8, stagger: 0.2, ease: 'back.out(2)' }, 0.95)
      .add(() => { const r = $('.closing-couple').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 60, 22, 220); }, 1.4);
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
      g.addColorStop(0, '#fff5f6'); g.addColorStop(1, '#f2d3db');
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
      const p = pos(e); scratch(p);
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
    gsap.set('.date-reveal > *', { opacity: 1 });
  }

  /* ---------------- countdown ---------------- */
  const target = new Date('2027-02-24T19:00:00+05:30').getTime();
  const cd = { d: $('[data-k=d]'), h: $('[data-k=h]'), m: $('[data-k=m]'), s: $('[data-k=s]') };
  function tick() {
    let t = Math.max(0, target - Date.now()) / 1000;
    const v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: Math.floor(t % 60) };
    for (const k in v) {
      const txt = String(v[k]).padStart(2, '0');
      if (cd[k].textContent !== txt) cd[k].textContent = txt;
    }
  }
  tick(); setInterval(tick, 1000);

  /* ---------------- chithi unroll ---------------- */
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
      .to(paper, { height: () => $('.paper-inner', letter).offsetHeight, duration: 2.2 * (gentle ? 1.2 : 1), ease: 'power2.inOut' })
      .from('.paper-title', { opacity: 0, y: 20, filter: 'blur(8px)', duration: 0.8 }, '-=1.7')
      .from('.paper-div', { scaleX: 0, duration: 0.8 }, '-=1.3')
      .from($$('.line', letter), { opacity: 0, y: 22, duration: 0.8, stagger: 0.28 }, '-=1.1')
      .add(() => { paper.style.height = 'auto'; ScrollTrigger.refresh(); });
  });

  /* ---------------- lightbox ---------------- */
  const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('figcaption', lb), pics = $$('.polaroid');
  let cur = 0;
  function show(i) {
    cur = (i + pics.length) % pics.length;
    const ph = $('.ph', pics[cur]);
    lbImg.src = ph.src; lbImg.alt = ph.alt; lbCap.textContent = $('figcaption', pics[cur]).textContent;
    gsap.fromTo('.lightbox figure', { scale: 0.85, rotation: -3, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.5)' });
  }
  pics.forEach((p, i) => p.addEventListener('click', () => { lb.hidden = false; show(i); gsap.from(lb, { opacity: 0, duration: 0.3 }); $('.lb-close', lb).focus(); }));
  const close = () => gsap.to(lb, { opacity: 0, duration: 0.25, onComplete: () => { lb.hidden = true; lb.style.opacity = ''; } });
  $('.lb-close', lb).addEventListener('click', close);
  $('.prev', lb).addEventListener('click', () => show(cur - 1));
  $('.next', lb).addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); sx = null; });

  /* ---------------- palki on the map path ---------------- */
  function initPalki() {
    const path = $('#mp'), palki = $('.map-palki'), box = $('.map-path');
    const len = path.getTotalLength(), st = { t: 0 };
    let dir = 1, prev = 0;
    const place = () => {
      const p = path.getPointAtLength(st.t * len);
      const sx = box.clientWidth / 300, sy = box.clientHeight / 60;
      dir = st.t >= prev ? 1 : -1; prev = st.t;
      palki.style.transform = `translate(${p.x * sx - 32}px, ${p.y * sy - 38}px) scaleX(${dir})`;
    };
    place();
    gsap.to(st, { t: 1, duration: 7 / M, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: place, scrollTrigger: { trigger: '.map-frame', start: 'top 90%', toggleActions: 'play pause resume pause' } });
  }
})();
