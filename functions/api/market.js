// Tin đang bán của mọi người, sổ lệnh nguyên liệu, phiên đấu giá và giao dịch gần đây để tham khảo giá. Giữ trong bộ nhớ vài giây để đỡ đọc database
import { json, now, who } from '../_lib/auth.js';
import { offerOf } from '../_lib/game.js';
let at = 0, open = [], mats = [], aucs = [], hist = [];
const S = { cfg: Core.CFG0 };
export async function onRequestGet({ request, env }) {
  const u = await who(request, env); if (!u) return json({ error: 'Phiên đăng nhập đã hết' }, 401);
  const t = now(), all = (...q) => env.DB.prepare(q[0]).bind(...q.slice(1));
  if (t - at > 3) {
    const [a, b, c, d] = (await env.DB.batch([
      all("SELECT id, uid, name, item, price, opens FROM offers WHERE status = 0 AND end > ? AND mat IS NULL ORDER BY json_extract(item, '$.r') DESC, price LIMIT 800", t),
      all('SELECT uid, mat AS r, unit, sum(qty) AS n FROM offers WHERE status = 0 AND end > ? AND mat IS NOT NULL GROUP BY uid, mat, unit ORDER BY unit LIMIT 2000', t),
      all('SELECT id, uid, lid, name, item, start, bid, bidder, bname, bids, end FROM auctions WHERE status = 0 AND end > ? ORDER BY end LIMIT 300', t),
      env.DB.prepare('SELECT item, price FROM offers WHERE id > (SELECT coalesce(max(id), 0) - 1500 FROM offers) AND mat IS NULL AND status IN (1, 3) ORDER BY id DESC LIMIT 300'),
    ])).map(r => r.results);
    const ok = m => Core.player(m.pid);
    open = a.map(o => ({ uid: o.uid, ...offerOf(o) })).filter(o => ok(o) && !Core.isVip(o) && Core.inRange(S, o)); mats = b.filter(o => Core.inRange(S, { mat: 1, ...o }));
    aucs = c.map(o => ({ ...JSON.parse(o.item), ...o, item: undefined })).filter(ok); hist = d.map(o => { const { pid, r, u } = JSON.parse(o.item); return { pid, r, u, price: o.price }; }); at = t;
  }
  const book = {}; for (const o of mats) if (o.uid !== u.id) { const k = o.r + '|' + o.unit; (book[k] ||= { r: o.r, unit: o.unit, n: 0 }).n += o.n; } // gộp theo bậc và đơn giá, không nói ai bán
  return json({ list: open.filter(o => o.uid !== u.id).map(({ uid, ...o }) => o), book: Object.values(book), aucs: aucs.map(({ uid, lid, bidder, ...a }) => ({ ...a, mine: uid === u.id, lead: bidder === u.id, lid: uid === u.id ? lid : undefined })), hist });
}
