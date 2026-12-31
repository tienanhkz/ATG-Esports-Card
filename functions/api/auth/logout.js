import { SID, cookie, json, post, setCookie, sha } from '../../_lib/auth.js';
export const onRequestPost = post(async (_, req, env) => {
  const sid = cookie(req, SID); if (sid) await env.DB.prepare('DELETE FROM logins WHERE hash = ?').bind(await sha(sid)).run();
  return json({ ok: true }, 200, { 'set-cookie': setCookie(SID, '', 0) });
});
