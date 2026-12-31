// Sang ATG Tools xin đăng nhập. verifier chỉ nằm trong cookie HttpOnly của người bấm, bên kia chỉ nhận mã băm của nó
import { TA, rnd, sha, setCookie, who } from '../../_lib/auth.js';
export async function onRequestGet({ request, env }) {
  const state = rnd(), verifier = rnd(), u = await who(request, env);
  return new Response(null, { status: 302, headers: { location: `${env.ATG_URL}/link?` + new URLSearchParams({ app: 'card', state, challenge: await sha(verifier) }), 'set-cookie': setCookie(TA, `${state}.${verifier}.${u ? u.id : 0}`, 900), 'cache-control': 'no-store' } });
}
