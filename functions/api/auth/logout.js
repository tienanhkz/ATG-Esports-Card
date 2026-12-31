import { SID, cookie, json, same, setCookie, sha } from '../../_lib/auth.js';
export async function onRequestPost({ request, env }) {
  if (!same(request)) return json({ error: 'origin' }, 403);
  const sid = cookie(request, SID); if (sid) await env.DB.prepare('DELETE FROM sessions WHERE hash = ?').bind(await sha(sid)).run();
  return json({ ok: true }, 200, { 'set-cookie': setCookie(SID, '', 0) });
}
