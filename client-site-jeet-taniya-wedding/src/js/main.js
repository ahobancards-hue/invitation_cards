/* Taniya & Jeet · invitation interactions (GSAP 3 + ScrollTrigger) */
(() => {
  'use strict';
  gsap.registerPlugin(ScrollTrigger);

  // Reduced motion keeps every animation, only softer and slower.
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const K = RM ? 0.45 : 1;   // movement amplitude
  const T = RM ? 1.4 : 1;    // duration factor

  const WEDDING = new Date('2027-03-10T18:00:00+05:30').getTime();
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bn = s => String(s).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const html = document.documentElement;
  let curLang = localStorage.getItem('wedding_lang') === 'en' ? 'en' : 'bn';

  const I18N = {
    bn: {
      pageTitle: 'তানিয়া ও জিতের বিয়ের চিঠি',
      mantra: '॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥',
      dear: 'প্রিয়',
      cordiallyInvited: 'আপনাকে সাদর আমন্ত্রণ',
      sealBride: 'তা',
      sealGroom: 'জি',
      brideShort: 'তানিয়া',
      groomShort: 'জিৎ',
      andWord: 'ও',
      envHint: 'খামটি খুলতে ছুঁয়ে দিন',
      heroSub: 'সপরিবারে সাদর আমন্ত্রণ',
      eventTitle: 'শুভ বিবাহ',
      heroDate: '১০ মার্চ ২০২৭',
      scrollCue: 'নিচে নামুন',
      famEyebrow: 'দুই পরিবারের মিলন',
      famTitle: 'পাত্রী ও পাত্র',
      brideRole: 'পাত্রী',
      brideFull: 'কল্যাণীয়া তানিয়া নস্কর',
      groomRole: 'পাত্র',
      groomFull: 'কল্যাণীয় জিৎ মুখার্জি',
      fatherLbl: 'পিতা',
      motherLbl: 'মাতা',
      addrLbl: 'ঠিকানা',
      brideFather: 'শ্রী ইন্দ্রজিৎ নস্কর',
      brideMother: 'শ্রীমতী নিয়তি নস্কর',
      brideAddr: 'নবীন চন্দ্র রোড, পুরাতন বাজার, বারুইপুর, কলকাতা – ৭০০১৪৪',
      groomFather: 'শ্রী মলয় মুখার্জি',
      groomMother: 'শ্রীমতী শুক্লা মুখার্জি',
      groomAddr: 'পূর্ব সালেপুর, বারুইপুর, কলকাতা – ৭০০১৪৪',
      knotLabel: 'গাঁটছড়া',
      dateEyebrow: 'বিবাহের তারিখ',
      dateTitle: 'শুভ দিনটি',
      dateSub: 'শুভদৃষ্টির মতো, পান পাতা সরিয়ে দেখুন',
      dDay: '১০',
      dMonth: 'মার্চ ২০২৭',
      dWeek: 'বুধবার',
      dLagna: 'শুভ লগ্ন · সন্ধ্যা ৬:০০',
      revealBtn: 'ঘষতে না চাইলে? <u>এখানে স্পর্শ করুন</u>',
      cdDays: 'দিন',
      cdHours: 'ঘণ্টা',
      cdMins: 'মিনিট',
      cdSecs: 'সেকেন্ড',
      cap1: 'দুটি মন',
      cap2: 'সিঁদুরদান',
      letterEyebrow: 'সবিনয় নিবেদন',
      letterTitle: 'শুভ বিবাহের পত্র',
      letterRibbon: 'সপরিবারে সাদর আমন্ত্রণ।',
      letterBody: `<p class="body letter-sal">মহাশয় / মহাশয়া,</p>
        <p class="body letter-p">মঙ্গলশঙ্খ, উলুধ্বনি ও সানাইয়ের মধুর মূর্ছনায়, রজনীগন্ধা-গোলাপের সুবাস এবং সিঁদুর-চন্দন-দূর্বার পবিত্রতায় অগ্নিদেবতাকে সাক্ষী রেখে বৈদিক মন্ত্রোচ্চারণের মধ্য দিয়ে আগামী <span class="hl-red">২৫শে ফাল্গুন, ১৪৩৩ (ইং ১০ই মার্চ, ২০২৭) বুধবার সন্ধ্যা ৬:০০ ঘটিকায়</span> আমাদের একমাত্র কন্যা কল্যাণীয়া <span class="hl-red">‘তানিয়া নস্কর’</span>-এর সহিত পূর্ব সালেপুর, বারুইপুর, কলকাতা নিবাসী শ্রী মলয় মুখার্জি ও শ্রীমতী শুক্লা মুখার্জির সুপুত্র কল্যাণীয় <span class="hl-red">‘জিৎ মুখার্জি’</span>-র শুভ পরিণয় সুসম্পন্ন হইবে।</p>
        <p class="body letter-p">এই পবিত্র মাঙ্গলিক লগ্নে <span class="hl-red">রাজমহল</span> (২১৮ বাসস্ট্যান্ডের পাশে, শিবানী পীঠের নিকটে, বারুইপুর, কলকাতা – ৭০০১৪৪)-এ আয়োজিত শুভ বিবাহ অনুষ্ঠানে আপনার / আপনাদের সপরিবার ও সবান্ধব শুভাগমন আমাদের পরম আনন্দ ও সৌভাগ্যের কারণ হইবে। আপনাদের সস্নেহ উপস্থিতি ও আশীর্বাদ নবদম্পতির নূতন জীবনকে আলোকিত করুক, এই একান্ত কামনা।</p>
        <p class="body letter-note">পত্রদ্বারা নিমন্ত্রণের ত্রুটি মার্জনীয়।</p>
        <p class="letter-sign"><span>বিনীত / বিনীতা,</span><strong>শ্রী ইন্দ্রজিৎ নস্কর ও শ্রীমতী নিয়তি নস্কর</strong></p>`,
      schedEyebrow: 'অনুষ্ঠানের সময়সূচি',
      eventTime: 'সন্ধ্যা ৬:০০',
      venueTitle: 'বিবাহের স্থান',
      venueName: 'রাজমহল',
      venueAddr: '২১৮ বাসস্ট্যান্ডের পাশে, শিবানী পীঠের নিকটে,<br>বারুইপুর, পশ্চিমবঙ্গ, কলকাতা – ৭০০১৪৪',
      mapBtn: 'ম্যাপে পথ দেখুন',
      closeEyebrow: 'শেষের মিষ্টি কথাটি',
      closeQuote: '“দুটি মনের এক বন্ধনে, দুটি পরিবারের এক মিলনে—শুরু হোক ভালোবাসার এক নতুন গল্প।”',
      closeAwait: 'আপনাদের অপেক্ষায়,',
      familyName: 'নস্কর পরিবার',
      footerMain: '॥ শুভ বিবাহ ॥ · ১০ · ০৩ · ২০২৭'
    },
    en: {
      pageTitle: 'Taniya & Jeet · Wedding Invitation',
      mantra: '|| SHRI SHRI PRAJAPATAYE NAMAH ||',
      dear: 'Dear',
      cordiallyInvited: 'You Are Cordially Invited',
      sealBride: 'T',
      sealGroom: 'J',
      brideShort: 'Taniya',
      groomShort: 'Jeet',
      andWord: '&',
      envHint: 'Tap to open the envelope',
      heroSub: 'Cordially Invite You With Your Family',
      eventTitle: 'Subho Bibaho',
      heroDate: '10th March 2027',
      scrollCue: 'Scroll down',
      famEyebrow: 'Union of Two Families',
      famTitle: 'Bride & Groom',
      brideRole: 'The Bride',
      brideFull: 'Taniya Naskar',
      groomRole: 'The Groom',
      groomFull: 'Jeet Mukherjee',
      fatherLbl: 'Father',
      motherLbl: 'Mother',
      addrLbl: 'Address',
      brideFather: 'Mr. Indrajit Naskar',
      brideMother: 'Mrs. Neoti Naskar',
      brideAddr: 'Nabin Chandra Road, Puratan Bazar, Baruipur, Kolkata - 700144',
      groomFather: 'Mr. Malay Mukherjee',
      groomMother: 'Mrs. Sukla Mukherjee',
      groomAddr: 'Purba Salepur, Baruipur, Kolkata - 700144',
      knotLabel: 'Sacred Knot',
      dateEyebrow: 'Save The Date',
      dateTitle: 'The Auspicious Day',
      dateSub: 'Scratch the betel leaf to reveal the date',
      dDay: '10',
      dMonth: 'March 2027',
      dWeek: 'Wednesday',
      dLagna: 'Subho Lagna · 6:00 PM',
      revealBtn: 'Don\'t want to scratch? <u>Press here</u>',
      cdDays: 'Days',
      cdHours: 'Hours',
      cdMins: 'Minutes',
      cdSecs: 'Seconds',
      cap1: 'Two Hearts',
      cap2: 'Sindoor Daan',
      letterEyebrow: 'Cordial Invitation',
      letterTitle: 'Wedding Invitation',
      letterRibbon: 'Warmly Invited With Family.',
      letterBody: `<p class="body letter-sal">Dear Sir / Madam,</p>
        <p class="body letter-p">With the blessings of the Almighty and amid the sacred chants of Vedic mantras, the auspicious wedding ceremony (Subho Bibaho) of our beloved daughter <span class="hl-red">Taniya Naskar</span> with <span class="hl-red">Jeet Mukherjee</span> (son of Mr. Malay Mukherjee &amp; Mrs. Sukla Mukherjee of Purba Salepur, Baruipur, Kolkata) will be solemnized on <span class="hl-red">Wednesday, 10th March 2027 at 6:00 PM</span>.</p>
        <p class="body letter-p">We cordially invite you and your family to grace this joyous occasion at <span class="hl-red">Rajmahal</span> (Beside 218 Bus Stand, Near Sibani Pith, Baruipur, West Bengal, Kolkata - 700144) and shower your warm blessings upon the couple as they begin their new journey together.</p>
        <p class="body letter-note">Kindly excuse any inadvertent omission in this invitation.</p>
        <p class="letter-sign"><span>With warm regards,</span><strong>Mr. Indrajit Naskar &amp; Mrs. Neoti Naskar</strong></p>`,
      schedEyebrow: 'Wedding Ceremony',
      eventTime: '6:00 PM',
      venueTitle: 'The Venue',
      venueName: 'Rajmahal',
      venueAddr: 'Beside 218 Bus Stand, Near Sibani Pith,<br>Baruipur, West Bengal, Kolkata - 700144',
      mapBtn: 'Get Directions',
      closeEyebrow: 'A Final Note',
      closeQuote: '“Two hearts, one sacred bond, and two families united—may a beautiful new story of love begin.”',
      closeAwait: 'Awaiting Your Presence,',
      familyName: 'Naskar Family',
      footerMain: 'Subho Bibaho · 10 · 03 · 2027'
    }
  };

  const invitee = ($('meta[name="invitee"]') || {}).content;
  if (invitee) {
    $('#envInvitee').textContent = invitee;
    $('#envDear').hidden = false;
    $('#heroInvitee').textContent = invitee;
    $('#heroDear').hidden = false;
  }

  function applyLang(lang) {
    curLang = lang === 'en' ? 'en' : 'bn';
    localStorage.setItem('wedding_lang', curLang);
    html.lang = curLang;
    const dict = I18N[curLang];
    $$('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (dict[k] !== undefined) el.textContent = dict[k];
    });
    $$('[data-i18n-html]').forEach(el => {
      const k = el.dataset.i18nHtml;
      if (dict[k] !== undefined) el.innerHTML = dict[k];
    });
    const heroSrc = curLang === 'en' ? 'assets/hero-en.png' : 'assets/hero.png';
    const envImg = $('#envHeroImg'), heroImg = $('#heroTitleImg');
    if (envImg) envImg.src = heroSrc;
    if (heroImg) {
      heroImg.src = heroSrc;
      heroImg.alt = curLang === 'en' ? "Our Beloved Daughter's Wedding Invitation Letter" : 'আমাদের মেয়ের বিয়ের চিঠি';
    }
    $$('#langToggle button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === curLang));
    if (invitee) {
      document.title = curLang === 'en' ? `Dear ${invitee} · Taniya & Jeet` : `প্রিয় ${invitee} · তানিয়া ও জিৎ`;
    } else {
      document.title = dict.pageTitle;
    }
    if (window.__tickCountdown) window.__tickCountdown();
    ScrollTrigger.refresh();
  }
  $$('#langToggle button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));
  applyLang(curLang);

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
  let wantMusic = true;

  function fadeTo(v, secs) {
    try {
      gsap.killTweensOf(audio);
      gsap.to(audio, { volume: v, duration: secs, ease: 'sine.inOut' });
    } catch (err) { /* volume is read-only on iOS */ }
  }
  function playMusic() {
    try { audio.volume = 0.05; } catch (err) {}
    const p = audio.play();
    if (p && p.then) {
      p.then(() => {
        setMusicUI(true);
        fadeTo(VOLUME, 2.0);
      }).catch(() => setMusicUI(false));
    } else {
      setMusicUI(true);
      fadeTo(VOLUME, 2.0);
    }
  }
  function pauseMusic() {
    fadeTo(0, 0.5);
    gsap.delayedCall(0.55, () => { if (!wantMusic) audio.pause(); });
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
  // Pre-hide hero elements so they never flash behind the fading envelope
  gsap.set('.toran', { yPercent: -100, opacity: 0 });
  gsap.set('.frame', { opacity: 0, scale: 1.04 });
  gsap.set('.mantra', { opacity: 0, y: -12 });
  gsap.set('.hero-dear', { opacity: 0, y: 12 });
  gsap.set('.hero-names > *', { opacity: 0, y: 28 * K, scale: 0.92 });
  gsap.set('.hero-sub', { opacity: 0, y: 10 });
  gsap.set('.hero-date', { opacity: 0, y: 10 });
  gsap.set('.hero-prop.kalash', { xPercent: -140, rotation: -12, opacity: 0 });
  gsap.set('.hero-prop.kula', { xPercent: 140, rotation: 12, opacity: 0 });
  gsap.set('.scroll-cue', { opacity: 0, y: 12 });

  const envScreen = $('#envelope');
  const envBtn = $('#openEnv');
  const envIdle = gsap.timeline({ repeat: -1, yoyo: true })
    .to(envBtn, { y: -8 * K, rotation: -0.6 * K, duration: 2.2, ease: 'sine.inOut' });
  gsap.to('.env-seal', { scale: 1.06, duration: 0.9, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.from(['.env-top', '.env-dear:not([hidden])', envBtn, '.env-to', '.env-hint'], { opacity: 0, y: 24 * K, stagger: 0.1, duration: 0.9 * T, ease: 'power3.out' });
  gsap.from('.env-prop.l', { xPercent: -140, duration: 1.1 * T, ease: 'power3.out', delay: 0.3 });
  gsap.from('.env-prop.r', { xPercent: 140, duration: 1.1 * T, ease: 'power3.out', delay: 0.3 });

  let opened = false;
  envBtn.addEventListener('click', () => {
    if (opened) return;
    opened = true;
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
    tl.to(['.env-top', '.env-dear', '.env-to', '.env-hint', '.env-prop'], { opacity: 0, y: 12, duration: 0.4 * T })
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
  buildToran($('.toran'));
  let toranTimer;
  addEventListener('resize', () => { clearTimeout(toranTimer); toranTimer = setTimeout(() => buildToran($('.toran')), 250); });
  $$('canvas.petals').forEach(c => new Petals(c));
  gsap.set('.title-wrap', { '--reveal': 0 });

  function heroIntro() {
    const h = gsap.timeline({ defaults: { ease: 'power3.out' } });
    h.to('.toran', { yPercent: 0, opacity: 1, duration: 0.75 * T })
      .to('.frame', { opacity: 1, scale: 1, duration: 0.75 * T }, '<')
      .to('.hero-prop.kalash', { xPercent: 0, rotation: 0, opacity: 1, duration: 0.85 * T }, '<')
      .to('.hero-prop.kula', { xPercent: 0, rotation: 0, opacity: 1, duration: 0.85 * T }, '<')
      .to('.mantra', { opacity: 1, y: 0, duration: 0.5 * T }, '-=0.3');
    if (invitee) h.to('.hero-dear', { opacity: 1, y: 0, duration: 0.45 * T }, '-=0.15');
    h.to('.title-wrap', { '--reveal': 1, duration: 1.2 * T, ease: 'power1.inOut' }, '-=0.15')
      .to('.hero-names > *', { opacity: 1, y: 0, scale: 1, stagger: 0.16 * T, duration: 0.65 * T }, '-=0.35')
      .to('.hero-sub', { opacity: 1, y: 0, duration: 0.5 * T }, '-=0.2')
      .to('.hero-date', { opacity: 1, y: 0, duration: 0.55 * T }, '-=0.15')
      .to('.scroll-cue', { opacity: 1, y: 0, duration: 0.5 * T }, '-=0.15');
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
  gsap.from('.fam-card.bride', { xPercent: -28 * K, rotation: -7 * K, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: '.fam-card.bride', start: 'top 92%', end: 'top 50%', scrub: 1 } });
  gsap.from('.fam-card.groom', { xPercent: 28 * K, rotation: 7 * K, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: '.fam-card.groom', start: 'top 92%', end: 'top 50%', scrub: 1 } });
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
  const alpona = $('.alpona-bg');
  const paintAlpona = () => drawAlpona(alpona, 'rgba(255,250,236,.75)');
  paintAlpona();
  new ResizeObserver(paintAlpona).observe(alpona);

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
    x.font = `${Math.round(W * 0.085)}px 'Great Vibes', 'Segoe Script', cursive`;
    x.fillText('Scratch', cx, cy - W * 0.035);
    x.font = `${Math.round(W * 0.074)}px 'Great Vibes', 'Segoe Script', cursive`;
    x.fillText('the paan', cx, cy + W * 0.05);
    // sheen
    const sh = x.createLinearGradient(0, 0, W, H);
    sh.addColorStop(0.25, 'rgba(255,255,255,0)'); sh.addColorStop(0.42, 'rgba(255,255,255,.14)'); sh.addColorStop(0.55, 'rgba(255,255,255,0)');
    x.fillStyle = sh; x.fillRect(0, 0, W, H);
  }
  (document.fonts ? document.fonts.load('40px "Great Vibes"').catch(() => {}) : Promise.resolve()).then(paintCover);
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
      const raw = String(v[i]).padStart(2, '0');
      const t = curLang === 'en' ? raw : bn(raw);
      if (u.textContent !== t) {
        u.textContent = t;
        if (revealed) gsap.fromTo(u, { yPercent: -35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35, ease: 'power2.out' });
      }
    });
  }
  window.__tickCountdown = tick;
  tick(); setInterval(tick, 1000);

  /* ---------- letter ---------- */
  // the prints start stacked and spread apart; at rest they sit side by side, nothing hidden
  gsap.set('.polaroid', { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  gsap.fromTo('.p1', { x: '-8%', rotation: 3 }, { x: '-56%', rotation: -5 * K, ease: 'power1.out', scrollTrigger: { trigger: '.photo-fan', start: 'top 92%', end: 'top 40%', scrub: 1 } });
  gsap.fromTo('.p2', { x: '8%', y: -4, rotation: -3 }, { x: '56%', y: 8, rotation: 5 * K, ease: 'power1.out', scrollTrigger: { trigger: '.photo-fan', start: 'top 92%', end: 'top 40%', scrub: 1 } });
  $$('.letter .split').forEach(p => {
    gsap.from(splitWords(p), { opacity: 0.12, y: 14 * K, filter: 'blur(3px)', stagger: 0.05, ease: 'none', scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 58%', scrub: 1 } });
  });
  gsap.from('.letter .body:not(.split), .letter-sign', { opacity: 0, y: 18 * K, stagger: 0.12, duration: 0.8 * T, ease: 'power2.out', scrollTrigger: { trigger: '.letter-text', start: 'top 78%' } });
  gsap.from('.invite-ribbon', { clipPath: 'polygon(50% 0, 50% 0, 50% 50%, 50% 100%, 50% 100%, 50% 50%)', duration: 1 * T, ease: 'power3.inOut', scrollTrigger: { trigger: '.invite-ribbon', start: 'top 88%' } });
  gsap.to('.deco-l', { yPercent: -30 * K, ease: 'none', scrollTrigger: { trigger: '.letter', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.deco-r', { yPercent: 30 * K, ease: 'none', scrollTrigger: { trigger: '.letter', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- schedule: single centered event or horizontal scroll ---------- */
  const track = $('.track');
  const viewport = $('.sched-viewport');
  const cards = $$('.ev-card');
  if (cards.length <= 1) {
    gsap.to('.thread i', { scaleX: 1, duration: 1.2 * T, ease: 'power2.out', scrollTrigger: { trigger: '#schedule', start: 'top 72%' } });
    cards.forEach(card => {
      gsap.from(card, { y: 36 * K, scale: 0.9, opacity: 0, duration: 0.9 * T, ease: 'back.out(1.4)', scrollTrigger: { trigger: '#schedule', start: 'top 72%' } });
      const icon = $('.ev-icon > *', card);
      if (icon) gsap.from(icon, { scale: 0.6, rotation: -12 * K, duration: 0.9 * T, ease: 'back.out(2)', delay: 0.15, scrollTrigger: { trigger: '#schedule', start: 'top 72%' } });
    });
  } else {
    const dist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const pinLen = () => '+=' + Math.round(dist() * 1.35);   // a little extra scroll so the cards glide
    const hs = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '#schedule', start: 'top top', end: pinLen, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    gsap.to('.thread i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#schedule', start: 'top top', end: pinLen, scrub: 1, invalidateOnRefresh: true } });
    cards.forEach((card, i) => {
      gsap.from(card, {
        y: (i % 2 ? -50 : 50) * K, rotation: (i % 2 ? -5 : 5) * K, scale: 0.88, opacity: 0.35, ease: 'power2.out',
        scrollTrigger: { trigger: card, containerAnimation: hs, start: 'left 96%', end: 'left 55%', scrub: true }
      });
      const icon = $('.ev-icon > *', card);
      gsap.from(icon, { scale: 0.5, rotation: -20 * K, ease: 'back.out(2)', scrollTrigger: { trigger: card, containerAnimation: hs, start: 'left 85%', end: 'left 50%', scrub: true } });
    });
  }

  /* ---------- venue ---------- */
  gsap.from('.map-card', { y: 40 * K, opacity: 0, duration: 1.0 * T, ease: 'power3.out', scrollTrigger: { trigger: '.map-card', start: 'top 88%' } });
  gsap.from('.venue-info > *', { y: 30 * K, opacity: 0, stagger: 0.1, duration: 0.9 * T, ease: 'power3.out', scrollTrigger: { trigger: '.venue-info', start: 'top 82%' } });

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
