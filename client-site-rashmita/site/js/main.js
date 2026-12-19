(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const pad = n => bn(String(n).padStart(2, '0'));
const parts = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 }; };
console.assert(pad(7) === '০৭' && JSON.stringify(parts(90061000)) === '{"d":1,"h":1,"m":1,"s":1}' && parts(-9).s === 0, 'countdown self-check failed');
const rnd = (a, b) => a + Math.random() * (b - a);
const COLORS = ['#FF6B6B', '#FFD23F', '#6FD3B8', '#8ED1F5', '#FF8FB1', '#B69CFF', '#ff9a3c'];
const pick = a => a[Math.random() * a.length | 0];
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
history.scrollRestoration = 'manual';
scrollTo(0, 0);

const balloon = (c, w) => {
  const b = document.createElement('i');
  b.className = 'bl';
  b.style.setProperty('--c', c);
  if (w) b.style.setProperty('--w', w);
  return b;
};

/* ---------- confetti: compositor-only pieces ---------- */
const air = $('#confetti');
const at = (x, y, r) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg)` });
function burst(x, y, n = 30, colors = COLORS) {
  for (let k = 0; k < n; k++) {
    const c = document.createElement('i');
    c.style.background = pick(colors);
    if (Math.random() < .35) c.style.borderRadius = '50%';
    c.style.width = rnd(6, 11) + 'px';
    air.append(c);
    const dx = rnd(-170, 170), up = rnd(60, 230);
    c.animate([at(x, y, 0), { ...at(x + dx * .6, y - up, rnd(-200, 200)), offset: .3 }, { ...at(x + dx, y + rnd(160, 420), rnd(-600, 600)), opacity: 0 }],
      { duration: rnd(1300, 2300), easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }).onfinish = () => c.remove();
  }
}
const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ---------- sky: morning, noon, sunset, night ---------- */
const stars = $('.stars');
for (let i = 0; i < 46; i++) {
  const s = document.createElement('i');
  s.style.cssText = `left:${rnd(0, 100)}%;top:${rnd(0, 70)}%;animation-delay:${-rnd(0, 2)}s;scale:${rnd(.6, 1.6)}`;
  stars.append(s);
}
const root = document.documentElement, meter = $('.alt'), mark = $('.alt b'), sun = $('.sun'), moon = $('.moon');
// one sky layer blending morning > noon > sunset > night (stacked full-screen layers blank out on pinch-zoom)
const sky = $('.sky'), lerp = gsap.utils.interpolate, SK = [[0, .45], [.45, .74], [.74, .86]],
  SKC = [['#c8eeff', '#8ED1F5'], ['#a4dcff', '#5fb8ee'], ['#ffe0b8', '#ff9fb5'], ['#1c2152', '#4a2a73']];
let lastY = -1, meterH = meter.clientHeight;

/* ---------- floating parallax balloons ---------- */
const floaters = $('.floaters'), fl = [];
for (let i = 0; i < (innerWidth < 700 ? 9 : 15); i++) {
  const w = rnd(26, 64), b = balloon(pick(COLORS), w + 'px');
  b.style.left = rnd(2, 92) + '%';
  b.style.opacity = w < 40 ? .55 : .9;
  floaters.append(b);
  fl.push({ b, base: rnd(0, 1600), k: w / 70, sway: rnd(0, 6) });
}
let t0 = performance.now();
gsap.ticker.add(() => {
  const y = scrollY, H = innerHeight, max = Math.max(1, root.scrollHeight - H), p = gsap.utils.clamp(0, 1, y / max);
  const sec = (performance.now() - t0) / 1000;
  for (const f of fl) {
    const span = H + 260, v = (f.base + y * f.k * .6 + sec * 14 * f.k) % span;
    f.b.style.transform = `translate(${Math.sin(sec * .8 + f.sway) * 14}px,${H + 120 - v}px)`;
  }
  if (y === lastY) return; // sky only changes with scroll
  lastY = y;
  let [top, bot] = SKC[0];
  SK.forEach(([a, b], i) => { const t = gsap.utils.clamp(0, 1, (p - a) / (b - a)); top = lerp(top, SKC[i + 1][0], t); bot = lerp(bot, SKC[i + 1][1], t); });
  sky.style.background = `linear-gradient(${top},${bot} 70%)`;
  const set = gsap.utils.clamp(0, 1, (p - .5) / .3), night = gsap.utils.clamp(0, 1, (p - .78) / .1);
  sun.style.transform = `translateY(${(set * 55).toFixed(2)}vh)`;
  sun.style.opacity = 1 - night;
  moon.style.opacity = stars.style.opacity = night;
  mark.style.transform = `translateY(${(-p * meterH).toFixed(1)}px)`;
});

/* ---------- cover: a bunch of balloons with a name tag ---------- */
const bunchBl = $('.bunch-bl'), str = $('.bunch-str');
const SPOTS = [[20, 40], [40, 22], [60, 20], [80, 38], [10, 66], [32, 58], [52, 50], [72, 60], [90, 70]];
const bunch = SPOTS.map(([x, y], i) => {
  const b = balloon(COLORS[i % COLORS.length], 'calc(var(--bs) * 1px)');
  b.style.left = `calc(${x}% - var(--bs) * .5px)`;
  b.style.top = `calc(${y}% - var(--bs) * .6px)`;
  b.style.animationDelay = -rnd(0, 3) + 's';
  bunchBl.append(b);
  return b;
});
const sizeBunch = () => {
  if (!$('.bunch')) return; // cover is gone after opening
  const w = $('.bunch').clientWidth;
  bunchBl.style.setProperty('--bs', Math.round(w * .27));
  const face = $('.tag-face');
  // strings from each balloon down to the knot above the tag
  const W = $('.bunch').clientWidth, H = $('.bunch').clientHeight, ky = $('.tag').offsetTop + face.offsetTop + face.offsetHeight * .5; // strings meet behind the photo
  str.setAttribute('viewBox', `0 0 ${W} ${H}`);
  str.innerHTML = bunch.map(b => { const x = b.offsetLeft + b.offsetWidth / 2, y = b.offsetTop + b.offsetHeight + 6;
    return `<path d="M${x} ${y} Q ${(x + W / 2) / 2 + (x < W / 2 ? 10 : -10)} ${(y + ky) / 2} ${W / 2} ${ky}" fill="none" stroke="rgba(37,52,95,.5)" stroke-width="1.4"/>`; }).join('');
};
sizeBunch();
// phones fire resize when the address bar hides on scroll; only redo layout work if the width really changed
let lastW = innerWidth;
addEventListener('resize', () => {
  meterH = meter.clientHeight; lastY = -1;
  if (innerWidth === lastW) return;
  lastW = innerWidth; sizeBunch(); $$('.bunting').forEach(buildBunting);
});
// sparkles on the cover
for (let i = 0; i < 14; i++) {
  const s = document.createElement('i');
  s.style.cssText = `left:${rnd(4, 94)}%;top:${rnd(6, 70)}%;--s:${rnd(10, 24)}px;animation-delay:${-rnd(0, 2.2)}s`;
  $('.cv-spark').append(s);
}

const song = $('#song'), sound = $('#sound');
const setSound = on => {
  sound.setAttribute('aria-pressed', on);
  if (on) song.play().catch(() => sound.setAttribute('aria-pressed', false));
  else song.pause();
};
sound.onclick = e => { e.stopPropagation(); setSound(sound.getAttribute('aria-pressed') !== 'true'); };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) song.pause();
  else if (sound.getAttribute('aria-pressed') === 'true') setSound(true);
});
// iOS can pause audio on its own (busy moments, audio interruptions); pick it back up unless the guest turned it off
song.addEventListener('pause', () => {
  if (sound.getAttribute('aria-pressed') === 'true' && !document.hidden) setTimeout(() => song.paused && song.play().catch(() => {}), 300);
});

let opened = false;
$('#pop').onclick = () => {
  if (opened) return;
  opened = true;
  song.volume = .6;
  setSound(true);
  const tl = gsap.timeline({ onComplete() { $('#cover').remove(); ScrollTrigger.refresh(); } });
  bunch.forEach((b, i) => tl.to(b, { scale: 1.35, duration: .09, onComplete() { const [x, y] = center(b); burst(x, y, 16); b.style.visibility = 'hidden'; } }, i * .11));
  tl.to(str, { opacity: 0, duration: .3 }, .5)
    .to('.tag', { y: -60, scale: 1.15, rotation: 0, duration: .5, ease: 'back.out(2)' }, .6)
    .add(() => { document.body.classList.remove('locked'); document.body.classList.add('opened'); burst(innerWidth / 2, innerHeight * .45, 70); }, 1.1)
    .to('#cover', { yPercent: -105, duration: 1.1, ease: 'power3.inOut' }, 1.15)
    .from('.h-ride', { y: '70vh', duration: 1.8, ease: 'power3.out' }, 1.35)
    .from('.h-title > *', { y: 40, opacity: 0, stagger: .1, duration: .8, ease: 'back.out(2)' }, 1.6)
    .from('.h-cloud.near', { yPercent: 60, duration: 1.4, ease: 'power2.out' }, 1.3);
};

/* ---------- bunting ---------- */
const buildBunting = bunting => {
  bunting.textContent = '';
  const w = bunting.clientWidth, n = Math.max(8, Math.round(w / 40)), sag = 26;
  bunting.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 ${w} 70" preserveAspectRatio="none"><path d="M0 4 Q ${w / 2} ${4 + sag * 2} ${w} 4" fill="none" stroke="#a0623a" stroke-width="2"/></svg>`);
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n, x = t * w, y = 4 + sag * 4 * t * (1 - t);
    const f = document.createElement('i');
    f.className = 'flag';
    f.style.cssText = `left:${x - 14}px;top:${y}px;background:${COLORS[i % COLORS.length]};animation-delay:${-rnd(0, 2)}s`;
    bunting.append(f);
  }
};
$$('.bunting').forEach(buildBunting);

/* ---------- hero: the balloon rises, clouds part, a rhyme appears ---------- */
gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: .5 } })
  .to('.h-hint', { autoAlpha: 0, duration: .08 }, 0)
  .to('.h-title', { y: -160, autoAlpha: 0, duration: .35 }, 0)
  .to('.h-cloud.far.l', { xPercent: -50, duration: 1 }, 0)
  .to('.h-cloud.far.r', { xPercent: 50, duration: 1 }, 0)
  .to('.h-cloud.near.l', { xPercent: -45, yPercent: -30, duration: .8 }, 0)
  .to('.h-cloud.near.r', { xPercent: 45, yPercent: -40, duration: .8 }, 0)
  .to('.h-ride', { y: () => -innerHeight * .95, scale: .55, duration: .75, ease: 'power1.in' }, .05)
  .to('.bunting', { y: -90, duration: .3 }, .05)
  .fromTo('.h-rhyme', { autoAlpha: 0, scale: .5, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: .3, ease: 'back.out(2)' }, .5)
  .to({}, { duration: .2 });

/* ---------- reveals ---------- */
$$('.book,.giftbox,.ap-baby,.lines,.trio,.blocks,.mat,.feed,.lunch,.tk,.gh-baby,.lull').forEach(e => e.classList.add('pop-in'));
const seen = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -12% 0px' });
$$('.head,.pop-in').forEach(e => seen.observe(e));
// side characters drift against the scroll
$$('.ap-baby,.din-teddy,.tk-ele,.lunch img').forEach(e => gsap.fromTo(e, { y: 50 }, { y: -50, ease: 'none',
  scrollTrigger: { trigger: e.closest('section,footer'), start: 'top bottom', end: 'bottom top', scrub: true } }));

/* ---------- rhyme book ---------- */
const pages = $$('.page'), dots = $$('.dots i');
let page = 0;
pages.forEach((p, i) => p.style.zIndex = pages.length - i);
const turn = d => {
  page = (page + d + pages.length) % pages.length;
  pages.forEach((p, i) => p.classList.toggle('gone', i < page));
  dots.forEach((o, i) => o.classList.toggle('on', i === page));
};
$$('.turn').forEach(b => b.onclick = () => turn(+b.dataset.d));
$('.book').onclick = () => turn(1);
let sx = null;
$('.book').addEventListener('pointerdown', e => sx = e.clientX);
$('.book').addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) { turn(e.clientX < sx ? 1 : -1); sx = -1e9; } });
$('.book').addEventListener('click', e => { if (sx === -1e9) { e.stopImmediatePropagation(); sx = null; } }, true);

/* ---------- gift box ---------- */
const giftbox = $('.giftbox'), box = $('#box');
box.onclick = () => {
  const open = giftbox.classList.toggle('open');
  box.setAttribute('aria-expanded', open);
  $('.box-say', box).textContent = open ? 'বন্ধ করো' : 'ফিতে খোলো';
  if (open) { const [x, y] = center(box); burst(x, y - 40, 50); }
  setTimeout(() => ScrollTrigger.refresh(), 1600);
};

/* ---------- clothesline ---------- */
$$('.jhabla').forEach(j => {
  j.onclick = () => { j.classList.remove('spin-it'); void j.offsetWidth; j.classList.add('spin-it'); };
  j.addEventListener('animationend', e => { if (e.animationName === 'twirl') j.classList.remove('spin-it'); });
});

/* ---------- date balloons ---------- */
const dbls = $$('.dbl');
dbls.forEach((d, i) => {
  d.prepend(balloon(['#FF6B6B', '#6FD3B8', '#FFD23F'][i]));
  d.onclick = () => {
    if (d.classList.contains('popped')) return;
    const [x, y] = center($('.bl', d));
    burst(x, y, 34);
    d.classList.add('popped');
    d.setAttribute('aria-label', $('.dv', d).textContent);
    if (dbls.every(o => o.classList.contains('popped'))) setTimeout(() => { const [cx, cy] = center($('.trio')); burst(cx, cy, 80); }, 450);
  };
});
const lagna = new Date('2026-12-27T19:00:00+05:30').getTime(), blocks = $$('.blk b');
const tick = () => {
  const p = parts(lagna - Date.now());
  blocks.forEach(b => {
    const v = b.dataset.u === 'd' ? bn(p.d) : pad(p[b.dataset.u]);
    if (b.textContent !== v) { b.textContent = v; b.parentElement.animate([{ translate: '0 0' }, { translate: '0 -8px' }, { translate: '0 0' }], { duration: 450, easing: 'ease-out' }); }
  });
};
tick();
setInterval(tick, 1000);

/* ---------- what will the baby pick ---------- */
const baby = $('.pk-baby'), say = $('.say');
$$('.item').forEach(it => it.onclick = () => {
  $$('.item').forEach(o => o.classList.toggle('chosen', o === it));
  const a = it.getBoundingClientRect(), b = baby.getBoundingClientRect();
  const ghost = $('img', it).cloneNode();
  ghost.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;z-index:45;pointer-events:none`;
  document.body.append(ghost);
  const dx = b.left + b.width * .5 - (a.left + a.width / 2), dy = b.top + b.height * .72 - (a.top + a.height / 2);
  ghost.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .5 - 80}px) scale(1.2) rotate(180deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.5) rotate(360deg)`, opacity: .2 }],
    { duration: 800, easing: 'ease-in-out' }).onfinish = () => {
    ghost.remove();
    baby.classList.remove('happy'); void baby.offsetWidth; baby.classList.add('happy');
    say.textContent = it.dataset.say;
    const [x, y] = center(baby);
    burst(x, y - 40, 26);
  };
});

/* ---------- Puku's thalas: a ring that turns clockwise, one thala to the front per scroll step ---------- */
const stage = $('.rl-stage'), ths = $$('.th'), N = ths.length, ring = { a: 0 };
const place = () => {
  const rx = stage.clientWidth * .38, ry = stage.clientHeight * .11;
  ths.forEach((t, i) => {
    const r = (ring.a - i * 360 / N + 90) * Math.PI / 180, z = Math.sin(r); // 90deg is the front; angle grows clockwise on screen
    t.style.transform = `translate(-50%,-50%) translate(${Math.cos(r) * rx}px,${z * ry}px) scale(${.55 + .45 * (z + 1) / 2})`;
    t.style.zIndex = z > 0 ? 3 : 1;
    t.style.setProperty('--on', Math.max(0, z) ** 8);
  });
};
place();
addEventListener('resize', place);
gsap.to(ring, { a: 360 / N * (N - 1), ease: 'none', onUpdate: place,
  scrollTrigger: { trigger: '#rail', start: 'top top', end: 'bottom bottom', scrub: .6, snap: { snapTo: 1 / (N - 1), duration: .5 } } });

/* ---------- first bite ---------- */
const feed = $('.feed'), yum = $('.yum'), YUM = ['আহা! কী মিষ্টি!', 'আরও একটু দাও!', 'মামা, তুমি সবচেয়ে ভালো!', 'পেট ভরে গেল!'];
let bites = 0;
$('#spoon').onclick = () => {
  feed.classList.remove('yum'); void feed.offsetWidth; feed.classList.add('yum');
  yum.textContent = YUM[bites++ % YUM.length];
  const [x, y] = center($('.fd-eat'));
  burst(x, y, 22, ['#FF8FB1', '#FF6B6B', '#fff', '#FFD23F']);
};

/* ---------- ticket stub ---------- */
const tk = $('.tk');
tk.insertAdjacentHTML('beforeend', '<p class="tk-thanks" aria-live="polite"></p>');
$('#stub').onclick = () => {
  tk.classList.add('torn');
  $('.tk-thanks').textContent = 'শুভ যাত্রা! দেখা হবে';
  const [x, y] = center($('#stub'));
  burst(x, y, 30);
};

/* ---------- blessing balloons (on screen only, nothing is sent) ---------- */
let blessed = 0;
$('#bless').onclick = () => {
  const b = balloon(pick(COLORS), '60px'), [x, y] = center($('#bless'));
  b.classList.add('rise');
  b.style.left = '0'; b.style.top = '0';
  document.body.append(b);
  b.animate([{ transform: `translate(${x - 30}px,${y - 80}px)` }, { transform: `translate(${x - 30 + rnd(-60, 60)}px,${y * .5}px) rotate(${rnd(-10, 10)}deg)`, offset: .5 }, { transform: `translate(${x - 30 + rnd(-120, 120)}px,-160px) rotate(${rnd(-14, 14)}deg)` }],
    { duration: 4200, easing: 'ease-in' }).onfinish = () => b.remove();
  blessed++;
  $('.bless-msg').textContent = 'আশীর্বাদ পৌঁছে গেল পুকুর কাছে · ' + bn(blessed);
};

/* ---------- blinking "touch here" tags; each goes once its part is touched ---------- */
const hint = (host, css, area = host, text = 'এখানে ছোঁও') => {
  const i = document.createElement('i');
  i.className = 'tap'; i.textContent = text; i.setAttribute('aria-hidden', 'true'); i.style.cssText = css;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.append(i);
  area.addEventListener('click', () => i.remove(), { once: true });
};
hint($('.book'), 'right:-6px;top:-14px', $('#chhora'), 'পাতা ওল্টাও');
hint(giftbox, 'right:4%;bottom:62%', box);
hint($('.trio'), 'left:50%;top:-18px;translate:-50% 0', $('.trio'));
hint($('.mat'), 'left:50%;top:-24px;translate:-50% 0', $('.mat'), 'একটা বেছে দাও');
hint($('.feed'), 'left:2%;bottom:-6px', $('#spoon'));
hint(tk, 'right:-4px;top:-16px', $('#stub'), 'ছিঁড়ে নিন');
hint($('#bless'), 'right:-18px;top:-26px');

// a tap anywhere else sprinkles a little confetti
addEventListener('click', e => { if (opened && e.clientX && !e.target.closest('button,a')) burst(e.clientX, e.clientY, 9); });
addEventListener('load', () => {
  ScrollTrigger.refresh();
  // fetch + decode the lower sections' pictures in the background, so they are ready before the guest scrolls there
  Promise.all($$('img[loading=lazy]').map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); }))
    .then(() => ScrollTrigger.refresh());
});
})();
