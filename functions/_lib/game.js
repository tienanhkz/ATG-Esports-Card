// Luật chơi chạy trên máy chủ, dùng chung cho play, market, arena
import '../../site/data.js'; import '../../site/core.js'; import '../../site/act.js';
import { Bad, now } from './auth.js';
import { live } from './live.js';
const buf = new Uint32Array(256); let bi = 256;
Core.setRandom(() => { if (bi > 255) { crypto.getRandomValues(buf); bi = 0; } return buf[bi++] / 4294967296; });
const slim = ({ cfg, ...st }) => st; // bộ số nằm trong mã nguồn, không lưu theo từng người
export const itemOf = m => m.mat ? { mat: 1, r: m.r, n: m.n } : { pid: m.pid, r: m.r, b: m.b, u: m.u, k: m.k };
export const offerOf = o => ({ ...JSON.parse(o.item), lid: o.id, price: o.price, opens: o.opens, seller: o.name });
export const foeOf = o => o && { n: o.uid, name: o.name, rank: o.rank, ovr: o.ovr, teams: JSON.parse(o.def) };
/* Đọc, chạy f, ghi. Mọi thứ một lệnh đụng tới (tiến trình, tin bán, bảng xếp hạng) ghi trong một batch, D1 chạy như một giao dịch.
   Chốt an toàn: cột NOT NULL nhận NULL khi giá trị đang có khác lúc đọc, cả batch bị hủy, đọc bản mới rồi chạy lại. Nhờ vậy một tin chỉ một người mua được */
export async function turn(env, u, f = () => ({})) {
  const db = env.DB, uid = u.id;
  for (let i = 0; i < 5; i++) {
    const t = now(), [g, os, ld] = (await db.batch([
      db.prepare('SELECT ver, data FROM games WHERE uid = ?').bind(uid),
      db.prepare('SELECT id, lid, status, end FROM offers WHERE uid = ? AND status IN (0, 1)').bind(uid),
      db.prepare('SELECT rank, name, def FROM ladder WHERE uid = ?').bind(uid),
    ])).map(r => r.results), row = g[0], my = ld[0];
    const st = row ? Core.tidy(JSON.parse(row.data)) : Core.newGame(), was = st.date, more = [], sold = [];
    const flip = (id, a, b) => more.push(db.prepare('UPDATE offers SET status = CASE WHEN status = ?2 THEN ?3 END WHERE id = ?1').bind(id, a, b));
    for (const m of [...st.market]) if (m.on) { // tin của mình: đã bán thì nhận Coin, hết hạn thì thẻ về kho
      const o = os.find(o => o.lid === m.lid);
      if (o?.status === 1) { sold.push(Core.sold(st, m.lid)); flip(o.id, 1, 3); }
      else if (!o || o.end <= t) { Core.expired(st, m.lid); if (o) flip(o.id, 0, 2); }
    }
    Core.arena(st).rank = my?.rank ?? null;
    const day = Core.catchUp(st); let won = [];
    if (Core.unsettled(st) && await live()) won = Core.settleAll(st).map(x => x.o.total);
    const { res, also = [] } = await f(st, t); more.push(...also);
    for (const o of os) if (o.status === 0 && o.end > t && !st.market.some(m => m.lid === o.lid)) flip(o.id, 0, 2); // vừa hủy
    const name = st.name || u.name;
    for (const m of st.market) if (!m.on) { m.on = 1; m.opens = Core.opensAt(st, m, t); more.push(db.prepare('INSERT INTO offers (uid, lid, name, item, price, end, opens) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(uid, m.lid, name, JSON.stringify(itemOf(m)), m.price, t + st.cfg.market.days * 86400, m.opens)); }
    const d = Core.defense(st), def = d && JSON.stringify(d.teams);
    if (def && !my) more.push(db.prepare('INSERT INTO ladder (uid, rank, name, ovr, def) SELECT ?, coalesce(max(rank), 0) + 1, ?, ?, ? FROM ladder').bind(uid, name, d.ovr, def));
    else if (def && (def !== my.def || name !== my.name)) more.push(db.prepare('UPDATE ladder SET name = ?, ovr = ?, def = ? WHERE uid = ?').bind(name, d.ovr, def, uid));
    const data = JSON.stringify(slim(st)), out = { st: slim(st), res, day, won, sold };
    if (row && data === row.data && !more.length) return out;
    more.unshift(row ? db.prepare('UPDATE games SET ver = CASE WHEN ver = ?1 THEN ver + 1 END, data = ?2, at = ?3 WHERE uid = ?4').bind(row.ver, data, t, uid)
      : db.prepare('INSERT INTO games (uid, ver, data, at) VALUES (?, 1, ?, ?)').bind(uid, data, t));
    try { await db.batch(more); } catch (e) { if (/constraint/i.test(e.message)) continue; throw e; }
    if (row && day) await db.batch([ // sang ngày: giữ lại bản cuối của ngày trước
      db.prepare('INSERT OR REPLACE INTO backups (uid, day, data) VALUES (?, ?, ?)').bind(uid, was, row.data),
      db.prepare('DELETE FROM backups WHERE uid = ?1 AND day NOT IN (SELECT day FROM backups WHERE uid = ?1 ORDER BY day DESC LIMIT 3)').bind(uid),
    ]).catch(e => console.log('backup', e.message)); // sao lưu lỗi thì vẫn cho chơi
    return out;
  }
  throw new Bad('Máy chủ đang bận, thử lại', 409);
}
