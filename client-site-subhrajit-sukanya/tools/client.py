# one-off: put Subhrajit & Sukanya's details into the cloned site5 page (run from the client folder)
import segno, urllib.parse as up
MAP = 'https://www.google.com/maps/place/Rainbow+House/data=!4m2!3m1!1s0x0:0xd69f51f282fc874f'  # checked: Rainbow House, 187 Banamali Naskar Rd
ADDR = '187, Banamali Naskar Rd, Behala, Kolkata, West Bengal 700060'
CAL = 'https://calendar.google.com/calendar/render?' + up.urlencode({
    'action': 'TEMPLATE', 'text': 'Wedding of Subhrajit & Sukanya',
    'dates': '20270224T200000/20270225T030000', 'ctz': 'Asia/Kolkata',  # shortcut: end time 3 AM is a guess, nobody gave one
    'details': 'Ashirbad: 8:00 PM - 9:00 PM, 24 February 2027\nSubha Vibaha: 12:01 AM onwards (night of 24 February)\n\nMap: ' + MAP,
    'location': 'Rainbow House, ' + ADDR}).replace('&', '&amp;')
segno.make(MAP, error='m').save('site/assets/img/map-qr.svg', scale=6, border=2, dark='#4a0d0e', light='#fffaf3')

def rep(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) >= 1, a
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

PROG = '''<ul class="prog">
        <li><b>Ashirbad</b><span>8:00 PM – 9:00 PM</span></li>
        <li><b>Subha Vibaha</b><span>12:01 AM onwards</span></li>
      </ul>'''
CALBTN = f'<a class="btn cal" target="_blank" rel="noopener" href="{CAL}">📅 Add Date to Calendar</a>'
rep('site/index.html', [
  ('<title>Arjun &amp; Ananya | Wedding Invitation</title>', '<title>Subhrajit &amp; Sukanya | Wedding Invitation</title>'),
  ('the wedding of Arjun and Ananya, 12 February 2027.', 'the wedding of Subhrajit Sarkar and Sukanya Sen, 24 February 2027, Rainbow House, Behala.'),
  ('wedding of|Arjun|&amp;|Ananya</p>', 'wedding of|Subhrajit|&amp;|Sukanya</p>'),
  ('<h1><span>Arjun</span><em>&amp;</em><span>Ananya</span></h1>', '<h1><span>Subhrajit</span><em>&amp;</em><span>Sukanya</span></h1>'),
  ('Friday · 12 February 2027<span>Kolkata</span>', 'Wednesday · 24 February 2027<span>Behala, Kolkata</span>'),
  ('''      <h2>Arjun</h2>
      <p>Son of Mrs. Madhumita &amp; Mr. Subrata Banerjee</p>
      <p>Grandson of Late Haripada Banerjee</p>''', '''      <h2>Subhrajit</h2>
      <p>Son of Mr. Kamal Kumar Sarkar &amp; Mrs. Sarbari Sarkar</p>'''),
  ('''      <h2>Ananya</h2>
      <p>Daughter of Mrs. Sharmila &amp; Mr. Debashis Mukherjee</p>
      <p>Granddaughter of Late Nirmal Mukherjee</p>''', '''      <h2>Sukanya</h2>
      <p>Daughter of Mr. Supriyo Sen &amp; Mrs. Kanka Sen</p>'''),
  ('data-when="2027-02-12T19:00:00+05:30"', 'data-when="2027-02-24T20:00:00+05:30"'),
  ('<small>Day</small><b>12</b>', '<small>Day</small><b>24</b>'),
  ('''      <h3>12th February</h3>
      <p class="caps">Wedding Day · 7:00 PM onwards</p>''', f'''      <h3>24th February</h3>
      <p class="caps">Wednesday · Wedding Day</p>
      {PROG}'''),
  ('''        <div><b id="cdM">0</b><small>Minutes</small></div><div><b id="cdS">0</b><small>Seconds</small></div>
      </div>''', f'''        <div><b id="cdM">0</b><small>Minutes</small></div><div><b id="cdS">0</b><small>Seconds</small></div>
      </div>
      {CALBTN}'''),
  ('alt="Decorated wedding hall with a chandelier and flower aisle"', 'alt="Decorated wedding hall"'),
  ('''      <h3>Shubho Mangal Banquet</h3>
      <p class="caps">Wedding ceremony &amp; dinner</p>
      <p class="v-time">Evening · 7:00 PM onwards</p>
      <p>Southern Avenue, Lake Market,<br>Kolkata, West Bengal 700029</p>
      <a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=Southern+Avenue+Kolkata+700029">View on Maps</a>''',
   f'''      <h3>Rainbow House, Behala</h3>
      <p class="caps">Wednesday · 24 February 2027</p>
      {PROG}
      <p>187, Banamali Naskar Rd, Behala,<br>Kolkata, West Bengal 700060</p>
      <div class="v-qr"><img src="assets/img/map-qr.svg" alt="QR code that opens the venue on Google Maps" width="150" height="150"><span>Scan to open the map</span></div>
      <div class="v-btns"><a class="btn" target="_blank" rel="noopener" href="{MAP}">View on Maps</a>{CALBTN}</div>'''),
  ('''    <p class="caps rv">With all our love</p>
    <h2 class="rv">Thank You</h2>
    <p class="msg rv">Your presence and blessings will make our day complete. We cannot wait to celebrate with you.</p>''',
   '''    <p class="caps rv">With love &amp; warm wishes</p>
    <h2 class="rv">A Warm Welcome</h2>
    <p class="msg rv">With joyful hearts, we warmly invite you to bless Subhrajit and Sukanya as they begin their journey together. Your presence will make our celebration truly complete.</p>'''),
  ('<p class="names rv">Arjun &amp; Ananya</p>', '<p class="names rv">Subhrajit &amp; Sukanya</p>'),
  ('<p class="dotted rv">12 · 02 · 2027</p>', '<p class="dotted rv">24 · 02 · 2027</p>'),
  ('With regards,<br>Banerjee &amp; Mukherjee families', 'With warm regards,<br>Sarkar Family &amp; Sen Family'),
])
rep('site/css/style.css', [('#reveal.on{max-height:340px', '#reveal.on{max-height:640px'),
  ('.ghost{', '''.prog{list-style:none;display:flex;justify-content:center;gap:10px;margin:12px auto 4px;max-width:380px}
.prog li{flex:1;padding:10px 6px;border:1px solid #d9a93e99;border-radius:14px}
.prog b{display:block;font:400 1.5rem/1.4 var(--script)}
.prog span{font:700 .64rem/1.6 var(--caps);letter-spacing:.08em}
.dark .prog li{background:#0003}.dark .prog b{color:var(--pale)}
.v-card .prog b{color:var(--maroon)}
.v-qr{margin:14px auto 0;display:inline-flex;flex-direction:column;align-items:center;padding:10px;border:1px dashed #d9a93e;border-radius:14px;background:#fff}
.v-qr img{width:150px;height:150px}
.v-qr span{font:700 .6rem/2 var(--caps);letter-spacing:.14em;text-transform:uppercase;color:var(--maroon)}
.v-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:0 10px}
.cal{background:linear-gradient(120deg,#e2b64a,#b8861f);color:#3d0709}
.ghost{''')])
rep('tools/check.py', [("'Friday 12 February 2027'", "'Wednesday 24 February 2027'")])
rep('README.md', [('Details are DEMO.', 'Client: Subhrajit Sarkar & Sukanya Sen (copied from site5). Details filled by tools/client.py (run once only).')])
