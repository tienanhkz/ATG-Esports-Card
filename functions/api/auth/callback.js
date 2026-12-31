import { OA, cookie, google, now } from '../../_lib/auth.js';
import { backTo, enter } from '../../_lib/enter.js';
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url), back = backTo(url, OA);
  const [state, verifier, nonce, link] = cookie(request, OA).split('.'), code = url.searchParams.get('code');
  if (!google(env) || !code || !nonce || url.searchParams.get('state') !== state) return back('fail');
  try {
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ code, client_id: env.GOOGLE_ID, client_secret: env.GOOGLE_SECRET, redirect_uri: url.origin + '/api/auth/callback', grant_type: 'authorization_code', code_verifier: verifier }) });
    if (!r.ok) throw Error('google ' + r.status);
    // Thẻ định danh nhận thẳng từ Google qua HTTPS nên không cần kiểm chữ ký, vẫn kiểm đúng ứng dụng, đúng lượt đăng nhập
    const { id_token } = await r.json(), p = JSON.parse(atob(id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (p.aud !== env.GOOGLE_ID || !['https://accounts.google.com', 'accounts.google.com'].includes(p.iss) || p.nonce !== nonce || !(p.exp > now()) || !p.sub) throw Error('id_token');
    return await enter(env, request, back, 'sub', p.sub, link);
  } catch (e) { console.log('login', e.message); return back('fail'); }
}
