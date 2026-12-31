import { DAYS, OA, SID, cookie, now, ready, rnd, setCookie, sha } from '../../_lib/auth.js';
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url), back = (q, ...cs) => { const h = new Headers({ location: url.origin + '/' + q, 'cache-control': 'no-store' }); for (const c of [setCookie(OA, '', 0), ...cs]) h.append('set-cookie', c); return new Response(null, { status: 302, headers: h }); };
  const [state, verifier, nonce] = cookie(request, OA).split('.'), code = url.searchParams.get('code');
  if (!ready(env) || !code || !nonce || url.searchParams.get('state') !== state) return back('?login=fail');
  try {
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ code, client_id: env.GOOGLE_ID, client_secret: env.GOOGLE_SECRET, redirect_uri: url.origin + '/api/auth/callback', grant_type: 'authorization_code', code_verifier: verifier }) });
    if (!r.ok) throw Error('google ' + r.status);
    // Thẻ định danh nhận thẳng từ Google qua HTTPS nên không cần kiểm chữ ký, vẫn kiểm đúng ứng dụng, đúng lượt đăng nhập
    const { id_token } = await r.json(), p = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    if (p.aud !== env.GOOGLE_ID || !['https://accounts.google.com', 'accounts.google.com'].includes(p.iss) || p.nonce !== nonce || !(p.exp > now()) || !p.sub) throw Error('id_token');
    const u = await env.DB.prepare('INSERT INTO users (sub, name, created) VALUES (?, ?, ?) ON CONFLICT (sub) DO UPDATE SET name = excluded.name RETURNING id').bind(p.sub, String(p.name || 'Người chơi').slice(0, 60), now()).first();
    const sid = rnd();
    await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE uid = ? AND exp < ?').bind(u.id, now()), env.DB.prepare('INSERT INTO sessions (hash, uid, exp) VALUES (?, ?, ?)').bind(await sha(sid), u.id, now() + DAYS * 86400)]);
    return back('?login=ok', setCookie(SID, sid, DAYS * 86400));
  } catch (e) { console.log('login', e.message); return back('?login=fail'); }
}
