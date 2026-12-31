import { OA, ready, rnd, sha, setCookie } from '../../_lib/auth.js';
export async function onRequestGet({ request, env }) {
  const { origin } = new URL(request.url); if (!ready(env)) return Response.redirect(origin + '/?login=off', 302);
  const state = rnd(), verifier = rnd(), nonce = rnd();
  const q = new URLSearchParams({ client_id: env.GOOGLE_ID, redirect_uri: origin + '/api/auth/callback', response_type: 'code', scope: 'openid profile', state, nonce, code_challenge: await sha(verifier), code_challenge_method: 'S256', prompt: 'select_account' });
  return new Response(null, { status: 302, headers: { location: 'https://accounts.google.com/o/oauth2/v2/auth?' + q, 'set-cookie': setCookie(OA, `${state}.${verifier}.${nonce}`, 600), 'cache-control': 'no-store' } });
}
