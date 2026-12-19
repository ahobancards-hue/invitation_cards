(() => {
  /* ================= EDIT THE COUPLE'S DETAILS HERE ================= */
  const C = {
    groom: { bn: 'কৌসাম্ভ', en: 'Koushambha' },
    bride: { bn: 'অদ্রিজা', en: 'Adrija' },
    groomParents: { bn: 'শ্রী সুব্রত বসু ও শ্রীমতী মিতা বসুর', en: 'Mr. Subrata Basu & Mrs. Mita Basu' }, // bn ends in -র / -এর
    brideParents: { bn: 'শ্রী অমিতাভ সেন ও শ্রীমতী রুমা সেনের', en: 'Mr. Amitabha Sen & Mrs. Ruma Sen' },
    families: { bn: 'সেন ও বসু পরিবার', en: 'The Sen & Basu families' },
    city: { bn: 'কলকাতা', en: 'Kolkata' },
    wedding: '2027-02-18T19:00:00+05:30',            // countdown target
    bengaliDate: '৫ ফাল্গুন ১৪৩৩',                    // shortcut: placeholder, confirm from the family's panjika
    events: [
      { id: 'aiburobhat', start: '2027-02-16T13:00:00+05:30', end: '2027-02-16T16:00:00+05:30',
        venue: { bn: 'কনের বাড়ি, বেহালা', en: "Bride's home, Behala" }, address: 'Behala, Kolkata, West Bengal' },
      { id: 'haldi', start: '2027-02-17T09:00:00+05:30', end: '2027-02-17T12:00:00+05:30',
        venue: { bn: 'কনের বাড়ি, বেহালা', en: "Bride's home, Behala" }, address: 'Behala, Kolkata, West Bengal' },
      { id: 'mehendi', start: '2027-02-17T18:00:00+05:30', end: '2027-02-17T21:00:00+05:30',
        venue: { bn: 'কনের বাড়ি, বেহালা', en: "Bride's home, Behala" }, address: 'Behala, Kolkata, West Bengal' },
      { id: 'bibaho', start: '2027-02-18T19:00:00+05:30', end: '2027-02-18T23:30:00+05:30',
        venue: { bn: 'শুভম ব্যাঙ্কোয়েট, বেহালা', en: 'Shubham Banquet, Behala' }, address: 'Diamond Harbour Road, Behala, Kolkata' },
      { id: 'reception', start: '2027-02-20T19:30:00+05:30', end: '2027-02-20T23:00:00+05:30',
        venue: { bn: 'বসু বাড়ি, সল্টলেক', en: 'Basu residence, Salt Lake' }, address: 'Salt Lake, Kolkata, West Bengal' },
    ],
    // shortcut: illustrations stand in until the couple's real photos arrive; swap the paths
    photos: ['img/malabadal.webp', 'img/tattwa.webp', 'img/postbox.webp'],
    // poses with a looping clip in vid/<name>.mp4 + .webp poster, and its size (both printed by tools/vid.py)
    videos: { peek: [720, 340], run: [720, 442], ledge: [720, 622], watch: [720, 508], haldi: [720, 442], aiburobhat: [720, 486],
      mehendi: [720, 442], 'drishti-1': [720, 506], rock: [720, 496], reception: [720, 480], frame: [720, 502], namaskar: [720, 562], wave: [720, 476] },
  };
  /* ================================================================== */

  const T = {
    bn: {
      kicker: 'একটা নিমন্ত্রণ আছে', hint: 'সিলটা ছুঁয়ে খুলুন', getting: 'আমরা বিয়ে করছি!',
      only: 'আর মাত্র', days: 'দিন', hours: 'ঘণ্টা', mins: 'মিনিট', secs: 'সেকেন্ড', toGo: 'শুভদিনের অপেক্ষায়',
      whenWhere: 'কবে, কোথায়', whenSub: 'আমাদের সব অনুষ্ঠান',
      map: 'ম্যাপ দেখুন', cal: 'ক্যালেন্ডারে রাখুন', tapHaldi: 'ছুঁয়ে হলুদ ছড়ান',
      aiburobhat: ['আইবুড়োভাত', 'অবিবাহিত জীবনের শেষ ভুরিভোজ'],
      haldi: ['গায়ে হলুদ', 'হলুদ, হাসি আর আশীর্বাদ'],
      mehendi: ['মেহেন্দি', 'হাতের মেহেন্দিতে লুকোনো নাম'],
      bibaho: ['শুভ বিবাহ', 'শুভদৃষ্টি, মালাবদল, সাত পাক'],
      reception: ['বৌভাত ও প্রীতিভোজ', 'নতুন জীবনের প্রথম উৎসব'],
      story: 'আমাদের গল্প',
      storyText: 'কলেজ স্ট্রিটের এক পুরনো বইয়ের দোকানে প্রথম দেখা। তারপর অগুনতি ভাঁড়ের চা, বিকেলের আড্ডা আর হাজারটা খুনসুটি। এবার সেই গল্পের নতুন অধ্যায়।',
      moments: 'কিছু মুহূর্ত', bless: 'আপনাদের আশীর্বাদই আমাদের পাথেয়', seeYou: 'দেখা হবে!', withLove: 'ভালোবাসা সহ',
      pj: 'প্রজাপতয়ে নমঃ', daughter: 'কন্যা', son: 'পুত্র', weds: 'শুভ পরিণয়ে আবদ্ধ হবেন',
      msg: 'এই শুভ দিনে আপনার সপরিবার উপস্থিতি ও আশীর্বাদ একান্ত কাম্য।', and: 'ও',
    },
    en: {
      kicker: "You're invited", hint: 'Tap the seal to open', getting: "We're getting married!",
      only: 'Only', days: 'Days', hours: 'Hours', mins: 'Minutes', secs: 'Seconds', toGo: 'to go until the big day',
      whenWhere: 'When & Where', whenSub: 'All our celebrations',
      map: 'View map', cal: 'Add to calendar', tapHaldi: 'Tap to sprinkle haldi',
      aiburobhat: ['Aiburobhat', 'The last grand feast of single life'],
      haldi: ['Gaye Holud', 'Turmeric, laughter and blessings'],
      mehendi: ['Mehendi', 'A name hidden in her mehendi'],
      bibaho: ['The Wedding', 'Shubho Drishti, Mala Badal, Saat Paak'],
      reception: ['Bou Bhaat & Reception', 'The first celebration of a new life'],
      story: 'Our story',
      storyText: 'We first met in an old bookshop on College Street. Countless cups of bhaar tea, long evening addas and a thousand little teasings later, our story begins its next chapter.',
      moments: 'A few moments', bless: 'Your blessings mean the world to us', seeYou: 'See you there!', withLove: 'With love',
      pj: 'Prajapataye Namah', daughter: 'daughter of', son: 'son of', weds: 'will be united in marriage',
      msg: 'We request the pleasure of your company, with your family, to bless the couple.', and: '&',
    },
  };

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const fmt = (l, iso, o) => new Intl.DateTimeFormat(l === 'bn' ? 'bn-IN' : 'en-IN', { timeZone: 'Asia/Kolkata', ...o }).format(new Date(iso));
  const DAY = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const bnDigits = s => String(s).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  // Bengali clock words instead of AM/PM: সকাল ৯টা, সন্ধ্যা ৭টা ৩০
  const bnTime = iso => {
    const [h, m] = fmt('en', iso, { hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).split(':').map(Number);
    const part = h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
    return `${part} ${bnDigits(h % 12 || 12)}টা${m ? ' ' + bnDigits(m) : ''}`;
  };

  // text that is built from the details above
  for (const l of ['bn', 'en']) {
    const t = T[l], en = l === 'en';
    t.names = `${C.groom[l]} <i class="amp">${t.and}</i> ${C.bride[l]}`;
    t.dateLong = `${fmt(l, C.wedding, DAY)} · ${C.city[l]}`;
    t.dateBn = C.bengaliDate;
    t.families = C.families[l];
    t.letter = `<p class="pj">${t.pj}</p><div class="orn"></div>` +
      `<p class="who">${en ? t.son + ' ' : ''}${C.groomParents[l]}${en ? '' : ' ' + t.son}</p><p class="nm">${C.groom[l]}</p>` +
      `<p class="mid">${t.and}</p>` +
      `<p class="who">${en ? t.daughter + ' ' : ''}${C.brideParents[l]}${en ? '' : ' ' + t.daughter}</p><p class="nm">${C.bride[l]}</p>` +
      `<p class="mid">${t.weds}</p><div class="orn"></div><p class="msg">${t.msg}</p>`;
    C.events.forEach((e, i) => {
      [t[`ev${i}t`], t[`ev${i}d`]] = t[e.id];
      t[`ev${i}w`] = `${fmt(l, e.start, DAY)}<br>${l === 'bn' ? bnTime(e.start) : fmt(l, e.start, { hour: 'numeric', minute: '2-digit' })}`;
      t[`ev${i}v`] = e.venue[l];
    });
  }

  // event cards
  const utc = iso => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
  $('#evList').innerHTML = C.events.map((e, i) => {
    const side = i % 2 ? 'right' : 'left', pic = e.id === 'bibaho' ? 'drishti-1' : e.id;
    const art = e.id === 'haldi'
      ? `<button class="art haldi" type="button" aria-label="${T.en.tapHaldi}"><img class="sway fade-b" src="vid/haldi.webp" alt="Gaye Holud: the bride putting turmeric on the groom" width="496" height="323" loading="lazy"></button>`
      : `<div class="art"><img class="sway${e.id === 'aiburobhat' || e.id === 'bibaho' ? '' : ' fade-b'}" src="vid/${pic}.webp" alt="${T.en[e.id][0]}" loading="lazy"></div>`;
    const tap = e.id === 'haldi' ? 'tapHaldi' : '';
    const cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      `&text=${encodeURIComponent(`${T.en[e.id][0]} · ${C.groom.en} & ${C.bride.en}`)}` +
      `&dates=${utc(e.start)}/${utc(e.end)}&ctz=Asia/Kolkata&location=${encodeURIComponent(`${e.venue.en}, ${e.address}`)}`;
    const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.venue.en}, ${e.address}`)}`;
    return `<article class="ev">
      <div class="rv" data-a="${side}">${art}</div>
      <h3 class="ev-t rv" data-a="up" data-k="ev${i}t"></h3>
      <p class="ev-d rv" data-a="up" data-k="ev${i}d"></p>
      <p class="ev-w rv" data-a="up" data-k="ev${i}w"></p>
      <p class="ev-v rv" data-a="up" data-k="ev${i}v"></p>
      ${tap ? `<p class="ev-tap rv" data-a="up" data-k="${tap}"></p>` : ''}
      <div class="btns rv" data-a="up"><a class="btn" href="${map}" target="_blank" rel="noopener" data-k="map"></a><a class="btn" href="${cal}" target="_blank" rel="noopener" data-k="cal"></a></div>
    </article>`;
  }).join('');

  $('#pols').innerHTML = C.photos.map(src =>
    `<figure class="pol"><div class="pol-photo"><img src="${src}" alt="" loading="lazy"></div><img class="pol-frame" src="img/polaroid.webp" alt="" width="213" height="295" loading="lazy"></figure>`).join('');

  /* ---------- character motion: listed poses become looping clips that play only while on screen ---------- */
  const clips = [];
  const fetchClip = v => v.job ||= fetch(v.dataset.src).then(r => { if (!r.ok) throw r.status; return r.blob(); })
    .then(b => { v.src ||= URL.createObjectURL(b); }, () => { v.src ||= v.dataset.src; });
  const vio = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    v.on = isIntersecting;
    if (isIntersecting && !v.poster) v.poster = v.dataset.poster;
    if (!isIntersecting) return v.pause();
    if (!v.job && !v.src) v.src = v.dataset.src; // reached before its turn in the queue: stream it now
    (v.job || Promise.resolve()).then(() => v.on && v.play().catch(() => {}));
  }), { rootMargin: '30% 0px' });
  const next = () => { const v = clips.find(c => !c.job && !c.src); if (v) fetchClip(v).then(next); };
  addEventListener('load', next);
  $$('img').forEach(img => {
    const n = (img.getAttribute('src').match(/^vid\/([\w-]+)\.webp$/) || [])[1], wh = C.videos[n];
    if (!wh) return;
    const v = document.createElement('video');
    v.className = img.className.replace(/\b(sway|bob|float|breathe)\b/g, '').trim() + ' vid';
    v.setAttribute('width', wh[0]); v.setAttribute('height', wh[1]);
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('loop', '');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' });
    Object.assign(v.dataset, { src: `vid/${n}.mp4`, poster: img.getAttribute('src'), a: img.dataset.a || '' });
    if (img.alt) { v.setAttribute('role', 'img'); v.setAttribute('aria-label', img.alt); }
    const wrap = img.parentNode.closest('.rv, .hv');
    if (wrap && !wrap.matches('section, .card')) {
      v.classList.add(wrap.classList.contains('hv') ? 'hv' : 'rv'); v.dataset.a = wrap.dataset.a;
      wrap.classList.remove('rv', 'hv'); wrap.removeAttribute('data-a');
    }
    img.parentNode.classList.remove('sway');
    img.replaceWith(v);
    clips.push(v);
    vio.observe(v);
  });

  /* ---------- language ---------- */
  let lang = localStorage.getItem('lang') === 'en' ? 'en' : 'bn';
  const setLang = l => {
    lang = l;
    root.lang = l; root.classList.toggle('en', l === 'en'); root.classList.toggle('bn', l === 'bn');
    $$('[data-k]').forEach(el => { el.innerHTML = T[l][el.dataset.k]; });
    localStorage.setItem('lang', l);
    tick();
  };
  $('#lang').addEventListener('click', () => setLang(lang === 'bn' ? 'en' : 'bn'));

  /* ---------- countdown ---------- */
  const target = new Date(C.wedding).getTime();
  function tick() {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    ['d', 'h', 'm', 's'].forEach((k, i) => {
      const n = String(v[i]).padStart(2, '0');
      $('#cd-' + k).textContent = lang === 'bn' ? bnDigits(n) : n;
    });
  }
  setLang(lang);
  setInterval(tick, 1000);

  /* ---------- opener ---------- */
  const opener = $('#opener'), env = $('#env');
  const show = () => opener.classList.remove('wait');
  Promise.all($$('img', opener).map(i => i.decode().catch(() => {}))).then(show);
  setTimeout(show, 2500);

  /* ---------- music ---------- */
  const music = $('#music'), mbtn = $('#mbtn');
  const setMusic = on => { (on ? music.play() : Promise.resolve(music.pause())).catch(() => {}); };
  music.addEventListener('play', () => mbtn.classList.add('on'));
  music.addEventListener('pause', () => mbtn.classList.remove('on'));
  mbtn.addEventListener('click', () => { mbtn.dataset.off = music.paused ? '' : 1; setMusic(music.paused); });
  // pause while the guest is in another app/tab, resume when they come back (unless they turned it off)
  document.addEventListener('visibilitychange', () => document.hidden ? music.pause() : env.classList.contains('open') && !mbtn.dataset.off && setMusic(true));

  $('#seal').addEventListener('click', () => {
    if (env.classList.contains('open')) return;
    setMusic(true);
    env.classList.add('open');
    opener.classList.add('opening');
    const burst = $('#burst');
    for (let i = 0; i < 14; i++) {
      const p = new Image(), a = (i / 14) * Math.PI * 2, r = 90 + Math.random() * 90;
      p.src = `img/${['petal-marigold', 'petal-rose', 'bud'][i % 3]}.webp`;
      p.style.cssText = `--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r - 40}px;--r:${Math.random() * 360}deg`;
      burst.append(p);
    }
    setTimeout(() => {
      opener.classList.add('gone');
      document.body.classList.remove('locked');
      scrollTo(0, 0);
      $('#hero').classList.add('in');
    }, 2300);
    setTimeout(() => opener.remove(), 3300);
  });

  /* ---------- reveal on scroll (staggered inside each block) ---------- */
  $$('section, .ev').forEach(s => $$(':scope > .rv, :scope > * > .rv', s).forEach((el, i) => el.style.setProperty('--d', `${Math.min(i, 5) * 0.15}s`)));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv, #road').forEach(el => io.observe(el));

  /* ---------- the alpana line draws itself as you scroll ---------- */
  const lines = $$('.divider');
  let queued = false;
  const draw = () => {
    queued = false;
    const vh = innerHeight;
    for (const l of lines) {
      const top = l.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.75)));
      l.style.setProperty('--p', (1 - p).toFixed(3));
    }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener('resize', draw);
  draw();

  /* ---------- haldi: tap to sprinkle turmeric ---------- */
  const haldi = $('.haldi');
  haldi.addEventListener('click', () => {
    for (let i = 0; i < 22; i++) {
      const d = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2.6, r = 40 + Math.random() * 110;
      d.className = 'dust';
      d.style.cssText = `left:60%;top:68%;--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;width:${4 + Math.random() * 8}px;height:${4 + Math.random() * 8}px`;
      haldi.append(d);
      setTimeout(() => d.remove(), 1200);
    }
  });

  /* ---------- no zoom, no right-click / inspect shortcuts (a deterrent only: browser menus still work) ---------- */
  const stop = e => e.preventDefault();
  ['gesturestart', 'gesturechange', 'contextmenu', 'dragstart'].forEach(t => document.addEventListener(t, stop)); // gesture*: iOS Safari ignores user-scalable=no
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (k === 'f12' || (mod && ['+', '=', '-', '0', 'u', 's'].includes(k)) || (mod && (e.shiftKey || e.altKey) && ['i', 'j', 'c'].includes(k))) e.preventDefault();
  });

  // quietly load the rest once the page is up
  addEventListener('load', () => $$('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }));
})();
