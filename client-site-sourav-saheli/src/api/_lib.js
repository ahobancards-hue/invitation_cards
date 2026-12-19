const crypto = require('node:crypto');

const COOKIE_NAME = 'sousah_session';

function getSecret() {
  const s = process.env.INVITE_SECRET;
  if (!s) throw new Error('INVITE_SECRET is not configured');
  return s;
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a), 'utf8');
  const bb = Buffer.from(String(b), 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function hmacCode(slug, salt) {
  return crypto
    .createHmac('sha256', getSecret())
    .update(`${slug.toLowerCase()}:${salt}`)
    .digest('base64url')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 6)
    .toLowerCase();
}

function generateSalt() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(4);
  let out = '';
  for (let i = 0; i < 4; i++) out += chars[bytes[i] % chars.length];
  return out;
}

function signInvite(rawName, customSalt) {
  const slug = String(rawName || '').trim().replace(/\s+/g, '-').replace(/[/?#%&]+/g, '');
  if (!slug) return null;
  const salt = customSalt && /^[a-z0-9]{4}$/i.test(customSalt) ? customSalt.toLowerCase() : generateSalt();
  const sig = hmacCode(slug, salt);
  return { slug, code: `${salt}${sig}` };
}

function verifyInvite(slugParam, codeParam) {
  if (!slugParam || !codeParam) return false;
  const code = String(codeParam).trim().toLowerCase();
  if (!/^[a-z0-9]{10}$/.test(code)) return false;
  let slug;
  try {
    slug = decodeURIComponent(String(slugParam)).trim();
  } catch (_) {
    return false;
  }
  if (!slug) return false;
  const salt = code.slice(0, 4);
  const sig = code.slice(4);
  const expected = hmacCode(slug, salt);
  return safeEqual(sig, expected);
}

function signSession(id) {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = `${id}.${exp}`;
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySession(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [id, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expected = crypto.createHmac('sha256', getSecret()).update(`${id}.${expStr}`).digest('base64url');
  return safeEqual(sig, expected);
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function isAuthenticated(req) {
  const cookies = parseCookies(req);
  return verifySession(cookies[COOKIE_NAME]);
}

function setSessionCookie(res, token) {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${60 * 60 * 24 * 7}`
  );
}

function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`
  );
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

module.exports = {
  safeEqual,
  signInvite,
  verifyInvite,
  signSession,
  verifySession,
  isAuthenticated,
  setSessionCookie,
  clearSessionCookie,
  readJsonBody,
};
