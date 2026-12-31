import { checkName, checkPass, dup, Bad, hashPass, ip, json, limit, login, now, post, view } from '../../_lib/auth.js';
export const onRequestPost = post(async (b, req, env) => {
  const name = checkName(b.username), pass = checkPass(b.password); await limit(env, 'reg|' + await ip(req), 20, 3600);
  await env.DB.prepare('DELETE FROM tries WHERE exp < ?').bind(now()).run();
  let u; try { u = await env.DB.prepare('INSERT INTO accounts (uname, pass, created) VALUES (?, ?, ?) RETURNING id').bind(name, await hashPass(pass), now()).first(); } catch (e) { if (dup(e)) throw new Bad('Tên này đã có người dùng'); throw e; }
  return json({ user: view({ uname: name, haspass: 1 }) }, 200, { 'set-cookie': await login(env, u.id) });
});
