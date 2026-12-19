const { verifySession, signInvite, readJsonBody } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
  }
  const token = req.headers['x-admin-token'];
  if (!verifySession(token)) {
    res.statusCode = 401;
    return res.end(JSON.stringify({ ok: false, error: 'Unauthorized' }));
  }
  try {
    const { name, salt } = await readJsonBody(req);
    const result = signInvite(name, salt);
    if (!result) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ ok: false, error: 'Name is required' }));
    }
    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true, slug: result.slug, code: result.code }));
  } catch (_) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ ok: false, error: 'Invalid request' }));
  }
};
