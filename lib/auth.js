const crypto = require('crypto');

const COOKIE = 'ssc_admin';
const MAX_AGE_MS = 1000 * 60 * 60 * 12; // 12 hours

function secret() {
  return process.env.SESSION_SECRET ||
    crypto.createHash('sha256').update('ssc:' + (process.env.ADMIN_PASSWORD || '')).digest('hex');
}
function sign(value) {
  return crypto.createHmac('sha256', secret()).update(value).digest('hex');
}
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}
function loginEnabled() { return Boolean(process.env.ADMIN_PASSWORD); }
function checkPassword(pw) { return loginEnabled() && safeEqual(pw || '', process.env.ADMIN_PASSWORD); }

function readCookie(req) {
  const raw = req.headers.cookie || '';
  const hit = raw.split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='));
  return hit ? decodeURIComponent(hit.slice(COOKIE.length + 1)) : null;
}
function issue(res, req) {
  const exp = String(Date.now() + MAX_AGE_MS);
  const token = exp + '.' + sign(exp);
  const secure = req.secure ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${MAX_AGE_MS / 1000}${secure}`);
}
function clear(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}
function isAuthed(req) {
  if (!loginEnabled()) return false;
  const token = readCookie(req);
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp));
}
function requireAuth(req, res, next) {
  if (isAuthed(req)) return next();
  if (req.originalUrl.includes('/api/')) return res.status(401).json({ error: 'Not signed in' });
  return res.redirect('/admin/login');
}
module.exports = { checkPassword, loginEnabled, issue, clear, isAuthed, requireAuth };
