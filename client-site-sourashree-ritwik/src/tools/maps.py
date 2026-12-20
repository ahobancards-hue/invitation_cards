"""Draws the two venue maps from OpenStreetMap data, in the site's colours, with Bengali labels.
Run from src:  python tools/maps.py <osm.json from overpass> <work folder>"""
import json, pathlib, subprocess, sys
from PIL import Image

W, H, M = 400, 300, 2.35   # drawing size, metres per unit
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
VENUES = [('map-shagun', 22.6660456, 88.3452173), ('map-royal', 22.6643538, 88.3447943)]
# label, lat, lng, text anchor, dx, dy
PLACES = [('উত্তরপাড়া স্টেশন', 22.6670459, 88.3411458, 'start', 10, 5),
          ('টেলিফোন এক্সচেঞ্জ', 22.66634, 88.34372, 'middle', -12, 20),
          ('স্টেট জেনারেল হাসপাতাল', 22.663208, 88.3435006, 'middle', 0, 19),
          ('কেয়ার নার্সিং হোম', 22.6644929, 88.3482378, 'end', 40, 19)]
WIDTH = {'primary': 11, 'secondary': 11, 'tertiary': 8, 'residential': 4.5, 'living_street': 4.5}
data = json.load(open(sys.argv[1], encoding='utf-8'))['elements']
work = pathlib.Path(sys.argv[2])


def svg(i, lat0, lng0):
    xy = lambda lat, lng: (W / 2 + (lng - lng0) * 102723 / M, H / 2 + 14 - (lat - lat0) * 110900 / M)
    path = lambda e: 'M' + 'L'.join('%.1f %.1f' % xy(g['lat'], g['lon']) for g in e['geometry'])
    ways = [e for e in data if e['type'] == 'way' and 'geometry' in e]
    of = lambda k, v: [e for e in ways if e['tags'].get(k) == v]
    o = [f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#f6ead0"/>']
    o += [f'<path d="{path(e)}Z" fill="#a9d0d6"/>' for e in of('natural', 'water')]
    for casing in (1, 0):
        for kind, w in sorted(WIDTH.items(), key=lambda kv: kv[1]):
            col = '#dcbf83' if casing else ('#f7c844' if kind in ('primary', 'secondary') else '#fffdf6')
            o += [f'<path d="{path(e)}" fill="none" stroke="{col}" stroke-width="{w + 2 * casing}" stroke-linecap="round" stroke-linejoin="round"/>' for e in of('highway', kind)]
    for e in of('railway', 'rail'):
        o.append(f'<path d="{path(e)}" fill="none" stroke="#6b4a3a" stroke-width="2"/>')
    for name, lat, lng, anchor, dx, dy in PLACES:
        x, y = xy(lat, lng)
        if y > H - 30: continue   # no room for its label
        o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5" fill="#1d5a2c" stroke="#fffdf6" stroke-width="2"/><text x="{x + dx:.1f}" y="{y + dy:.1f}" text-anchor="{anchor}">{name}</text>')
    o.append(f'<g transform="translate({W / 2} {H / 2 + 14})"><ellipse rx="13" ry="5" fill="#4e0912" opacity=".28"/>'
             '<path d="M0 0C-20-24-21-54 0-54S20-24 0 0Z" fill="#c1121f" stroke="#fffdf6" stroke-width="3"/><circle cy="-35" r="7.5" fill="#fffdf6"/></g></svg>')
    return ''.join(o)


page = ('<meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@600&display=block">'
        '<style>body{margin:0;display:flex;width:800px}svg{flex:none}text{font:600 16px "Anek Bangla";fill:#4e0912;stroke:#fffaf0;stroke-width:4.5px;paint-order:stroke;stroke-linejoin:round}</style>'
        + ''.join(svg(i, la, ln) for i, (_, la, ln) in enumerate(VENUES)))
(work / 'maps.html').write_text(page, encoding='utf-8')
subprocess.run([CHROME, '--headless=new', '--hide-scrollbars', '--force-device-scale-factor=3', '--window-size=800,300', '--virtual-time-budget=8000',
                f'--user-data-dir={work / "chrome-maps"}', f'--screenshot={work / "maps.png"}', (work / 'maps.html').as_uri()], check=True, capture_output=True, timeout=90)
shot = Image.open(work / 'maps.png').convert('RGB')
for i, (name, *_) in enumerate(VENUES):
    shot.crop((i * W * 3, 0, (i + 1) * W * 3, H * 3)).resize((1000, 750), Image.LANCZOS).save(f'assets/{name}.webp', quality=82, method=6)
