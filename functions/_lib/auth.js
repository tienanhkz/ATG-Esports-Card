// Phiên đăng nhập: trình duyệt giữ mã ngẫu nhiên trong cookie HttpOnly, database chỉ giữ mã băm
export const SID = '__Host-sid', OA = '__Host-oa', TA = '__Host-ta', DAYS = 60, ITER = 100000;
const enc = s => new TextEncoder().encode(s);
export const now = () => Math.floor(Date.now() / 1000);
export const json = (o, status = 200, headers = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
export const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const rnd = (n = 32) => b64(crypto.getRandomValues(new Uint8Array(n)));
export const sha = async s => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', enc(s))));
export const cookie = (req, k) => (req.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(k + '='))?.slice(k.length + 1) || '';
export const setCookie = (k, v, age) => `${k}=${v}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
export const google = env => !!(env.GOOGLE_ID && env.GOOGLE_SECRET);
export class Bad extends Error { constructor(m, code = 400) { super(m); this.code = code; } }
// Yêu cầu ghi: phải từ chính trang này, thân là JSON nhỏ. Lỗi Bad trả nguyên lời nhắn cho người chơi
export const post = f => async ({ request, env }) => {
  try {
    if (request.headers.get('origin') !== new URL(request.url).origin) throw new Bad('Yêu cầu không hợp lệ', 403);
    const t = await request.text(); if (t.length > 2e4) throw new Bad('Yêu cầu quá lớn', 413);
    let b; try { b = t ? JSON.parse(t) : {}; } catch { throw new Bad('Yêu cầu không hợp lệ'); }
    if (!b || typeof b !== 'object') throw new Bad('Yêu cầu không hợp lệ');
    return await f(b, request, env);
  } catch (e) { if (e instanceof Bad) return json({ error: e.message }, e.code); console.log(new URL(request.url).pathname, e.stack || e.message); return json({ error: 'Máy chủ đang lỗi, thử lại sau ít phút' }, 500); }
};
export async function who(req, env) {
  const sid = cookie(req, SID); if (!sid) return null;
  return env.DB.prepare('SELECT a.id, a.uname, a.pass IS NOT NULL AS haspass, a.sub IS NOT NULL AS linked, a.atg IS NOT NULL AS atg, l.g FROM logins l JOIN accounts a ON a.id = l.uid WHERE l.hash = ? AND l.exp > ?').bind(await sha(sid), now()).first();
}
export async function me(req, env) { return await who(req, env) || (() => { throw new Bad('Phiên đăng nhập đã hết', 401); })(); }
export const view = u => u && { name: u.uname, linked: !!u.linked, atg: !!u.atg, haspass: !!u.haspass, g: !!u.g };
export async function login(env, uid, g = 0) { // trả cookie của phiên mới
  const sid = rnd();
  await env.DB.batch([env.DB.prepare('DELETE FROM logins WHERE uid = ? AND exp < ?').bind(uid, now()), env.DB.prepare('INSERT INTO logins (hash, uid, exp, g) VALUES (?, ?, ?, ?)').bind(await sha(sid), uid, now() + DAYS * 86400, g)]);
  return setCookie(SID, sid, DAYS * 86400);
}
export async function hashPass(p, salt = crypto.getRandomValues(new Uint8Array(16)), it = ITER) {
  const k = await crypto.subtle.importKey('raw', enc(p), 'PBKDF2', false, ['deriveBits']);
  return `${it}.${b64(salt)}.${b64(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it }, k, 256)))}`;
}
export async function okPass(p, h) {
  const [it, salt] = h.split('.'), x = enc(await hashPass(p, un64(salt), +it)), y = enc(h);
  let d = x.length ^ y.length; for (let i = 0; i < y.length; i++) d |= x[i] ^ y[i]; return !d;
}
export function checkName(n) {
  n = String(n ?? '').trim(); if (!/^[a-zA-Z0-9_.]{3,20}$/.test(n)) throw new Bad('Tên đăng nhập dài 3 đến 20 ký tự, chỉ gồm chữ không dấu, số, dấu chấm và gạch dưới');
  if (/^(admin|administrator|mod|moderator|atg.*|garena.*|system|support)$/i.test(n)) throw new Bad('Tên này không dùng được'); return n;
}
export function checkPass(p) { if (typeof p !== 'string' || p.length < 8 || p.length > 72) throw new Bad('Mật khẩu dài từ 8 đến 72 ký tự'); return p; }
export const dup = e => /UNIQUE/i.test(e.message);
// Chặn dò: khóa k quá n lần trong s giây thì từ chối. Địa chỉ mạng chỉ lưu dạng băm, hết hạn thì xóa
export async function limit(env, k, n, s) {
  const r = await env.DB.prepare('INSERT INTO tries (k, n, exp) VALUES (?1, 1, ?2) ON CONFLICT (k) DO UPDATE SET n = CASE WHEN exp < ?3 THEN 1 ELSE n + 1 END, exp = CASE WHEN exp < ?3 THEN ?2 ELSE exp END RETURNING n').bind(k, now() + s, now()).first();
  if (r.n > n) throw new Bad('Thử quá nhiều lần, đợi ít phút rồi làm lại', 429);
}
export const ip = async req => (await sha('ip|' + (req.headers.get('cf-connecting-ip') || ''))).slice(0, 22);
