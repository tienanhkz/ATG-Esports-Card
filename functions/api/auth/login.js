import { Bad, hashPass, ip, json, limit, login, okPass, post, view } from '../../_lib/auth.js';
export const onRequestPost = post(async (b, req, env) => {
  const name = String(b.username ?? '').trim().slice(0, 40), pass = String(b.password ?? '').slice(0, 100), from = await ip(req);
  await limit(env, 'ip|' + from, 60, 900); await limit(env, `in|${name.toLowerCase()}|${from}`, 8, 900); await limit(env, 'all|' + name.toLowerCase(), 60, 900);
  const u = await env.DB.prepare('SELECT id, uname, pass, sub FROM accounts WHERE uname = ?').bind(name).first();
  const ok = u?.pass ? await okPass(pass, u.pass) : (await hashPass(pass), false); // không có tên này vẫn tính băm, để không đoán được tên nào tồn tại
  if (!ok) throw new Bad('Sai tên đăng nhập hoặc mật khẩu', 401);
  await env.DB.prepare('DELETE FROM tries WHERE k = ?').bind(`in|${name.toLowerCase()}|${from}`).run();
  return json({ user: view({ uname: u.uname, haspass: 1, linked: u.sub }) }, 200, { 'set-cookie': await login(env, u.id) });
});
