(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bn = n => String(n).padStart(2, '0').replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const parts = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 }; };
console.assert(bn(7) === '০৭' && JSON.stringify(parts(90061000)) === '{"d":1,"h":1,"m":1,"s":1}' && parts(-5).s === 0, 'countdown self-check failed');
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
history.scrollRestoration = 'manual';
scrollTo(0, 0);

/* personal invitation: the server only adds this meta after verifying the signed link */
const invitee = ($('meta[name="invitee"]') || {}).content;
if (invitee) {
  $('#inviteeName').textContent = invitee;
  $('.cv-dear').hidden = false;
}

/* landing: the pallu is cut into folds that gather to one side */
const folds = $('.folds'), N = 7;
for (let i = 0; i < N; i++) {
  const f = document.createElement('div');
  f.className = 'fold';
  f.innerHTML = `<i style="left:${-i * 100 / N}vw"></i>`;
  folds.append(f);
}
const song = $('#song'), sound = $('#sound');
const setSound = on => {
  sound.setAttribute('aria-pressed', on);
  if (on) song.play().catch(() => sound.setAttribute('aria-pressed', false));
  else song.pause();
};
sound.onclick = () => setSound(sound.getAttribute('aria-pressed') !== 'true');
document.addEventListener('visibilitychange', () => {
  if (document.hidden) song.pause();
  else if (sound.getAttribute('aria-pressed') === 'true') setSound(true);
});

let opened = false;
$('#open').onclick = () => {
  if (opened) return;
  opened = true;
  song.volume = .6;
  setSound(true);
  const w = innerWidth / N;
  gsap.timeline({ onComplete() { $('#cover').remove(); ScrollTrigger.refresh(); } })
    .to(['.cv-card', '#open'], { scale: .7, opacity: 0, duration: .45, ease: 'back.in(1.6)' })
    .to('.fold', { x: i => -i * w * .86, scaleX: .62, rotationY: i => i % 2 ? 38 : -38, duration: 1.25, ease: 'power2.inOut', stagger: { each: .05, from: 'end' } }, .25)
    .add(() => { document.body.classList.remove('locked'); document.body.classList.add('opened'); sound.classList.add('show'); burst(innerWidth / 2, innerHeight * .4, 34); }, 1.0)
    .to('.folds', { xPercent: -45, rotation: 5, opacity: 0, duration: .8, ease: 'power2.in' }, 1.35)
    .from('.h-arch', { scale: 1.3, duration: 1.6, ease: 'power3.out' }, 1.0)
    .from('.h-mahal', { y: 90, duration: 1.6, ease: 'power3.out' }, 1.0);
};

/* hero: walk through the gate into the welcome */
gsap.set('.h-ele.r', { scaleX: -1 });
gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: 1 } })
  .to('.h-hint', { opacity: 0, duration: .1 }, 0)
  .to('.h-title', { y: -140, autoAlpha: 0, duration: .3 }, 0)
  .to('.h-ele.l', { xPercent: -130, duration: .5 }, .05)
  .to('.h-ele.r', { xPercent: 130, duration: .5 }, .05)
  .to('.h-water', { yPercent: 120, duration: .4 }, .1)
  .to('.h-couple', { yPercent: 14, opacity: 0, duration: .4 }, .12)
  .to('.h-gate', { scale: 4.2, duration: .75, ease: 'power1.in' }, .1)
  .to('.h-gate', { autoAlpha: 0, duration: .2 }, .65)
  .to('.h-mahal', { scale: 1.45, opacity: .16, duration: .8 }, .1)
  .set('.h-welcome', { zIndex: 5 }, .55)
  .fromTo('.h-welcome', { opacity: 0, scale: .55, rotation: -8 }, { opacity: 1, scale: 1, rotation: 0, duration: .45 }, .55)
  .to({}, { duration: .3 });

/* the anchal borders appear once the walk begins */
addEventListener('scroll', () => document.body.classList.toggle('walking', scrollY > 40), { passive: true });

/* weave in: headings and blocks */
const seen = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -10% 0px' });
$$('.head,.win,.mandap,.stage,.fam').forEach(el => seen.observe(el));
$$('.band').forEach((b, i) => gsap.to(b, { backgroundPositionX: (i % 2 ? -1 : 1) * 420, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: .6 } }));
gsap.to('.d1', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '#jodi', scrub: true, start: 'top bottom', end: 'bottom top' } });

/* the gold thread: a tassel that slides down the left border */
const bead = $('#bead'), selv = $$('.selvage');
let lastY = 0, swing = 0;
gsap.ticker.add(() => {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  swing += (gsap.utils.clamp(-24, 24, (y - lastY) * .8) - swing) * .08;
  bead.style.rotate = swing + 'deg';
  if (y === lastY) return;
  lastY = y;
  bead.style.top = (max > 0 ? y / max : 0) * (innerHeight - bead.offsetHeight) + 'px';
  selv.forEach(e => e.style.backgroundPositionY = -y * .35 + 'px');
});

/* jharokha shutters */
$$('.jh').forEach(j => {
  j.onclick = () => j.classList.toggle('open');
  ScrollTrigger.create({ trigger: j, start: 'center 62%', once: true, onEnter: () => j.classList.add('open') });
});

/* lotus pond */
const buds = $$('.bud'), rites = $$('.rite');
buds.forEach((b, i) => b.onclick = () => {
  buds.forEach((o, k) => {
    o.classList.toggle('on', k === i);
    if (k !== i) $('img', o).src = 'assets/img/bud.webp';
    rites[k].classList.toggle('on', k === i);
  });
  const im = $('img', b);
  im.src = 'assets/img/half.webp';
  setTimeout(() => { if (b.classList.contains('on')) im.src = 'assets/img/lotus.webp'; }, 260);
  $('.rite-text h3').textContent = b.dataset.t;
  $('.rite-text p').textContent = b.dataset.d;
  gsap.fromTo('.rite-text>*', { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, duration: .5 });
  const r = b.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + 20, 12);
  // bring picture and lotuses onto the screen together
  const s = $('.rite-screen').getBoundingClientRect();
  if (s.top < -4 || s.bottom > innerHeight + 4) scrollBy({ top: s.bottom - innerHeight, behavior: calm ? 'auto' : 'smooth' });
});

/* elephant brings the letter */
const gaj = $('.gaj'), letter = $('.letter');
gsap.from(gaj, { xPercent: -140, ease: 'none', scrollTrigger: { trigger: '#chithi', start: 'top 80%', end: 'top 15%', scrub: 1 } });
gaj.onclick = () => {
  const open = letter.classList.toggle('open');
  gaj.setAttribute('aria-expanded', open);
  $('span', gaj).textContent = open ? 'চিঠি বন্ধ করুন' : 'চিঠি খুলুন';
  // carry the reader down to the top of the unrolling letter
  if (open) scrollTo({ top: letter.getBoundingClientRect().top + scrollY - 10, behavior: calm ? 'auto' : 'smooth' });
};
letter.addEventListener('transitionend', e => { if (e.propertyName === 'grid-template-rows') ScrollTrigger.refresh(); });

/* procession: vertical scroll moves the page sideways */
const track = $('.track'), walkers = $$('.walker'), dist = () => Math.max(0, track.scrollWidth - innerWidth);
const room = () => $('#events').style.setProperty('--dist', dist() + 'px');
room();
ScrollTrigger.addEventListener('refreshInit', room);
gsap.timeline({ scrollTrigger: { trigger: '#events', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true },
  onUpdate() { const t = this.progress() * dist(); walkers.forEach((w, i) => { const p = t / 26 + i; w.style.translate = `0 ${-Math.abs(Math.sin(p)) * 9}px`; w.style.rotate = Math.sin(p) * 2.5 + 'deg'; }); } })
  .to(track, { x: () => -dist(), ease: 'none' }, 0)
  .to('.road', { backgroundPositionX: () => -dist() * 1.3, ease: 'none' }, 0);

/* countdown to the reception (boubhat) */
const lagna = new Date('2027-03-17T18:00:00+05:30').getTime();
const tick = () => { const p = parts(lagna - Date.now()); $$('.count b').forEach(b => b.textContent = bn(p[b.dataset.u])); };
tick();
setInterval(tick, 1000);

/* bou bhaat ring */
const ring = $('.ring'), cards = $$('.ring figure'), wrap = $('.ring-wrap');
let angle = 0, goal = 0, drag = null, idle = 0, ringSeen = false;
cards.forEach((c, i) => c.style.transform = `rotateY(${i * 90}deg) translateZ(175px)`);
const step = n => { goal = Math.round(goal / 90) * 90 + n * 90; idle = 0; };
$$('.ring-ctl button').forEach(b => b.onclick = () => step(+b.dataset.step));
wrap.onpointerdown = e => { drag = { x: e.clientX, a: goal }; wrap.setPointerCapture(e.pointerId); };
wrap.onpointermove = e => { if (drag) goal = drag.a + (e.clientX - drag.x) * .5; };
wrap.onpointerup = wrap.onpointercancel = () => { if (drag) { drag = null; step(0); } };
new IntersectionObserver(([e]) => ringSeen = e.isIntersecting).observe(wrap);
gsap.ticker.add((_, dt) => {
  if (!ringSeen) return;
  if (!drag && !calm && (idle += dt) > 3200) step(-1);
  angle += (goal - angle) * Math.min(1, dt / 160);
  ring.style.transform = `translateZ(-175px) rotateY(${angle}deg)`;
});

/* voyage: the boat is always on screen and its place is the scroll position */
const venue = $('#venue'), boat = $('.boat'), places = $$('.place'), done = $('.v-line b');
const clamp = gsap.utils.clamp(0, 1), sailed = p => clamp((p - .04) / .86);
console.assert(sailed(0) === 0 && sailed(1) === 1 && Math.abs(sailed(.47) - .5) < .001, 'voyage self-check failed');
let arrived = false;
const voyage = s => {
  const t = sailed(s.progress), w = boat.parentElement.clientWidth;
  boat.style.left = 8 + t * (w - boat.offsetWidth - 16) + 'px';
  done.style.width = t * 100 + '%';
  venue.style.setProperty('--night', clamp((t - .25) / .5));
  venue.classList.toggle('night', t > .5);
  places.forEach((p, i) => p.classList.toggle('on', i === (t > .5 ? 1 : 0)));
  if (t === 1 && !arrived) { const r = boat.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 20, 26); }
  arrived = t === 1;
};
ScrollTrigger.create({ trigger: venue, start: 'top top', end: 'bottom bottom', onUpdate: voyage, onRefresh: voyage });
$$('.v-line button').forEach(b => b.onclick = () => {
  const top = venue.getBoundingClientRect().top + scrollY, room = venue.offsetHeight - innerHeight;
  scrollTo({ top: top + room * (+b.dataset.go ? .94 : 0), behavior: calm ? 'auto' : 'smooth' });
});

/* blessing: paddy and durba shower over the family (visual only, nothing is sent) */
let blessings = 0;
$('.bless').onclick = () => {
  const r = $('.fam').getBoundingClientRect();
  for (let k = 0; k < (calm ? 0 : 60); k++) {
    const g = document.createElement('i');
    g.className = k % 4 ? 'grain' : 'durba';
    air.append(g);
    const x = rnd(r.left + 20, r.right - 20), y = r.top - rnd(20, 90), spin = rnd(-300, 300);
    g.animate([at(x, y, 0), { ...at(x + rnd(-40, 40), r.bottom - rnd(0, 90), spin), opacity: 0 }],
      { duration: rnd(1300, 2400), delay: rnd(0, 700), easing: 'cubic-bezier(.4,0,1,1)', fill: 'both' }).onfinish = () => g.remove();
  }
  burst(r.left + r.width / 2, r.top + r.height * .4, 18);
  blessings++;
  $('.bless-msg').textContent = 'আপনার আশীর্বাদে ধন্য নবদম্পতি · ' + String(blessings).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) + ' বার';
};

/* tassels flick */
$$('.tassels button').forEach(t => {
  const go = () => { t.classList.remove('flick'); void t.offsetWidth; t.classList.add('flick'); };
  t.onclick = t.onpointerenter = go;
  t.addEventListener('animationend', e => { if (e.animationName === 'flick') t.classList.remove('flick'); });
});

/* zari glint follows the finger */
$$('.silk').forEach(s => s.addEventListener('pointermove', e => {
  const r = s.getBoundingClientRect();
  s.style.setProperty('--mx', e.clientX - r.left + 'px');
  s.style.setProperty('--my', e.clientY - r.top + 'px');
}));

/* lotus petals: compositor-only (a full-screen canvas was too slow) */
const air = $('#petals'), rnd = (a, b) => a + Math.random() * (b - a);
const petal = () => {
  const p = new Image();
  p.src = `assets/img/petal${Math.random() * 5 | 0}.webp`;
  p.alt = '';
  p.style.width = rnd(11, 23) + 'px';
  air.append(p);
  return p;
};
const at = (x, y, r) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg)` });
if (!calm) for (let i = 0; i < (innerWidth < 700 ? 9 : 18); i++) {
  const x = rnd(0, innerWidth), dur = rnd(11000, 20000);
  petal().animate([at(x, -40, 0), at(x + rnd(-90, 90), innerHeight + 40, rnd(-500, 500))], { duration: dur, delay: -rnd(0, dur), iterations: Infinity });
}
function burst(x, y, n) {
  if (calm) return;
  for (let k = 0; k < n; k++) {
    const p = petal(), dx = rnd(-130, 130), up = rnd(30, 150);
    p.animate([at(x, y, 0), { ...at(x + dx, y - up, rnd(-180, 180)), offset: .35 }, { ...at(x + dx * 1.35, y + rnd(100, 280), rnd(-420, 420)), opacity: 0 }],
      { duration: rnd(1100, 1900), easing: 'ease-out', fill: 'forwards' }).onfinish = () => p.remove();
  }
}
addEventListener('click', e => { if (opened && e.clientX && !e.target.closest('button,a')) burst(e.clientX, e.clientY, 7); });

/* blinking "touch here" markers; each goes away once its part has been touched */
const hint = (host, area = host, text = 'এখানে ছুঁন') => {
  const i = document.createElement('i');
  i.className = 'tap';
  i.textContent = text;
  i.setAttribute('aria-hidden', 'true');
  host.append(i);
  area.addEventListener('click', () => i.remove(), { once: true });
};
$$('.jh').forEach(j => hint(j));
hint(buds[1], $('.buds'));
hint(gaj);
hint(wrap, wrap, 'ছুঁয়ে ঘোরান');
hint($('.bless'));

addEventListener('load', () => ScrollTrigger.refresh());
})();
