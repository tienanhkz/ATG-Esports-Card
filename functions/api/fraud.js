// Trang kiểm soát gian lận, chỉ tài khoản có mã trong biến ADMINS (wrangler.toml) xem được. Người khác nhận 404 như trang không có
import { get, json, now, post, who } from '../_lib/auth.js';
import { isAdmin, suspects } from '../_lib/watch.js';
const no = () => json({ error: 'Không có trang này' }, 404);
export const onRequestGet = get(async ({ request, env }) => {
  const u = await who(request, env); if (!isAdmin(env, u)) return no();
  return json(await suspects(env));
});
// Đánh dấu đã xem: ẩn đi cho tới khi cặp đó chuyển thêm của
export const onRequestPost = post(async (b, request, env) => {
  const u = await who(request, env); if (!isAdmin(env, u)) return no();
  if (typeof b.key !== 'string' || !/^\d{1,9}>\d{1,9}$/.test(b.key) || !Number.isInteger(b.sum)) return json({ error: 'Yêu cầu không hợp lệ' }, 400);
  if (b.undo) await env.DB.prepare('DELETE FROM reviews WHERE key = ?').bind(b.key).run();
  else await env.DB.prepare('INSERT OR REPLACE INTO reviews (key, sum, by, at) VALUES (?, ?, ?, ?)').bind(b.key, b.sum, u.id, now()).run();
  return json(await suspects(env, true));
});
