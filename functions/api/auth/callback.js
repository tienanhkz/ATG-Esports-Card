import { OA, cookie, dup, google, login, now, setCookie, who } from '../../_lib/auth.js';
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url), back = (q, ...cs) => { const h = new Headers({ location: url.origin + '/?login=' + q, 'cache-control': 'no-store' }); for (const c of [setCookie(OA, '', 0), ...cs]) h.append('set-cookie', c); return new Response(null, { status: 302, headers: h }); };
  const [state, verifier, nonce, link] = cookie(request, OA).split('.'), code = url.searchParams.get('code');
  if (!google(env) || !code || !nonce || url.searchParams.get('state') !== state) return back('fail');
  try {
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ code, client_id: env.GOOGLE_ID, client_secret: env.GOOGLE_SECRET, redirect_uri: url.origin + '/api/auth/callback', grant_type: 'authorization_code', code_verifier: verifier }) });
    if (!r.ok) throw Error('google ' + r.status);
    // Thẻ định danh nhận thẳng từ Google qua HTTPS nên không cần kiểm chữ ký, vẫn kiểm đúng ứng dụng, đúng lượt đăng nhập
    const { id_token } = await r.json(), p = JSON.parse(atob(id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (p.aud !== env.GOOGLE_ID || !['https://accounts.google.com', 'accounts.google.com'].includes(p.iss) || p.nonce !== nonce || !(p.exp > now()) || !p.sub) throw Error('id_token');
    if (+link) {
      const u = await who(request, env); if (u?.id !== +link) return back('fail');
      try { await env.DB.prepare('UPDATE accounts SET sub = ? WHERE id = ? AND sub IS NULL').bind(p.sub, u.id).run(); } catch (e) { if (dup(e)) return back('used'); throw e; }
      return back('linked');
    }
    const u = await env.DB.prepare('INSERT INTO accounts (sub, created) VALUES (?, ?) ON CONFLICT (sub) DO UPDATE SET sub = excluded.sub RETURNING id').bind(p.sub, now()).first();
    return back('ok', await login(env, u.id, 1));
  } catch (e) { console.log('login', e.message); return back('fail'); }
}
