// Tin đang bán của mọi người, sổ lệnh nguyên liệu, phiên đấu giá và giao dịch gần đây để tham khảo giá.
// Mỗi phần giữ lại một thời gian (keep.js) vì mỗi lần đọc quét hàng trăm dòng. Tin đã bán mà còn hiện thì lúc mua máy chủ báo không còn
import { get, json, now, who } from '../_lib/auth.js';
import { offerOf } from '../_lib/game.js';
import { keep } from '../_lib/keep.js';
const S = { cfg: Core.CFG0 }, ok = m => Core.player(m.pid);
export const onRequestGet = get(async ({ request, env }) => {
  const u = await who(request, env); if (!u) return json({ error: 'Phiên đăng nhập đã hết' }, 401);
  const t = now(), all = async (q, ...v) => (await env.DB.prepare(q).bind(...v).all()).results;
  const [open, mats, aucs, hist] = await Promise.all([
    keep('cho-the', 30, async () => (await all("SELECT id, uid, name, item, price, opens FROM offers WHERE status = 0 AND end > ? AND mat IS NULL ORDER BY json_extract(item, '$.r') DESC, price LIMIT 800", t)).map(o => ({ uid: o.uid, ...offerOf(o) })).filter(o => ok(o) && Core.sellOk(S, o))),
    keep('cho-nguyen-lieu', 10, () => all('SELECT uid, mat AS r, unit, sum(qty) AS n FROM offers WHERE mat IS NOT NULL AND status = 0 AND end > ? GROUP BY uid, mat, unit ORDER BY unit LIMIT 2000', t)),
    keep('dau-gia', 3, async () => (await all('SELECT id, uid, lid, name, item, start, bid, bidder, bname, bids, end FROM auctions WHERE status = 0 AND end > ? ORDER BY end LIMIT 300', t)).map(o => ({ ...JSON.parse(o.item), ...o, item: undefined })).filter(ok)),
    keep('gia-da-ban', 900, async () => (await all('SELECT item, price FROM offers WHERE id > (SELECT coalesce(max(id), 0) - 600 FROM offers) AND mat IS NULL AND status IN (1, 3) ORDER BY id DESC LIMIT 300')).map(o => { const { pid, r, u } = JSON.parse(o.item); return { pid, r, u, price: o.price }; })),
  ]);
  const book = {}; for (const o of mats) if (o.uid !== u.id) { const k = o.r + '|' + o.unit; (book[k] ||= { r: o.r, unit: o.unit, n: 0 }).n += o.n; } // gộp theo bậc và đơn giá, không nói ai bán
  return json({ list: open.filter(o => o.uid !== u.id).map(({ uid, ...o }) => o), book: Object.values(book), aucs: aucs.map(({ uid, lid, bidder, ...a }) => ({ ...a, mine: uid === u.id, lead: bidder === u.id, lid: uid === u.id ? lid : undefined })), hist });
});
