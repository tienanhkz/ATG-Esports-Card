// Bản vá 02/01/2027, luật do Tùng và Tiến Anh chốt. Chỉ đọc bản sao, ghi ra kế hoạch:
//   node tools/hoan-tac.mjs <file .sql sao lưu sau khi chạy patch, hoặc .db> <thư mục ra> <mã tài khoản bị thu hồi, cách nhau dấu phẩy>
// 1. Hoàn tác giao dịch thẻ S trở lên, nhà vô địch, Legends đã khớp từ 00:00 01/01/2027, mới nhất trước: thẻ về người bán đúng mốc nâng lúc bán, Coin và nguyên liệu nâng thêm về người mua.
//    Bên nào đã xóa tài khoản thì chỉ làm phần của bên còn lại: người bán nhận lại thẻ và trả Coin, hoặc người mua trả thẻ và nhận lại Coin.
// 2. Thu hồi: tài khoản dồn Coin từ tài khoản phụ về lại vốn tân thủ, giữ Coin thi đấu, đấu trường, nhiệm vụ và 15 Pack quà của lần nhập mã hợp lệ.
// 3. Ai đã nhập ATG2027 mà còn từ 2.027 Coin thì đổi 2.027 Coin đó thành 15 Pack quà.
// ke-hoach.sql chỉ đúng khi game đang bảo trì (deploy-cf.sh --bao-tri). Ai đổi tiến trình sau lúc sao lưu thì câu lệnh của người đó báo lỗi, không ghi đè
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import vm from 'node:vm';
for (const f of ['data.js', 'core.js']) vm.runInThisContext(fs.readFileSync(new URL('../site/' + f, import.meta.url), 'utf8'));
const [src, out, list = ''] = process.argv.slice(2), FROM = Date.UTC(2026, 11, 31, 17) / 1000, GIFT = { Legend: 1, Champion: 1, Elite: 8, Position: 3, Coach: 1, Basic: 1 }, SPAM = new Set(list.split(',').filter(Boolean).map(Number));
let db; if (src.endsWith('.sql')) { db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync(src, 'utf8')); } else db = new DatabaseSync(src, { readOnly: true });
const all = (q, ...v) => db.prepare(q).all(...v), G = new Map(all('SELECT uid, ver, data FROM games').map(r => [r.uid, { ver: r.ver, st: Core.tidy(JSON.parse(r.data)) }]));
const acc = new Map(all('SELECT id, uname, created FROM accounts').map(a => [a.id, a])), who = u => { const a = acc.get(u); return a?.uname ? `${G.get(u)?.st.name || a.uname} (${u})` : `đã xóa (${u})`; };
const alive = (u, t) => G.has(u) && acc.get(u)?.uname && acc.get(u).created <= t; // số thứ tự từng bị cấp lại cho người lập sau
const ok = (v, m) => { if (!v) throw Error('Sổ không khớp: ' + m); }; for (const u of SPAM) ok(G.has(u), 'không có tài khoản ' + u);
const sum = f => [...G].reduce((a, [, g]) => a + f(g.st), 0), net = p => p - Math.floor(p * Core.CFG0.fee / 100), before = new Map([...G].map(([u, g]) => [u, { coin: g.st.coin, n: g.st.cards.length, s: g.st.cards.filter(c => c.r >= 4).length }]));
const offers = all('SELECT * FROM offers WHERE status IN (1, 3) ORDER BY at DESC, id DESC').map(o => ({ ...o, it: JSON.parse(o.item) })), os = offers.filter(o => o.at >= FROM && o.it.pid && (o.it.r >= 4 || Core.isVip(o.it)));
const open = new Map(all('SELECT id, uid, lid FROM offers WHERE status = 0').map(o => [o.uid + '|' + o.lid, o.id])), cancel = new Set(), done = [], dirty = new Set();
const name = o => `${Core.player(o.it.pid).name} ${Core.RANKS[o.it.r]}+${o.it.u}`, note = (st, t) => Core.log(st, 'Hoàn tác giao dịch: ' + t), has = (st, k) => st.cards.find(c => c.k === k.k && c.pid === k.pid), pay = (st, n) => { st.coin += n; st.flow['Hoàn tác'] = (st.flow['Hoàn tác'] || 0) + n; };
function detach(u, st, c) { // gỡ thẻ khỏi chợ, đội hình, đấu trường, ô khoe trước khi trả
  const m = st.market.find(m => m.cid === c.id); if (m) { st.market.splice(st.market.indexOf(m), 1); const id = open.get(u + '|' + m.lid); if (id) cancel.add(id); const o = st.orders.find(o => o.lid === m.lid); if (o) { o.status = 'cancel'; o.end = st.day; } }
  st.cards.splice(st.cards.indexOf(c), 1); const l = Core.player(c.pid).lane;
  if (st.squad[l] === c.id) { delete st.squad[l]; const n = st.cards.filter(x => Core.player(x.pid).lane === l && !Core.listed(st, x)).sort((a, b) => Core.ovr(b) - Core.ovr(a))[0]; if (n) st.squad[l] = n.id; else if (l !== 'COA') { const d = { id: st.seq++, pid: DATA.players.find(p => p.lane === l).id, r: 0, b: 50, u: 0, k: c.k, g: 1 }; st.cards.push(d); st.squad[l] = d.id; } }
  for (const t of [...(st.arena?.atk || []), ...(st.arena?.def || [])]) if (t[l] === c.id) delete t[l];
  if (st.show) st.show = st.show.map(x => x === c.id ? null : x);
}
let minted = 0; // Coin thay đổi dự kiến của cả game, để đối sổ
function undo(o) { // trả lý do nếu không làm được; kiểm hết rồi mới ghi
  const a = alive(o.uid, o.at), b = alive(o.buyer, o.at), got = net(o.price); if (!a && !b) return 'cả hai tài khoản đã xóa';
  const S = a && G.get(o.uid).st, B = b && G.get(o.buyer).st, c = b && B.cards.find(c => c.k === o.it.k && c.pid === o.it.pid && c.r === o.it.r), m = a && S.market.find(m => m.lid === o.lid && m.on);
  if (b && !c) return 'thẻ không còn ở người mua';
  if (!b && [...G.values()].some(g => has(g.st, o.it)) && !(o.status === 1 && m)) return 'thẻ đang ở người khác';
  if (a && o.status === 1 && !m) return 'không thấy tin bán ở người bán'; if (a && o.status === 3 && S.coin < got) return `người bán thiếu Coin: có ${S.coin}, cần trả ${got}`;
  let back = 0;
  if (b) { for (let i = o.it.u + 1; i <= c.u; i++) back += i; detach(o.buyer, B, c); pay(B, o.price); minted += o.price; B.mat[c.r] += back; note(B, `trả ${name(o)}, nhận lại ${o.price} Coin${back ? ` và ${back} nguyên liệu ${Core.RANKS[c.r]}` : ''}`); dirty.add(o.buyer); }
  if (a) {
    if (o.status === 1) { S.market.splice(S.market.indexOf(m), 1); const x = S.orders.find(x => x.lid === o.lid); if (x) { x.status = 'cancel'; x.end = S.day; } note(S, `${name(o)} về lại kho`); } // chưa nhận Coin, thẻ vẫn nằm trong kho
    else { S.cards.push({ id: S.seq++, pid: o.it.pid, r: o.it.r, b: o.it.b, u: o.it.u, k: o.it.k }); pay(S, -got); minted -= got; note(S, `nhận lại ${name(o)}, trả ${got} Coin`); }
    dirty.add(o.uid);
  }
  done.push({ ...o, back, how: a && b ? 'hai bên' : a ? 'người mua đã xóa: thẻ về người bán, thu Coin' : 'người bán đã xóa: thu thẻ, trả Coin' }); return '';
}
const c0 = sum(s => s.coin), why = new Map(); let left = os;
for (let n = -1; n !== left.length;) { n = left.length; left = left.filter(o => { const e = undo(o); why.set(o.id, e); return e; }); } // lượt sau thử lại ca thiếu Coin hoặc thẻ vừa về tay
ok(sum(s => s.coin) - c0 === minted, 'Coin hoàn tác');
// 2. thu hồi
const reset = []; let taken = 0;
for (const u of SPAM) {
  const g = G.get(u), s = g.st, f = s.flow, real = (f['Thi đấu'] || 0) + (f['Đấu trường'] || 0) + (f['Nhiệm vụ ngày'] || 0) + (f['Dự đoán'] || 0), n = Core.newGame();
  for (const m of s.market) { const id = open.get(u + '|' + m.lid); if (id) cancel.add(id); }
  Object.assign(n, { name: s.name, codes: s.codes, day: s.day, date: s.date, streak: s.streak, pred: s.pred, results: s.results, seq: Math.max(s.seq, n.seq) + 1000 }); if (s.codes.ATG2027) n.gpacks = { ...GIFT };
  n.coin += real; n.flow['Coin tự kiếm được giữ lại'] = real; n.shopDay = s.shopDay; n.dq = s.dq && { ...s.dq, used: [] }; Core.log(n, 'Thu hồi Coin và thẻ có từ tài khoản phụ nhập giftcode nhiều lần'); taken += s.coin - n.coin; g.st = n; dirty.add(u);
  reset.push([who(u), before.get(u), n.coin, offers.filter(o => o.uid === u && alive(u, o.at) && !alive(o.buyer, o.at)).reduce((a, o) => a + o.price, 0)]);
}
// 3. đổi 2.027 Coin còn nguyên thành Pack
const swap = []; for (const [u, { st }] of G) if (!SPAM.has(u) && st.codes?.ATG2027 && st.coin >= 2027) { st.coin -= 2027; st.flow['Đổi sang Pack quà'] = -2027; for (const k in GIFT) st.gpacks[k] = (st.gpacks[k] || 0) + GIFT[k]; Core.log(st, 'Đổi 2.027 Coin của mã ATG2027 thành 15 Pack quà'); dirty.add(u); swap.push(who(u)); }
ok(sum(s => s.coin) === c0 + minted - taken - 2027 * swap.length, 'tổng Coin');
const keys = new Set(); for (const [u, { st }] of G) { ok(st.coin >= 0, 'ví âm ' + u); ok(new Set(st.cards.map(c => c.id)).size === st.cards.length, 'trùng mã ' + u); for (const l of Core.LANES) ok(st.cards.some(c => c.id === st.squad[l]), 'đội trống ' + u); ok(st.mat.every(n => n >= 0), 'nguyên liệu âm');
  for (const c of st.cards) if (c.r >= 4) { const k = c.k + c.pid; if (os.some(o => o.it.k === c.k && o.it.pid === c.pid) && !os.some(o => o.status === 1 && o.it.k === c.k && why.get(o.id))) ok(!keys.has(k), `thẻ nhân đôi ${k}`); keys.add(k); } }
ok(new Set(done.map(o => o.id)).size === done.length, 'hoàn hai lần');
fs.mkdirSync(out, { recursive: true }); const q = s => `'${s.replace(/'/g, "''")}'`, D = `${out}/`, S = [...SPAM];
fs.writeFileSync(D + 'ke-hoach.sql', [...[...dirty].map(u => { const { cfg, ...st } = G.get(u).st; return `UPDATE games SET ver = CASE WHEN ver = ${G.get(u).ver} THEN ver + 1 END, data = ${q(JSON.stringify(st))} WHERE uid = ${u};`; }),
  ...[...G].map(([u, g]) => `UPDATE games SET asset = ${Core.assets(g.st).total}, name = ${q(g.st.name || acc.get(u)?.uname || 'Người chơi')} WHERE uid = ${u};`), // bảng xếp hạng tài sản
  done.length && `UPDATE offers SET status = 4 WHERE id IN (${done.map(o => o.id)});`, S.length && `UPDATE offers SET status = 3 WHERE status = 1 AND uid IN (${S});`, cancel.size && `UPDATE offers SET status = 2 WHERE status = 0 AND id IN (${[...cancel]});`,
  S.length && `DELETE FROM ladder WHERE uid IN (${S});`, ...(S.length ? all('SELECT uid FROM ladder ORDER BY rank').filter(x => !SPAM.has(x.uid)).map((x, i) => `UPDATE ladder SET rank = ${i + 1} WHERE uid = ${x.uid};`) : [])].filter(Boolean).join('\n') + '\n');
const vt = t => new Date((t + 25200) * 1e3).toISOString().slice(5, 16).replace('T', ' '), row = o => `| ${o.id} | ${vt(o.at)} | ${name(o)} | ${o.price} | ${who(o.uid)} | ${who(o.buyer)} |`, H = '| Mã | Lúc | Thẻ | Giá | Người bán | Người mua |';
fs.writeFileSync(D + 'bao-cao.md', `# Hoàn tác và thu hồi, bản vá 02/01/2027\n\n## 1. Thu hồi từ tài khoản phụ (${reset.length} người)\n\n| Người chơi | Coin nhận từ tài khoản phụ đã xóa | Coin đang có | Thẻ đang có (S trở lên) | Coin sau thu hồi |\n|---|---|---|---|---|\n${reset.map(([w, b, c, x]) => `| ${w} | ${x} | ${b.coin} | ${b.n} (${b.s}) | ${c} |`).join('\n')}\n\n## 2. Đổi 2.027 Coin còn nguyên sang 15 Pack (${swap.length} người)\n\n${swap.join(', ') || 'Không có'}\n\n## 3. Hoàn tác thẻ S và thẻ hiếm: được ${done.length}/${os.length}\n\n${H} Cách làm | Nguyên liệu trả lại |\n|---|---|---|---|---|---|---|---|\n${done.map(o => row(o) + ` ${o.how} | ${o.back || ''} |`).join('\n')}\n\n## 4. Không hoàn được (${left.length})\n\n${H} Lý do |\n|---|---|---|---|---|---|---|\n${left.map(o => row(o) + ` ${why.get(o.id)}${SPAM.has(o.uid) || SPAM.has(o.buyer) ? ', có bên đã bị thu hồi' : ''} |`).join('\n')}\n\n## 5. Ví của người khác thay đổi\n\n| Người chơi | Trước | Sau |\n|---|---|---|\n${[...dirty].filter(u => !SPAM.has(u)).map(u => `| ${who(u)} | ${before.get(u).coin} | ${G.get(u).st.coin} |`).join('\n')}\n`);
console.log(`Hoàn tác ${done.length}/${os.length}, thu hồi ${reset.length} người (${taken} Coin trong ví), đổi Pack ${swap.length} người, ${dirty.size} tiến trình đổi. Sổ khớp.`);
