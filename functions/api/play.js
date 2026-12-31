// Trò chơi chạy ở đây: trình duyệt chỉ gửi tên lệnh và tham số, máy chủ tự kiểm, tự quay số, tự giữ ngày giờ rồi trả tiến trình mới về
import '../../site/data.js'; import '../../site/core.js'; import '../../site/act.js';
import { Bad, google, json, me, now, post, view, who } from '../_lib/auth.js';
import { live } from '../_lib/live.js';
const buf = new Uint32Array(256); let bi = 256;
Core.setRandom(() => { if (bi > 255) { crypto.getRandomValues(buf); bi = 0; } return buf[bi++] / 4294967296; });
const slim = ({ cfg, ...st }) => st; // bộ số nằm trong mã nguồn, không lưu theo từng người
// Đọc, chạy f, ghi. ver chặn hai yêu cầu cùng lúc ghi đè nhau: ai trễ thì đọc bản mới chạy lại
async function turn(env, uid, f) {
  for (let i = 0; i < 4; i++) {
    const row = await env.DB.prepare('SELECT ver, data FROM games WHERE uid = ?').bind(uid).first(), st = row ? Core.tidy(JSON.parse(row.data)) : Core.newGame(), was = st.date;
    const day = Core.catchUp(st); let won = [];
    if (Core.unsettled(st) && await live()) won = Core.settleAll(st).map(x => x.o.total);
    const res = await f(st), data = JSON.stringify(slim(st));
    if (row && data === row.data) return { st: slim(st), res, day, won };
    const w = row ? await env.DB.prepare('UPDATE games SET ver = ver + 1, data = ?, at = ? WHERE uid = ? AND ver = ?').bind(data, now(), uid, row.ver).run()
      : await env.DB.prepare('INSERT INTO games (uid, ver, data, at) VALUES (?, 1, ?, ?) ON CONFLICT (uid) DO NOTHING').bind(uid, data, now()).run();
    if (w.meta.changes && row && day) await env.DB.batch([ // sang ngày: giữ lại bản cuối của ngày trước
      env.DB.prepare('INSERT OR REPLACE INTO backups (uid, day, data) VALUES (?, ?, ?)').bind(uid, was, row.data),
      env.DB.prepare('DELETE FROM backups WHERE uid = ?1 AND day NOT IN (SELECT day FROM backups WHERE uid = ?1 ORDER BY day DESC LIMIT 3)').bind(uid),
    ]).catch(e => console.log('backup', e.message)); // sao lưu lỗi thì vẫn cho chơi
    if (w.meta.changes) return { st: slim(st), res, day, won };
  }
  throw new Bad('Máy chủ đang bận, thử lại', 409);
}
export async function onRequestGet({ request, env }) {
  const u = await who(request, env); if (!u?.uname) return json({ google: google(env), user: view(u) });
  return json({ google: google(env), user: view(u), now: Date.now(), ...await turn(env, u.id, () => null) });
}
export const onRequestPost = post(async (b, request, env) => {
  const u = await me(request, env); if (!u.uname) throw new Bad('Đặt tên đăng nhập trước đã', 401);
  const act = Object.hasOwn(Acts, b.a) ? Acts[b.a] : null; if (!act || !Array.isArray(b.v)) throw new Bad('Yêu cầu không hợp lệ');
  if (act.live && !await live()) throw new Bad('Chưa tải được lịch đấu, thử lại sau');
  let gift = null; if (b.a === 'redeem') gift = await env.DB.prepare('SELECT coin, pack FROM codes WHERE code = ? AND off = 0').bind(String(b.v[0]).trim().toUpperCase().slice(0, 40)).first();
  return json({ now: Date.now(), ...await turn(env, u.id, st => { try { return act(st, ...b.v.slice(0, 6), gift); } catch (e) { throw e.rule ? new Bad(e.message) : e; } }) });
});
