// Xóa tài khoản game cùng toàn bộ dữ liệu. Tài khoản ATG Tools không bị ảnh hưởng
import { json, me, post, setCookie, SID } from '../../_lib/auth.js';
export const onRequestDelete = post(async (_, req, env) => {
  const u = await me(req, env);
  await env.DB.batch(['games WHERE uid', 'backups WHERE uid', 'logins WHERE uid', 'accounts WHERE id'].map(t => env.DB.prepare(`DELETE FROM ${t} = ?`).bind(u.id)));
  return json({ ok: true }, 200, { 'set-cookie': setCookie(SID, '', 0) });
});
