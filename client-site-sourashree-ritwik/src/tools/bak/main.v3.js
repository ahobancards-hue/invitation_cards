/* Sourashree & Ritwik · invitation interactions (GSAP 3 + ScrollTrigger) */
(() => {
  'use strict';
  gsap.registerPlugin(ScrollTrigger);

  // Reduced motion keeps every animation, only softer and slower.
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const K = RM ? 0.45 : 1;   // movement amplitude
  const T = RM ? 1.4 : 1;    // duration factor

  // shortcut: counts to the start of the wedding day, put the lagna time here once the client gives it
  const WEDDING = new Date('2028-01-23T00:00:00+05:30').getTime();
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bn = s => String(s).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const html = document.documentElement;

  /* ---------- helpers ---------- */
  // Split by words only: splitting Bengali by characters breaks conjuncts.
  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const outer = document.createElement('span');
      outer.className = 'w';
      const inner = document.createElement('span');
      inner.textContent = w;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return $$('.w > span', el);
  }

  function buildToran(el) {
    const strands = $('.strands', el), leaves = $('.leaves', el);
    strands.textContent = ''; leaves.textContent = '';
    const w = el.clientWidth || innerWidth;
    const n = Math.max(7, Math.round(w / 42));
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0;
      const len = 3 + Math.round(2 * (1 + Math.cos(t * Math.PI * 4)));   // long at edges and centre
      const s = document.createElement('span');
      s.className = 'strand';
      s.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
      for (let k = 0; k < len; k++) {
        const m = document.createElement('span');
        m.className = 'mg' + ((k + i) % 2 ? ' y' : '');
        s.appendChild(m);
      }
      const b = document.createElement('span'); b.className = 'bell'; s.appendChild(b);
      strands.appendChild(s);
    }
    for (let i = 0; i < Math.round(w / 30); i++) {
      const l = document.createElement('span'); l.className = 'mango'; leaves.appendChild(l);
    }
  }

  class Petals {
    constructor(canvas) {
      this.c = canvas; this.x = canvas.getContext('2d'); this.n = +canvas.dataset.count || 30;
      this.p = []; this.visible = false; this.running = false;
      this.resize();
      new ResizeObserver(() => this.resize()).observe(canvas);
      new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.loop(); }).observe(canvas);
    }
    resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      this.w = this.c.clientWidth; this.h = this.c.clientHeight;
      this.c.width = Math.max(1, this.w * d); this.c.height = Math.max(1, this.h * d);
      this.x.setTransform(d, 0, 0, d, 0, 0);
      if (!this.p.length) for (let i = 0; i < this.n; i++) this.p.push(this.make(true));
    }
    make(anywhere) {
      const kinds = [['#c1121f', '#ec5266'], ['#ee7f00', '#ffc94a'], ['#fffaf0', '#efdcbc'], ['#d4a04a', '#f3d58f']];
      return {
        x: Math.random() * this.w, y: anywhere ? Math.random() * this.h : -20,
        r: 4 + Math.random() * 6, vy: (0.35 + Math.random() * 0.8) * (RM ? 0.5 : 1),
        sw: Math.random() * 6.28, ss: 0.01 + Math.random() * 0.02, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.05,
        c: kinds[Math.random() * kinds.length | 0]
      };
    }
    loop() {
      if (this.running) return;
      this.running = true;
      const step = () => {
        if (!this.visible) { this.running = false; return; }
        const x = this.x;
        x.clearRect(0, 0, this.w, this.h);
        for (const p of this.p) {
          p.y += p.vy; p.sw += p.ss; p.rot += p.vr;
          if (p.y > this.h + 20) Object.assign(p, this.make(false));
          x.save();
          x.translate(p.x + Math.sin(p.sw) * 18 * K, p.y);
          x.rotate(p.rot);
          const g = x.createLinearGradient(-p.r, 0, p.r, 0);
          g.addColorStop(0, p.c[0]); g.addColorStop(1, p.c[1]);
          x.fillStyle = g; x.globalAlpha = 0.85;
          x.beginPath(); x.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); x.fill();
          x.restore();
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  function drawAlpona(c, colour) {
    const s = c.clientWidth; if (!s) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    c.width = c.height = Math.round(s * d);
    const x = c.getContext('2d');
    x.setTransform(d, 0, 0, d, s / 2 * d, s / 2 * d);
    const R = s / 2 * 0.96, TAU = Math.PI * 2;
    x.strokeStyle = x.fillStyle = colour;
    x.lineWidth = Math.max(1.2, s / 300); x.lineCap = x.lineJoin = 'round';
    const ring = (n, f, off = 0) => { for (let i = 0; i < n; i++) { x.save(); x.rotate(off + i * TAU / n); f(); x.restore(); } };
    const circ = r => { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); };
    const dot = (y, r) => { x.beginPath(); x.arc(0, y, r, 0, TAU); x.fill(); };
    const petal = (r0, r1, w) => {
      const a = r0 + (r1 - r0) * 0.35, b = r1 - (r1 - r0) * 0.1;
      x.beginPath(); x.moveTo(0, -r0);
      x.bezierCurveTo(w, -a, w * 0.5, -b, 0, -r1);
      x.bezierCurveTo(-w * 0.5, -b, -w, -a, 0, -r0); x.stroke();
    };
    circ(R * 0.3); circ(R * 0.33);
    ring(40, () => dot(-R * 0.36, R * 0.006));
    ring(16, () => { petal(R * 0.38, R * 0.6, R * 0.12); petal(R * 0.42, R * 0.54, R * 0.05); dot(-R * 0.63, R * 0.009); });
    ring(16, () => dot(-R * 0.47, R * 0.008), Math.PI / 16);
    circ(R * 0.67); circ(R * 0.69);
    ring(24, () => {
      x.beginPath(); x.moveTo(0, -R * 0.71);
      x.quadraticCurveTo(R * 0.09, -R * 0.79, 0, -R * 0.88);
      x.quadraticCurveTo(-R * 0.04, -R * 0.79, 0, -R * 0.71); x.stroke();
      x.beginPath(); x.arc(-R * 0.018, -R * 0.88, R * 0.018, 0, Math.PI * 1.5); x.stroke();
    });
    const n = 48, rr = R * 0.92 * Math.sin(Math.PI / n);
    ring(n, () => { x.beginPath(); x.arc(0, -R * 0.92, rr, Math.PI, 0); x.stroke(); dot(-R * 0.985, R * 0.005); });
  }

  /* ---------- music: starts when the envelope is opened ---------- */
  const VOLUME = 0.55;   // soft, about half
  const audio = $('#music');
  const musicBtn = $('#musicBtn');
  let gainNode = null, actx = null, wantMusic = true;

  // Web Audio gain so the level also holds on iPhones, where audio.volume is ignored
  function setupGain() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || gainNode) return;
    try {
      actx = new AC();
      gainNode = actx.createGain();
      gainNode.gain.value = 0;
      actx.createMediaElementSource(audio).connect(gainNode).connect(actx.destination);
    } catch (err) { gainNode = null; }
  }
  function fadeTo(v, secs) {
    if (gainNode) {
      const g = gainNode.gain, now = actx.currentTime;
      g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(v, now + secs);
    } else {
      gsap.to(audio, { volume: v, duration: secs, ease: 'sine.inOut' });
    }
  }
  function playMusic() {
    if (actx && actx.state === 'suspended') actx.resume();
    if (!gainNode) audio.volume = 0;
    const p = audio.play();
    if (p && p.catch) p.catch(() => setMusicUI(false));
    fadeTo(VOLUME, 2.5);
    setMusicUI(true);
  }
  function pauseMusic() {
    fadeTo(0, 0.6);
    gsap.delayedCall(0.65, () => { if (!wantMusic) audio.pause(); });
    setMusicUI(false);
  }
  function setMusicUI(on) {
    musicBtn.setAttribute('aria-pressed', on);
    musicBtn.setAttribute('aria-label', on ? 'গান বন্ধ করুন' : 'গান চালু করুন');
  }
  musicBtn.addEventListener('click', () => { wantMusic = !wantMusic; wantMusic ? playMusic() : pauseMusic(); });
  // pause when the guest leaves the tab, resume when they come back
  document.addEventListener('visibilitychange', () => {
    if (!opened || !wantMusic) return;
    if (document.hidden) audio.pause(); else playMusic();
  });

  /* ---------- envelope ---------- */
  html.classList.add('locked');
  const envScreen = $('#envelope');
  const envBtn = $('#openEnv');
  const envIdle = gsap.timeline({ repeat: -1, yoyo: true })
    .to(envBtn, { y: -8 * K, rotation: -0.6 * K, duration: 2.2, ease: 'sine.inOut' });
  gsap.to('.env-seal', { scale: 1.06, duration: 0.9, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.from(['.env-top', envBtn, '.env-to', '.env-hint'], { opacity: 0, y: 24 * K, stagger: 0.12, duration: 0.9 * T, ease: 'power3.out' });
  gsap.from('.env-prop.l', { xPercent: -140, duration: 1.1 * T, ease: 'power3.out', delay: 0.3 });
  gsap.from('.env-prop.r', { xPercent: 140, duration: 1.1 * T, ease: 'power3.out', delay: 0.3 });

  let opened = false;
  envBtn.addEventListener('click', () => {
    if (opened) return;
    opened = true;
    setupGain();
    playMusic();   // must start inside the tap, or browsers block it
    envIdle.kill();
    gsap.killTweensOf('.env-seal');
    const letter = $('.env-letter');
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onComplete() {
        envScreen.remove();
        html.classList.remove('locked');
        window.scrollTo(0, 0);
        ScrollTrigger.refresh();
        heroIntro();
        musicBtn.hidden = false;
        gsap.from(musicBtn, { scale: 0, rotation: -90, duration: 0.7, ease: 'back.out(2)' });
      }
    });
    tl.to(['.env-top', '.env-to', '.env-hint', '.env-prop'], { opacity: 0, y: 12, duration: 0.4 * T })
      .to(envBtn, { y: 0, rotation: 0, duration: 0.3 }, '<')
      .to('.env-seal', { scale: 1.2, duration: 0.18 })
      .to('.env-seal', { scale: 0, rotation: -140, opacity: 0, duration: 0.45 * T, ease: 'back.in(2)' })
      .to('.env-paan', { y: -36, scale: 1.2, rotation: 8, opacity: 0, duration: 0.5 * T }, '<')
      .to('.env-flap', { rotateX: 180, duration: 0.9 * T }, '-=0.1')
      .set('.env-flap', { zIndex: 1 }, '-=0.45')
      .to(letter, { yPercent: -58, duration: 0.9 * T, ease: 'power3.out' })
      .set(letter, { zIndex: 9 })
      .to(['.env-back', '.env-front', '.env-lines', '.env-flap'], { y: () => innerHeight, rotation: 5, opacity: 0, duration: 0.9 * T, ease: 'power2.in' }, '+=0.15')
      .to(letter, {
        x: () => { const r = letter.getBoundingClientRect(); return innerWidth / 2 - (r.left + r.width / 2); },
        y: () => { const r = letter.getBoundingClientRect(); return innerHeight / 2 - (r.top + r.height / 2); },
        scale: () => { const r = letter.getBoundingClientRect(); return Math.max(innerWidth / r.width, innerHeight / r.height) * 1.08; },
        duration: 1.1 * T, ease: 'power3.inOut'
      }, '<')
      .to('.env-letter-in', { opacity: 0, duration: 0.35 }, '<0.15')
      .to('.env-bg', { opacity: 0, duration: 0.5 }, '<0.4')
      .to(letter, { opacity: 0, duration: 0.5 });
  });

  /* ---------- hero ---------- */
  $$('.toran').forEach(buildToran);
  let toranTimer;
  addEventListener('resize', () => { clearTimeout(toranTimer); toranTimer = setTimeout(() => $$('.toran').forEach(buildToran), 250); });
  $$('canvas.petals').forEach(c => new Petals(c));
  gsap.set('.title-wrap', { '--reveal': 0 });

  function heroIntro() {
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hero .toran', { yPercent: -100, opacity: 0, duration: 0.9 * T })
      .from('.frame', { opacity: 0, scale: 1.04, duration: 0.9 * T }, '<')
      .from('.mantra', { opacity: 0, y: -12, duration: 0.6 }, '-=0.4')
      .to('.title-wrap', { '--reveal': 1, duration: 1.9 * T, ease: 'power1.inOut' }, '<')
      .from('.hero-names > *', { opacity: 0, y: 34 * K, scale: 0.9, stagger: 0.14, duration: 0.9 * T }, '-=0.9')
      .from('.hero-sub', { opacity: 0, y: 10, duration: 0.6 }, '-=0.4')
      .from('.hero-date', { opacity: 0, scale: 0.85, duration: 0.7, ease: 'back.out(2)' }, '-=0.3')
      .from('.hero-prop.kalash', { xPercent: -160, rotation: -12, duration: 1.1 * T }, '-=1.1')
      .from('.hero-prop.kula', { xPercent: 160, rotation: 12, duration: 1.1 * T }, '<')
      .from('.scroll-cue', { opacity: 0, y: 12, duration: 0.6 }, '-=0.4');
  }

  // hero parallax as you leave it
  gsap.to('.hero-inner', { yPercent: -16 * K, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-prop.kalash', { yPercent: -40 * K, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-prop.kula', { yPercent: -22 * K, rotation: 6 * K, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  /* ---------- section headings ---------- */
  $$('section:not(.hero) .sec-title').forEach(el => {
    gsap.from(el, { opacity: 0, y: 40 * K, scale: 0.94, duration: 1 * T, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%' } });
  });
  $$('section:not(.hero) .eyebrow').forEach(el => {
    gsap.from(el, { opacity: 0, letterSpacing: '.5em', duration: 1.1 * T, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* ---------- families ---------- */
  gsap.from('.fam-card.groom', { xPercent: 28 * K, rotation: 7 * K, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: '.fam-card.groom', start: 'top 92%', end: 'top 50%', scrub: 1 } });
  gsap.from('.fam-card.bride', { xPercent: -28 * K, rotation: -7 * K, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: '.fam-card.bride', start: 'top 92%', end: 'top 50%', scrub: 1 } });
  // khorkhori shutters swing open as the arch window scrolls into view
  $$('.portrait').forEach(win => {
    gsap.timeline({ scrollTrigger: { trigger: win, start: 'top 78%', end: 'center 45%', scrub: 1 } })
      .to($('.shutter.l', win), { rotationY: -112, ease: 'power2.inOut' }, 0)
      .to($('.shutter.r', win), { rotationY: 112, ease: 'power2.inOut' }, 0)
      .fromTo($('img', win), { scale: 1.18 }, { scale: 1, ease: 'none' }, 0);
  });
  gsap.fromTo('.knot path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.knot', start: 'top 88%', end: 'bottom 45%', scrub: 1 } });
  gsap.from('.knot-label', { opacity: 0, scale: 0.6, duration: 0.8, ease: 'back.out(2)', scrollTrigger: { trigger: '.knot', start: 'top 60%' } });

  /* ---------- date: alpona + paan scratch card ---------- */
  $$('.alpona-bg').forEach(c => new ResizeObserver(() => drawAlpona(c, c.closest('.letter') ? 'rgba(243,213,143,.55)' : 'rgba(255,250,236,.75)')).observe(c));

  gsap.from('.scratch-wrap', { scale: 0.6, rotation: -14 * K, opacity: 0, duration: 1.2 * T, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.scratch-wrap', start: 'top 82%' } });
  gsap.from('.date-prop.l', { xPercent: -120, rotation: -10 * K, duration: 1.2 * T, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.date-inner', start: 'top 55%' } });
  gsap.from('.date-prop.r', { xPercent: 120, rotation: 10 * K, duration: 1.2 * T, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.date-inner', start: 'top 55%' } });
  const nudge = gsap.to('.scratch-wrap', { rotation: 3 * K, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 0%' });

  const LEAF = 'M0.5,0.1 C0.38,-0.02 0.02,0 0.02,0.36 C0.02,0.62 0.3,0.82 0.5,1 C0.7,0.82 0.98,0.62 0.98,0.36 C0.98,0 0.62,-0.02 0.5,0.1 Z';
  const scratchEl = $('#scratch');
  const cover = $('.scratch-cover', scratchEl);
  const cctx = cover.getContext('2d');
  let W = 0, H = 0, dpr = 1, scratched = false, revealed = false, last = null, moves = 0;

  function paintCover() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = scratchEl.clientWidth; H = scratchEl.clientHeight;
    cover.width = W * dpr; cover.height = H * dpr;
    const x = cctx;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.globalCompositeOperation = 'source-over';
    const g = x.createRadialGradient(W * 0.42, H * 0.34, 10, W * 0.5, H * 0.5, Math.max(W, H) * 0.7);
    g.addColorStop(0, '#3f8f3b'); g.addColorStop(0.55, '#1f5f2c'); g.addColorStop(1, '#0f3818');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // veins
    x.strokeStyle = 'rgba(190,232,150,.38)'; x.lineCap = 'round';
    x.lineWidth = 2.4; x.beginPath(); x.moveTo(W * 0.5, H * 0.1); x.quadraticCurveTo(W * 0.53, H * 0.55, W * 0.5, H * 0.98); x.stroke();
    x.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const y0 = H * (0.2 + i * 0.16), y1 = H * (0.2 + i * 0.18);
      [-1, 1].forEach(sd => { x.beginPath(); x.moveTo(W * 0.5, y0); x.quadraticCurveTo(W * (0.5 + sd * 0.2), y0 - H * 0.02, W * (0.5 + sd * (0.4 - i * 0.07)), y1); x.stroke(); });
    }
    // gold dotted outlines following the leaf
    const leaf = new Path2D(LEAF);
    [[0.9, 1.8], [0.78, 1.2]].forEach(([s, lw]) => {
      x.save();
      x.translate(W * (1 - s) / 2, H * (1 - s) / 2 + H * 0.025);
      x.scale(W * s, H * s);
      x.lineWidth = lw / W; x.setLineDash([3 / W, 5 / W]);
      x.strokeStyle = '#e9c66c'; x.stroke(leaf);
      x.restore();
    });
    x.setLineDash([]);
    // gold filigree curls
    x.strokeStyle = 'rgba(243,213,143,.9)'; x.lineWidth = 1.3;
    for (let k = 0; k < 12; k++) {
      const a = Math.PI * (0.95 + k * 0.1);
      const cx = W * 0.5 + Math.cos(a) * W * 0.31, cy = H * 0.42 + Math.sin(a) * H * 0.22;
      if (k > 10) break;
      x.beginPath(); x.arc(cx, cy, 6, 0, Math.PI * 1.6); x.stroke();
      x.beginPath(); x.arc(cx + 4, cy - 3, 2.5, Math.PI, Math.PI * 2.6); x.stroke();
    }
    // red sindoor disc like a decorated paan
    const r = W * 0.17, cx = W * 0.5, cy = H * 0.44;
    const rg = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r);
    rg.addColorStop(0, '#ef3a4c'); rg.addColorStop(1, '#8f0b1a');
    x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    x.setLineDash([2, 4]); x.strokeStyle = '#f3d58f'; x.lineWidth = 1.6;
    x.beginPath(); x.arc(cx, cy, r + 7, 0, Math.PI * 2); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#fff3d6'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `${Math.round(W * 0.07)}px Galada, 'Tiro Bangla', serif`;
    x.fillText('পান পাতা', cx, cy - W * 0.04);
    x.fillText('ঘষে দেখুন', cx, cy + W * 0.05);
    // sheen
    const sh = x.createLinearGradient(0, 0, W, H);
    sh.addColorStop(0.25, 'rgba(255,255,255,0)'); sh.addColorStop(0.42, 'rgba(255,255,255,.14)'); sh.addColorStop(0.55, 'rgba(255,255,255,0)');
    x.fillStyle = sh; x.fillRect(0, 0, W, H);
  }
  (document.fonts ? document.fonts.load('40px Galada', 'পান').catch(() => {}) : Promise.resolve()).then(paintCover);
  new ResizeObserver(() => { if (!scratched && !revealed) paintCover(); }).observe(scratchEl);

  const pointAt = e => { const r = cover.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function scratchLine(a, b) {
    scratched = true;
    cctx.globalCompositeOperation = 'destination-out';
    cctx.lineCap = cctx.lineJoin = 'round';
    cctx.lineWidth = Math.max(34, W * 0.13);
    cctx.beginPath(); cctx.moveTo(a[0], a[1]); cctx.lineTo(b[0] + 0.01, b[1]); cctx.stroke();
  }
  function clearedShare() {
    const data = cctx.getImageData(0, 0, cover.width, cover.height).data;
    let clear = 0, total = 0;
    for (let i = 3; i < data.length; i += 4 * 23) { total++; if (data[i] < 40) clear++; }
    return clear / total;
  }
  const DONE_AT = 0.25;   // share of the whole box; the leaf fills ~62% of it, so this is ~40% of the leaf
  cover.addEventListener('pointerdown', e => {
    if (revealed) return;
    e.preventDefault();
    nudge.pause(); gsap.to('.scratch-wrap', { rotation: 0, duration: 0.3 });
    cover.setPointerCapture(e.pointerId);
    last = pointAt(e); scratchLine(last, last);
  });
  cover.addEventListener('pointermove', e => {
    if (!last || revealed) return;
    const p = pointAt(e); scratchLine(last, p); last = p;
    if (++moves % 8 === 0 && clearedShare() > DONE_AT) revealDate();
  });
  ['pointerup', 'pointercancel'].forEach(t => cover.addEventListener(t, () => { last = null; if (!revealed && scratched && clearedShare() > DONE_AT) revealDate(); }));
  $('#revealBtn').addEventListener('click', revealDate);

  function revealDate() {
    if (revealed) return;
    revealed = true;
    nudge.kill();
    cover.style.pointerEvents = 'none';
    gsap.to(cover, { opacity: 0, scale: 1.15, duration: 0.9, ease: 'power2.out' });
    gsap.to('.scratch-wrap', { rotation: 0, duration: 0.4 });
    gsap.from('.scratch-under > *', { y: 24 * K, opacity: 0, scale: 0.8, stagger: 0.12, duration: 0.8, ease: 'back.out(2.2)', delay: 0.2 });
    gsap.to('#revealBtn', { opacity: 0, height: 0, margin: 0, padding: 0, duration: 0.4, onComplete() { $('#revealBtn').remove(); } });
    $('#countdown').classList.remove('hidden-cd');
    gsap.from('.cd', { y: 20 * K, stagger: 0.08, duration: 0.7, ease: 'back.out(2)', delay: 0.3 });
    burst();
  }

  function burst() {
    const host = $('#date');
    const hr = host.getBoundingClientRect(), sr = scratchEl.getBoundingClientRect();
    const ox = sr.left - hr.left + sr.width / 2, oy = sr.top - hr.top + sr.height * 0.45;
    const colours = ['#c1121f', '#ee7f00', '#fffaf0', '#d4a04a', '#ffd447', '#e8455a'];
    for (let i = 0; i < 46; i++) {
      const s = document.createElement('span');
      s.className = 'confetti';
      const size = 6 + Math.random() * 8;
      Object.assign(s.style, { width: size + 'px', height: size * 0.7 + 'px', background: colours[i % colours.length] });
      host.appendChild(s);
      const ang = Math.random() * Math.PI * 2, dist = (90 + Math.random() * 190) * K;
      gsap.timeline({ onComplete: () => s.remove() })
        .set(s, { x: ox, y: oy, rotation: Math.random() * 360 })
        .to(s, { x: ox + Math.cos(ang) * dist, y: oy + Math.sin(ang) * dist * 0.7 - 80 * K, rotation: '+=' + (200 + Math.random() * 300), duration: 0.9, ease: 'power3.out' })
        .to(s, { y: '+=' + (180 + Math.random() * 160), opacity: 0, duration: 1.4, ease: 'power1.in' });
    }
  }

  // countdown
  const units = $$('#countdown [data-u]');
  function tick() {
    const s = Math.max(0, Math.floor((WEDDING - Date.now()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    units.forEach((u, i) => {
      const t = bn(String(v[i]).padStart(2, '0'));
      if (u.textContent !== t) {
        u.textContent = t;
        if (revealed) gsap.fromTo(u, { yPercent: -35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35, ease: 'power2.out' });
      }
    });
  }
  tick(); setInterval(tick, 1000);

  /* ---------- letter ---------- */
  // the prints start stacked and spread apart; at rest they sit side by side, nothing hidden
  gsap.set('.polaroid', { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  gsap.fromTo('.p1', { x: '-8%', rotation: 3 }, { x: '-56%', rotation: -5 * K, ease: 'power1.out', scrollTrigger: { trigger: '.photo-fan', start: 'top 92%', end: 'top 40%', scrub: 1 } });
  gsap.fromTo('.p2', { x: '8%', y: -4, rotation: -3 }, { x: '56%', y: 8, rotation: 5 * K, ease: 'power1.out', scrollTrigger: { trigger: '.photo-fan', start: 'top 92%', end: 'top 40%', scrub: 1 } });
  // the scroll unrolls as you read: its lower rod stays near the bottom of the screen until the end
  const chithi = $('.chithi');
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.scroll', start: 'top 86%', end: 'bottom 86%', scrub: 0.4, invalidateOnRefresh: true } })
    .fromTo(chithi, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, 0)
    .fromTo('.rod.end', { y: () => -chithi.offsetHeight }, { y: 0 }, 0);
  // each verse: its picture pops in, the lines are written one by one, then key words are marked
  $$('.stanza').forEach(st => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: st, start: 'top 80%' } });
    const medal = $('.medal', st), marks = $$('em', st);
    if (medal) tl.from(medal, { scale: 0, rotation: -120 * K, duration: 0.8 * T, ease: 'back.out(1.8)' });
    tl.from($$('.ln', st), { opacity: 0, y: 16 * K, stagger: 0.16, duration: 0.7 * T, ease: 'power2.out' }, medal ? '-=0.45' : 0);
    if (marks.length) tl.fromTo(marks, { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: 0.7 * T, ease: 'power1.inOut' }, '-=0.3');
  });
  gsap.timeline({ scrollTrigger: { trigger: '.date-block', start: 'top 80%' } })
    .from('.date-lead', { opacity: 0, y: 14 * K, duration: 0.6 * T, ease: 'power2.out' })
    .from('.date-plaque', { scale: 0.6, opacity: 0, duration: 0.9 * T, ease: 'back.out(1.8)' }, '-=0.2')
    .from('.mgs .mg', { scale: 0, rotation: -180, stagger: 0.1, duration: 0.6, ease: 'back.out(2)' }, '-=0.4');
  gsap.timeline({ scrollTrigger: { trigger: '.letter-sign', start: 'top 82%' } })
    .from('.letter-sign p', { opacity: 0, y: 16 * K, duration: 0.8 * T, ease: 'power2.out' })
    .from('.seal', { scale: 2.6, rotation: -50 * K, opacity: 0, duration: 0.45 * T, ease: 'power3.in' });

  /* ---------- schedule: horizontal scroll ---------- */
  gsap.matchMedia().add({ pc: '(min-width: 1200px)', small: '(max-width: 1199px)' }, ({ conditions }) => {
    if (conditions.pc) {   // all five cards fit: a still, centred row
      gsap.to('.thread i', { scaleX: 1, duration: 1.4 * T, ease: 'power2.out', scrollTrigger: { trigger: '.track', start: 'top 72%' } });
      gsap.from('.ev-card', { y: 50 * K, opacity: 0, stagger: 0.12, duration: 0.9 * T, ease: 'power3.out', scrollTrigger: { trigger: '.track', start: 'top 72%' } });
      return;
    }
    const track = $('.track');
    const viewport = $('.sched-viewport');
    const dist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const pinLen = () => '+=' + Math.round(dist() * 1.35);   // a little extra scroll so the cards glide
    const hs = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '#schedule', start: 'top top', end: pinLen, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    gsap.to('.thread i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#schedule', start: 'top top', end: pinLen, scrub: 1, invalidateOnRefresh: true } });
    $$('.ev-card').forEach((card, i) => {
      gsap.from(card, {
        y: (i % 2 ? -50 : 50) * K, rotation: (i % 2 ? -5 : 5) * K, scale: 0.88, opacity: 0.35, ease: 'power2.out',
        scrollTrigger: { trigger: card, containerAnimation: hs, start: 'left 96%', end: 'left 55%', scrub: true }
      });
      const icon = $('.ev-icon > *', card);
      gsap.from(icon, { scale: 0.5, rotation: -20 * K, ease: 'back.out(2)', scrollTrigger: { trigger: card, containerAnimation: hs, start: 'left 85%', end: 'left 50%', scrub: true } });
    });
  });

  /* ---------- venue ---------- */
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  $$('.venue-card').forEach(card => {
    const map = $('.map-card', card);
    gsap.from(card, { y: 50 * K, opacity: 0, duration: 1 * T, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 85%' } });
    gsap.fromTo($('.route', card), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: map, start: 'top 80%', end: 'center 45%', scrub: 1 } });
    gsap.from($('.pin', card), { y: -70, opacity: 0, duration: 1 * T, ease: 'bounce.out', scrollTrigger: { trigger: map, start: 'top 55%' } });
    if (!canHover) return;
    const rx = gsap.quickTo(map, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(map, 'rotationY', { duration: 0.5, ease: 'power3' });
    map.addEventListener('pointermove', e => {
      const r = map.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10 * K);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 10 * K);
    });
    map.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  /* ---------- closing ---------- */
  gsap.fromTo('.arch img', { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.arch', start: 'top bottom', end: 'bottom 40%', scrub: true } });
  gsap.from('.arch', { clipPath: 'inset(100% 0 0 0 round 999px 999px 10px 10px)', duration: 1.4 * T, ease: 'power3.inOut', scrollTrigger: { trigger: '.arch', start: 'top 80%' } });
  gsap.from('.close-prop.l', { xPercent: -80, opacity: 0, rotation: -15 * K, duration: 1.1 * T, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.arch', start: 'top 55%' } });
  gsap.from('.close-prop.r', { xPercent: 80, opacity: 0, rotation: 15 * K, duration: 1.1 * T, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.arch', start: 'top 55%' } });
  $$('.closing .split').forEach(q => {
    gsap.from(splitWords(q), { opacity: 0.1, y: 22 * K, rotation: 4 * K, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: q, start: 'top 95%', end: 'bottom 82%', scrub: 1 } });
  });
  gsap.from('.sign', { opacity: 0, y: 30 * K, duration: 1 * T, ease: 'power3.out', scrollTrigger: { trigger: '.sign', start: 'top 92%' } });

  /* ---------- petal trail behind the finger / cursor ---------- */
  const trailColours = ['#c1121f', '#ee7f00', '#d4a04a', '#e8455a', '#ffd447'];
  let lastTrail = 0, live = 0;
  addEventListener('pointermove', e => {
    const now = performance.now();
    if (now - lastTrail < (RM ? 120 : 45) || live > 24) return;
    lastTrail = now; live++;
    const p = document.createElement('span');
    p.className = 'trail';
    p.style.background = trailColours[Math.random() * trailColours.length | 0];
    document.body.appendChild(p);
    gsap.set(p, { x: e.clientX - 5, y: e.clientY - 4, rotation: Math.random() * 360, scale: 0.6 + Math.random() * 0.7 });
    gsap.to(p, {
      x: '+=' + (Math.random() - 0.5) * 60 * K, y: '+=' + (40 + Math.random() * 60) * K, rotation: '+=' + (120 + Math.random() * 200),
      opacity: 0, duration: 1.1 + Math.random() * 0.6, ease: 'power1.in', onComplete() { p.remove(); live--; }
    });
  }, { passive: true });

  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
