const { signInvite } = require('./_crypto');

module.exports = (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const name = String(body.name || '').trim().slice(0, 50);
  if (!name) {
    res.status(200).json({ path: '/' });
    return;
  }
  const invite = signInvite(name);
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ path: invite ? `/${encodeURIComponent(invite)}` : '/' });
};
