// Trình duyệt chỉ gửi tên lệnh và tham số, máy chủ tự kiểm, tự quay số, tự giữ ngày giờ rồi trả tiến trình mới về
import { Bad, json, me, post, who } from '../_lib/auth.js';
import { foeOf, offerOf, turn } from '../_lib/game.js';
import { live } from '../_lib/live.js';
// Thứ người chơi không được tự khai: máy chủ tra từ database, đưa vào tham số cuối của lệnh
const LOOK = {
  redeem: (db, u, v) => db.prepare('SELECT coin, pack FROM codes WHERE code = ? AND off = 0').bind(String(v[0]).trim().toUpperCase().slice(0, 40)).first(),
  buy: async (db, u, v, t) => {
    const o = Number.isInteger(v[0]) && await db.prepare('SELECT id, uid, name, item, price, opens FROM offers WHERE id = ? AND status = 0 AND end > ?').bind(v[0], t).first();
    if (o && o.uid === u.id) throw new Bad('Đây là tin của bạn'); if (o && o.opens > t) throw new Bad('Thẻ này chưa tới giờ mở bán'); return o ? offerOf(o) : null;
  },
  fight: async (db, u, v) => Number.isInteger(v[0]) ? foeOf(await db.prepare('SELECT * FROM ladder WHERE rank = ?').bind(v[0]).first()) : null,
};
// Việc phải ghi cùng lúc với tiến trình. CASE không khớp thì ra NULL, cả giao dịch bị hủy
const ALSO = {
  buy: (db, u, x, r, t) => [db.prepare('UPDATE offers SET status = CASE WHEN status = 0 THEN 1 END, buyer = ?, at = ? WHERE id = ?').bind(u.id, t, x.lid)],
  fight: (db, u, x, r) => { // tỷ lệ thắng tính cho cả hai bên; thắng người đứng trên thì đổi hạng
    const up = r.to < r.from, sql = 'UPDATE ladder SET play = play + 1, win = win + ?2' + (up ? ', rank = CASE WHEN rank = ?3 THEN ?4 END' : '') + ' WHERE uid = ?1', one = (uid, won, ...ranks) => db.prepare(sql).bind(uid, +won, ...up ? ranks : []);
    return [one(u.id, r.res === 'win', r.from, r.to), one(x.n, r.res === 'lose', r.to, r.from)];
  },
};
export async function onRequestGet({ request, env }) {
  const u = await who(request, env); if (!u) return json({ user: null });
  return json({ user: { name: u.name }, now: Date.now(), ...await turn(env, u) });
}
export const onRequestPost = post(async (b, request, env) => {
  const u = await me(request, env);
  const act = Object.hasOwn(Acts, b.a) ? Acts[b.a] : null; if (!act || !Array.isArray(b.v)) throw new Bad('Yêu cầu không hợp lệ');
  if (act.live && !await live()) throw new Bad('Chưa tải được lịch đấu, thử lại sau');
  return json({ now: Date.now(), ...await turn(env, u, async (st, t) => {
    const x = await LOOK[b.a]?.(env.DB, u, b.v, t) ?? null;
    try { const res = act(st, ...b.v.slice(0, 6), x); return { res, also: ALSO[b.a]?.(env.DB, u, x, res, t) }; } catch (e) { throw e.rule ? new Bad(e.message) : e; }
  }) });
});
