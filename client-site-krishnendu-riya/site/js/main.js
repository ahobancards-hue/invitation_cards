/* শুভ বৌভাত — কৃষ্ণেন্দু ও রিয়া · Kolkata pop-up book */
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
  const critical = ['cover', 'kouto', 'howrah', 'taxi', 'dakshineswar', 'victoria', 'trees', 'div1-m', 'corner-a-g'].map(n => `${IMG}${n}.webp`);
  const petals = [];
  const load = src => new Promise(res => { const im = new Image(); im.onload = im.onerror = () => res(im); im.src = src; });
  const fonts = Promise.all(['40px Rajon', '20px Kalpana', '20px Lipishree'].map(f => document.fonts.load(f)));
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
  const audio = $('#audio'), musicBtn = $('#music'), autoBtn = $('#autoPlay');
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
    autoBtn.hidden = false;
    gsap.from([autoBtn, musicBtn], { scale: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(2)' });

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
      .from('.hero-trees', { yPercent: 60, duration: 1.2, ease: 'power2.out' }, 0.6)
      .from('#taxiWrap', { x: -innerWidth, duration: 2, ease: 'power3.out' }, 1.2)
      .add(honk, 3);

    startPetalRain();
    initScroll();
    const triggerPose = initCouple();
    const triggerReveal = initReveal();
    const triggerLetter = initLetter();
    initTickets(); initCards(); initVenue();
    initAutoPlay({ triggerPose, triggerReveal, triggerLetter });
    $('#site').addEventListener('pointerdown', e => {
      if (e.target.closest('button, a, iframe, .reveal, .card, .pose-stage, .taxi-wrap')) return;
      burst(e.clientX, e.clientY, 6, 80);
    });
  }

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
    let i = 0;
    const next = () => {
      i = (i + 1) % 4;
      gsap.timeline()
        .to(pose, { rotationY: 90, duration: 0.25, ease: 'power2.in' })
        .add(() => { pose.src = `${IMG}pose${i}.webp`; })
        .to(pose, { rotationY: 0, duration: 0.35, ease: 'back.out(2)' });
      burst(...centre(stage), 10, 150);
    };
    stage.addEventListener('click', next);
    stage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
    return next;
  }

  /* ---------------- bodhuboron: drag the paan leaves apart ---------------- */
  function initReveal() {
    const box = $('#reveal'), L = $('.leaf.left', box), R = $('.leaf.right', box);
    let p = 0, startX = null, startP = 0, opened = false;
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
      const cd = $('#cdWrap');
      if (cd) {
        cd.classList.add('show');
        cd.removeAttribute('aria-hidden');
        gsap.fromTo(cd, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.45 });
        gsap.fromTo('.cd-box', { y: 24, scale: 0.84, opacity: 0 }, { y: 0, scale: 1, opacity: 1, stagger: 0.09, duration: 0.65, ease: 'back.out(1.7)', delay: 0.5 });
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
    return open;
  }

  /* ---------------- letter: envelope opens into the chithi ---------------- */
  function initLetter() {
    const env = $('#envelope'), paper = $('#paper');
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      env.setAttribute('aria-expanded', 'true');
      env.style.animation = 'none';
      burst(...centre(env), 24, 200);
      gsap.timeline()
        .to(env, { scale: 1.08, duration: 0.2 })
        .to(env, { y: 60, scale: 0.4, opacity: 0, duration: 0.6, ease: 'power2.in' })
        .add(() => { env.remove(); paper.classList.add('show'); paper.removeAttribute('aria-hidden'); ScrollTrigger.refresh(); })
        .fromTo(paper, { scaleY: 0.05, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.9, ease: 'power3.out' })
        .from('.paper > *', { y: 14, opacity: 0, stagger: 0.1, duration: 0.5 }, '-=0.4');
    };
    env.addEventListener('click', open, { once: true });
    return open;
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
  const CARDS_BN = [
    { img: 'story1', stamp: 'spines', t: 'প্রথম আড্ডা', d: 'ব্যস্ত শহরের কোণে একসঙ্গে কাটানো প্রথম প্রহর। ছোট ছোট হাসি আর অফুরন্ত কথার মাঝে কখন যে মন বাঁধা পড়েছিল!', pm: 'প্রথম দেখা<br>গল্পের শুরু' },
    { img: 'story2', stamp: 'garland', t: 'একই রঙের স্বপ্ন', d: 'শুধু জার্সির রঙেই নয়, আমাদের মনের সুরও মিলে গেছে একই ছন্দে। খেলার মাঠের উচ্ছ্বাস থেকে জীবনের প্রতিটি মুহূর্তে আমরা এক।', pm: 'টিম স্পিরিট<br>আর্জেন্টিনা' },
    { img: 'story3', stamp: 'paan', t: 'উৎসবের সন্ধ্যা', d: 'ফুলের সাজ আর আলোর রোশনাইয়ে একসঙ্গে কাটানো রঙিন সন্ধ্যা। হলুদ-লালের চিরন্তন বাঙালি সাজে যেন আরও উজ্জ্বল আমাদের ভালোবাসা।', pm: 'শুভ মুহূর্ত<br>উৎসবের রঙ' },
    { img: 'story4', stamp: 'kouto', t: 'নতুন পথচলা', d: 'একই রঙে রাঙানো এই পথচলায় আজ শুরু হচ্ছে জীবনের নতুন অধ্যায়। আপনাদের আশীর্বাদ ও ভালোবাসা নিয়ে সারাজীবন একসাথে চলার অঙ্গীকার।', pm: 'চিরবন্ধন<br>ফেব্রুয়ারী ২০২৭' }
  ];
  const CARDS_EN = [
    { img: 'story1', stamp: 'spines', t: 'First Conversations', d: 'A quiet corner away from the city rush, where endless conversations and easy smiles quietly turned into forever.', pm: 'First Spark<br>The Beginning' },
    { img: 'story2', stamp: 'garland', t: 'Shared Colours', d: 'More than just matching jerseys — our hearts beat in the same rhythm, cheering together through every high and low of life.', pm: 'Team Spirit<br>Argentina' },
    { img: 'story3', stamp: 'paan', t: 'Festive Evening', d: 'Wrapped in marigold hues, festive lights, and floral garlands — an evening that glowed brighter with our togetherness.', pm: 'Golden Hour<br>Festive Hues' },
    { img: 'story4', stamp: 'kouto', t: 'New Beginnings', d: 'Stepping forward in matching crimson and gold, ready to begin our forever with your love and blessings beside us.', pm: 'Together<br>Feb 2027' }
  ];
  let curLang = 'bn';
  function renderCards() {
    const box = $('#cards');
    const wasFlipped = $$('.card', box).map(c => c.classList.contains('flip'));
    const list = curLang === 'en' ? CARDS_EN : CARDS_BN;
    const sig = curLang === 'en' ? 'Krishnendu ♥ Riya' : 'কৃষ্ণেন্দু ♥ রিয়া';
    const aria = curLang === 'en' ? 'Tap to flip' : 'উল্টে দেখুন';
    box.innerHTML = list.map((c, i) => `
      <div class="card${wasFlipped[i] ? ' flip' : ''}" role="button" tabindex="0" aria-label="${c.t} — ${aria}">
        <div class="card-in">
          <div class="face front"><img class="art" src="${IMG}${c.img}.webp" alt="" loading="lazy"><span class="stamp"><img src="${IMG}${c.stamp}.webp" alt=""></span><p class="cap kal">${c.t}</p></div>
          <div class="face back"><div class="back-l"><h3 class="kal">${c.t}</h3><p class="lipi">${c.d}</p></div>
            <div class="back-r"><span class="postmark kal">${c.pm}</span><div class="lines"><span class="lipi">${sig}</span><i></i><i></i></div></div></div>
        </div>
      </div>`).join('');
    $$('.card', box).forEach((c, i) => {
      const flip = () => { c.classList.toggle('flip'); if (c.classList.contains('flip')) burst(...centre(c), 8, 110); };
      c.addEventListener('click', flip);
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
      if (!wasFlipped.length) gsap.from(c, { y: 80, rotation: i % 2 ? 12 : -12, opacity: 0, duration: 0.9, ease: 'back.out(1.4)', scrollTrigger: { trigger: c, start: 'top 90%' } });
    });
  }
  function initCards() { renderCards(); }

  /* ---------------- venue map + taxi to the pin ---------------- */
  const MAP_URL = 'https://maps.app.goo.gl/WBNsgYi44skNWu5d9';
  const MAP_EMBED = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3686.259000595806!2d88.3792742!3d22.4944637!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a02713e6d424bdf%3A0x6b76655dfd452d5d!2sSantoshpur%20Agragami%20Banquet%20Hall!5e0!3m2!1sen!2sin!4v1796896182002!5m2!1sen!2sin';
  const VENUES_BN = [
    { n: 'সন্তোষপুর অগ্রগামী অনুষ্ঠান গৃহ', a: '৩৬ নং অরবিন্দ রোড, যাদবপুর (নিকট পুরানো বটতলা বাজার), কলকাতা – ৭০০ ০৭৫', w: 'বধূবরণ ও প্রীতিভোজ · ১৭ই মাঘ ১৪৩৩ (১লা ফেব্রুয়ারী ২০২৭), সোমবার · সন্ধ্যা', url: MAP_URL, embed: MAP_EMBED }
  ];
  const VENUES_EN = [
    { n: 'Sontospur Agragami Banquet Hall', a: '36, Aravind Road, Jadavpur, Sontospur, Kolkata – 700 075 (Near Old Battala Bazar)', w: 'Reception Ceremony · 1st February, 2027 · Monday Evening', url: MAP_URL, embed: MAP_EMBED }
  ];
  let venueIx = -1;
  function showVenue(i, force = false) {
    if (i === venueIx && !force) return; venueIx = i;
    const v = (curLang === 'en' ? VENUES_EN : VENUES_BN)[i];
    $('#mvName').textContent = v.n; $('#mvAddr').textContent = v.a; $('#mvWhen').textContent = v.w;
    if (!force) {
      $('#mvGo').href = v.url;
      $('#map').src = v.embed;
      gsap.fromTo('.mf-info > *', { y: 12, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.07, duration: 0.45 });
      const map = $('.mf-map');
      gsap.fromTo('#mfTaxi', { x: -120 }, { x: map.clientWidth / 2 - 55, duration: 1.8, ease: 'power2.out' });
    }
  }
  function initVenue() {
    ScrollTrigger.create({ trigger: '#venue', start: 'top 85%', once: true, onEnter: () => venueIx === -1 && showVenue(0) });
  }

  /* ---------------- hands-free auto-play (pauses on touch, resumes on button) ---------------- */
  function initAutoPlay({ triggerPose, triggerReveal, triggerLetter }) {
    let active = false, raf = 0, lastT = 0, pauseUntil = 0, timers = [], plan = [], stepIdx = 0;
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => { const id = setTimeout(() => { if (active) fn(); }, ms); timers.push(id); };

    const maxY = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const clampY = y => Math.min(maxY(), Math.max(0, y));
    const elCenterY = el => {
      if (!el) return maxY();
      const r = el.getBoundingClientRect();
      return clampY(scrollY + r.top - Math.max(12, (innerHeight - r.height) * 0.45));
    };

    // Build dynamic waypoints whose Y is resolved live (handles #paper expanding mid-tour)
    function buildPlan() {
      const vh = innerHeight;
      const items = [];
      const pushEl = (el, pause, onArrive) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const h = r.height;
        if (h <= vh * 0.88) {
          items.push({ getY: () => elCenterY(el), pause, onArrive });
        } else {
          const count = Math.ceil(h / (vh * 0.72));
          for (let k = 0; k < count; k++) {
            const frac = count === 1 ? 0 : k / (count - 1);
            items.push({
              getY: () => {
                const box = el.getBoundingClientRect();
                const top = scrollY + box.top - 16;
                const end = top + box.height - innerHeight + 32;
                return clampY(top + (end - top) * frac);
              },
              pause: Math.min(pause, 2600),
              onArrive: k === 0 ? onArrive : null
            });
          }
        }
      };

      const coupleGrid = $('.couple-grid');
      if (coupleGrid && coupleGrid.getBoundingClientRect().height > vh * 0.88) {
        pushEl($('.plate.groom'), 2400);
        pushEl($('.pose-stage'), 2500, () => later(triggerPose, 700));
        pushEl($('.plate.bride'), 2400);
      } else {
        pushEl(coupleGrid || $('#couple'), 2800, () => later(triggerPose, 1000));
      }

      // Bodhuboron: pause briefly on heading, center #reveal + countdown so user sees closed paan leaves, then part them
      pushEl($('#bodhu .head'), 500);
      items.push({
        getY: () => {
          const r = $('#reveal').getBoundingClientRect();
          const cd = $('#cdWrap');
          const totalH = r.height + (cd ? cd.getBoundingClientRect().height + 22 : 0);
          return clampY(scrollY + r.top - Math.max(12, (innerHeight - totalH) * 0.42));
        },
        pause: 4400,
        onArrive: () => later(() => triggerReveal(), 800)
      });

      // Letter: pause on heading, center #envStage so user sees sealed envelope, then open it into #paper
      pushEl($('#letter .head'), 500);
      items.push({
        getY: () => elCenterY($('#envStage')),
        pause: 6200,
        onArrive: () => later(() => {
          triggerLetter();
          // If #paper is taller than viewport on small screens, gently pan to its bottom after opening
          later(() => {
            const p = $('#paper');
            if (!p) return;
            const r = p.getBoundingClientRect();
            if (r.height > innerHeight * 0.82) {
              const target = clampY(scrollY + r.bottom - innerHeight + 24);
              gsap.to({ y: scrollY }, { y: target, duration: 1.6, ease: 'power1.inOut', onUpdate() { if (active) scrollTo(0, this.targets()[0].y); } });
            }
          }, 2600);
        }, 800)
      });

      const ticketsBox = $('.tickets');
      if (ticketsBox && ticketsBox.getBoundingClientRect().height > vh * 0.88) {
        pushEl($('.ticket[data-v="0"]'), 2600);
        pushEl($('.ticket[data-v="1"]'), 2600);
      } else {
        pushEl(ticketsBox, 3200);
      }

      // Each postcard is its own sequential stop so cards only flip when visible in viewport
      $$('#cards .card').forEach(c => {
        pushEl(c, 2800, () => {
          later(() => {
            if (!c.classList.contains('flip')) { c.classList.add('flip'); burst(...centre(c), 8, 110); }
          }, 550);
        });
      });

      pushEl($('#venue .map-fold') || $('#venue'), 3200);
      items.push({ getY: maxY, pause: 0, end: true });
      return items;
    }

    const setUI = on => {
      active = on;
      autoBtn.classList.toggle('playing', on);
      autoBtn.setAttribute('aria-pressed', String(on));
    };

    function pause() {
      if (!active) return;
      setUI(false);
      cancelAnimationFrame(raf);
      clearTimers();
    }

    function tick(t) {
      if (!active) return;
      const dt = Math.min((t - lastT) / 1000, 0.05);
      lastT = t;
      if (t < pauseUntil) { raf = requestAnimationFrame(tick); return; }

      if (stepIdx >= plan.length) { pause(); return; }
      const next = plan[stepIdx];
      const targetY = next.getY();
      const speed = Math.max(95, innerHeight * 0.16);
      const step = speed * dt;
      const cur = scrollY;

      if (cur + step >= targetY) {
        scrollTo(0, targetY);
        stepIdx++;
        if (next.onArrive) next.onArrive();
        if (next.end || stepIdx >= plan.length) { pause(); return; }
        pauseUntil = performance.now() + next.pause;
      } else {
        scrollTo(0, cur + step);
      }
      raf = requestAnimationFrame(tick);
    }

    function start(fromStart = false) {
      if (active) return;
      if (fromStart || scrollY >= maxY() - 4) {
        scrollTo(0, 0);
        plan = buildPlan();
        stepIdx = 0;
      } else {
        plan = buildPlan();
        stepIdx = plan.findIndex(s => s.getY() > scrollY + 24);
        if (stepIdx === -1) stepIdx = plan.length - 1;
      }
      setUI(true);
      pauseUntil = 0;
      lastT = performance.now();
      raf = requestAnimationFrame(tick);
    }

    autoBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (active) pause(); else start(false);
    });

    // pause immediately on any user touch, wheel, drag, or scroll key
    const interrupt = e => {
      if (!active) return;
      if (e.target && e.target.closest && e.target.closest('#autoPlay, #music, #langSwitch')) return;
      pause();
    };
    addEventListener('wheel', interrupt, { passive: true });
    addEventListener('touchstart', interrupt, { passive: true });
    addEventListener('pointerdown', interrupt, { passive: true });
    addEventListener('keydown', e => {
      if (['Space', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.code)) pause();
    });

    // start hands-free tour after the hero entrance & taxi honk finish
    setTimeout(() => start(true), 3600);
  }

  /* ---------------- live countdown to 1st Feb 2027 7:00 PM IST ---------------- */
  const TARGET_MS = new Date('2027-02-01T19:00:00+05:30').getTime();
  const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
  const fmtNum = n => {
    const s = String(Math.max(0, n)).padStart(2, '0');
    return curLang === 'bn' ? s.replace(/\d/g, d => BN_DIGITS[d]) : s;
  };
  function updateCountdown() {
    const diff = Math.max(0, TARGET_MS - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    $('#cdD').textContent = fmtNum(d);
    $('#cdH').textContent = fmtNum(h);
    $('#cdM').textContent = fmtNum(m);
    $('#cdS').textContent = fmtNum(s);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------------- personal invitee greeting ---------------- */
  const invitee = ($('meta[name="invitee"]') || {}).content;
  if (invitee) {
    $('#inviteeName').textContent = invitee;
    $('#heroInviteeName').textContent = invitee;
    $('.intro-dear').hidden = false;
    $('.hero-dear').hidden = false;
    document.title = `প্রিয় ${invitee} · শুভ বৌভাত · কৃষ্ণেন্দু ও রিয়া`;
  }

  /* ---------------- Bengali / English language toggle ---------------- */
  const EN_COPY = {
    '.in-kicker': 'Cordial Invitation',
    '.in-title': 'Reception Ceremony',
    '.in-names': 'Krishnendu <span>&amp;</span> Riya',
    '.book-page .bp-t:first-of-type': 'Bodhuboron',
    '.book-page .bp-s': '&amp;',
    '.book-page .bp-t:last-of-type': 'Reception',
    '.in-hint': '<i></i>Tap the kouto clasp to open',
    '.hk': 'Cordial Invitation',
    '.ht': 'Reception Ceremony',
    '.hn': 'Krishnendu <span>&amp;</span> Riya',
    '.hl': 'Blessings &amp; Reception Ceremony Invitation',
    '.hd': '1st February, 2027 <b>✦</b> Monday',
    '.honk': 'Beep Beep!',
    '#couple .head h2': 'Groom &amp; Bride',
    '#couple .head .sub': 'Two hearts, one timeless Kolkata story',
    '.plate.groom .pl-role': 'Groom',
    '.plate.groom .pl-name': 'Krishnendu (Krishna)',
    '.plate.groom .pl-par:nth-of-type(2)': '<span>Father</span> Mr. Tapan Nandi',
    '.plate.groom .pl-par:nth-of-type(3)': '<span>Mother</span> Mrs. Soma Nandi (Lila)',
    '.plate.groom .pl-pin': '31/E Green Avenue, Santoshpur, Kolkata – 700 075',
    '.pose-hint': 'Tap photo to change',
    '.plate.bride .pl-role': 'Bride',
    '.plate.bride .pl-name': 'Riya (Rai)',
    '.plate.bride .pl-par:nth-of-type(2)': '<span>Father</span> Dr. Dilip Kumar Ghosh',
    '.plate.bride .pl-par:nth-of-type(3)': '<span>Mother</span> Mrs. Sujata Ghosh',
    '.plate.bride .pl-pin': 'Manindra Bhavan, Karjana, Katwa Road, Purba Bardhaman – 713 102',
    '#bodhu .head h2': 'Bodhuboron',
    '#bodhu .head .sub': 'Part the betel leaves to welcome the new bride',
    '.reveal-text h3': 'Welcoming the Bride',
    '.reveal-text p:not(.when)': 'With sindoor-kissed parting and alta-painted feet, the new bride steps into her new home amidst shankha and uludhwani. Come shower your warmest blessings on the newlyweds.',
    '.reveal-text .when': 'Bodhuboron &amp; Reception · 1st February, 2027 · Monday',
    '.leaf-hint': 'Slide the leaves apart',
    '#cdTitle': 'Counting down to the Reception Ceremony',
    '#letter .head h2': 'The Letter',
    '#letter .head .sub': 'An invitation letter from College Street post',
    '.env-hint': 'Tap the seal to open',
    '.p-top': '|| Om Shree Shree Prajapataya Namah ||',
    '.paper .pl:nth-of-type(2)': 'Dearly Beloved,',
    '.paper .pl:nth-of-type(3)': 'Mr. Tapan Nandi &amp; Mrs. Soma Nandi cordially request the pleasure of your gracious presence and blessings on the auspicious occasion of the Reception Ceremony of our son Krishnendu (Krishna) with Riya (Rai), daughter of Dr. Dilip Kumar Ghosh &amp; Mrs. Sujata Ghosh.',
    '.paper .pl:nth-of-type(4)': 'Following their wedding on 14th Magh 1433 (Friday, 29th January 2027), please grace the Reception on 17th Magh 1433 (Monday, 1st February 2027) with your family and bless the newlyweds.',
    '.p-sign': '<span class="lipi">With warm regards</span><b class="kal">The Nandi Family</b>',
    '#events .head h2': 'Celebrations',
    '#events .head .sub': 'Hop aboard the Kolkata tram to join our festivities',
    '.ticket[data-v="0"] .tk-stub': '<span class="lipi">First Stop</span><b class="kal">No. 001</b>',
    '.ticket[data-v="0"] .tk-body h3': 'Bhatkapor',
    '.ticket[data-v="0"] .tk-d': '1st February, 2027 · Monday',
    '.ticket[data-v="0"] .tk-t': 'Morning',
    '.ticket[data-v="0"] .tk-v': '31/E Green Avenue, Santoshpur, Kolkata – 700 075',
    '.ticket[data-v="0"] .tk-f': 'Fare: Your Warm Blessings',
    '.ticket[data-v="0"] .tk-go': 'View Route ➜',
    '.ticket[data-v="1"] .tk-stub': '<span class="lipi">Final Stop</span><b class="kal">No. 002</b>',
    '.ticket[data-v="1"] .tk-body h3': 'Reception',
    '.ticket[data-v="1"] .tk-d': '1st February, 2027 · Monday',
    '.ticket[data-v="1"] .tk-t': 'Evening',
    '.ticket[data-v="1"] .tk-v': '‘Sontospur Agragami Banquet Hall’, 36, Aravind Road, Jadavpur, Sontospur, Kolkata – 700 075 (Near Old Battala Bazar)',
    '.ticket[data-v="1"] .tk-f': 'Fare: Heartfelt Love',
    '.ticket[data-v="1"] .tk-go': 'View Route ➜',
    '#moments .head h2': 'Our Moments',
    '#moments .head .sub': 'Tap each postcard to flip &amp; read',
    '#venue .head h2': 'Venue',
    '#venue .head .sub': 'Catch a yellow taxi — we await your presence',
    '#mvGo': 'Get Directions ➜',
    '.cl-t': 'See You Soon',
    '.cl-l': 'Your gracious presence and blessings will make our celebration complete.',
    '.cl-f': 'With warm regards',
    '.cl-n': 'The Nandi Family'
  };
  const BN_CACHE = {};
  Object.keys(EN_COPY).forEach(sel => {
    const el = $(sel);
    if (el) BN_CACHE[sel] = el.innerHTML;
  });
  function setLang(lang) {
    if (lang !== 'bn' && lang !== 'en') return;
    curLang = lang;
    document.documentElement.lang = lang;
    document.title = lang === 'en'
      ? (invitee ? `Dear ${invitee} · Reception Ceremony · Krishnendu & Riya` : 'Reception Ceremony · Krishnendu & Riya')
      : (invitee ? `প্রিয় ${invitee} · শুভ বৌভাত · কৃষ্ণেন্দু ও রিয়া` : 'শুভ বৌভাত · কৃষ্ণেন্দু ও রিয়া');
    if (invitee) {
      $('#introDearLbl').textContent = lang === 'en' ? 'Dear' : 'প্রিয়';
      $('#heroDearLbl').textContent = lang === 'en' ? 'Dear' : 'প্রিয়';
    }
    Object.keys(EN_COPY).forEach(sel => {
      const el = $(sel);
      if (el) el.innerHTML = lang === 'en' ? EN_COPY[sel] : BN_CACHE[sel];
    });
    if ($('#cards').children.length) renderCards();
    if (venueIx !== -1) showVenue(venueIx, true);
    $$('.cd-lbl').forEach(el => { el.textContent = lang === 'en' ? el.dataset.en : el.dataset.bn; });
    updateCountdown();
    $$('#langSwitch button').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
    try { localStorage.setItem('kr_lang', lang); } catch {}
  }
  $$('#langSwitch button').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    setLang(b.dataset.lang);
  }));
  try {
    const saved = localStorage.getItem('kr_lang');
    if (saved === 'en') setLang('en');
  } catch {}
})();
