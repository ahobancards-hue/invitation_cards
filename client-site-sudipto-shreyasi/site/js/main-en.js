/* Happy Wedding — Sudipto & Shreyasi · English edition of the Kolkata pop-up book */
(() => {
  'use strict';
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const gentle = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = gentle ? 0.5 : 1;
  const IMG = 'assets/img/';
  const petalSrc = Array.from({ length: 30 }, (_, i) => `${IMG}p${i}.webp`);

  /* ---------------- preload (fonts capped so a slow font never blocks) ---------------- */
  const critical = ['cover', 'kouto', 'howrah', 'taxi-en', 'dakshineswar', 'victoria', 'trees', 'div1-m', 'corner-a-g'].map(n => `${IMG}${n}.webp`);
  const petals = [];
  const load = src => new Promise(res => { const im = new Image(); im.onload = im.onerror = () => res(im); im.src = src; });
  const fonts = Promise.all(['40px "Great Vibes"', '20px "Playfair Display"', '20px Lora'].map(f => document.fonts.load(f)));
  Promise.all([
    ...critical.map(load),
    ...petalSrc.map(s => load(s).then(im => petals.push(im))),
    Promise.race([fonts, new Promise(r => setTimeout(r, 4000))])
  ]).then(startIntro);

  /* ---------------- petal burst ---------------- */
  function burst(x, y, n = 14, spread = 160) {
    for (let i = 0; i < n * M; i++) {
      const el = document.createElement('img');
      el.className = 'fly'; el.alt = '';
      el.src = petalSrc[(Math.random() * 30) | 0];
      const s = 16 + Math.random() * 20;
      el.style.cssText = `width:${s}px;left:${x - s / 2}px;top:${y - s / 2}px`;
      document.body.appendChild(el);
      const a = Math.random() * Math.PI * 2, d = (0.4 + Math.random() * 0.6) * spread;
      gsap.timeline({ onComplete: () => el.remove() })
        .fromTo(el, { scale: 0.3, rotation: Math.random() * 360 },
          { x: Math.cos(a) * d, y: Math.sin(a) * d - 30, scale: 1, rotation: '+=' + (Math.random() * 400 - 200), duration: 0.7, ease: 'power3.out' })
        .to(el, { y: '+=' + (90 + Math.random() * 80), opacity: 0, rotation: '+=120', duration: 1.3, ease: 'sine.in' });
    }
  }
  const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* ================= LANDING ================= */
  let introTl;
  function startIntro() {
    CARDS.forEach(c => load(`${IMG}${c.img}-sm.webp`)); // warm the postcards while the book opens
    gsap.to('#loader', { opacity: 0, duration: 0.6, onComplete: () => $('#loader').remove() });
    introTl = gsap.timeline({ delay: 0.15 })
      .from('#intro .bunting', { y: -60, duration: 1, ease: 'back.out(1.5)' }, 0)
      .from('.in-corner', { opacity: 0, scale: 0.4, duration: 1, stagger: 0.1, ease: 'back.out(1.6)' }, 0.1)
      .from('.in-kicker', { y: 16, opacity: 0, duration: 0.7 }, 0.3)
      .fromTo('.in-title', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.3, ease: 'power2.inOut' }, 0.45)
      .from('.in-names', { y: 16, opacity: 0, filter: 'blur(6px)', duration: 0.8 }, 1.2)
      .from('.book', { y: 80, rotationX: 50, opacity: 0, duration: 1.2, ease: 'back.out(1.3)' }, 0.8)
      .from('.in-hint', { opacity: 0, y: 10, duration: 0.6 }, 1.8);
  }

  const cover = $('#cover');
  cover.addEventListener('click', openBook, { once: true });
  function openBook() {
    if (introTl) introTl.progress(1); // early tap: finish the entrance first
    startMusic();
    const [cx, cy] = centre(cover);
    cover.style.animation = 'none';
    gsap.timeline()
      .to('.in-hint, .kouto-ring', { opacity: 0, duration: 0.3 }, 0)
      .to('.book', { scale: 1.12, duration: 0.6, ease: 'power2.out' }, 0)
      .to(cover, { rotationY: -165, duration: 1.4, ease: 'power3.inOut' }, 0.15)
      .add(() => burst(cx, cy, 36, 260), 0.7)
      .from('.book-page > *', { opacity: 0, y: 14, stagger: 0.1, duration: 0.5 }, 0.9)
      .to('.in-head', { y: -40, opacity: 0, duration: 0.7 }, 1.7)
      .to('#intro', { scale: 1.3, opacity: 0, duration: 1.1, ease: 'power2.in' }, 2.2)
      .add(enterSite, 2.9);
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

  /* ================= SITE ================= */
  function enterSite() {
    $('#intro').remove();
    document.body.classList.remove('locked');
    $('#site').removeAttribute('aria-hidden');
    scrollTo(0, 0);
    musicBtn.hidden = false;
    gsap.from(musicBtn, { scale: 0, duration: 0.6, ease: 'back.out(2)' });

    gsap.timeline()
      .from('.hero-bg', { scale: 1.15, duration: 2, ease: 'power2.out' }, 0)
      .from('.lm.how', { y: 60, opacity: 0, duration: 1.6, ease: 'power2.out' }, 0.1)
      .from('.lm.dak', { x: -80, opacity: 0, duration: 1.6, ease: 'power2.out' }, 0.3)
      .from('.lm.vic', { x: 80, opacity: 0, duration: 1.6, ease: 'power2.out' }, 0.3)
      .from('.hero .bunting', { y: -60, duration: 1, ease: 'back.out(1.4)' }, 0.2)
      .from('.hero-corner', { opacity: 0, scale: 0.4, duration: 0.9, ease: 'back.out(1.6)' }, 0.3)
      .from('.hk', { y: 20, opacity: 0, duration: 0.7 }, 0.4)
      .fromTo('.ht', { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.3, ease: 'power3.inOut' }, 0.55)
      .from('.hn', { y: 24, opacity: 0, filter: 'blur(8px)', duration: 0.9 }, 1.1)
      .fromTo('.hero-text .hdiv', { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1 }, 1.3)
      .from('.hl, .hd', { y: 14, opacity: 0, stagger: 0.15, duration: 0.7 }, 1.5)
      .from('.scroll-cue', { y: 12, opacity: 0, duration: 0.8 }, 2.4)
      .from('.hero-trees', { yPercent: 60, duration: 1.2, ease: 'power2.out' }, 0.6)
      .from('#taxiWrap', { x: -innerWidth, duration: 2, ease: 'power3.out' }, 1.2)
      .add(honk, 3);

    startPetalRain();
    initScroll();
    initCouple(); initReveal(); initLetter(); initTickets(); initCards(); initVenue();
    $('#site').addEventListener('pointerdown', e => {
      if (e.target.closest('button, a, iframe, .reveal, .card, .pose-stage, .taxi-wrap')) return;
      burst(e.clientX, e.clientY, 6, 80);
    });
  }

  $('.scroll-cue').addEventListener('click', e => { e.preventDefault(); $('#couple').scrollIntoView({ behavior: 'smooth' }); });

  /* hero taxi: bob + honk */
  const taxiWrap = $('#taxiWrap');
  gsap.to('#taxi', { y: -4, duration: 0.35, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  function honk() {
    taxiWrap.classList.remove('beep'); void taxiWrap.offsetWidth; taxiWrap.classList.add('beep');
    gsap.fromTo('#taxi', { rotation: -2 }, { rotation: 0, duration: 0.6, ease: 'elastic.out(1,.3)' });
  }
  taxiWrap.addEventListener('click', () => { honk(); burst(...centre(taxiWrap), 12, 140); });

  /* ---------------- petal rain (canvas) ---------------- */
  function startPetalRain() {
    const cv = $('#petals'), ctx = cv.getContext('2d');
    let W, H;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(); addEventListener('resize', size);
    const N = Math.min(36, Math.round((gentle ? 8 : 13) * Math.max(1, W / 420)));
    const mk = top => ({
      img: petals[(Math.random() * petals.length) | 0], x: Math.random() * W, y: top ? -40 : Math.random() * H,
      s: 14 + Math.random() * 14, vy: (0.35 + Math.random() * 0.55) * M, sway: 0.6 + Math.random() * 1.4,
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
          if (p.y > H + 40) Object.assign(p, mk(true));
          ctx.save(); ctx.translate(p.x + Math.sin(p.ph) * 18 * p.sway, p.y); ctx.rotate(p.r); ctx.scale(Math.cos(p.tumble), 1);
          ctx.globalAlpha = 0.8;
          if (p.img.naturalWidth) ctx.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s * p.img.naturalHeight / p.img.naturalWidth);
          ctx.restore();
        }
      }
      requestAnimationFrame(loop);
    })(last);
  }

  /* ---------------- scroll scenes ---------------- */
  function initScroll() {
    const bar = $('.progress i');
    addEventListener('scroll', () => bar.style.setProperty('--p', (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4)), { passive: true });

    // hero landmarks drift apart as you scroll away
    gsap.to('.lm.how', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.lm.dak', { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.lm.vic', { xPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // every heading pops up from the page fold
    $$('.sec .head').forEach(h => gsap.from(h.children, {
      rotationX: -80, y: 30, opacity: 0, transformOrigin: '50% 100%', stagger: 0.12, duration: 0.9, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: h, start: 'top 85%' }
    }));
    $$('.sec-border').forEach(b => gsap.fromTo(b, { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: b, start: 'top 90%' } }));

    gsap.from('.plate.groom', { x: -120, rotation: -14, opacity: 0, duration: 1.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.couple-grid', start: 'top 80%' } });
    gsap.from('.plate.bride', { x: 120, rotation: 14, opacity: 0, duration: 1.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.couple-grid', start: 'top 70%' } });
    gsap.from('.pose-stage', { scale: 0.6, opacity: 0, duration: 1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.pose-stage', start: 'top 85%' } });

    gsap.from('.reveal', { rotationX: 70, transformOrigin: '50% 100%', opacity: 0, duration: 1.2, ease: 'power3.out', transformPerspective: 1000, scrollTrigger: { trigger: '.reveal', start: 'top 85%' } });

    gsap.from('.shelf img', { y: 60, opacity: 0, stagger: 0.15, duration: 0.9, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.shelf', start: 'top 88%' } });

    // tram rolls in along the rails with the scroll
    gsap.fromTo('#tram', { xPercent: -110 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '#tramRoad', start: 'top 95%', end: 'center 55%', scrub: 0.6 } });
    gsap.from('.ticket', { y: 60, rotation: 0, opacity: 0, stagger: 0.2, duration: 0.9, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.tickets', start: 'top 85%' } });

    gsap.from('.map-fold', { rotationX: -80, transformOrigin: '50% 0', transformPerspective: 1200, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.map-fold', start: 'top 85%' } });

    // closing taxi drives off to the right as the page ends
    gsap.fromTo('#clTaxi', { x: () => -innerWidth * 0.3 }, { x: () => innerWidth * 0.9, ease: 'none', scrollTrigger: { trigger: '.closing', start: 'top 60%', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true } });
    gsap.from('.cl-family', { y: 80, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.cl-road', start: 'top 85%' } });
    gsap.from('.cl-text > *', { y: 30, opacity: 0, stagger: 0.15, duration: 0.9, scrollTrigger: { trigger: '.cl-text', start: 'top 80%' } });
  }

  /* ---------------- couple: tap to change pose ---------------- */
  function initCouple() {
    const stage = $('#poseStage'), pose = $('#pose');
    // preload + decode every pose so a tap swaps instantly instead of waiting on the network
    // together -> embrace -> gaze -> seated -> back to back, then loops
    const srcs = [0, 1, 2, 3, 4].map(k => `${IMG}pose${k}.webp`);
    const keep = srcs.map(s => { const im = new Image(); im.src = s; im.decode?.().catch(() => {}); return im; }); // held so they stay decoded
    let i = 0;
    const next = () => {
      i = (i + 1) % srcs.length;
      pose.src = keep[i].src;                       // swap on the same tap, no waiting on an animation
      gsap.killTweensOf(pose);
      gsap.fromTo(pose, { scale: 0.9, rotation: i % 2 ? -3 : 3 }, { scale: 1, rotation: 0, duration: 0.35, ease: 'back.out(2.2)' });
      burst(...centre(stage), 10, 150);
    };
    stage.addEventListener('click', next);
    stage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
  }

  /* ---------------- bodhuboron: drag the paan leaves apart ---------------- */
  function initReveal() {
    const box = $('#reveal'), L = $('.leaf.left', box), R = $('.leaf.right', box), cd = $('#bodhuCountdown');
    let p = 0, startX = null, startP = 0, opened = false;
    const pad = n => String(n).padStart(2, '0');
    const target = new Date('2027-02-14T19:00:00+05:30').getTime();
    const els = [$('#cdDays'), $('#cdHours'), $('#cdMins'), $('#cdSecs')];
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      const vals = [
        Math.floor(diff / 864e5),
        Math.floor((diff % 864e5) / 36e5),
        Math.floor((diff % 36e5) / 6e4),
        Math.floor((diff % 6e4) / 1e3)
      ];
      els.forEach((el, i) => { if (el) el.textContent = pad(vals[i]); });
    };
    if (cd) { tick(); setInterval(tick, 1000); }
    const set = v => {
      p = Math.max(0, Math.min(1, v));
      gsap.set(L, { xPercent: -125 * p, rotation: -18 * p });
      gsap.set(R, { xPercent: 125 * p, rotation: 18 * p });
    };
    const open = () => {
      if (opened) return; opened = true; box.classList.add('open');
      gsap.to({ v: p }, { v: 1, duration: 0.9, ease: 'power3.out', onUpdate() { set(this.targets()[0].v); } });
      burst(...centre(box), 30, 240);
      gsap.from('.reveal-text > *', { y: 20, opacity: 0, stagger: 0.12, duration: 0.7, delay: 0.3 });
      if (cd) {
        cd.classList.add('show');
        cd.setAttribute('aria-hidden', 'false');
        gsap.from('.cd-box', { y: 18, scale: 0.9, opacity: 0, stagger: 0.09, duration: 0.6, delay: 0.45, ease: 'back.out(1.4)', clearProps: 'transform,opacity' });
      }
    };
    box.addEventListener('pointerdown', e => { if (opened) return; startX = e.clientX; startP = p; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', e => { if (startX === null || opened) return; set(startP + Math.abs(e.clientX - startX) / (box.clientWidth * 0.45)); });
    const up = () => {
      if (startX === null) return; startX = null;
      if (p > 0.35) open();
      else gsap.to({ v: p }, { v: 0, duration: 0.5, ease: 'back.out(2)', onUpdate() { set(this.targets()[0].v); } });
    };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    $('#leafHandle').addEventListener('click', open);
    // leaves breathe a little to invite the drag
    gsap.to(L, { rotation: -3, duration: 1.2, yoyo: true, repeat: 3, ease: 'sine.inOut', scrollTrigger: { trigger: box, start: 'top 70%' } });
  }

  /* ---------------- letter: envelope opens into the chithi ---------------- */
  function initLetter() {
    const env = $('#envelope'), paper = $('#paper');
    env.addEventListener('click', () => {
      env.setAttribute('aria-expanded', 'true');
      env.style.animation = 'none';
      burst(...centre(env), 24, 200);
      gsap.timeline()
        .to(env, { scale: 1.08, duration: 0.2 })
        .to(env, { y: 60, scale: 0.4, opacity: 0, duration: 0.6, ease: 'power2.in' })
        .add(() => { env.remove(); paper.classList.add('show'); paper.removeAttribute('aria-hidden'); ScrollTrigger.refresh(); })
        .fromTo(paper, { scaleY: 0.05, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.9, ease: 'power3.out' })
        .from('.paper > *', { y: 14, opacity: 0, stagger: 0.1, duration: 0.5 }, '-=0.4');
    }, { once: true });
  }

  /* ---------------- tickets: punch, then jump to the map ---------------- */
  function initTickets() {
    $$('.ticket').forEach(t => t.addEventListener('click', () => t.classList.add('punched')));
    $$('.tk-go').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      b.closest('.ticket').classList.add('punched');
      showVenue(+b.dataset.v);
      setTimeout(() => $('#venue').scrollIntoView({ behavior: 'smooth' }), 350);
    }));
  }

  /* ---------------- postcards ---------------- */
  const CARDS = [
    { img: 'story0', stamp: 'garland', t: 'Hand in Hand', d: 'Strolling arm in arm by the Ganga — love is walking the same road together.', pm: 'Ganga Ghat<br>Kolkata' },
    { img: 'story1', stamp: 'shankha', t: 'The Embrace', d: 'With Howrah Bridge as our witness, one embrace held a lifetime of trust.', pm: 'Howrah Bridge<br>Kolkata' },
    { img: 'story2', stamp: 'paan', t: 'Lazy Afternoons', d: 'Hands held on a carpet of grass — lost in stories, we forgot all about time.', pm: 'On the Lawn<br>♥' },
    { img: 'story3', stamp: 'alta', t: 'Sunflowers', d: 'A bunch of sunflowers and her smile — and my whole world turned golden.', pm: 'Riverside<br>♥' },
    { img: 'story4', stamp: 'kouto', t: 'Side by Side', d: 'Even sunglasses cannot hide the love in our eyes — being together is everything.', pm: 'Winter Sun<br>♥' },
    { img: 'story5', stamp: 'mukut', t: 'A Hand to Hold', d: 'A gentle hand on the shoulder — what promise could be greater than that?', pm: 'Mirror Maze<br>♥' },
    { img: 'story6', stamp: 'topor', t: 'A New Road', d: 'On a riverside bench we made a promise — to walk the rest of the way together.', pm: 'By the River<br>♥' }
  ];
  function initCards() {
    const box = $('#cards');
    box.innerHTML = CARDS.map(c => `
      <div class="card" role="button" tabindex="0" aria-label="${c.t} — tap to flip">
        <div class="card-in">
          <div class="face front"><img class="art" src="${IMG}${c.img}-sm.webp" srcset="${IMG}${c.img}-sm.webp 460w, ${IMG}${c.img}.webp 720w" sizes="(min-width:1100px) 250px, (min-width:700px) 45vw, 92vw" alt="" decoding="async"><span class="stamp"><img src="${IMG}${c.stamp}.webp" alt=""></span><p class="cap kal">${c.t}</p></div>
          <div class="face back"><div class="back-l"><h3 class="kal">${c.t}</h3><p class="lipi">${c.d}</p></div>
            <div class="back-r"><span class="postmark kal">${c.pm}</span><div class="lines"><span class="lipi">Sudipto ♥ Shreyasi</span><i></i><i></i></div></div></div>
        </div>
      </div>`).join('');
    $$('.card', box).forEach((c, i) => {
      const flip = () => { c.classList.toggle('flip'); if (c.classList.contains('flip')) burst(...centre(c), 8, 110); };
      c.addEventListener('click', flip);
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
      gsap.from(c, { y: 80, rotation: i % 2 ? 12 : -12, opacity: 0, duration: 0.9, ease: 'back.out(1.4)', scrollTrigger: { trigger: c, start: 'top 90%' } });
    });
  }

  /* ---------------- venue map + taxi to the pin ---------------- */
  const VENUES = [
    { n: 'Sridurga Lodge', a: 'Palashipara, Nadia', w: 'The Wedding · Thursday, 11 Feb 2027 · 8 PM onwards',
      go: 'https://www.google.com/maps/place/Sridurga+Lodge/data=!4m2!3m1!1s0x0:0xf5ff33e706897fcd?sa=X&ved=1t:2428&ictx=111',
      embed: 'https://maps.google.com/maps?q=Sridurga%20Lodge%2C%20Palashipara%2C%20Nadia&z=15&output=embed' },
    { n: 'Jeevan Sathi Community Hall', a: 'Patipukur, Kolkata', w: 'The Reception · Sunday, 14 Feb 2027 · 7 PM onwards',
      go: 'https://www.google.com/maps/place/Jeevan+Sathi+Community+Hall/@22.6087388,88.3968128,934m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3a027775cc2ebb31:0x6b648c9cb2f71e89!8m2!3d22.6087388!4d88.3968128!16s%2Fg%2F11rpzjdvtr?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D',
      embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4076.4662351589423!2d88.39681279999999!3d22.608738799999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a027775cc2ebb31%3A0x6b648c9cb2f71e89!2sJeevan%20Sathi%20Community%20Hall!5e1!3m2!1sen!2sin!4v1796221145720!5m2!1sen!2sin' }
  ];
  let venueIx = -1;
  function showVenue(i) {
    if (i === venueIx) return; venueIx = i;
    const v = VENUES[i];
    $('#mvName').textContent = v.n; $('#mvAddr').textContent = v.a; $('#mvWhen').textContent = v.w;
    $$('.mf-tab').forEach(t => t.classList.toggle('on', +t.dataset.v === i));
    $('#mvGo').href = v.go;
    $('#map').src = v.embed;
    gsap.fromTo('.mf-info > *', { y: 12, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.07, duration: 0.45 });
    const map = $('.mf-map');
    gsap.fromTo('#mfTaxi', { x: -120 }, { x: map.clientWidth / 2 - 55, duration: 1.8, ease: 'power2.out' });
  }
  function initVenue() {
    $$('.mf-tab').forEach(t => t.addEventListener('click', () => showVenue(+t.dataset.v)));
    ScrollTrigger.create({ trigger: '#venue', start: 'top 85%', once: true, onEnter: () => venueIx === -1 && showVenue(0) });
  }
})();
