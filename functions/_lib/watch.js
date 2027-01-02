// Lấy giao dịch 14 ngày gần nhất từ database rồi chấm điểm bằng fraud.js. Chỉ chạy khi quản trị viên vào, người chơi thường không tốn gì
import './game.js';
import { now, sha } from './auth.js';
import { scan } from './fraud.js';
export const isAdmin = (env, u) => !!u && String(env.ADMINS || '').split(',').includes(String(u.id));
let at = 0, last = null;
export async function suspects(env, fresh) {
  const t = now(), db = env.DB, from = t - 14 * 86400; if (last && !fresh && t - at < 600) return last;
  const [a, b, c, d, e] = (await db.batch([
    db.prepare('SELECT id, uid, buyer, item, price, at FROM offers WHERE status IN (1, 3) AND buyer IS NOT NULL AND at > ? ORDER BY id DESC LIMIT 5000').bind(from),
    db.prepare('SELECT oid, uid, buyer, mat, n, unit, at FROM fills WHERE at > ? ORDER BY id DESC LIMIT 5000').bind(from),
    db.prepare('SELECT id, uid, bidder, item, bid, bids, end FROM auctions WHERE status IN (0, 1) AND bidder IS NOT NULL AND end < ? AND end > ? LIMIT 2000').bind(t, from),
    db.prepare('SELECT a.id, coalesce(g.name, a.uname) AS name, a.created, a.gone, a.again, CASE WHEN a.again THEN a.atg END AS atg FROM accounts a LEFT JOIN games g ON g.uid = a.id'),
    db.prepare('SELECT key, sum FROM reviews'),
  ])).map(r => r.results), card = s => { const { pid, r, u } = JSON.parse(s); return { pid, r, u }; };
  const trades = [...a.map(o => { const i = JSON.parse(o.item); return { id: o.id, kind: i.mat ? 'nguyên liệu' : 'chợ', seller: o.uid, buyer: o.buyer, price: o.price, at: o.at, ...i.mat ? { mat: i.r, n: i.n } : { pid: i.pid, r: i.r, u: i.u } }; }),
    ...b.map(o => ({ id: o.oid, kind: 'nguyên liệu', seller: o.uid, buyer: o.buyer, price: o.n * o.unit, at: o.at, mat: o.mat, n: o.n })),
    ...c.map(o => ({ id: o.id, kind: 'đấu giá', seller: o.uid, buyer: o.bidder, price: o.bid, bids: o.bids, at: o.end, ...card(o.item) }))].filter(x => x.mat != null || Core.player(x.pid));
  const accs = new Map(d.map(x => [x.id, x])), seen = new Map(e.map(r => [r.key, r.sum])), name = (u, when) => { const x = accs.get(u); return x && !x.gone && x.created <= when ? x.name || 'Người chơi' : null; }; // null: đã xóa tài khoản
  const pairs = scan(trades, accs).slice(0, 200).map(p => ({ ...p, fromName: name(p.from, p.list.at(-1).at), toName: name(p.to, p.list.at(-1).at), done: seen.has(p.key) && p.sum <= seen.get(p.key), list: p.list.slice(0, 40).map(({ id, kind, price, ref, at, pid, r, u, mat, n, why }) => ({ id, kind, price, ref, at, pid, r, u, mat, n, why })), n: p.list.length }));
  const gone = {}; for (const x of d) if (x.gone) gone[x.gone] = (gone[x.gone] || 0) + 1;
  const again = (await Promise.all(d.filter(x => x.atg).map(async x => ({ uid: x.id, name: x.name, n: gone[await sha('card:' + x.atg)] || 0 })))).filter(x => x.n).sort((x, y) => y.n - x.n).slice(0, 50);
  last = { pairs, again, open: pairs.filter(p => !p.done).length, at: t, trades: trades.length }; at = t; return last;
}
