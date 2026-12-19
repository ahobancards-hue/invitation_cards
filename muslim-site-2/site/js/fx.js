/* Extra life for the Muslim night edition: parallax, tilt, sparkles, interactive props.
   Runs after main.js; touches only what main.js leaves alone (CSS `translate`/`rotate`
   properties, or GSAP transforms on elements GSAP already owns). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const gentle = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = gentle ? 0.5 : 1;
  const fine = matchMedia('(pointer: fine)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const TW = Array.from({ length: 8 }, (_, i) => `assets/img/tw${i}.webp`);

  /* gold twinkle burst from a point */
  function sparkle(x, y, n = 12, spread = 110) {
    for (let i = 0; i < n * M; i++) {
      const im = document.createElement('img');
      im.src = TW[(Math.random() * 8) | 0]; im.alt = ''; im.className = 'fx-spark';
      const s = rand(14, 30);
      im.style.cssText = `width:${s}px;left:${x - s / 2}px;top:${y - s / 2}px`;
      document.body.appendChild(im);
      const a = rand(0, 6.28), d = rand(0.35, 1) * spread;
      gsap.timeline({ onComplete: () => im.remove() })
        .fromTo(im, { scale: 0.2, opacity: 1, rotation: 0 }, { x: Math.cos(a) * d, y: Math.sin(a) * d, scale: 1, rotation: rand(-90, 90), duration: 0.6, ease: 'power3.out' })
        .to(im, { opacity: 0, scale: 0.3, duration: 0.6 });
    }
  }
  window.fxSparkle = sparkle;

  /* floating text ("Mashallah", "Ameen") */
  function floatWord(x, y, word) {
    const el = document.createElement('span');
    el.className = 'fx-word'; el.textContent = word;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    document.body.appendChild(el);
    gsap.timeline({ onComplete: () => el.remove() })
      .fromTo(el, { opacity: 0, y: 0, scale: 0.6 }, { opacity: 1, y: -30, scale: 1, duration: 0.5, ease: 'back.out(2)' })
      .to(el, { opacity: 0, y: -90, duration: 1.2, ease: 'power1.in' }, 0.9);
  }

  /* ---------- 1. parallax: mouse on desktop, tilt on phones ---------- */
  const layers = [
    ['.in-moon', 26], ['.in-star', 40], ['.in-arch', 8], ['.corner', 12],
    ['.hero-moon', 22], ['.hero-star', 36], ['.hero-alp', 14], ['.hero-couple', 6], ['.cl-moon', 20]
  ];
  let px = 0, py = 0, tx = 0, ty = 0;
  const setTarget = (nx, ny) => { tx = Math.max(-1, Math.min(1, nx)); ty = Math.max(-1, Math.min(1, ny)); };
  addEventListener('pointermove', e => setTarget(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma != null) setTarget(e.gamma / 30, (e.beta - 45) / 30); }, { passive: true });
  (function loop() {
    px += (tx - px) * 0.06; py += (ty - py) * 0.06;
    for (const [sel, depth] of layers) {
      const d = depth * M;
      for (const el of $$(sel)) el.style.translate = `${(-px * d).toFixed(1)}px ${(-py * d).toFixed(1)}px`;
    }
    requestAnimationFrame(loop);
  })();

  /* ---------- 2. 3D tilt on cards and frames ---------- */
  function tilt(el, max = 10) {
    el.style.transformStyle = 'preserve-3d';
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    gsap.set(el, { transformPerspective: 900 });
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * max * 2 * M);
      rx(-((e.clientY - r.top) / r.height - 0.5) * max * 2 * M);
      el.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      el.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  }

  /* ---------- wait until main.js has opened the site ---------- */
  const ready = new MutationObserver(() => {
    if (!document.body.classList.contains('opened')) return;
    ready.disconnect();
    setTimeout(init, 400);
  });
  ready.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  function init() {
    $$('.crown-card, .plaque, .medallion').forEach(el => { el.classList.add('fx-tilt'); tilt(el, 8); });
    $$('.frame .gilt').forEach(el => { el.classList.add('fx-tilt'); tilt(el, 12); });

    /* ---------- 3. interactive props ---------- */
    // rings box: tap -> it pops and sparkles
    const rings = $('.knot img');
    if (rings) {
      rings.style.cursor = 'pointer';
      rings.addEventListener('click', e => {
        e.stopPropagation();
        gsap.fromTo(rings, { scale: 1 }, { scale: 1.15, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' });
        const r = rings.getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + r.height * 0.4, 16, 130);
        floatWord(r.left + r.width / 2, r.top, 'Qubool Hai');
      });
    }
    // crowns: tap -> a little twirl + sparkle
    $$('.cc-crown').forEach(c => {
      c.style.cursor = 'pointer';
      c.addEventListener('click', e => {
        e.stopPropagation();
        gsap.fromTo(c, { rotation: -8 }, { rotation: 0, duration: 1, ease: 'elastic.out(1, 0.35)' });
        const r = c.getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + r.height / 2, 10, 90);
      });
    });
    // moons: tap -> shooting stars + "Mashallah"
    $$('.hero-moon, .cl-moon').forEach(m => {
      m.style.cursor = 'pointer'; m.style.pointerEvents = 'auto';
      m.addEventListener('click', e => {
        e.stopPropagation();
        const r = m.getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + r.height / 2, 18, 180);
        floatWord(r.left + r.width / 2, r.top + r.height / 3, 'Mashallah');
        shootingStar();
      });
    });
    // Quran & attar beside the window: tap -> soft glow and a word
    [['.win-bride', 'Bismillah'], ['.win-paan', 'Ameen']].forEach(([sel, word]) => {
      const el = $(sel); if (!el) return;
      el.style.cursor = 'pointer'; el.style.pointerEvents = 'auto';
      el.addEventListener('click', e => {
        e.stopPropagation();
        const r = el.getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + r.height / 2, 10, 90);
        floatWord(r.left + r.width / 2, r.top, word);
      });
    });

    /* ---------- 4. countdown digits flip when they change ---------- */
    $$('.clock b').forEach(b => new MutationObserver(() => {
      b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip');
    }).observe(b, { childList: true, characterData: true, subtree: true }));

    /* ---------- 5. section entrances: rosettes spin in, names write in ---------- */
    $$('.cc-name').forEach(n => gsap.fromTo(n, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: n, start: 'top 88%' } }));

    /* ---------- 6. random shooting stars across the page ---------- */
    (function loopStars() { setTimeout(() => { if (!document.hidden) shootingStar(); loopStars(); }, rand(5000, 9000) / M); })();
  }

  function shootingStar() {
    const im = document.createElement('img');
    im.src = `assets/img/shoot${(Math.random() * 3) | 0}.webp`; im.alt = ''; im.className = 'fx-shoot';
    const w = rand(140, 240); im.style.width = w + 'px';
    im.style.left = rand(innerWidth * 0.3, innerWidth) + 'px'; im.style.top = rand(0, innerHeight * 0.35) + 'px';
    document.body.appendChild(im);
    gsap.timeline({ onComplete: () => im.remove() })
      .fromTo(im, { opacity: 0, x: 0, y: 0 }, { opacity: 1, duration: 0.2 })
      .to(im, { x: -innerWidth * 0.5, y: innerHeight * 0.25, duration: 1.4 / M, ease: 'power1.in' }, 0)
      .to(im, { opacity: 0, duration: 0.4 }, '-=0.4');
  }

  /* ---------- 7. star trail behind the cursor (desktop only) ---------- */
  if (fine) {
    let last = 0;
    addEventListener('pointermove', e => {
      const now = performance.now(); if (now - last < 70) return; last = now;
      const im = document.createElement('img');
      im.src = TW[(Math.random() * 8) | 0]; im.alt = ''; im.className = 'fx-spark';
      const s = rand(8, 16); im.style.cssText = `width:${s}px;left:${e.clientX - s / 2}px;top:${e.clientY - s / 2}px`;
      document.body.appendChild(im);
      gsap.to(im, { y: rand(10, 30), opacity: 0, scale: 0.3, duration: 0.9, ease: 'power1.out', onComplete: () => im.remove() });
    }, { passive: true });
  }

  /* ---------- 8. scroll progress: a crescent travels along the top ---------- */
  const bar = document.createElement('div');
  bar.className = 'fx-progress'; bar.innerHTML = '<i></i><img src="assets/img/crescent-gold.webp" alt="">';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  addEventListener('scroll', () => {
    const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    bar.style.setProperty('--p', p.toFixed(4));
  }, { passive: true });
})();
