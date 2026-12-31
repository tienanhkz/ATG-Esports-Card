// Cách đăng nhập duy nhất: sang ATG Tools xin phép. verifier chỉ nằm trong cookie HttpOnly của người bấm, bên kia chỉ nhận mã băm của nó
import { TA, rnd, sha, setCookie } from '../../_lib/auth.js';
export async function onRequestGet({ env }) {
  const state = rnd(), verifier = rnd();
  return new Response(null, { status: 302, headers: { location: `${env.ATG_URL}/link?` + new URLSearchParams({ app: 'card', state, challenge: await sha(verifier) }), 'set-cookie': setCookie(TA, `${state}.${verifier}`, 900), 'cache-control': 'no-store' } });
}
