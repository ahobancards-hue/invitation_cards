/* Wedding Invitation — Silvi & Debratna · Kolkata pop-up book */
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
  const critical = ['cover', 'crest', 'kouto', 'howrah', 'taxi', 'dakshineswar', 'victoria', 'trees', 'div1-m', 'corner-a-g', 'pose0', 'pose1', 'pose2', 'pose3', 'bride-part'].map(n => `${IMG}${n}.webp`);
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

  /* ---------------- personal invitee greeting ---------------- */
  const invitee = ($('meta[name="invitee"]') || {}).content;
  if (invitee) {
    const inEl = $('#inviteeName'), inWrap = $('#introDear'), lDear = $('#letterDear');
    if (inEl && inWrap) { inEl.textContent = invitee; inWrap.hidden = false; }
    if (lDear) lDear.textContent = `Dear ${invitee},`;
    document.title = `Dear ${invitee} · Wedding Invitation · Silvi & Debratna`;
  }

  /* ================= LANDING ================= */
  let introTl;
  function startIntro() {
    gsap.to('#loader', { opacity: 0, duration: 0.6, onComplete: () => $('#loader').remove() });
    introTl = gsap.timeline({ delay: 0.15 })
      .from('#intro .bunting', { y: -60, duration: 1, ease: 'back.out(1.5)' }, 0)
      .from('.in-corner', { opacity: 0, scale: 0.4, duration: 1, stagger: 0.1, ease: 'back.out(1.6)' }, 0.1)
      .from('.in-kicker', { y: 16, opacity: 0, duration: 0.7 }, 0.3)
      .fromTo('.in-title', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.3, ease: 'power2.inOut', clearProps: 'clipPath' }, 0.45)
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
      .fromTo('.ht', { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath' }, 0.55)
      .from('.hn', { y: 24, opacity: 0, filter: 'blur(8px)', duration: 0.9 }, 1.1)
      .fromTo('.hero-text .hdiv', { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1 }, 1.3)
      .from('.hl, .hd', { y: 14, opacity: 0, stagger: 0.15, duration: 0.7 }, 1.5)
      .from('.scroll-cue', { y: 14, opacity: 0, duration: 0.7 }, 1.95)
      .from('.hero-trees', { yPercent: 60, duration: 1.2, ease: 'power2.out' }, 0.6)
      .from('#taxiWrap', { x: innerWidth, duration: 2, ease: 'power3.out' }, 1.2)
      .add(honk, 3);

    startPetalRain();
    initScroll();
    initCouple(); initReveal(); initLetter(); initTickets(); initCountdown(); initCards(); initVenue();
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

    gsap.from('.plate.bride', { x: -120, rotation: -14, opacity: 0, duration: 1.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.couple-grid', start: 'top 80%' } });
    gsap.from('.plate.groom', { x: 120, rotation: 14, opacity: 0, duration: 1.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.couple-grid', start: 'top 70%' } });
    gsap.from('.pose-stage', { scale: 0.6, opacity: 0, duration: 1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.pose-stage', start: 'top 85%' } });

    gsap.from('.reveal', { rotationX: 70, transformOrigin: '50% 100%', opacity: 0, duration: 1.2, ease: 'power3.out', transformPerspective: 1000, scrollTrigger: { trigger: '.reveal', start: 'top 85%' } });

    gsap.from('.shelf img', { y: 60, opacity: 0, stagger: 0.15, duration: 0.9, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.shelf', start: 'top 88%' } });

    // tram rolls in along the rails with the scroll
    gsap.fromTo('#tram', { xPercent: 110 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '#tramRoad', start: 'top 95%', end: 'center 55%', scrub: 0.6 } });
    gsap.from('.ticket', { y: 60, rotation: 0, opacity: 0, stagger: 0.2, duration: 0.9, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.tickets', start: 'top 85%' } });

    gsap.from('.map-fold', { rotationX: -80, transformOrigin: '50% 0', transformPerspective: 1200, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.map-fold', start: 'top 85%' } });

    // closing taxi drives off to the right as the page ends
    gsap.fromTo('#clTaxi', { x: () => -innerWidth * 0.3 }, { x: () => innerWidth * 0.9, ease: 'none', scrollTrigger: { trigger: '.closing', start: 'top 60%', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true } });
    gsap.from('.cl-text > *', { y: 30, opacity: 0, stagger: 0.15, duration: 0.9, scrollTrigger: { trigger: '.cl-text', start: 'top 80%' } });
  }

  /* ---------------- couple: tap to change pose ---------------- */
  function initCouple() {
    const stage = $('#poseStage'), pose = $('#pose');
    let i = 0;
    const next = () => {
      i = (i + 1) % 4;
      gsap.killTweensOf(pose);
      gsap.timeline()
        .to(pose, { rotationY: 90, duration: 0.22, ease: 'power2.in' })
        .add(() => { pose.src = `${IMG}pose${i}.webp`; })
        .to(pose, { rotationY: 0, duration: 0.32, ease: 'back.out(2)' });
      burst(...centre(stage), 10, 150);
    };
    stage.addEventListener('click', next);
    stage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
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

  /* ---------------- wedding countdown ---------------- */
  function initCountdown() {
    const target = new Date('2027-02-11T00:00:00+05:30').getTime();
    const dEl = $('#cdDays'), hEl = $('#cdHours'), mEl = $('#cdMins'), sEl = $('#cdSecs');
    if (!dEl) return;
    const pad = n => String(n).padStart(2, '0');
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      dEl.textContent = pad(d); hEl.textContent = pad(h); mEl.textContent = pad(m); sEl.textContent = pad(s);
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- postcards ---------------- */
  const CARDS = [
    { img: 'story0', stamp: 'spines', t: 'The Blessing', d: 'With the blessings of both families, two hearts were promised for a lifetime.', pm: 'Kolkata<br>Chapter I' },
    { img: 'story1', stamp: 'garland', t: 'Shower of Love', d: 'A shower of petals, radiant smiles, and a moment of pure joy.', pm: 'Kolkata<br>Chapter II' },
    { img: 'story2', stamp: 'paan', t: 'Playful Sparks', d: 'A little mischief, endless laughter, and the sweetest bond.', pm: 'Kolkata<br>Chapter III' },
    { img: 'story3', stamp: 'kouto', t: 'Forever Together', d: 'Hand in hand, ready to step into a lifetime of togetherness.', pm: '11 Feb 2027<br>Kolkata' }
  ];
  function initCards() {
    const box = $('#cards');
    box.innerHTML = CARDS.map(c => `
      <div class="card" role="button" tabindex="0" aria-label="${c.t} — Tap to flip">
        <div class="card-in">
          <div class="face front"><img class="art" src="${IMG}${c.img}.webp" alt="" loading="lazy"><span class="stamp"><img src="${IMG}${c.stamp}.webp" alt=""></span><p class="cap kal">${c.t}</p></div>
          <div class="face back"><div class="back-l"><h3 class="kal">${c.t}</h3><p class="lipi">${c.d}</p></div>
            <div class="back-r"><span class="postmark kal">${c.pm}</span><div class="lines"><span class="lipi">Silvi ♥ Debratna</span><i></i><i></i></div></div></div>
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
    { n: 'East side Pavilion (Nicco Park)', a: 'Wedding Venue · Kolkata', w: 'Wedding · 11th February 2027, Thursday', q: 'East Side Pavilion, Nicco Park, Kolkata', url: 'https://maps.app.goo.gl/D8G18zFwWXQDDwmr6?g_st=ic' },
    { n: 'Royal Gardens', a: 'Reception Venue · Kolkata', w: 'Reception · 13th February 2027, Saturday', q: 'Royal Gardens, Kolkata', url: 'https://maps.app.goo.gl/ByBNt94wmWxytBM1A?g_st=ic' }
  ];
  let venueIx = -1;
  function showVenue(i) {
    if (i === venueIx) return; venueIx = i;
    const v = VENUES[i];
    $('#mvName').textContent = v.n; $('#mvAddr').textContent = v.a; $('#mvWhen').textContent = v.w;
    $('#mvGo').href = v.url;
    $('#map').src = 'https://maps.google.com/maps?q=' + encodeURIComponent(v.q) + '&z=15&output=embed';
    $$('.mf-tab').forEach(b => b.classList.toggle('on', +b.dataset.v === i));
    gsap.fromTo('.mf-info > *', { y: 12, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.07, duration: 0.45 });
    const map = $('.mf-map');
    gsap.fromTo('#mfTaxi', { x: map.clientWidth + 120 }, { x: map.clientWidth / 2 - 55, duration: 1.8, ease: 'power2.out' });
  }
  function initVenue() {
    $$('.mf-tab').forEach(b => b.addEventListener('click', () => showVenue(+b.dataset.v)));
    ScrollTrigger.create({ trigger: '#venue', start: 'top 85%', once: true, onEnter: () => venueIx === -1 && showVenue(0) });
  }
})();
