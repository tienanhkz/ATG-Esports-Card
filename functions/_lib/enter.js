// Chung cho Google và ATG Tools: từ mã người dùng của bên đó (cột col) ra tài khoản game, hoặc liên kết vào tài khoản đang đăng nhập
import { dup, login, now, setCookie, who } from './auth.js';
export const backTo = (url, clear) => (q, ...cs) => { const h = new Headers({ location: url.origin + '/?login=' + q, 'cache-control': 'no-store' }); for (const c of [setCookie(clear, '', 0), ...cs]) h.append('set-cookie', c); return new Response(null, { status: 302, headers: h }); };
export async function enter(env, request, back, col, id, link, name) { // col chỉ là 'sub' hoặc 'atg', viết cứng ở nơi gọi. name: tên đăng nhập muốn đặt sẵn
  if (+link) {
    const u = await who(request, env); if (u?.id !== +link) return back('fail');
    let r; try { r = await env.DB.prepare(`UPDATE accounts SET ${col} = ? WHERE id = ? AND ${col} IS NULL`).bind(id, u.id).run(); } catch (e) { if (dup(e)) return back('used'); throw e; }
    return back(r.meta.changes ? 'linked' : 'has');
  }
  let u = await env.DB.prepare(`SELECT id FROM accounts WHERE ${col} = ?`).bind(id).first();
  if (!u) {
    const add = n => env.DB.prepare(`INSERT INTO accounts (${col}, uname, created) VALUES (?, ?, ?) RETURNING id`).bind(id, n, now()).first();
    try { u = await add(name || null); } catch (e) { if (!dup(e)) throw e; u = await env.DB.prepare(`SELECT id FROM accounts WHERE ${col} = ?`).bind(id).first() || await add(null); } // tên đã có người dùng: vào rồi tự đặt tên khác
  }
  return back('ok', await login(env, u.id, 1));
}
