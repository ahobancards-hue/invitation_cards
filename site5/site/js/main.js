(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* music (optional file) and envelope sound share one button */
  const bgm = $('#bgm'), video = $('#envVideo'), sound = $('#sound');
  let wantSound = true, opened = false, hasMusic = true;
  bgm.addEventListener('error', () => { hasMusic = false; sound.hidden = true; });
  if (bgm.error) hasMusic = false;
  const playMusic = () => { if (hasMusic && wantSound) bgm.play().catch(() => {}); };
  sound.addEventListener('click', () => {
    wantSound = !wantSound;
    sound.setAttribute('aria-pressed', wantSound);
    video.muted = !wantSound;
    wantSound ? playMusic() : bgm.pause();
  });
  document.addEventListener('visibilitychange', () => document.hidden ? bgm.pause() : opened && playMusic());

  /* cover */
  const cover = $('#cover'), line = $('#envLine'), flash = $('#flash');
  let i = 0;
  line.replaceChildren(...line.textContent.split('|').flatMap((row, r) => {
    const words = row.trim().split(' ').map(w => {
      const s = document.createElement('span'); s.textContent = w + ' '; s.style.setProperty('--i', i++);
      if (r > 1) s.className = w === '&' ? 'amp' : 'nm'; // rows after the invite line are the couple
      return s;
    });
    return r ? [document.createElement('br'), ...words] : words;
  }));

  let started = false;
  function finish() {
    if (opened) return;
    opened = true;
    flash.classList.add('on');
    setTimeout(() => {
      cover.classList.add('gone'); video.pause();
      document.body.classList.remove('locked');
      scrollTo(0, 0);
      flash.classList.remove('on');
      sound.hidden = !hasMusic;
      autoNight = setTimeout(() => setTheme('night'), 2600);
    }, 550);
  }
  $('#openBtn').addEventListener('click', () => {
    if (started) return;
    started = true;
    cover.classList.add('playing');
    playMusic();
    sound.hidden = !hasMusic;
    video.addEventListener('timeupdate', () => {
      if (video.currentTime > 1) line.classList.add('vanish');
      if (video.currentTime > 7.3) finish();
    });
    video.addEventListener('ended', finish);
    video.addEventListener('error', finish);
    video.play().catch(() => { video.muted = true; video.play().catch(finish); });
    setTimeout(finish, 11000); // safety net if the video stalls
  });

  /* hero: day / night */
  const hero = $('#hero'), theme = $('#theme');
  let autoNight;
  const setTheme = t => { hero.dataset.theme = t; theme.setAttribute('aria-pressed', t === 'night'); };
  theme.addEventListener('click', () => { clearTimeout(autoNight); setTheme(hero.dataset.theme === 'day' ? 'night' : 'day'); });
  for (let n = 0; n < 16; n++) {
    const f = document.createElement('i');
    f.style.cssText = `left:${rnd(2, 96)}%;top:${rnd(35, 92)}%;animation-delay:${-rnd(0, 7)}s;animation-duration:${rnd(5, 9)}s`;
    $('#flies').append(f);
  }

  /* parallax: transforms only, one frame per scroll */
  const bg = $('#hBg'), text = $('#hText'), cue = $('#cue'), vImg = $('#vImg');
  let queued = false;
  function parallax() {
    queued = false;
    const y = scrollY, h = hero.offsetHeight;
    if (y < h) {
      const p = y / h;
      bg.style.transform = `translate3d(0,${y * .3}px,0) scale(${1 + p * .1})`;
      text.style.transform = `translate3d(0,${-y * .22}px,0)`;
      text.style.opacity = Math.max(0, 1 - p * 1.5);
      cue.style.opacity = Math.max(0, 1 - p * 6);
    }
    const r = vImg.parentElement.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // about -1..1
      vImg.style.transform = `translate3d(0,${(k * -5).toFixed(2)}%,0) scale(1.14)`;
    }
  }
  if (!calm) addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(parallax); } }, { passive: true });

  /* reveals + petals only while on screen */
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => rv.observe(el));
  const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)));
  const colours = ['#d6322c', '#f29a1f', '#ffd24a', '#e8738a'];
  $$('.petals').forEach(box => {
    const sec = box.parentElement;
    live.observe(sec);
    for (let n = 0; n < +box.dataset.n; n++) {
      const p = document.createElement('i'), s = rnd(7, 13);
      p.style.cssText = `left:${rnd(0, 98)}%;width:${s}px;height:${s}px;background:${colours[n % 4]};--sw:${rnd(-60, 60)}px;--h:${sec.offsetHeight + 60}px;animation-duration:${rnd(11, 22)}s;animation-delay:${-rnd(0, 20)}s`;
      box.append(p);
    }
  });

  /* scratch hearts */
  const date = $('#date'), when = new Date(date.dataset.when);
  const hearts = $$('.heart').map(el => ({ el, cv: el.querySelector('canvas'), done: false, last: null }));
  function foil(h) {
    const { cv } = h, w = cv.width = 240, ht = cv.height = 226, c = cv.getContext('2d', { willReadFrequently: true });
    const g = c.createLinearGradient(0, 0, w, ht);
    ['#a8761a', '#f3d775', '#fff3bd', '#d9a93e', '#f6dc8c', '#a8761a'].forEach((col, n) => g.addColorStop(n / 5, col));
    c.fillStyle = g; c.fillRect(0, 0, w, ht);
    c.fillStyle = '#fff8';
    for (let n = 0; n < 90; n++) c.fillRect(rnd(0, w), rnd(0, ht), 2, 2);
    c.globalCompositeOperation = 'destination-out'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 52;
  }
  function open(h) {
    if (h.done) return;
    h.done = true; h.el.classList.add('done');
    if (hearts.every(x => x.done)) celebrate();
  }
  // a heart opens once about a third of its middle is rubbed off
  function check(h) {
    const d = h.cv.getContext('2d').getImageData(48, 34, 144, 124).data;
    let clear = 0;
    for (let n = 3; n < d.length; n += 32) if (d[n] < 40) clear++;
    if (clear / Math.ceil(d.length / 32) > .35) open(h);
  }
  hearts.forEach(h => {
    foil(h);
    const at = e => { const r = h.cv.getBoundingClientRect(); return [(e.clientX - r.left) * h.cv.width / r.width, (e.clientY - r.top) * h.cv.height / r.height]; };
    const rub = (a, b) => { const c = h.cv.getContext('2d'); c.beginPath(); c.moveTo(...a); c.lineTo(b[0] + .1, b[1]); c.stroke(); };
    h.cv.addEventListener('pointerdown', e => { h.cv.setPointerCapture(e.pointerId); h.last = at(e); rub(h.last, h.last); $('#touch').classList.add('off'); });
    h.cv.addEventListener('pointermove', e => { if (h.last) { const p = at(e); rub(h.last, p); h.last = p; } });
    h.cv.addEventListener('pointerup', () => { h.last = null; check(h); });
    h.cv.addEventListener('pointercancel', () => { h.last = null; check(h); });
    h.cv.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(h); } });
  });

  function celebrate() {
    $('#touch').classList.add('off');
    $('#reveal').classList.add('on');
    const tick = () => {
      const s = Math.max(0, Math.floor((when - Date.now()) / 1000));
      $('#cdD').textContent = Math.floor(s / 86400);
      $('#cdH').textContent = Math.floor(s / 3600) % 24;
      $('#cdM').textContent = Math.floor(s / 60) % 60;
      $('#cdS').textContent = s % 60;
    };
    tick(); setInterval(tick, 1000);
    if (calm) return;
    for (let n = 0; n < 90; n++) {
      const p = document.createElement('i'), side = n % 2;
      p.className = 'confetti';
      p.style.cssText = `top:62%;left:${side ? 'calc(100% - 4px)' : '-4px'};background:${[...colours, '#fff3bd'][n % 5]}`;
      document.body.append(p);
      const x = (side ? -1 : 1) * rnd(.1, .8) * innerWidth, y = -rnd(.1, .55) * innerHeight;
      p.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${x}px,${y}px) rotate(${rnd(180, 540)}deg)`, opacity: 1, offset: .35 },
        { transform: `translate(${x * 1.15}px,${y + innerHeight * .7}px) rotate(${rnd(600, 1100)}deg)`, opacity: 0 }
      ], { duration: rnd(2200, 3600), delay: rnd(0, 300), easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'both' }).onfinish = () => p.remove();
    }
  }

  /* slideshow: auto every 3 s while visible, swipe, dots */
  const box = $('#slides'), slides = [...box.children];
  let cur = 0, timer, seen = false, downX = null;
  const dots = slides.map((_, n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', `Photo ${n + 1}`);
    b.addEventListener('click', () => { show(n); play(); });
    $('#dots').append(b); return b;
  });
  function show(n) {
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('on', k === cur));
    dots.forEach((d, k) => d.setAttribute('aria-current', k === cur));
  }
  function play() { clearInterval(timer); if (seen) timer = setInterval(() => show(cur + 1), 3000); }
  show(0);
  new IntersectionObserver(es => { seen = es[0].isIntersecting; play(); }).observe(box);
  box.addEventListener('pointerdown', e => downX = e.clientX);
  box.addEventListener('pointerup', e => { if (downX !== null && Math.abs(e.clientX - downX) > 40) { show(cur + (e.clientX < downX ? 1 : -1)); play(); } downX = null; });

  $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));
})();
