import { TA, cookie, login, now, setCookie, sha } from '../../_lib/auth.js';
// Từ người dùng ATG Tools ra tài khoản game. Tài khoản tạo hồi còn đăng nhập bằng mật khẩu, Google (đêm 31/12/2026) nhận ra nhờ cùng mã Google
async function account(env, p) {
  const db = env.DB, find = (w, v) => db.prepare(`SELECT a.id, a.uname, coalesce(g.ver, 0) AS ver FROM accounts a LEFT JOIN games g ON g.uid = a.id WHERE ${w}`).bind(v).first();
  let u = await find('a.atg = ?', p.id); const old = await find('a.atg IS NULL AND a.sub = ?', p.google);
  if (old && (!u || old.ver > u.ver)) { // có cả hai thì lấy bên chơi nhiều hơn, bên kia vẫn nằm trong database
    await db.batch([db.prepare('UPDATE accounts SET atg = NULL WHERE atg = ?').bind(p.id), db.prepare('UPDATE accounts SET atg = ? WHERE id = ?').bind(p.id, old.id)]); u = old;
  }
  const again = u ? 0 : +!!await find('a.gone = ?', await sha('card:' + p.id)); // từng xóa tài khoản game
  const base = /^[\w.-]{3,24}$/.test(p.username) ? p.username : 'nguoi.choi';
  for (let i = 0; !u?.uname && i < 9; i++) { // tên trùng với tài khoản cũ thì thêm số
    const name = i ? `${base}_${i < 8 ? i + 1 : Date.now().toString(36)}` : base;
    try { u = await db.prepare(u ? 'UPDATE accounts SET uname = ?1 WHERE id = ?2 RETURNING id, uname' : 'INSERT INTO accounts (uname, atg, created, again) VALUES (?1, ?2, ?3, ?4) RETURNING id, uname').bind(...u ? [name, u.id] : [name, p.id, now(), again]).first(); }
    catch (e) { if (!/UNIQUE/i.test(e.message)) throw e; u ||= await find('a.atg = ?', p.id); } // hai tab vào cùng lúc
  }
  return u.id;
}
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url), back = (q, ...cs) => { const h = new Headers({ location: url.origin + '/?login=' + q, 'cache-control': 'no-store' }); for (const c of [setCookie(TA, '', 0), ...cs]) h.append('set-cookie', c); return new Response(null, { status: 302, headers: h }); };
  const [state, verifier] = cookie(request, TA).split('.'), code = url.searchParams.get('code');
  if (!verifier || url.searchParams.get('state') !== state) return back('fail');
  if (url.searchParams.get('error')) return back('denied');
  try {
    const r = await fetch(env.ATG_URL + '/api/auth/link-token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ app: 'card', code, verifier }) });
    if (!r.ok) throw Error('atg ' + r.status);
    const p = await r.json(); if (![p.id, p.username, p.google].every(x => typeof x === 'string' && x)) throw Error('atg thieu thong tin');
    return back('ok', await login(env, await account(env, p)));
  } catch (e) { console.log('atg', e.message); return back('fail'); }
}
