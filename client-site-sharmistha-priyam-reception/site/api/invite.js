// POST {name} with the generator's token -> {ok, path, name}
const { verifySession, signInvite } = require('./_lib');

async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  const out = (code, obj) => { res.statusCode = code; res.end(JSON.stringify(obj)); };
  if (req.method !== 'POST') return out(405, { ok: false, error: 'Method not allowed' });
  if (!verifySession(req.headers['x-admin-token'])) return out(401, { ok: false, error: 'Session expired — reload the page' });
  try {
    const { name } = await body(req);
    const r = signInvite(name);
    if (!r) return out(400, { ok: false, error: 'Please enter a name' });
    return out(200, { ok: true, path: '/' + encodeURIComponent(`${r.slug}-${r.code}`).replace(/%27/g, "'"), name: r.slug.replace(/-/g, ' ') });
  } catch (_) {
    return out(400, { ok: false, error: 'Invalid request' });
  }
};
