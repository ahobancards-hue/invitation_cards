// Signed invite links:  /<Name-Slug>-<lang><sig>
//   lang = e (English page) | b (Bengali page)
//   sig  = 12 chars of HMAC-SHA256(INVITE_SECRET, slug|lang) — any edit to the link breaks it -> 404
const crypto = require('crypto');

const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

// letters (any script), combining marks and digits survive; everything else becomes "-"
function slugify(name) {
  return String(name || '').normalize('NFC')
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
}

function sig(slug, lang) {
  const secret = process.env.INVITE_SECRET;
  if (!secret) throw new Error('INVITE_SECRET not set');
  const h = crypto.createHmac('sha256', secret).update(slug + '|' + lang).digest();
  return (h.readBigUInt64BE(0) >> 2n).toString(36).padStart(12, '0'); // 62 bits
}

const makePath = (slug, lang) => `${slug}-${lang}${sig(slug, lang)}`;
const urlPath = (slug, lang) => '/' + encodeURIComponent(makePath(slug, lang));

// raw path segment -> { slug, lang, name } or null
function parse(raw) {
  let s;
  try { s = decodeURIComponent(String(raw)); } catch { return null; }
  s = s.normalize('NFC');
  const m = /^(.+)-([eb])([0-9a-z]{12})$/u.exec(s);
  if (!m) return null;
  const [, slug, lang, code] = m;
  if (slugify(slug) !== slug) return null;
  if (!process.env.INVITE_SECRET || !safeEq(sig(slug, lang), code)) return null;
  return { slug, lang, name: slug.replace(/-/g, ' ') };
}

module.exports = { safeEq, slugify, makePath, urlPath, parse };

// self-check: node api/_lib.js
if (require.main === module) {
  const assert = require('assert');
  process.env.INVITE_SECRET = process.env.INVITE_SECRET || 'test-secret';
  assert.equal(slugify('  Mr. & Mrs. Ghosh '), 'Mr-and-Mrs-Ghosh');
  assert.equal(slugify('সুমন কাকু'), 'সুমন-কাকু');
  const p = makePath('Rahul-Das', 'e');
  assert.deepEqual(parse(p), { slug: 'Rahul-Das', lang: 'e', name: 'Rahul Das' });
  assert.equal(parse(p.replace('Rahul', 'Rahol')), null);          // name edited
  assert.equal(parse(p.replace('-e', '-b')), null);                // language flipped
  assert.equal(parse(p.slice(0, -1) + (p.endsWith('a') ? 'b' : 'a')), null); // code edited
  assert.equal(parse(encodeURIComponent(makePath('সুমন-কাকু', 'b'))).name, 'সুমন কাকু');
  console.log('lib ok');
}
