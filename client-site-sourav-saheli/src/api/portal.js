const fs = require('node:fs');
const path = require('node:path');
const { safeEqual, signSession } = require('./_lib');

const NOT_FOUND_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>404 · Page Not Found</title>
<style>
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
    background: radial-gradient(circle at 50% 35%, #6e101c 0%, #3a060d 70%, #240307 100%);
    font-family: system-ui, -apple-system, sans-serif; color: #fbf4e6; text-align: center;
  }
  .box {
    max-width: 420px; padding: 36px 28px; border-radius: 18px;
    background: rgba(255, 250, 240, 0.08); border: 1.5px solid rgba(243, 213, 143, 0.55);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
  }
  h1 { margin: 0 0 8px; font-size: 48px; color: #f3d58f; letter-spacing: 0.06em; }
  h2 { margin: 0 0 12px; font-size: 20px; font-weight: 600; }
  p { margin: 0; font-size: 14px; line-height: 1.6; color: rgba(251, 244, 230, 0.8); }
</style>
</head>
<body>
  <div class="box">
    <h1>404</h1>
    <h2>Page Not Found</h2>
    <p>The page you requested does not exist.</p>
  </div>
</body>
</html>`;

module.exports = (req, res) => {
  const { id } = req.query || {};
  const expected = process.env.ADMIN_PORTAL_KEY;
  if (!expected || !id || !safeEqual(String(id).trim(), expected)) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.end(NOT_FOUND_HTML);
  }

  const token = signSession('portal');
  const htmlPath = path.join(process.cwd(), 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');
  html = html.replace('</head>', `<meta name="admin-token" content="${token}">\n</head>`);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.end(html);
};
