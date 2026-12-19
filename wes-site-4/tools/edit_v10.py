def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:70])
        s = s.replace(a, b)
    open(path, 'w', encoding='utf-8').write(s)


# ---------- envelope: decorated flap lining that folds back the right way, then a card rises out ----------
patch('src/index.html', [
    ('<img class="env-back" src="assets/env-back.webp" alt="" width="536" height="475">',
     '<img class="env-back" src="assets/env-back.webp" alt="" width="536" height="475">\n'
     '      <div class="env-card" aria-hidden="true"><span>Ananya</span><b>&amp;</b><span>Rohan</span></div>'),
    ('<span class="fb"></span>', '<img class="fb" src="assets/env-flap.webp" alt="" width="546" height="320">'),
])

patch('src/css/style.css', [
    ('transition: transform 1.1s cubic-bezier(.5, 0, .3, 1) .35s, z-index 0s .9s;',
     'transition: transform 1.4s cubic-bezier(.45, .05, .2, 1) .3s, z-index 0s 1s;'),
    # the back face is the same ornate flap, mirrored so its wide edge stays on the hinge and the tip points up
    ('.env-flap .fb { transform: rotateX(180deg); background: linear-gradient(#f9eee0, #efd9bf); clip-path: polygon(2% 2%, 98% 2%, 50% 98%); }',
     '.env-flap .fb { transform: rotateX(180deg) scaleY(-1); filter: brightness(.94) saturate(.9); }'),
    ('.envelope.open::after { opacity: 1; }',
     '.envelope.open::after { opacity: 1; }\n'
     '/* the invitation card slides up out of the pocket once the flap is open */\n'
     '.env-card {\n'
     '  position: absolute; left: 10%; right: 10%; top: 7%; height: 64%; z-index: 1;\n'
     '  display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 9%;\n'
     '  background: linear-gradient(#fffdf8, #fbf1e2); border-radius: 3px;\n'
     '  box-shadow: inset 0 0 0 4px #fffaf2, inset 0 0 0 5px #d8b56a, 0 -4px 14px rgba(120, 80, 30, .18);\n'
     '  font: 400 calc(var(--w) * .085)/1.05 var(--script); color: var(--rose-d);\n'
     '  transition: transform 1.5s cubic-bezier(.2, .7, .2, 1) 1.35s;\n'
     '}\n'
     '.env-card b { font: 600 calc(var(--w) * .04)/1.4 var(--caps); color: var(--gold-d); }\n'
     '.envelope.open .env-card { transform: translateY(-48%); }'),
])

patch('src/js/main.js', [
    ("setTimeout(() => $('#flash').classList.add('on'), RM ? 500 : 1150);\n    setTimeout(enter, RM ? 1250 : 1950);",
     "setTimeout(() => $('#flash').classList.add('on'), RM ? 500 : 2300);\n    setTimeout(enter, RM ? 1250 : 3100);"),
])

# ---------- butterflies: very slow drift and wing beat ----------
patch('src/css/style.css', [
    ('.fly { position: absolute; z-index: 2; animation: flutter 7s ease-in-out infinite alternate; }',
     '.fly { position: absolute; z-index: 2; animation: flutter 18s ease-in-out infinite alternate; }'),
    ('.fly.flap { animation: flutter 7s ease-in-out infinite alternate, flap .32s ease-in-out infinite alternate; }',
     '.fly.flap { animation: flutter 18s ease-in-out infinite alternate, flap .9s ease-in-out infinite alternate; }'),
    ('.hero.in .hb1 { animation: cross 12s linear 2.4s infinite, flap .3s ease-in-out infinite alternate; }',
     '.hero.in .hb1 { animation: cross 32s linear 2.4s infinite, flap .9s ease-in-out infinite alternate; }'),
    ('.hero.in .hb2 { animation: cross 14s linear 5s infinite, flap .28s ease-in-out infinite alternate; }',
     '.hero.in .hb2 { animation: cross 36s linear 9s infinite, flap .95s ease-in-out infinite alternate; }'),
    ('.fly { animation-name: flutterSm; animation-duration: 9s; }',
     '.fly { animation-name: flutterSm; animation-duration: 20s; }'),
])

# ---------- first look: plain scroll; only the heart of petals animates in ----------
patch('src/js/main.js', [
    ("""    // they walk in while the scene scrolls up, then it holds for the veil and the heart
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#firstlook', start: 'top 85%', end: 'top top', scrub: .8 } })
      .from('.fl-bride', { xPercent: -45, autoAlpha: 0 }, 0)
      .from('.fl-groom', { xPercent: 60, autoAlpha: 0 }, .1);
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '#firstlook', start: 'top top', end: '+=110%', pin: true, scrub: .8 }
    })
      .to('.heart img', { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, stagger: .02, duration: .3 }, .3)
      .from('.fl-text', { autoAlpha: 0, y: 30, duration: .25 }, .55)
      .to({}, { duration: .2 });""",
     """    // no pin or scrub here: the scene scrolls normally and the heart gathers once, when it comes into view
    gsap.to('.heart img', {
      x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 1.6, ease: 'power2.out', stagger: .08,
      scrollTrigger: { trigger: '#firstlook', start: 'top 45%', once: true }
    });"""),
    ('// 4 · the first look: groom arrives, veil lifts, petals gather into a heart',
     '// 4 · the first look: petals gather into a heart'),
])
print('ok')
