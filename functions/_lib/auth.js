// Phiên đăng nhập: trình duyệt giữ mã ngẫu nhiên trong cookie HttpOnly, database chỉ giữ mã băm
export const SID = '__Host-sid', OA = '__Host-oa', DAYS = 60;
export const now = () => Math.floor(Date.now() / 1000);
export const json = (o, status = 200, headers = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
export const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const rnd = () => b64(crypto.getRandomValues(new Uint8Array(32)));
export const sha = async s => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
export const cookie = (req, k) => (req.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(k + '='))?.slice(k.length + 1) || '';
export const setCookie = (k, v, age) => `${k}=${v}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
export const ready = env => !!(env.GOOGLE_ID && env.GOOGLE_SECRET && env.DB);
// Yêu cầu ghi phải xuất phát từ chính trang này
export const same = req => req.headers.get('origin') === new URL(req.url).origin;
export async function who(req, env) {
  const sid = cookie(req, SID); if (!sid || !env.DB) return null;
  return env.DB.prepare('SELECT u.id, u.name FROM sessions s JOIN users u ON u.id = s.uid WHERE s.hash = ? AND s.exp > ?').bind(await sha(sid), now()).first();
}
