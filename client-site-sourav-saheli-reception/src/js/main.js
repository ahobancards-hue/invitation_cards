/* শুভ বৌভাত — সৌরভ ও সহেলী */
(() => {
  'use strict';
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const gentle = matchMedia('(prefers-reduced-motion: reduce)').matches; // calmer, never off
  const M = gentle ? 0.5 : 1;
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const IMG = '/assets/img/';
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------------- verified invitee & secret portal ---------------- */
  const verifiedMeta = $('meta[name="verified-invitee"]');
  const adminMeta = $('meta[name="admin-token"]');
  const inviteeName = verifiedMeta ? verifiedMeta.content.trim() : '';
  const adminToken = adminMeta ? adminMeta.content.trim() : '';
  const inviteBar = $('#inviteBar');

  if (inviteeName) {
    $$('.invitee-badge').forEach(badge => {
      badge.textContent = '';
      badge.append('Dear ');
      const strong = document.createElement('strong');
      strong.textContent = inviteeName;
      badge.append(strong, ', You Are Invited For');
      badge.hidden = false;
    });
    if (inviteBar) inviteBar.remove();
  } else {
    $$('.invitee-badge').forEach(b => b.remove());
    if (adminToken && inviteBar) {
      inviteBar.hidden = false;
      const makeSalt = () => {
        const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
        let out = '';
        for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
        return out;
      };
      let currentSalt = makeSalt();
      let activeShare = null;
      let reqSeq = 0;
      let debounceTimer = null;

      const inviteeInput = $('#inviteeInput');
      const urlPreview = $('#inviteUrlPreview');
      const copyBtn = $('#copyInviteBtn');
      const waBtn = $('#waShareBtn');
      const regenBtn = $('#regenCodeBtn');
      const toggleBtn = $('#toggleInviteBar');
      const barBody = $('#inviteBarBody');

      function setShareReady(url, msg) {
        activeShare = { url, msg };
        urlPreview.textContent = url;
        copyBtn.disabled = false;
        waBtn.removeAttribute('aria-disabled');
        waBtn.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
      }

      function setDefaultMainShare() {
        const url = `${location.origin}/`;
        const msg =
          `You are warmly invited to the Reception (বধূপরিচিতি ও প্রীতিভোজ) of Sourav & Saheli! ✨\n` +
          `Date: 18th February 2027 (Thursday) · 7:00 PM\n` +
          `Venue: Sakti Sangha Play Ground, Central Road, Shyamnagar\n\n` +
          `Open your invitation card:\n${url}`;
        setShareReady(url, msg);
      }

      async function generateSignedInvite() {
        const rawName = inviteeInput.value.trim();
        if (!rawName) {
          setDefaultMainShare();
          return;
        }
        const seq = ++reqSeq;
        urlPreview.textContent = 'Generating unique link…';
        copyBtn.disabled = true;
        waBtn.setAttribute('aria-disabled', 'true');
        try {
          const res = await fetch('/api/invite', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-token': adminToken
            },
            body: JSON.stringify({ name: rawName, salt: currentSalt })
          });
          if (seq !== reqSeq) return;
          const data = await res.json();
          if (!res.ok || !data.ok) {
            urlPreview.textContent = 'Unable to generate link.';
            return;
          }
          const url = `${location.origin}/${encodeURIComponent(data.slug)}/${data.code}`;
          const msg =
            `Dear ${rawName},\n` +
            `You are warmly invited to the Reception (বধূপরিচিতি ও প্রীতিভোজ) of Sourav & Saheli! ✨\n` +
            `Date: 18th February 2027 (Thursday) · 7:00 PM\n` +
            `Venue: Sakti Sangha Play Ground, Central Road, Shyamnagar\n\n` +
            `Open your personal invitation card:\n${url}`;
          setShareReady(url, msg);
        } catch (_) {
          if (seq === reqSeq) urlPreview.textContent = 'Network error. Try again.';
        }
      }

      inviteeInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        if (!inviteeInput.value.trim()) {
          reqSeq++;
          setDefaultMainShare();
          return;
        }
        debounceTimer = setTimeout(generateSignedInvite, 220);
      });
      regenBtn.addEventListener('click', () => {
        currentSalt = makeSalt();
        generateSignedInvite();
      });
      copyBtn.addEventListener('click', async () => {
        if (!activeShare) return;
        try {
          await navigator.clipboard.writeText(activeShare.msg);
        } catch (_) {
          const ta = document.createElement('textarea');
          ta.value = activeShare.msg;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        const prev = copyBtn.textContent;
        copyBtn.textContent = 'Copied! ✓';
        setTimeout(() => { copyBtn.textContent = prev; }, 1800);
      });
      toggleBtn.addEventListener('click', () => {
        const hidden = !barBody.hidden;
        barBody.hidden = hidden;
        toggleBtn.textContent = hidden ? 'Show' : 'Hide';
        toggleBtn.setAttribute('aria-expanded', String(!hidden));
      });
      setDefaultMainShare();
    } else if (inviteBar) {
      inviteBar.remove();
    }
  }

  /* ---------------- preload ---------------- */
  const lanSrc = Array.from({ length: 8 }, (_, i) => `${IMG}lan${i}.webp`);
  const shiuliSrc = Array.from({ length: 10 }, (_, i) => `${IMG}shiuli${i}.webp`);
  const flySrc = Array.from({ length: 12 }, (_, i) => `${IMG}fly${i}.webp`);
  const cache = {};
  const load = s => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(i); i.src = s; cache[s] = i; });
  const introCritical = ['moon', 'lantern-unlit', 'lantern-lit', 'floral-corner', 'banana', 'mangal-ghat', 'topor', 'mukut'].map(n => `${IMG}${n}.webp`);
  const bgPreload = ['lights', 'chandelier', 'family', 'pillar-left', 'pillar-right', 'bodhuboron', 'couple-lantern', 'story1', 'story2', 'story3', 'story4'].map(n => `${IMG}${n}.webp?v=20261208`);
  let started = false;
  const boot = () => {
    if (started) return;
    started = true;
    start();
    [...bgPreload, ...lanSrc, ...shiuliSrc].forEach(load);
  };
  Promise.race([
    Promise.all([
      ...introCritical.map(load),
      document.fonts.load('60px Kalpana'),
      document.fonts.load('20px Lipishree')
    ]),
    new Promise(r => setTimeout(r, 1800))
  ]).then(boot);

  /* ---------------- chandan-dot arcs (bridal forehead pattern) ---------------- */
  $$('.chandan .dots').forEach(g => {
    const n = 17, cx = 150, cy = 70, r = 120;
    let html = '';
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i / (n - 1)) * Math.PI;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.42;
      const size = 4.2 - Math.abs(i - (n - 1) / 2) * 0.18;
      html += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size.toFixed(2)}"/>`;
      if (i % 2 === 0) html += `<circle class="r" cx="${x.toFixed(1)}" cy="${(y + 10).toFixed(1)}" r="${(size * 0.45).toFixed(2)}"/>`;
    }
    g.innerHTML = html + `<circle class="r" cx="150" cy="${cy - r * 0.42 + 16}" r="5"/>`;
  });

  /* ---------------- night sky canvas ---------------- */
  const sky = { power: 0.3, lanterns: false, shiuli: false };
  (function skyCanvas() {
    const cv = $('#sky'), ctx = cv.getContext('2d');
    let W, H, stars = [];
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(260, (W * H) / 5200));
      stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H * 1.6, z: [0.15, 0.35, 0.6][(Math.random() * 3) | 0], r: rand(0.4, 1.5), tw: rand(0.6, 2.2), ph: rand(0, 6.28), blue: Math.random() < 0.3 }));
    };
    size(); addEventListener('resize', size);
    const shooting = [], floaters = [];
    let nextShoot = 3000, last = performance.now();
    const spawn = kind => kind === 'lan'
      ? floaters.push({ kind, img: cache[lanSrc[(Math.random() * 8) | 0]], x: rand(0, W), y: H + 40, s: rand(14, 26), vy: rand(0.18, 0.36) * M, sway: rand(6, 14), ph: rand(0, 6), a: rand(0.5, 0.85) })
      : floaters.push({ kind, img: cache[shiuliSrc[(Math.random() * 10) | 0]], x: rand(0, W), y: -30, s: rand(14, 22), vy: rand(0.5, 0.9) * M, sway: rand(14, 30), ph: rand(0, 6), r: rand(0, 6), vr: rand(-0.02, 0.02) * M });
    (function loop(t) {
      const dt = Math.min((t - last) / 16.7, 3); last = t;
      if (!document.hidden) {
        ctx.clearRect(0, 0, W, H);
        const sy = scrollY;
        for (const s of stars) {
          const y = ((s.y - sy * s.z) % (H * 1.6) + H * 1.6) % (H * 1.6);
          if (y > H) continue;
          ctx.globalAlpha = Math.min(1, (0.55 + 0.45 * Math.sin(t / 1000 * s.tw * M + s.ph)) * sky.power * (0.5 + s.z));
          ctx.fillStyle = s.blue ? '#cfe0ff' : '#fff';
          ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.283); ctx.fill();
        }
        nextShoot -= 16.7 * dt;
        if (nextShoot < 0 && sky.power > 0.6) { shooting.push({ x: rand(W * 0.2, W), y: rand(0, H * 0.4), vx: -rand(7, 11), vy: rand(2.5, 4), life: 1 }); nextShoot = rand(6000, 11000) / M; }
        for (let i = shooting.length - 1; i >= 0; i--) {
          const s = shooting[i]; s.x += s.vx * dt * M; s.y += s.vy * dt * M; s.life -= 0.012 * dt;
          const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 14, s.y - s.vy * 14);
          g.addColorStop(0, `rgba(255,255,255,${s.life})`); g.addColorStop(1, 'rgba(159,195,255,0)');
          ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 14, s.y - s.vy * 14); ctx.stroke();
          if (s.life <= 0) shooting.splice(i, 1);
        }
        if (sky.lanterns && floaters.filter(f => f.kind === 'lan').length < 1 && Math.random() < 0.008) spawn('lan');
        if (sky.shiuli && floaters.filter(f => f.kind === 'shi').length < (gentle ? 3 : 6) && Math.random() < 0.012) spawn('shi');
        for (let i = floaters.length - 1; i >= 0; i--) {
          const f = floaters[i]; f.ph += 0.012 * dt;
          const x = f.x + Math.sin(f.ph) * f.sway;
          if (f.kind === 'lan') {
            f.y -= f.vy * dt; ctx.globalAlpha = Math.max(0, f.a * Math.min(1, f.y / (H * 0.35)));
            ctx.shadowColor = 'rgba(255,170,70,.8)'; ctx.shadowBlur = 14;
            ctx.drawImage(f.img, x - f.s / 2, f.y, f.s, f.s * 1.12); ctx.shadowBlur = 0;
            if (f.y < -60) floaters.splice(i, 1);
          } else {
            f.y += f.vy * dt; f.r += f.vr * dt;
            ctx.globalAlpha = 0.9; ctx.save(); ctx.translate(x, f.y); ctx.rotate(f.r);
            ctx.drawImage(f.img, -f.s / 2, -f.s / 2, f.s, f.s); ctx.restore();
            if (f.y > H + 40) floaters.splice(i, 1);
          }
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(loop);
    })(last);
  })();

  /* ---------------- a lantern rises from any point ---------------- */
  function sendLantern(x, y, big) {
    const im = document.createElement('img');
    im.className = 'fly-lantern'; im.src = lanSrc[(Math.random() * 8) | 0]; im.alt = '';
    const w = big ? 46 : rand(28, 40);
    im.style.width = w + 'px'; im.style.left = x - w / 2 + 'px'; im.style.top = y - w * 0.6 + 'px';
    document.body.appendChild(im);
    gsap.timeline({ onComplete: () => im.remove() })
      .from(im, { scale: 0.2, opacity: 0, duration: 0.5, ease: 'back.out(2)' })
      .to(im, { y: -(y + 120), x: rand(-70, 70), scale: 0.45, duration: rand(6, 8) / M, ease: 'power1.in' }, 0.2)
      .to(im, { rotation: rand(-8, 8), duration: 1.5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.2)
      .to(im, { opacity: 0, duration: 1.6 }, '-=1.6');
  }

  /* ---------------- landing ---------------- */
  function start() {
    gsap.to('#loader', { opacity: 0, duration: 0.7, onComplete: () => $('#loader').remove() });
    gsap.timeline({ delay: 0.2 })
      .from('#intro .lights-strip', { yPercent: -100, opacity: 0, duration: 1.6, ease: 'power3.out' }, 0)
      .from('#intro .floral', { opacity: 0, scale: 0.7, transformOrigin: 'top', duration: 1.4, ease: 'power2.out', stagger: 0.1 }, 0.2)
      .from('#intro .chand', { y: -160, opacity: 0, duration: 1.6, ease: 'bounce.out', stagger: 0.15 }, 0.3)
      .from('.floor', { opacity: 0, duration: 2 }, 0.6)
      .from('.gate.left', { x: -140, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0.3)
      .from('.gate.right', { x: 140, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0.3)
      .from('.in-moon', { opacity: 0, duration: 2 }, 0.4)
      .from('.in-kicker', { opacity: 0, y: 10, duration: 0.8 }, 0.7)
      .from('#intro .chandan circle', { scale: 0, transformOrigin: 'center', opacity: 0, duration: 0.45, stagger: 0.035, ease: 'back.out(2)' }, 0.8)
      .from('.in-title', { opacity: 0, y: 30, filter: 'blur(14px)', duration: 1.3, ease: 'power3.out' }, 1)
      .from('.in-pair img', { opacity: 0, scale: 0.4, rotation: (i) => (i ? 20 : -20), duration: 0.9, ease: 'back.out(2)', stagger: 0.1 }, 1.5)
      .from('.in-names', { opacity: 0, y: 12, duration: 0.9 }, 1.6)
      .from('.lantern-btn', { opacity: 0, y: 60, scale: 0.8, duration: 1.2, ease: 'back.out(1.4)' }, 1.8)
      .from('.in-hint', { opacity: 0, duration: 0.8 }, 2.4);
  }

  const lantern = $('#lantern');
  lantern.addEventListener('click', () => {
    const invBadge = $('.in-invitee');
    if (invBadge) invBadge.remove();
    startMusic();
    lantern.style.animation = 'none';
    $('.lb-halo').style.background = 'radial-gradient(circle,rgba(255,199,102,.55),rgba(255,154,60,.15) 35%,transparent 60%)';
    gsap.timeline()
      .to('.in-hint', { opacity: 0, duration: 0.3 }, 0)
      .to('.lb-lit', { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.1)
      .to('.lb-unlit', { opacity: 0, duration: 0.9 }, 0.1)
      .to(sky, { power: 1, duration: 3, ease: 'power2.inOut' }, 0.4)
      .to(lantern, { y: () => -innerHeight * 0.9, scale: 0.35, duration: 3.4, ease: 'power1.in' }, 0.9)
      .to('.in-kicker, .in-title, .in-pair, #intro .chandan', { opacity: 0, y: -20, duration: 0.9, stagger: 0.08 }, 1.7)
      .to('#intro', { opacity: 0, duration: 1.1, ease: 'power2.inOut' }, 3)
      .add(enterSite, 3.4);
  }, { once: true });

  /* ---------------- music ---------------- */
  const audio = $('#audio'), musicBtn = $('#music');
  function startMusic() {
    audio.volume = 0;
    audio.play().then(() => { gsap.to(audio, { volume: 0.85, duration: 3 }); musicBtn.classList.add('playing'); musicBtn.setAttribute('aria-pressed', 'true'); }).catch(() => {});
  }
  musicBtn.addEventListener('click', () => {
    if (audio.paused) startMusic();
    else { audio.pause(); musicBtn.classList.remove('playing'); musicBtn.setAttribute('aria-pressed', 'false'); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.paused) { audio.pause(); audio.dataset.resume = '1'; }
    else if (!document.hidden && audio.dataset.resume) { audio.play().catch(() => {}); delete audio.dataset.resume; }
  });

  /* ---------------- enter the site ---------------- */
  function enterSite() {
    $('#intro').remove();
    document.body.classList.remove('locked'); document.body.classList.add('opened');
    $('#site').removeAttribute('aria-hidden');
    scrollTo(0, 0);
    musicBtn.hidden = false;
    gsap.from(musicBtn, { scale: 0, duration: 0.6, ease: 'back.out(2)' });
    sky.lanterns = true; sky.shiuli = true;
    // GSAP owns these transforms, so centre them with xPercent
    gsap.set(['.hero-moon', '.family', '.moon-halo', '.cc-crown'], { xPercent: -50, x: 0 });

    gsap.timeline()
      .from('#hero .lights-strip', { yPercent: -100, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0)
      .from('#hero .floral', { opacity: 0, scale: 0.7, transformOrigin: 'top', duration: 1.3, ease: 'power2.out' }, 0.2)
      .from('.hero-alp', { opacity: 0, scale: 0.6, duration: 2 }, 0.3)
      .from('.pillar.left', { x: -120, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0)
      .from('.pillar.right', { x: 120, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0)
      .from('.moon-halo', { opacity: 0, scale: 0.6, duration: 2, ease: 'power2.out' }, 0.2)
      .from('.hero-moon', { opacity: 0, y: 80, duration: 2, ease: 'power3.out' }, 0.2)
      .from('.family', { opacity: 0, y: 120, duration: 1.8, ease: 'power3.out' }, 0.5)
      .from('#hero .chandan circle', { scale: 0, transformOrigin: 'center', opacity: 0, duration: 0.4, stagger: 0.03, ease: 'back.out(2)' }, 0.6)
      .from('.hero-kicker', { opacity: 0, y: 12, duration: 0.8 }, 0.9)
      .from('.hero-title', { opacity: 0, y: 30, filter: 'blur(12px)', duration: 1.3, ease: 'power3.out' }, 1.1)
      .from('.hero-names', { opacity: 0, scale: 0.85, duration: 1, ease: 'back.out(1.6)' }, 1.6)
      .from('.hero-date', { opacity: 0, y: 10, duration: 0.8 }, 2);

    buildFireflies(); buildGallery(); buildBgLanterns();
    initScroll(); initTapLanterns();
  }

  /* 5-6 lanterns drifting up behind every section, like live sky lanterns */
  function buildBgLanterns() {
    $$('#hero, .sec').forEach(sec => {
      const box = document.createElement('div');
      box.className = 'bg-lanterns';
      sec.prepend(box);
      const n = gentle ? 5 : 6;
      for (let i = 0; i < n; i++) {
        const im = document.createElement('img');
        im.src = lanSrc[(i * 3 + sec.id.length) % 8]; im.alt = '';
        im.style.width = rand(16, 34) + 'px';
        im.style.left = rand(3, 92) + '%';
        im.style.opacity = rand(0.45, 0.9);
        box.appendChild(im);
        gsap.fromTo(im, { y: 0 }, {
          y: () => -(sec.offsetHeight + 140), duration: rand(14, 24) / M, ease: 'none', repeat: -1, delay: -rand(0, 20),
          onRepeat() { im.style.left = rand(3, 92) + '%'; }
        });
        gsap.to(im, { x: rand(-26, 26), rotation: rand(-6, 6), duration: rand(3, 5), yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
    });
  }

  /* fireflies around the window */
  function buildFireflies() {
    const box = $('.fireflies');
    for (let i = 0; i < (gentle ? 4 : 8); i++) {
      const im = document.createElement('img');
      im.src = flySrc[i % 12]; im.alt = '';
      im.style.left = rand(0, 92) + '%'; im.style.top = rand(0, 92) + '%';
      box.appendChild(im);
      const wander = () => gsap.to(im, { x: rand(-50, 50), y: rand(-40, 40), rotation: rand(-30, 30), duration: rand(3, 6) / M, ease: 'sine.inOut', onComplete: wander });
      gsap.to(im, { opacity: () => rand(0.5, 1), duration: rand(0.8, 1.6), repeat: -1, yoyo: true, delay: rand(0, 2) });
      wander();
    }
  }

  /* gilt-frame single-row gallery (4 moments) */
  const caps = [
    'ফেসবুকে প্রথম আলাপ',
    'এক কাপ চায়ের সঙ্গে প্রথম গল্প',
    'দু\'চাকার পথে, ভালোবাসার সফর',
    'কানে কাঠগোলাপ, মনে ভালোবাসা'
  ];
  function buildGallery() {
    const gallery = $('#gallery');
    const renderSet = clone => `<div class="story-set"${clone ? ' aria-hidden="true"' : ''}>` + caps.map((c, i) => `
      <figure class="story-card gold-frame" data-i="${i}"${clone ? '' : ' tabindex="0" role="button"'} aria-label="ছবি: ${c}">
        <div class="gold-inner">
          <div class="gold-photo">
            <img src="${IMG}story${i + 1}.webp" alt="${clone ? '' : c}">
            <span class="gold-sheen" aria-hidden="true"></span>
          </div>
          <figcaption class="gold-cap">
            <span class="gold-num">${bn(String(i + 1).padStart(2, '0'))}</span>
            <span class="kal gold-title">${c}</span>
          </figcaption>
        </div>
      </figure>`).join('') + '</div>';

    gallery.innerHTML = renderSet(false) + renderSet(true);
    $$('.story-card', gallery).forEach(f => {
      f.addEventListener('click', () => openLB(+f.dataset.i));
      f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLB(+f.dataset.i); } });
    });
  }

  /* ---------------- scroll scenes ---------------- */
  function initScroll() {
    gsap.to('.hero-moon', { y: 70 * M, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-text', { y: -50 * M, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.pillar', { y: -40 * M, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    $$('.head').forEach(h => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 88%' } });
      tl.from($('.head-orn', h), { opacity: 0, scaleX: 0.3, duration: 0.8, ease: 'power3.out' })
        .from($('h2', h), { opacity: 0, y: 26, filter: 'blur(10px)', duration: 1, ease: 'power3.out' }, 0.12);
      const sub = $('.sub', h); if (sub) tl.from(sub, { opacity: 0, y: 10, duration: 0.6 }, 0.5);
    });

    // crowns drop onto their cards, knot ties in between
    $$('.crown-card').forEach((c, i) => {
      gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 88%' } })
        .from(c, { y: 50 * M, opacity: 0, duration: 1, ease: 'power3.out' })
        .from($('.cc-crown', c), { y: -90, opacity: 0, rotation: i ? 12 : -12, duration: 1.1, ease: 'bounce.out' }, 0.3)
        .from($$('.cc-label, .cc-name, .cc-parents li', c), { opacity: 0, y: 12, duration: 0.6, stagger: 0.1 }, 0.5);
    });
    gsap.from('.knot img', { scale: 0.3, rotation: -25, opacity: 0, duration: 1.1, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.knot', start: 'top 88%' } });
    gsap.from('.knot span', { scale: 0, duration: 0.7, delay: 0.5, ease: 'back.out(2)', scrollTrigger: { trigger: '.knot', start: 'top 88%' } });

    // window: opens on tap or by itself shortly after it comes into view
    const win = $('#window');
    gsap.from(win, { y: 50 * M, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: win, start: 'top 88%' } });
    gsap.from('.win-bride', { x: -60, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: win, start: 'top 75%' } });
    gsap.from('.win-paan', { y: 30, rotation: 20, opacity: 0, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: win, start: 'top 70%' } });
    let auto;
    ScrollTrigger.create({ trigger: win, start: 'top 55%', once: true, onEnter: () => { auto = setTimeout(openWindow, 2400); } });
    $$('.shutter').forEach(s => s.addEventListener('click', openWindow));
    function openWindow() {
      if (win.classList.contains('open')) return;
      clearTimeout(auto);
      win.classList.add('open');
      gsap.to('#winHint', { opacity: 0, duration: 0.4 });
      gsap.from($$('.wl', win), { opacity: 0, y: 16, duration: 0.9, stagger: 0.3, delay: 0.6, ease: 'power2.out' });
    }

    // বধূবরণ দিবস
    gsap.from('.ritual', { x: -70, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.date-row', start: 'top 85%' } });
    gsap.from('.medallion', { scale: 0.5, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.medallion', start: 'top 88%' } });
    gsap.to('.md-alp', { rotation: 360, duration: 60 / M, repeat: -1, ease: 'none' });
    gsap.from('.when > *, .clock > div', { opacity: 0, y: 14, duration: 0.6, stagger: 0.08, scrollTrigger: { trigger: '.when', start: 'top 92%' } });

    // subtle hero & section parallax
    gsap.to('.hero-alp', { rotation: 24, y: 40 * M, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.pillar.left', { y: 30 * M, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.pillar.right', { y: 30 * M, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // events: 3D staggered lift
    gsap.from('.event-card', { opacity: 0, y: 44 * M, scale: 0.93, rotationX: 12, duration: 1, stagger: 0.18, ease: 'power3.out', scrollTrigger: { trigger: '.events-grid', start: 'top 86%' } });

    // golden-frame single-row autoplay loop gallery
    gsap.from('.story-carousel-wrap', {
      opacity: 0, y: 34 * M, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: '.story-carousel-wrap', start: 'top 88%' }
    });

    // venue
    gsap.from('.map-frame', { opacity: 0, y: 40, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.venue-grid', start: 'top 88%' } });
    gsap.from('.plaque', { opacity: 0, y: 40, duration: 1, delay: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.venue-grid', start: 'top 88%' } });
    ScrollTrigger.create({ trigger: '.map-frame', start: 'top bottom+=400', once: true, onEnter: () => { const f = $('#map'); f.src = f.dataset.src; } });

    // closing
    gsap.from('.city-far', { y: 60, opacity: 0, duration: 1.4, scrollTrigger: { trigger: '.closing', start: 'top 70%' } });
    gsap.from('.city-mid', { y: 80, opacity: 0, duration: 1.4, delay: 0.15, scrollTrigger: { trigger: '.closing', start: 'top 70%' } });
    gsap.from('.city-near', { y: 100, duration: 1.4, delay: 0.3, scrollTrigger: { trigger: '.closing', start: 'top 70%' } });
    gsap.timeline({ scrollTrigger: { trigger: '.closing', start: 'top 60%' } })
      .from('.cl-orn', { opacity: 0, scaleX: 0.3, duration: 0.8 })
      .from('.cl-line', { opacity: 0, y: 26, filter: 'blur(10px)', duration: 1.2 }, 0.2)
      .from('.cl-names', { opacity: 0, scale: 0.8, duration: 1, ease: 'back.out(1.6)' }, 0.7)
      .from('.cl-couple', { opacity: 0, y: 60, duration: 1.5, ease: 'power3.out' }, 0.5)
      .from('.cl-tap', { opacity: 0, duration: 0.8 }, 1.5)
      .add(releaseClosingLanterns, 0.9);
  }

  function releaseClosingLanterns() {
    const box = $('.cl-lanterns');
    for (let i = 0; i < (gentle ? 5 : 9); i++) {
      const im = document.createElement('img');
      im.src = lanSrc[i % 8]; im.alt = '';
      im.style.left = rand(4, 90) + '%'; im.style.bottom = rand(-10, 20) + '%'; im.style.width = rand(22, 44) + 'px';
      box.appendChild(im);
      gsap.fromTo(im, { y: 0, opacity: 0 }, { y: () => -innerHeight * rand(0.8, 1.3), opacity: 1, duration: rand(10, 18) / M, delay: i * 0.8, ease: 'none', repeat: -1, onRepeat() { im.style.left = rand(4, 90) + '%'; } });
      gsap.to(im, { x: rand(-30, 30), duration: rand(3, 5), yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
  }

  /* every tap anywhere on the site sends up a lantern */
  function initTapLanterns() {
    let lastTap = 0;
    $('#site').addEventListener('pointerdown', e => {
      if (e.target.closest('a, button, iframe, .frame, .shutter')) return;
      const now = performance.now(); if (now - lastTap < 180) return; lastTap = now; // no lantern floods
      sendLantern(e.clientX, e.clientY);
    });
  }

  /* ---------------- countdown ---------------- */
  const target = new Date('2027-02-18T19:00:00+05:30').getTime();
  const ck = { d: $('[data-k=d]'), h: $('[data-k=h]'), m: $('[data-k=m]'), s: $('[data-k=s]') };
  const tick = () => {
    const t = Math.max(0, target - Date.now()) / 1000;
    const v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: Math.floor(t % 60) };
    for (const k in v) { const s = bn(String(v[k]).padStart(2, '0')); if (ck[k].textContent !== s) ck[k].textContent = s; }
  };
  tick(); setInterval(tick, 1000);

  /* ---------------- lightbox ---------------- */
  const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('figcaption', lb);
  let cur = 0;
  function show(i) {
    cur = (i + caps.length) % caps.length;
    lbImg.src = `${IMG}story${cur + 1}.webp`; lbImg.alt = caps[cur]; lbCap.textContent = caps[cur];
    gsap.fromTo('.lightbox figure', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.5)' });
  }
  function openLB(i) { lb.hidden = false; show(i); gsap.from(lb, { opacity: 0, duration: 0.3 }); $('.lb-close', lb).focus(); }
  const closeLB = () => gsap.to(lb, { opacity: 0, duration: 0.25, onComplete: () => { lb.hidden = true; lb.style.opacity = ''; } });
  $('.lb-close', lb).addEventListener('click', closeLB);
  $('.prev', lb).addEventListener('click', () => show(cur - 1));
  $('.next', lb).addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); sx = null; });
})();
