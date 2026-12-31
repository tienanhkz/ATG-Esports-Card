// Đặt tên đăng nhập (tài khoản mới từ Google), đổi mật khẩu, xóa tài khoản
import { Bad, checkName, checkPass, dup, hashPass, json, limit, login, me, okPass, post, setCookie, SID } from '../../_lib/auth.js';
export const onRequestPost = post(async (b, req, env) => {
  const u = await me(req, env);
  if (b.do === 'setup') {
    if (u.uname) throw new Bad('Tài khoản đã có tên đăng nhập');
    const name = checkName(b.username), pass = await hashPass(checkPass(b.password));
    try { await env.DB.prepare('UPDATE accounts SET uname = ?, pass = ? WHERE id = ? AND uname IS NULL').bind(name, pass, u.id).run(); } catch (e) { if (dup(e)) throw new Bad('Tên này đã có người dùng'); throw e; }
    return json({ ok: true });
  }
  const real = async () => { await limit(env, 'pw|' + u.id, 8, 900); const r = await env.DB.prepare('SELECT pass FROM accounts WHERE id = ?').bind(u.id).first(); if (!await okPass(String(b.old ?? '').slice(0, 100), r.pass)) throw new Bad('Mật khẩu hiện tại chưa đúng'); };
  if (b.do === 'password') {
    const pass = checkPass(b.password); if (u.haspass && !u.g) await real(); // vào bằng Google thì đặt lại được khi quên
    await env.DB.batch([env.DB.prepare('UPDATE accounts SET pass = ? WHERE id = ?').bind(await hashPass(pass), u.id), env.DB.prepare('DELETE FROM logins WHERE uid = ?').bind(u.id)]);
    return json({ ok: true }, 200, { 'set-cookie': await login(env, u.id) }); // đăng xuất mọi máy khác
  }
  if (b.do === 'delete') {
    if (u.haspass && !u.g) await real();
    await env.DB.batch(['games WHERE uid', 'backups WHERE uid', 'logins WHERE uid', 'accounts WHERE id'].map(t => env.DB.prepare(`DELETE FROM ${t} = ?`).bind(u.id)));
    return json({ ok: true }, 200, { 'set-cookie': setCookie(SID, '', 0) });
  }
  throw new Bad('Yêu cầu không hợp lệ');
});
