// Luật chơi chạy trên máy chủ, dùng chung cho play, market, arena
import '../../site/data.js'; import '../../site/core.js'; import '../../site/act.js';
import { Bad, now } from './auth.js';
import { live } from './live.js';
const buf = new Uint32Array(256); let bi = 256;
Core.setRandom(() => { if (bi > 255) { crypto.getRandomValues(buf); bi = 0; } return buf[bi++] / 4294967296; });
const slim = ({ cfg, ...st }) => st; // bộ số nằm trong mã nguồn, không lưu theo từng người
export const itemOf = m => m.mat ? { mat: 1, r: m.r, n: m.n } : { pid: m.pid, r: m.r, b: m.b, u: m.u, k: m.k };
export const offerOf = o => ({ ...JSON.parse(o.item), lid: o.id, price: o.price, opens: o.opens, seller: o.name });
export const foeOf = o => o && { n: o.uid, name: o.name, rank: o.rank, teams: JSON.parse(o.def) };
/* Đọc, chạy f, ghi. Mọi thứ một lệnh đụng tới (tiến trình, tin bán, phiên đấu giá, bảng xếp hạng) ghi trong một batch, D1 chạy như một giao dịch.
   Chốt an toàn: cột NOT NULL nhận NULL khi giá trị đang có khác lúc đọc, cả batch bị hủy, đọc bản mới rồi chạy lại. Nhờ vậy một món chỉ một người mua được.
   Không ai ghi vào tiến trình của người khác: Coin bán hàng, Coin bị vượt giá, thẻ trúng đấu giá nằm chờ trong bảng, chủ của nó tự nhận ở lần tải kế tiếp */
const LATE = 5; // phiên kết thúc quá 5 giây mới chia kết quả, phòng đồng hồ các máy chủ lệch nhau
export async function turn(env, u, f = () => ({})) {
  if (env.BAOTRI) throw new Bad('Game đang bảo trì để cập nhật, vài phút nữa vào lại nhé. Thẻ và Coin vẫn còn nguyên', 503);
  const db = env.DB, uid = u.id;
  for (let i = 0; i < 5; i++) {
    const t = now(), [g, os, ld, as, bs] = (await db.batch([
      db.prepare('SELECT ver, data FROM games WHERE uid = ?').bind(uid),
      db.prepare('SELECT id, lid, status, end, qty FROM offers WHERE uid = ? AND status IN (0, 1)').bind(uid),
      db.prepare('SELECT rank, name, def FROM ladder WHERE uid = ?').bind(uid),
      db.prepare('SELECT id, lid, end, bid, bids FROM auctions WHERE uid = ? AND status = 0').bind(uid),
      db.prepare('SELECT b.id, b.aid, b.amount, b.state, a.end, a.item FROM bids b JOIN auctions a ON a.id = b.aid WHERE b.uid = ? AND b.state IN (0, 1)').bind(uid),
    ])).map(r => r.results), row = g[0], my = ld[0];
    const st = row ? Core.tidy(JSON.parse(row.data)) : Core.newGame(!!u.again), was = st.date, more = [], news = [], flips = [], flipA = [], flipB = [];
    for (const m of [...st.market]) if (m.on && !m.auc) { // tin của mình: đã bán thì nhận Coin, hết hạn hoặc sai luật giá thì về kho
      const o = os.find(o => o.lid === m.lid), out = !Core.sellOk(st, m);
      if (!o) news.push(Core.expired(st, m.lid));
      else if (m.pid && o.status === 1) { news.push(Core.sold(st, m.lid)); flips.push([o.id, 1, 0, 3]); }
      else {
        if (m.mat && o.qty < m.n) news.push(Core.filled(st, m.lid, o.qty));
        if (o.status === 1) flips.push([o.id, 1, 0, 3]);
        else if (out || o.end <= t) { news.push(Core.expired(st, m.lid, out ? 'cancel' : 'expired')); flips.push([o.id, 0, o.qty, 2]); }
      }
    } else if (m.on) { // thẻ mình đang đấu giá
      const a = as.find(a => a.lid === m.lid);
      if (!a) news.push(Core.expired(st, m.lid));
      else if (a.end + LATE <= t) { news.push(a.bids ? Core.sold(st, m.lid, a.bid) : Core.expired(st, m.lid)); flipA.push([a.id, 0, a.bids, a.bids ? 1 : 2]); }
    }
    for (const b of bs) { // lượt trả giá của mình
      if (b.state === 1) { news.push(Core.outbid(st, b.aid, b.amount, JSON.parse(b.item))); flipB.push([b.id, 1, 0, 2]); }
      else if (b.end + LATE <= t) { news.push(Core.won(st, b.aid, b.amount, JSON.parse(b.item))); flipB.push([b.id, 0, 0, 3]); }
    }
    Core.arena(st).rank = my?.rank ?? null;
    const day = Core.catchUp(st); let won = [];
    if (Core.unsettled(st) && await live()) won = Core.settleAll(st).map(x => x.o.total);
    const { res, also = [] } = await f(st, t);
    const gone = xs => xs.filter(o => !st.market.some(x => x.on && x.lid === o.lid)), done = xs => new Set(xs.map(x => x[0]));
    for (const o of gone(os)) if (o.status === 0 && !done(flips).has(o.id)) flips.push([o.id, 0, o.qty, 2]); // vừa hủy
    for (const a of gone(as)) if (!done(flipA).has(a.id)) { if (a.bids) throw new Bad('Đã có người trả giá, không hủy phiên được'); flipA.push([a.id, 0, 0, 2]); }
    const turnOver = (table, col, guard, xs) => xs.length && more.push(db.prepare(`UPDATE ${table} SET ${col} = (SELECT CASE WHEN ${table}.${col} = json_extract(j.value, '$[1]') AND ${guard} = json_extract(j.value, '$[2]') THEN json_extract(j.value, '$[3]') END FROM json_each(?1) j WHERE json_extract(j.value, '$[0]') = ${table}.id) WHERE id IN (SELECT json_extract(value, '$[0]') FROM json_each(?1))`).bind(JSON.stringify(xs)));
    turnOver('offers', 'status', 'offers.qty', flips); turnOver('auctions', 'status', 'auctions.bids', flipA); turnOver('bids', 'state', '0', flipB);
    more.push(...also);
    const name = st.name || u.name;
    for (const m of st.market) if (!m.on) {
      m.on = 1;
      if (m.auc) { m.end = t + st.cfg.auction.hours * 3600; more.push(db.prepare('INSERT INTO auctions (uid, lid, name, item, start, end, at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(uid, m.lid, name, JSON.stringify(itemOf(m)), m.price, m.end, t)); }
      else { m.opens = Core.opensAt(st, m, t); more.push(db.prepare('INSERT INTO offers (uid, lid, name, item, price, end, opens, mat, unit, qty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(uid, m.lid, name, JSON.stringify(itemOf(m)), m.price, t + st.cfg.market.days * 86400, m.opens, m.mat ? m.r : null, m.unit, m.mat ? m.n : 0)); }
    }
    const d = Core.defense(st), def = d && JSON.stringify(d.teams);
    if (def && !my) more.push(db.prepare('INSERT INTO ladder (uid, rank, name, ovr, def) SELECT ?, coalesce(max(rank), 0) + 1, ?, ?, ? FROM ladder').bind(uid, name, d.ovr, def));
    else if (def && (def !== my.def || name !== my.name)) more.push(db.prepare('UPDATE ladder SET name = ?, ovr = ?, def = ? WHERE uid = ?').bind(name, d.ovr, def, uid));
    const asset = Core.assets(st).total, data = JSON.stringify(slim(st)), out = { st: Core.veil(slim(st)), res, day, won, news };
    if (row && data === row.data && !more.length) return out;
    more.unshift(row ? db.prepare('UPDATE games SET ver = CASE WHEN ver = ?1 THEN ver + 1 END, data = ?2, at = ?3, asset = ?5, name = ?6 WHERE uid = ?4').bind(row.ver, data, t, uid, asset, name)
      : db.prepare('INSERT INTO games (uid, ver, data, at, asset, name) VALUES (?, 1, ?, ?, ?, ?)').bind(uid, data, t, asset, name));
    try { await db.batch(more); } catch (e) { if (/constraint/i.test(e.message)) continue; throw e; }
    if (row && day) await db.batch([ // sang ngày: giữ lại bản cuối của ngày trước
      db.prepare('INSERT OR REPLACE INTO backups (uid, day, data) VALUES (?, ?, ?)').bind(uid, was, row.data),
      db.prepare('DELETE FROM backups WHERE uid = ?1 AND day NOT IN (SELECT day FROM backups WHERE uid = ?1 ORDER BY day DESC LIMIT 3)').bind(uid),
    ]).catch(e => console.log('backup', e.message)); // sao lưu lỗi thì vẫn cho chơi
    return out;
  }
  throw new Bad('Máy chủ đang bận, thử lại', 409);
}
