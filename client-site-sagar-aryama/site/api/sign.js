// POST /api/sign  {key, name, lang:'e'|'b'}  -> {url, display}   (only the desk knows key = DASH_KEY)
const { safeEq, slugify, urlPath } = require('./_lib');

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { key, name, lang } = req.body || {};
  if (!process.env.DASH_KEY || !safeEq(key || '', process.env.DASH_KEY)) return res.status(401).json({ error: 'Not allowed' });
  if (lang !== 'e' && lang !== 'b') return res.status(400).json({ error: 'Choose a language' });
  const slug = slugify(name);
  if (!slug) return res.status(400).json({ error: 'Enter a name with at least one letter' });
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return res.status(200).json({ url: `https://${host}${urlPath(slug, lang)}`, display: slug.replace(/-/g, ' ') });
};
