// Signed personal invite links: /<name-slug>-<code>, code = 4-char salt + 6-char HMAC of (slug:salt).
// Changing a single character of the name or the code breaks the signature -> 404.
const crypto = require('node:crypto');

function secret() {
  const s = process.env.INVITE_SECRET || require('./_keys').INVITE_SECRET;
  if (!s) throw new Error('INVITE_SECRET is not configured');
  return s;
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a), 'utf8');
  const bb = Buffer.from(String(b), 'utf8');
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';

function sig(slug, salt) {
  const raw = crypto.createHmac('sha256', secret()).update(`${slug}:${salt}`).digest();
  let out = '';
  for (let i = 0; i < 6; i++) out += ALPHA[raw[i] % ALPHA.length];
  return out;
}

// "Mr. Rahul  Das" -> "Mr.-Rahul-Das" (letters of any script, digits, . and ' kept; case kept and signed)
function slugify(name) {
  return String(name || '').normalize('NFC').trim().slice(0, 60)
    .replace(/&/g, ' and ').replace(/[^\p{L}\p{M}\p{N}.' ]+/gu, ' ').trim().replace(/\s+/g, '-');
}

function signInvite(name) {
  const slug = slugify(name);
  if (!slug) return null;
  // salt derived from the name, so the same name always gives the same link (it doesn't jump around while typing)
  const bytes = crypto.createHmac('sha256', secret()).update(`salt:${slug}`).digest();
  let salt = '';
  for (let i = 0; i < 4; i++) salt += ALPHA[bytes[i] % ALPHA.length];
  return { slug, code: salt + sig(slug, salt) };
}

// seg is the whole path segment "<slug>-<code>"; returns the display name or null
function verifySegment(seg) {
  let s;
  try { s = decodeURIComponent(String(seg || '')).normalize('NFC'); } catch (_) { return null; }
  const m = /^(.+)-([a-z0-9]{10})$/.exec(s);
  if (!m) return null;
  const [, slug, code] = m;
  if (slug !== slugify(slug.replace(/-/g, ' '))) return null;
  if (!safeEqual(code.slice(4), sig(slug, code.slice(0, 4)))) return null;
  return slug.replace(/-/g, ' ');
}

// short-lived token the generator page sends with each request
function signSession() {
  const exp = Date.now() + 1000 * 60 * 60 * 12;
  const mac = crypto.createHmac('sha256', secret()).update(`portal.${exp}`).digest('base64url');
  return `${exp}.${mac}`;
}

function verifySession(token) {
  const [expStr, mac] = String(token || '').split('.');
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp || !mac) return false;
  return safeEqual(mac, crypto.createHmac('sha256', secret()).update(`portal.${exp}`).digest('base64url'));
}

module.exports = { safeEqual, slugify, signInvite, verifySegment, signSession, verifySession };
