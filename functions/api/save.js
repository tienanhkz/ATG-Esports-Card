// Tiến trình trên tài khoản. Mỗi lần lưu tăng ver; máy gửi lên phải nêu đúng ver đang có, sai là máy khác đã lưu trước (409)
import { SID, json, now, ready, same, setCookie, who } from '../_lib/auth.js';
const MAX = 900e3, get = (env, uid) => env.DB.prepare('SELECT ver, data, at FROM saves WHERE uid = ?').bind(uid).first();
export async function onRequestGet({ request, env }) {
  if (!ready(env)) return json({ login: false });
  const u = await who(request, env); if (!u) return json({ login: true, user: null });
  const s = await get(env, u.id), same = s && +new URL(request.url).searchParams.get('ver') === s.ver;
  return json({ login: true, user: u, ver: s?.ver || 0, at: s?.at || 0, data: s && !same ? s.data : null });
}
export async function onRequestPut({ request, env }) {
  if (!same(request)) return json({ error: 'origin' }, 403);
  const u = await who(request, env); if (!u) return json({ error: 'login' }, 401);
  if (+request.headers.get('content-length') > MAX * 2) return json({ error: 'size' }, 413);
  let b, s; try { b = await request.json(); s = JSON.parse(b.data); } catch { return json({ error: 'json' }, 400); }
  if (b.data.length > MAX) return json({ error: 'size' }, 413);
  if (!Number.isInteger(b.ver) || b.ver < 0 || !(s?.v >= 2) || !Array.isArray(s.cards) || !s.squad) return json({ error: 'save' }, 400);
  const r = b.ver ? await env.DB.prepare('UPDATE saves SET ver = ver + 1, data = ?, at = ? WHERE uid = ? AND ver = ?').bind(b.data, now(), u.id, b.ver).run()
    : await env.DB.prepare('INSERT INTO saves (uid, ver, data, at) VALUES (?, 1, ?, ?) ON CONFLICT (uid) DO NOTHING').bind(u.id, b.data, now()).run();
  if (r.meta.changes) return json({ ver: b.ver + 1 });
  return json({ error: 'ver', ...await get(env, u.id) }, 409);
}
// Xóa tài khoản cùng toàn bộ dữ liệu
export async function onRequestDelete({ request, env }) {
  if (!same(request)) return json({ error: 'origin' }, 403);
  const u = await who(request, env); if (!u) return json({ error: 'login' }, 401);
  await env.DB.batch(['saves WHERE uid', 'sessions WHERE uid', 'users WHERE id'].map(t => env.DB.prepare(`DELETE FROM ${t} = ?`).bind(u.id)));
  return json({ ok: true }, 200, { 'set-cookie': setCookie(SID, '', 0) });
}
