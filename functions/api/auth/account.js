// Xóa tài khoản game cùng toàn bộ dữ liệu. Tài khoản ATG Tools không bị ảnh hưởng
import { json, me, post, setCookie, SID } from '../../_lib/auth.js';
export const onRequestDelete = post(async (_, req, env) => {
  const u = await me(req, env);
  await env.DB.batch([env.DB.prepare('UPDATE offers SET status = 2 WHERE uid = ? AND status IN (0, 1)').bind(u.id), // tin đang bán rút khỏi chợ, hạng bên dưới dồn lên
    env.DB.prepare('UPDATE ladder SET rank = rank - 1 WHERE rank > (SELECT rank FROM ladder WHERE uid = ?)').bind(u.id), env.DB.prepare('DELETE FROM ladder WHERE uid = ?').bind(u.id),
    ...['games WHERE uid', 'backups WHERE uid', 'logins WHERE uid', 'accounts WHERE id'].map(t => env.DB.prepare(`DELETE FROM ${t} = ?`).bind(u.id))]);
  return json({ ok: true }, 200, { 'set-cookie': setCookie(SID, '', 0) });
});
