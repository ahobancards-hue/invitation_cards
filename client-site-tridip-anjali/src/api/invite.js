const fs = require('fs');
const path = require('path');
const { verifyInvite } = require('./_crypto');

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = (req, res) => {
  const invite = req.query && req.query.invite;
  const guestName = verifyInvite(invite);

  if (!guestName) {
    res.setHeader('Cache-Control', 'no-store');
    const notFoundPath = path.join(process.cwd(), '404.html');
    const html404 = fs.existsSync(notFoundPath)
      ? fs.readFileSync(notFoundPath, 'utf8')
      : '<h1>404 - Page Not Found</h1>';
    res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8').send(html404);
    return;
  }

  const indexPath = path.join(process.cwd(), 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  const safeName = escapeHtml(guestName);

  html = html.replace(
    '<p class="cc-top">॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥</p>',
    `<p class="cc-top">॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥</p>\n    <p class="cc-guest">Dear <b>${safeName}</b>, you are invited to</p>`
  );
  html = html.replace(
    '<meta property="og:title" content="শুভ পরিণয় · ত্রিদীপ ও অঞ্জলী">',
    `<meta property="og:title" content="Dear ${safeName} · অঞ্জলী ও ত্রিদীপের শুভ পরিণয়">`
  );

  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(html);
};
