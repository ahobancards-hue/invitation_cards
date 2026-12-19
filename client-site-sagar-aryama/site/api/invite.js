// GET /<anything>  (rewritten here by vercel.json)
//   = DASH_KEY        -> invitation desk
//   = valid signed    -> the invite page in its language, with "Dear {name}"
//   otherwise         -> 404
const fs = require('fs');
const path = require('path');
const { safeEq, parse, urlPath } = require('./_lib');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const read = f => fs.readFileSync(path.join(process.cwd(), f), 'utf8');

const NOT_FOUND = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>404 · Invitation not found</title><meta name="robots" content="noindex">
<style>body{margin:0;min-height:100svh;display:grid;place-items:center;background:#8f0f1f;color:#fbf1e1;font:18px/1.6 Georgia,serif;text-align:center;padding:24px}
h1{font-size:72px;margin:0;color:#ecba4a}p{max-width:420px;margin:8px auto}</style></head>
<body><main><h1>404</h1><p>This invitation link is not valid.</p><p>অনুগ্রহ করে আপনার পাঠানো আসল লিংকটি ব্যবহার করুন।</p></main></body></html>`;

module.exports = (req, res) => {
  const raw = String(req.query.slug || '');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  if (process.env.DASH_KEY && safeEq(raw, process.env.DASH_KEY)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    return res.status(200).send(fs.readFileSync(path.join(__dirname, '_dashboard.html'), 'utf8'));
  }

  const inv = parse(raw);
  if (!inv) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(404).send(NOT_FOUND);
  }

  const en = inv.lang === 'e';
  const self = urlPath(inv.slug, inv.lang), other = urlPath(inv.slug, en ? 'b' : 'e');
  const dear = en ? `Dear ${esc(inv.name)},` : `প্রিয় ${esc(inv.name)},`;
  const html = read(en ? 'index.html' : 'bn.html')
    .replace(en ? '<p class="lipi in-dear">Dear Guest,</p>' : '<p class="lipi in-dear">প্রিয় অতিথি,</p>', `<p class="lipi in-dear">${dear}</p>`)
    .replace('<a href="bn.html"', `<a href="${en ? other : self}"`)   // B/E toggle keeps the name
    .replace('<a href="index.html"', `<a href="${en ? self : other}"`);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
  return res.status(200).send(html);
};
