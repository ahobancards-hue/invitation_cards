// Every single-segment URL lands here (see vercel.json):
//   /<ADMIN_PORTAL_KEY>      -> the private link generator
//   /<name-slug>-<code>      -> the invitation, personalised, only if the signature is valid
//   anything else            -> 404
const fs = require('node:fs');
const path = require('node:path');
const { safeEqual, verifySegment, signSession } = require('./_lib');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const NOT_FOUND = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>404 · Invitation not found</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 50% 35%,#fbf4e6,#f0dfc0 70%);
font-family:Georgia,serif;color:#4e0912;text-align:center}.b{max-width:420px;padding:40px 28px;border-radius:200px 200px 22px 22px;background:#fffaf0;
border:1.5px solid #d4a04a;box-shadow:inset 0 0 0 7px #fffaf0,inset 0 0 0 8.5px #d4a04a,0 24px 50px -24px rgba(78,9,18,.4)}
h1{margin:10px 0 6px;font-size:54px;color:#c1121f}h2{margin:0 0 12px;font-size:20px}p{margin:0;font-size:15px;line-height:1.6;color:#6b3a2e}</style>
</head><body><div class="b"><h1>404</h1><h2>Invitation not found</h2>
<p>This invitation link is not valid. Please ask the family for your personal invitation link.</p></div></body></html>`;

function send(res, code, html) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.end(html);
}

module.exports = (req, res) => {
  const seg = String((req.query && req.query.seg) || '');
  try {
    const key = process.env.ADMIN_PORTAL_KEY || require('./_keys').ADMIN_PORTAL_KEY;
    if (key && safeEqual(seg, key)) {
      const html = fs.readFileSync(path.join(process.cwd(), 'api', '_portal.html'), 'utf8')
        .replace('__TOKEN__', signSession());
      return send(res, 200, html);
    }
    const name = verifySegment(seg);
    if (!name) return send(res, 404, NOT_FOUND);
    let html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
    html = html
      .replace('<head>', '<head>\n<base href="/">')
      .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="Dear ${esc(name)}, you are cordially invited · Sanjana &amp; Arijit">`)
      .replace('</head>', `<meta name="invitee" content="${esc(name)}">\n<meta name="robots" content="noindex">\n</head>`);
    return send(res, 200, html);
  } catch (e) {
    return send(res, 404, NOT_FOUND);
  }
};
