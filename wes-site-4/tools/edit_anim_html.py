p = 'src/index.html'
h = open(p, encoding='utf-8').read()


def rep(a, b, n=1):
    global h
    assert h.count(a) >= n, a[:70]
    h = h.replace(a, b)


def fly(cls, n, w, ht):
    return f'<img class="fly {cls}" src="assets/bfly-{n}.webp" alt="" width="{w}" height="{ht}" loading="lazy">'


B = {1: (220, 148), 2: (220, 149), 3: (220, 149), 4: (220, 232), 5: (220, 235), 6: (220, 240), 7: (220, 200), 8: (220, 198)}

# opener: a butterfly crosses the sky
rep('    <img class="op-pillar opl"', '    <img class="op-bfly" src="assets/bfly-2.webp" alt="" width="220" height="149">\n    <img class="op-pillar opl"')
# hero: two butterflies cross once the mandap is in
rep('    <div class="petals hero-petals" aria-hidden="true"></div>',
    '    <img class="h-bfly hb1" src="assets/bfly-1.webp" alt="" width="220" height="148">\n'
    '    <img class="h-bfly hb2" src="assets/bfly-8.webp" alt="" width="220" height="198">\n'
    '    <div class="petals hero-petals" aria-hidden="true"></div>')

# couple: every piece of the panel comes in on its own
rep('''    <p class="eyebrow">The Bride &amp; The Groom</p>
    <h2 class="title">Meet the Couple</h2>''', '''    <p class="eyebrow rv">The Bride &amp; The Groom</p>
    <h2 class="title rv">Meet the Couple</h2>''')
rep('<div class="weds" aria-hidden="true">', '<div class="weds rv" aria-hidden="true">')
rep('<div class="weds rv" aria-hidden="true"><i></i><span>weds</span><i></i></div>',
    '<div class="weds rv" aria-hidden="true"><i></i><span>weds</span><b class="heart-beat">&#10084;</b><i></i></div>')
rep('<section class="sec couple pat" id="couple">', '<section class="sec couple pat" id="couple">\n  ' + fly('flap bf12', 3, *B[3]))

# more butterflies around the site
rep('<section class="sec letter-sec pat" id="letter">', '<section class="sec letter-sec pat" id="letter">\n  ' + fly('bf11', 6, *B[6]))
rep('<section class="sec events pat" id="events">', '<section class="sec events pat" id="events">\n  ' + fly('bf7', 4, *B[4]) + '\n  ' + fly('flap bf13', 1, *B[1]))
rep('<section class="scene varmala" id="varmala" aria-label="The varmala">\n  <div class="stage">',
    '<section class="scene varmala" id="varmala" aria-label="The varmala">\n  <div class="stage">\n    ' + fly('bf8', 7, *B[7]))
rep('<section class="sec venue royal" id="venue">', '<section class="sec venue royal" id="venue">\n  ' + fly('bf9', 8, *B[8]))

# save the date: its panel blooms open too
rep('<div class="arch light">\n  <p class="eyebrow rv">Save the Date</p>', '<div class="arch light rv">\n  <p class="eyebrow rv">Save the Date</p>')

# divider between the venue and the closing
rep('<section class="sec closing royal" id="closing">', '''<section class="sec closing royal" id="closing">
  <div class="royal-sep rv" aria-hidden="true"><i></i><b></b><img src="assets/rose-red.webp" alt="" width="360" height="319" loading="lazy"><b></b><i></i></div>''')
rep('  <img class="fly flap bf6" src="assets/bfly-3.webp"', '  ' + fly('bf10', 5, *B[5]) + '\n  <img class="fly flap bf6" src="assets/bfly-3.webp"')

open(p, 'w', encoding='utf-8').write(h)
print('ok', h.count('class="fly'))
