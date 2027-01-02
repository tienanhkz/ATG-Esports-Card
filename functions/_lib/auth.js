// Phiên đăng nhập: trình duyệt giữ mã ngẫu nhiên trong cookie HttpOnly, database chỉ giữ mã băm
export const SID = '__Host-sid', TA = '__Host-ta', DAYS = 60;
export const now = () => Math.floor(Date.now() / 1000);
export const json = (o, status = 200, headers = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const rnd = () => b64(crypto.getRandomValues(new Uint8Array(32)));
export const sha = async s => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
export const cookie = (req, k) => (req.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(k + '='))?.slice(k.length + 1) || '';
export const setCookie = (k, v, age) => `${k}=${v}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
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
// Chỉ nhận tài khoản đã gắn ATG Tools; phiên của cách đăng nhập cũ phải vào lại
export async function who(req, env) {
  const sid = cookie(req, SID); if (!sid) return null;
  return env.DB.prepare('SELECT a.id, a.uname AS name, a.again FROM logins l JOIN accounts a ON a.id = l.uid WHERE l.hash = ? AND l.exp > ? AND a.atg IS NOT NULL').bind(await sha(sid), now()).first();
}
export async function me(req, env) { return await who(req, env) || (() => { throw new Bad('Phiên đăng nhập đã hết', 401); })(); }
export async function login(env, uid) { // trả cookie của phiên mới
  const sid = rnd();
  await env.DB.batch([env.DB.prepare('DELETE FROM logins WHERE uid = ? AND exp < ?').bind(uid, now()), env.DB.prepare('INSERT INTO logins (hash, uid, exp) VALUES (?, ?, ?)').bind(await sha(sid), uid, now() + DAYS * 86400)]);
  return setCookie(SID, sid, DAYS * 86400);
}
