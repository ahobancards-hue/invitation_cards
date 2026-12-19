# every local file the page points to exists (music is optional); run from site5
import re, os, datetime
h = open('site/index.html', encoding='utf-8').read()
refs = re.findall(r'(?:src|href|srcset|poster)="((?:assets|css|js)/[^"]+)"', h)
missing = [r for r in refs if not os.path.exists('site/' + r) and not r.endswith('music.mp3')]
assert not missing, missing
when = datetime.datetime.fromisoformat(re.search(r'data-when="([^"]+)"', h)[1])
assert when.strftime('%A %d %B %Y') in ('Wednesday 24 February 2027',), when
js = open('site/js/main.js', encoding='utf-8').read()
for i in re.findall(r"\$\('#([\w-]+)'\)", js):
    assert 'id="%s"' % i in h, i
print('ok', len(refs), 'files')
