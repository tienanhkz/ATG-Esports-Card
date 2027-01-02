// Trình duyệt chỉ gửi tên lệnh và tham số, máy chủ tự kiểm, tự quay số, tự giữ ngày giờ rồi trả tiến trình mới về
import { Bad, get, json, me, post, who } from '../_lib/auth.js';
import { foeOf, offerOf, turn } from '../_lib/game.js';
import { live } from '../_lib/live.js';
import { isAdmin, suspects } from '../_lib/watch.js';
// Thứ người chơi không được tự khai: máy chủ tra từ database, đưa vào tham số cuối của lệnh
const age = async (db, u, v, t) => ({ old: u.created <= t - Core.CFG0.mini.hours * 3600 });
const LOOK = {
  mini: age, gacha: age,
  redeem: (db, u, v) => db.prepare('SELECT coin, pack FROM codes WHERE code = ? AND off = 0').bind(String(v[0]).trim().toUpperCase().slice(0, 40)).first(),
  buy: async (db, u, v, t) => {
    const o = Number.isInteger(v[0]) && await db.prepare('SELECT id, uid, name, item, price, opens FROM offers WHERE id = ? AND mat IS NULL AND status = 0 AND end > ?').bind(v[0], t).first();
    if (o && o.uid === u.id) throw new Bad('Đây là tin của bạn'); if (o && o.opens > t) throw new Bad('Thẻ này chưa tới giờ mở bán'); return o ? offerOf(o) : null;
  },
  buyMat: async (db, u, v, t) => Number.isInteger(v[0]) ? (await db.prepare('SELECT id, unit, qty AS left FROM offers WHERE mat = ? AND status = 0 AND end > ? AND uid <> ? ORDER BY unit, id LIMIT 400').bind(v[0], t, u.id).all()).results : null,
  bid: async (db, u, v, t) => {
    const a = Number.isInteger(v[0]) && await db.prepare('SELECT id, uid, start, bid, bidder FROM auctions WHERE id = ? AND status = 0 AND end > ?').bind(v[0], t).first();
    return a ? { id: a.id, start: a.start, bid: a.bid, lead: a.bidder === u.id, mine: a.uid === u.id } : null;
  },
  fight: async (db, u, v) => Number.isInteger(v[0]) ? foeOf(await db.prepare('SELECT * FROM ladder WHERE rank = ?').bind(v[0]).first()) : null,
};
// Việc phải ghi cùng lúc với tiến trình. CASE không khớp thì ra NULL, cả giao dịch bị hủy
const ALSO = {
  buy: (db, u, x, r, t) => [db.prepare('UPDATE offers SET status = CASE WHEN status = 0 THEN 1 END, buyer = ?, at = ? WHERE id = ?').bind(u.id, t, x.lid)],
  buyMat: (db, u, x, r, t) => [db.prepare(`UPDATE offers SET (qty, status) = (SELECT CASE WHEN offers.qty = json_extract(j.value, '$[1]') AND offers.status = 0 THEN json_extract(j.value, '$[2]') END, json_extract(j.value, '$[2]') = 0
    FROM json_each(?1) j WHERE json_extract(j.value, '$[0]') = offers.id) WHERE id IN (SELECT json_extract(value, '$[0]') FROM json_each(?1))`).bind(JSON.stringify(r.takes)),
    db.prepare(`INSERT INTO fills (oid, uid, buyer, mat, n, unit, at) SELECT o.id, o.uid, ?2, o.mat, json_extract(j.value, '$[1]') - json_extract(j.value, '$[2]'), o.unit, ?3 FROM json_each(?1) j JOIN offers o ON o.id = json_extract(j.value, '$[0]')`).bind(JSON.stringify(r.takes), u.id, t)],
  bid: (db, u, x, r, t, name) => [ // còn đúng giá dẫn đầu lúc đọc và chưa hết giờ thì mới nhận, người bị vượt được hoàn ở lần tải kế tiếp của họ
    db.prepare('UPDATE auctions SET bid = CASE WHEN bid = ?2 AND status = 0 AND end > unixepoch() THEN ?3 END, bidder = ?4, bname = ?5, bids = bids + 1 WHERE id = ?1').bind(x.id, x.bid, r, u.id, name),
    db.prepare('UPDATE bids SET state = 1 WHERE aid = ? AND state = 0').bind(x.id),
    db.prepare('INSERT INTO bids (aid, uid, amount, at) VALUES (?, ?, ?, ?)').bind(x.id, u.id, r, t)],
  fight: (db, u, x, r) => { // tỷ lệ thắng tính cho cả hai bên, mỗi ngày tính lần đầu gặp; thắng người đứng trên thì đổi hạng
    const up = r.to < r.from, sql = 'UPDATE ladder SET play = play + ?5, win = win + ?2 * ?5' + (up ? ', rank = CASE WHEN rank = ?3 THEN ?4 END' : '') + ' WHERE uid = ?1', one = (uid, won, ...ranks) => db.prepare(sql).bind(uid, +won, ...up ? ranks : [0, 0], +r.first);
    return [one(u.id, r.res === 'win', r.from, r.to), one(x.n, r.res === 'lose', r.to, r.from)];
  },
};
export const onRequestGet = get(async ({ request, env }) => {
  const u = await who(request, env); if (!u) return json({ user: null });
  const fraud = isAdmin(env, u) ? (await suspects(env)).open : undefined; return json({ user: { name: u.name, born: u.created, fraud }, now: Date.now(), ...await turn(env, u) });
});
export const onRequestPost = post(async (b, request, env) => {
  const u = await me(request, env);
  const act = Object.hasOwn(Acts, b.a) ? Acts[b.a] : null; if (!act || !Array.isArray(b.v)) throw new Bad('Yêu cầu không hợp lệ');
  if (act.live && !await live()) throw new Bad('Chưa tải được lịch đấu, thử lại sau');
  return json({ now: Date.now(), ...await turn(env, u, async (st, t) => {
    const x = await LOOK[b.a]?.(env.DB, u, b.v, t) ?? null;
    try { const res = act(st, ...b.v.slice(0, 6), x); return { res, also: ALSO[b.a]?.(env.DB, u, x, res, t, st.name || u.name) }; } catch (e) { throw e.rule ? new Bad(e.message) : e; }
  }) });
});
