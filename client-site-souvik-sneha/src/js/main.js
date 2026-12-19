(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = RM ? 0.6 : 1;
  const bn = v => String(v).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const fmtNum = (v, lang) => lang === 'bn' ? bn(v) : String(v);
  document.documentElement.classList.add('js');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* ---------- verify signed guest token (?guest=Name-code) ---------- */
  const SECRET = 'souvik-sneha-2027-kantha-v1';
  function signGuest(name) {
    const s = `${SECRET}|wedding|${name.toLowerCase()}`;
    let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193);
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
    }
    return ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36)).slice(0, 7);
  }

  let GUEST = '';
  const rawGuest = new URLSearchParams(location.search).get('guest');
  if (rawGuest !== null) {
    const trimmed = rawGuest.trim();
    const dash = trimmed.lastIndexOf('-');
    const namePart = dash > 0 ? trimmed.slice(0, dash).replace(/_/g, ' ').trim() : '';
    const codePart = dash > 0 ? trimmed.slice(dash + 1).trim() : '';
    if (!namePart || !codePart || signGuest(namePart) !== codePart) {
      document.title = '404 — Invitation Not Found';
      document.body.className = '';
      document.body.innerHTML = `<div class="not-found"><div class="not-found-box"><h1>404</h1><p>এই নিমন্ত্রণ লিংকটি সঠিক নয় অথবা পরিবর্তিত হয়েছে।<br><small>Invalid or tampered invitation link.</small></p></div></div>`;
      return;
    }
    GUEST = namePart;
  }

  /* ---------- calligraphy image per language ---------- */
  const CALLIG = {
    bn: 'assets/title-shubho-bibaho.webp',
    en: 'assets/eng-wedding.webp'
  };

  /* ---------- bilingual dictionary (BN default / EN) ---------- */
  const DICT = {
    bn: {
      pageTitle: 'স্নেহা ও সৌভিক — শুভ বিবাহের নিমন্ত্রণ পত্র',
      bsTitle: 'নিমন্ত্রণ পত্র',
      bundleInner: 'স্নেহা<small>ও</small>সৌভিক',
      bsNames: 'স্নেহা <i>ও</i> সৌভিক',
      bsHint: 'গিঁট খুলতে পুঁটলিতে ছুঁয়ে দিন',
      mantra: '॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥',
      heroNames: '<span>স্নেহা</span><i>ও</i><span>সৌভিক</span>',
      heroDate: '২২ ফেব্রুয়ারি ২০২৭',
      heroTime: 'সোমবার · সন্ধ্যা ৫:৩২ থেকে',
      scrollCue: 'সুতো ধরে নিচে নামুন',
      famEyebrow: 'দুই পরিবারের মিলন',
      famTitle: 'পাত্রী ও পাত্র',
      brideRole: 'পাত্রী',
      brideName: 'স্নেহা দে',
      brideFather: 'শ্রী রবীন দে',
      brideMother: 'শ্রীমতী সোমা দে',
      groomRole: 'পাত্র',
      groomName: 'সৌভিক দেববর্মণ',
      groomFather: 'শ্রী অনুপ দেববর্মণ',
      groomMother: 'শ্রীমতী প্রতিমা দেববর্মণ',
      fatherLbl: 'পিতা',
      motherLbl: 'মাতা',
      letterEyebrow: 'সবিনয় নিবেদন',
      letterTitle: 'আন্তরিক আমন্ত্রণ',
      letterGreeting: 'মহাশয় / মহাশয়া,',
      letterP1: 'প্রজাপতি ঋষির আহ্বানে আলোকের সাথে বেজে উঠবে শঙ্খ, ছড়িয়ে পড়বে উলুধ্বনি, সানাইয়ের সাথে মিলনের সুরে উচ্চারিত হবে “যদিদং হৃদয়ং মমঃ তদিদং হৃদয়ং তবঃ”। এরই মধ্যে আগামী <span class="hl">৯ই ফাল্গুন, ১৪৩৩ (ইং ২২শে ফেব্রুয়ারী, ২০২৭), সোমবার</span> আমাদের কনিষ্ঠা কন্যা কল্যাণীয়া <span class="hl">স্নেহা</span>-র সহিত দত্তপুকুর নিবাসী <span class="hl">শ্রী অনুপ দেববর্মণ ও শ্রীমতী প্রতিমা দেববর্মণের</span> কনিষ্ঠ পুত্র কল্যাণীয় <span class="hl">সৌভিক</span>-এর শুভ পরিণয় সুসম্পন্ন হইবে।',
      letterP2: 'এতদুপলক্ষে উক্ত সন্ধ্যায় <span class="hl">“শুভম প্লাজা” (১০০/২, বি.টি. রোড, কলিকাতা-৭০০০৯০)</span>-এ আয়োজিত বিবাহবাসর ও প্রীতিভোজ অনুষ্ঠানে আপনি / আপনারা উপস্থিত থাকিয়া নবদম্পতিকে আশীর্বাদ করিয়া বাধিত করিবেন।',
      letterP3: 'আপনাদের সস্নেহ উপস্থিতি, শুভেচ্ছা ও আশীর্বাদ আমাদের এই আনন্দোৎসবকে পরিপূর্ণ করিয়া তুলিবে।',
      letterApology: 'পত্রদ্বারা নিমন্ত্রণের ত্রুটি মার্জনীয়।',
      letterSign: 'বিনীত,<br><span class="hl">শ্রী রবীন দে</span><br><small>ও</small><br><span class="hl">শ্রীমতী সোমা দে</span>',
      photoCap: 'শুভদৃষ্টির অপেক্ষায়',
      dateEyebrow: 'বিবাহের তারিখ',
      dateTitle: 'শুভ দিনটি',
      calJanMonth: 'ফেব্রুয়ারি <span>২০২৭</span>',
      calJanLagna: 'শুভ বিবাহ · সন্ধ্যা ৫:৩২ থেকে রাত্রি ১০:২৬',
      countdownCap: 'আর মাত্র',
      unitDays: 'দিন',
      unitHours: 'ঘণ্টা',
      unitMins: 'মিনিট',
      unitSecs: 'সেকেন্ড',
      evEyebrow: 'অনুষ্ঠানের সময়সূচি',
      evTitle: 'শুভ বিবাহ',
      num4: '১',
      mainBadge: 'মূল অনুষ্ঠান',
      ev4Title: 'শুভ বিবাহ',
      ev4Date: '২২ ফেব্রুয়ারি',
      ev4Time: 'সন্ধ্যা ৫:৩২ থেকে রাত্রি ১০:২৬',
      ev4Venue: 'শুভম প্লাজা, ১০০/২, বি.টি. রোড, কলকাতা-৭০০০৯০',
      venueEyebrow: 'ঠিকানা',
      venueTitle: 'বিবাহের স্থান',
      sVenueName: 'শুভম প্লাজা',
      sVenueAddr: '১০০/২, বি.টি. রোড, কলকাতা-৭০০০৯০ · বাসস্টপ: এন. আই. এল. ডি হসপিটাল পেট্রোল পাম্প',
      sVenuePhones: '৯৮৩০৩৯০৮৮৪ / ৮৩৩৬৮৬২১৫১ / ৭৯৮০৩৫৪৭০৭',
      contactLbl: 'যোগাযোগ:',
      mapBtn: 'ম্যাপে পথ দেখুন',
      callBtn: 'ফোন করুন',
      mapTag: 'পথ দেখতে ছুঁয়ে দিন ↗',
      closeEyebrow: 'শেষের মিষ্টি কথাটি',
      closeQuote: '“দুটি মনের এক বন্ধনে, দুটি পরিবারের এক মিলনে, শুরু হোক ভালোবাসার এক নতুন গল্প।”',
      closeSign: 'আপনাদের অপেক্ষায়,<span>দে পরিবার</span>',
      footerDate: '॥ শুভ বিবাহ ॥ &nbsp;২২ · ০২ · ২০২৭',
      musicOn: 'গান বন্ধ করুন',
      musicOff: 'গান চালু করুন',
      weekdays: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি']
    },
    en: {
      pageTitle: 'Sneha & Souvik — Shubho Bibaho Invitation',
      bsTitle: 'Invitation Card',
      bundleInner: 'Sneha<small>&amp;</small>Souvik',
      bsNames: 'Sneha <i>&amp;</i> Souvik',
      bsHint: 'Tap the bundle to untie',
      mantra: '॥ Shree Shree Prajapataye Namah ॥',
      heroNames: '<span>Sneha</span><i>&amp;</i><span>Souvik</span>',
      heroDate: '22 February 2027',
      heroTime: 'Monday · 5:32 PM onwards',
      scrollCue: 'Follow the thread',
      famEyebrow: 'Union of Two Families',
      famTitle: 'Bride & Groom',
      brideRole: 'The Bride',
      brideName: 'Sneha Dey',
      brideFather: 'Mr. Rabin Dey',
      brideMother: 'Mrs. Soma Dey',
      groomRole: 'The Groom',
      groomName: 'Souvik Debbarman',
      groomFather: 'Mr. Anup Debbarman',
      groomMother: 'Mrs. Pratima Debbarman',
      fatherLbl: 'Father',
      motherLbl: 'Mother',
      letterEyebrow: 'Cordial Invitation',
      letterTitle: 'Heartfelt Invite',
      letterGreeting: 'Dear Sir / Madam,',
      letterP1: 'With the blessings of the Almighty, <span class="hl">Mr. Rabin Dey and Mrs. Soma Dey</span> cordially request the pleasure of your gracious presence and blessings on the auspicious occasion of the Marriage Ceremony of our younger daughter <span class="hl">Sneha</span> with <span class="hl">Souvik</span> (Son of <span class="hl">Mr. Anup Debbarman and Mrs. Pratima Debbarman</span>) on <span class="hl">Monday, 22nd February, 2027</span>.',
      letterP2: 'The wedding ceremony and reception will be held at <span class="hl">Subham Plaza, 100/2, B.T. Road, Kolkata-700090</span> (Bus Route: From Shyambazar towards Dunlop, NILD Hospital Petrol Pump Bus Stop).',
      letterP3: 'Your warm wishes and blessings will make this evening truly memorable for our family.',
      letterApology: 'Please excuse any unintended omission in this invitation.',
      letterSign: 'Yours sincerely,<br><span class="hl">Mr. Rabin Dey</span><br><small>&amp;</small><br><span class="hl">Mrs. Soma Dey</span>',
      photoCap: 'Awaiting Shubhodrishti',
      dateEyebrow: 'Wedding Date',
      dateTitle: 'The Auspicious Day',
      calJanMonth: 'February <span>2027</span>',
      calJanLagna: 'Shubho Bibaho · 5:32 PM to 10:26 PM',
      countdownCap: 'Counting down',
      unitDays: 'Days',
      unitHours: 'Hours',
      unitMins: 'Minutes',
      unitSecs: 'Seconds',
      evEyebrow: 'Ceremony Schedule',
      evTitle: 'Shubho Bibaho',
      num4: '1',
      mainBadge: 'Main Event',
      ev4Title: 'Marriage Ceremony',
      ev4Date: '22 February',
      ev4Time: '5:32 PM to 10:26 PM',
      ev4Venue: 'Subham Plaza, 100/2, B.T. Road, Kolkata-700090',
      venueEyebrow: 'Wedding Venue',
      venueTitle: 'Where We Celebrate',
      sVenueName: 'Subham Plaza',
      sVenueAddr: '100/2, B.T. Road, Kolkata-700090 · Bus Stop: NILD Hospital Petrol Pump',
      sVenuePhones: '9830390884 / 8336862151 / 7980354707',
      contactLbl: 'Contact:',
      mapBtn: 'View on Google Maps',
      callBtn: 'Call Now',
      mapTag: 'Tap for directions ↗',
      closeEyebrow: 'A Final Note',
      closeQuote: '“Two hearts united in one sacred bond, two families woven into one story of love.”',
      closeSign: 'Awaiting your presence,<span>Dey Family</span>',
      footerDate: '॥ Shubho Bibaho ॥ &nbsp;22 · 02 · 2027',
      musicOn: 'Mute music',
      musicOff: 'Play music',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    }
  };

  let curLang = localStorage.getItem('lang') === 'en' ? 'en' : 'bn';

  /* ---------- inline <use> motifs ---------- */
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

  /* ---------- the stitch engine ---------- */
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

  /* ---------- hero sequence ---------- */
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

  /* ---------- calendar (Feb 2027) ---------- */
  function renderMonth(grid, year, monthIdx, daysCount, hitDay, lang) {
    if (!grid) return;
    grid.innerHTML = '';
    DICT[lang].weekdays.forEach(w => grid.insertAdjacentHTML('beforeend', `<span class="wd">${w}</span>`));
    const first = new Date(year, monthIdx, 1).getDay();
    for (let i = 0; i < first; i++) grid.insertAdjacentHTML('beforeend', '<span></span>');
    for (let d = 1; d <= daysCount; d++) {
      const wd = (first + d - 1) % 7;
      const hit = d === hitDay;
      grid.insertAdjacentHTML('beforeend', `<span class="d${wd === 6 ? ' sat' : ''}${hit ? ' hit' : ''}">${fmtNum(d, lang)}${hit ? '<svg viewBox="0 0 40 40" data-s="3" data-g="2" aria-hidden="true"><path class="st" d="M21 4 C34 4 38 14 37 22 C36 32 27 37 19 36 C9 35 3 27 5 17 C7 9 14 5 25 6"/><path class="st c2" d="M20 1 C35 1 41 13 40 22 C39 35 27 40 18 39 C6 38 0 28 2 16 C4 7 12 2 22 3"/></svg>' : ''}</span>`);
    }
    if (grid.closest('.cal')?.classList.contains('in')) sewAll(grid, 40);
  }

  /* ---------- countdown on thread spools ---------- */
  const wedTarget = new Date('2027-02-22T17:32:00+05:30').getTime();
  const cells = $$('#countdown b');
  let last = [];
  function tick(force = false) {
    const now = Date.now();
    const s = Math.max(0, Math.floor((wedTarget - now) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    v.forEach((n, i) => {
      if (!force && n === last[i]) return;
      cells[i].textContent = fmtNum(String(n).padStart(2, '0'), curLang);
      if (!force) {
        cells[i].classList.remove('tick'); void cells[i].offsetWidth; cells[i].classList.add('tick');
      }
    });
    last = v;
  }
  setInterval(() => tick(false), 1000);

  /* ---------- reveal + stitch on scroll ---------- */
  $$('.patch:not([hidden])').forEach((p, i) => p.style.setProperty('--i', i % 3));
  $$('.person').forEach((p, i) => p.style.setProperty('--i', i));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    setTimeout(() => sewAll(e.target, 90), 250 * T);
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  $$('.reveal, .heart-thread, .final-knot').forEach(el => io.observe(el));

  /* ---------- stitched scroll rail ---------- */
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
    const t = DICT[curLang];
    musicBtn.setAttribute('aria-label', on ? t.musicOn : t.musicOff);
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

  /* ---------- apply language ---------- */
  function setLang(lang) {
    if (!DICT[lang]) return;
    curLang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    const t = { ...DICT[lang] };
    const bsGuest = $('#bsGuest');
    if (GUEST) {
      t.letterGreeting = lang === 'bn' ? `প্রিয় ${GUEST},` : `Dear ${GUEST},`;
      if (bsGuest) {
        const safe = GUEST.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
        bsGuest.innerHTML = lang === 'bn'
          ? `প্রিয় <span class="guest-hl">${safe}</span>, আপনাকে সাদর আমন্ত্রণ জানাই`
          : `Dear <span class="guest-hl">${safe}</span>, You are cordially invited`;
        bsGuest.hidden = false;
      }
    } else if (bsGuest) {
      bsGuest.hidden = true;
    }
    document.title = t.pageTitle;

    // Update calligraphy images for active language
    const calligSrc = CALLIG[lang];
    ['#bsCallig', '#heroCallig', '#closeCallig'].forEach(sel => {
      const img = $(sel);
      if (img) img.src = calligSrc;
    });

    $$('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (t[k] !== undefined) el.textContent = t[k];
    });
    $$('[data-i18n-html]').forEach(el => {
      const k = el.dataset.i18nHtml;
      if (t[k] !== undefined) el.innerHTML = t[k];
    });
    $$('.lang-toggle button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });
    setMusic(!music.paused);
    renderMonth($('#calGridJan'), 2027, 1, 28, 22, lang);
    tick(true);
    rail();
  }

  $$('.lang-toggle button').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });
  setLang(curLang);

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
