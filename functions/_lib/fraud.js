// Dò gian lận từ sổ giao dịch: tìm cặp tài khoản chuyển của cho nhau qua giá bất thường. Chỉ chấm điểm để người quản trị xem, không tự phạt ai.
// Hàm thuần, không đụng database: dùng chung cho /api/fraud và tools/gian-lan.mjs
const REF = [4, 8, 20, 60, 400, 900, 2000, 4000], VIP = 1000; // giá tham khảo một thẻ +0 theo bậc; nhà vô địch, Legends từ VIP trở lên
const refOf = t => t.mat != null ? Core.CFG0.matFair[t.mat] * 2 * t.n : (Core.isVip(t) ? Math.max(VIP, REF[t.r]) : REF[t.r]) * (1 + (t.u || 0) * .5);
export const LIMIT = { odd: 3, cheap: .25, min: 150, high: 60, look: 40 }; // giá từ 3 lần tham khảo là quá cao, dưới 1/4 là quá rẻ, tổng chênh từ `min` Coin mới xét
/* trades: [{ id, kind: 'chợ' | 'nguyên liệu' | 'đấu giá', seller, buyer, price, at, pid, r, u, mat, n, bids }]
   accs: Map mã → { name, created, gone, again }. Trả các cặp from → to, điểm cao trước */
export function scan(trades, accs) {
  const P = new Map(), spent = new Map(), add = (m, k, n) => m.set(k, (m.get(k) || 0) + n);
  for (const t of trades) add(spent, t.buyer, t.price);
  for (const t of trades) {
    if (t.seller === t.buyer) continue; const ref = refOf(t); let from, to, gap, why;
    if (t.price >= ref * LIMIT.odd && !(t.bids > 2)) { from = t.buyer; to = t.seller; gap = t.price - ref; why = 'over'; } // phiên có nhiều lượt trả là giá thật
    else if (t.price <= ref * LIMIT.cheap && ref >= 20) { from = t.seller; to = t.buyer; gap = ref - t.price; why = 'cheap'; } else continue;
    const k = from + '>' + to, p = P.get(k) || { key: k, from, to, over: 0, cheap: 0, paid: 0, list: [] }; p[why] += Math.round(gap); if (why === 'over') p.paid += t.price; p.list.push({ ...t, ref: Math.round(ref), why }); P.set(k, p);
  }
  const out = [], rings = new Map();
  for (const p of P.values()) {
    p.sum = p.over + p.cheap; if (p.sum < LIMIT.min) continue;
    const a = accs.get(p.from), first = Math.min(...p.list.map(t => t.at)), R = []; let s = 0; const hit = (n, t) => { s += n; R.push(t); };
    if (p.over) hit(25 + Math.min(25, Math.round(p.over / 60)), `Trả cao hơn giá thường ${p.over.toLocaleString('vi-VN')} Coin`);
    if (p.cheap) hit(15 + Math.min(25, Math.round(p.cheap / 60)), `Bán rẻ hơn giá thường ${p.cheap.toLocaleString('vi-VN')} Coin`);
    if (p.paid >= 200 && p.paid >= .7 * spent.get(p.from)) hit(15, `Dồn ${Math.round(p.paid / spent.get(p.from) * 100)}% Coin mua sắm cho một người`);
    if (!a || a.gone || a.created > first) hit(25, 'Tài khoản đưa của đã bị xóa'); else if (a.again) hit(20, 'Tài khoản đưa của từng xóa rồi lập lại');
    if (a && !a.gone && first - a.created >= 0 && first - a.created < 3 * 3600) hit(10, 'Giao dịch trong 3 giờ đầu lập tài khoản');
    if (p.list.length >= 3) hit(10, `Lặp lại ${p.list.length} lần`);
    Object.assign(p, { score: s, reasons: R, last: Math.max(...p.list.map(t => t.at)) }); out.push(p); if (s >= LIMIT.look) add(rings, p.to, 1);
  }
  for (const p of out) { const n = rings.get(p.to) || 0; if (n >= 3) { p.score += 20; p.reasons.push(`Người nhận có ${n} nguồn đáng ngờ`); } p.score = Math.min(100, p.score); p.list.sort((a, b) => b.at - a.at); }
  return out.filter(p => p.score >= LIMIT.look).sort((a, b) => b.score - a.score || b.sum - a.sum);
}
