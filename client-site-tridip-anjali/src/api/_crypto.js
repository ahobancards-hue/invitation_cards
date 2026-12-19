const crypto = require('crypto');

const SECRET = process.env.INVITE_SECRET || 'ta-2027-sankrail-hmac-secret-9x7k2m';
const ALNUM = 'abcdefghjkmnpqrstuvwxyz23456789';

function randomNonce(len = 3) {
  const bytes = crypto.randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i++) out += ALNUM[bytes[i] % ALNUM.length];
  return out;
}

function makeSlug(name) {
  return String(name || '')
    .trim()
    .slice(0, 50)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function hmac5(input) {
  return crypto
    .createHmac('sha256', SECRET)
    .update(input)
    .digest('hex')
    .slice(0, 5);
}

function signInvite(name) {
  const slug = makeSlug(name);
  if (!slug) return null;
  const nonce = randomNonce(3);
  const sig = hmac5(`${slug}:${nonce}`);
  return `${slug}-${nonce}${sig}`;
}

function verifyInvite(inviteParam) {
  if (!inviteParam || typeof inviteParam !== 'string') return null;
  const idx = inviteParam.lastIndexOf('-');
  if (idx <= 0) return null;
  const slug = inviteParam.slice(0, idx);
  const code = inviteParam.slice(idx + 1);
  if (code.length !== 8) return null;
  const nonce = code.slice(0, 3);
  const sig = code.slice(3);
  const expected = hmac5(`${slug}:${nonce}`);
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return slug
    .split('-')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

module.exports = { signInvite, verifyInvite };
