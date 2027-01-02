// Hoàn tác giao dịch thẻ S trở lên và thẻ nhà vô địch, Legends đã khớp từ 00:00 01/01/2027 (bản vá 02/01/2027, luật do Tùng chốt).
//   node tools/hoan-tac.mjs <file .sql sao lưu, hoặc .db> <thư mục ra>     chỉ đọc file, ghi ra: ke-hoach.sql, bao-cao.md
// Chạy từ giao dịch mới nhất về cũ nhất. Người bán nhận lại thẻ đúng mốc nâng lúc bán, người mua nhận lại Coin và nguyên liệu đã nâng thêm.
// Không làm được thì vào danh sách xử lý riêng, không đụng ví hay kho của ai. ke-hoach.sql chỉ đúng khi game đang bảo trì (deploy-cf.sh --bao-tri)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import vm from 'node:vm';
for (const f of ['data.js', 'core.js']) vm.runInThisContext(fs.readFileSync(new URL('../site/' + f, import.meta.url), 'utf8'));
const [src, out] = process.argv.slice(2), FROM = Date.UTC(2026, 11, 31, 17) / 1000;
let db; if (src.endsWith('.sql')) { db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync(src, 'utf8')); } else db = new DatabaseSync(src, { readOnly: true });
const all = (q, ...v) => db.prepare(q).all(...v), G = new Map(all('SELECT uid, ver, data FROM games').map(r => [r.uid, { ver: r.ver, st: Core.tidy(JSON.parse(r.data)) }]));
const acc = new Map(all('SELECT id, uname, created FROM accounts').map(a => [a.id, a])), who = u => { const a = acc.get(u); return a?.uname ? `${G.get(u)?.st.name || a.uname} (${u})` : `đã xóa (${u})`; };
const alive = (u, t) => G.has(u) && acc.get(u)?.uname && acc.get(u).created <= t; // số thứ tự từng bị cấp lại cho người lập sau
const coins = () => [...G.values()].reduce((a, g) => a + g.st.coin, 0), cards = () => [...G.values()].reduce((a, g) => a + g.st.cards.length, 0), c0 = coins(), n0 = cards(), before = new Map([...G].map(([u, g]) => [u, g.st.coin]));
const os = all('SELECT * FROM offers WHERE status IN (1, 3) AND at >= ? ORDER BY at DESC, id DESC', FROM).map(o => ({ ...o, it: JSON.parse(o.item) })).filter(o => o.it.pid && (o.it.r >= 4 || Core.isVip(o.it)));
const open = new Map(all('SELECT id, uid, lid FROM offers WHERE status = 0').map(o => [o.uid + '|' + o.lid, o.id])), cancel = [], done = [], dirty = new Set(), net = p => p - Math.floor(p * Core.CFG0.fee / 100);
const name = o => `${Core.player(o.it.pid).name} ${Core.RANKS[o.it.r]}+${o.it.u}`, note = (st, t) => Core.log(st, 'Hoàn tác giao dịch: ' + t);
function detach(u, st, c) { // gỡ thẻ khỏi chợ, đội hình, đấu trường, ô khoe trước khi trả
  const m = st.market.find(m => m.cid === c.id); if (m) { st.market.splice(st.market.indexOf(m), 1); const id = open.get(u + '|' + m.lid); if (id) cancel.push(id); const o = st.orders.find(o => o.lid === m.lid); if (o) { o.status = 'cancel'; o.end = st.day; } }
  st.cards.splice(st.cards.indexOf(c), 1); const l = Core.player(c.pid).lane;
  if (st.squad[l] === c.id) { delete st.squad[l]; const n = st.cards.filter(x => Core.player(x.pid).lane === l && !Core.listed(st, x)).sort((a, b) => Core.ovr(b) - Core.ovr(a))[0]; if (n) st.squad[l] = n.id; else if (l !== 'COA') { const P = DATA.players.find(p => p.lane === l), d = { id: st.seq++, pid: P.id, r: 0, b: 50, u: 0, k: c.k, g: 1 }; st.cards.push(d); st.squad[l] = d.id; extra++; } }
  for (const t of [...(st.arena?.atk || []), ...(st.arena?.def || [])]) if (t[l] === c.id) delete t[l];
  if (st.show) st.show = st.show.map(x => x === c.id ? null : x);
}
let extra = 0;
function undo(o) { // trả lý do nếu không làm được; kiểm hết rồi mới ghi
  const t = o.at, a = alive(o.uid, t), b = alive(o.buyer, t); if (!a || !b) return !a && !b ? 'cả hai tài khoản đã xóa' : a ? 'người mua đã xóa tài khoản, thẻ mất theo' : 'người bán đã xóa tài khoản';
  const S = G.get(o.uid).st, B = G.get(o.buyer).st, c = B.cards.find(c => c.k === o.it.k && c.pid === o.it.pid && c.r === o.it.r), got = net(o.price), m = S.market.find(m => m.lid === o.lid && m.on);
  if (!c) return B.cards.some(c => c.k === o.it.k) ? 'thẻ đã đổi hạng' : 'thẻ không còn ở người mua (đã phân rã, tiến hóa hoặc bán tiếp mà giao dịch sau không hoàn được)';
  if (o.status === 1 && !m) return 'không thấy tin bán ở người bán'; if (o.status === 3 && S.coin < got) return `người bán thiếu Coin: có ${S.coin}, cần trả ${got}`;
  let back = 0; for (let i = o.it.u + 1; i <= c.u; i++) back += i; detach(o.buyer, B, c);
  B.coin += o.price; B.flow['Hoàn tác'] = (B.flow['Hoàn tác'] || 0) + o.price; B.mat[c.r] += back; note(B, `trả ${name(o)}, nhận lại ${o.price} Coin${back ? ` và ${back} nguyên liệu ${Core.RANKS[c.r]}` : ''}`);
  if (o.status === 1) { S.market.splice(S.market.indexOf(m), 1); const x = S.orders.find(x => x.lid === o.lid); if (x) { x.status = 'cancel'; x.end = S.day; } note(S, `${name(o)} về lại kho`); } // người bán chưa nhận Coin, thẻ vẫn nằm trong kho của họ
  else { S.cards.push({ id: S.seq++, pid: c.pid, r: c.r, b: o.it.b, u: o.it.u, k: o.it.k }); S.coin -= got; S.flow['Hoàn tác'] = (S.flow['Hoàn tác'] || 0) - got; note(S, `nhận lại ${name(o)}, trả ${got} Coin`); }
  dirty.add(o.uid).add(o.buyer); done.push({ ...o, back, got }); return '';
}
let left = os, why = new Map(); // lượt sau thử lại những ca thiếu Coin, vì có thể vừa nhận lại Coin từ giao dịch khác
for (let n = -1; n !== left.length;) { n = left.length; left = left.filter(o => { const e = undo(o); why.set(o.id, e); return e; }); }
// kiểm sổ: Coin thay đổi đúng bằng phí hoàn lại (giao dịch đã trả) cộng tiền người mua chưa tới tay người bán; không ai âm, không thẻ nào nhân đôi
const fee = done.reduce((a, o) => a + (o.status === 3 ? o.price - o.got : o.price), 0), unpaid = done.filter(o => o.status === 1).length, ok = (v, m) => { if (!v) throw Error('Sổ không khớp: ' + m); };
ok(coins() - c0 === fee, `Coin ${coins() - c0} khác ${fee}`); ok(cards() - n0 === extra - unpaid, 'số thẻ'); // giao dịch chưa trả Coin: bản thừa ở người mua bị bỏ
for (const [u, { st }] of G) { ok(st.coin >= 0, 'ví âm ' + u); ok(new Set(st.cards.map(c => c.id)).size === st.cards.length, 'trùng mã ' + u); for (const l of Core.LANES) ok(st.cards.some(c => c.id === st.squad[l]), 'đội trống ' + u); ok(st.mat.every(n => n >= 0), 'nguyên liệu âm'); }
ok(new Set(done.map(o => o.id)).size === done.length, 'hoàn hai lần');
fs.mkdirSync(out, { recursive: true }); const q = s => `'${s.replace(/'/g, "''")}'`, D = `${out}/`;
fs.writeFileSync(D + 'ke-hoach.sql', [...[...dirty].map(u => { const { cfg, ...st } = G.get(u).st; return `UPDATE games SET ver = CASE WHEN ver = ${G.get(u).ver} THEN ver + 1 END, data = ${q(JSON.stringify(st))} WHERE uid = ${u};`; }),
  done.length && `UPDATE offers SET status = 4 WHERE id IN (${done.map(o => o.id)});`, cancel.length && `UPDATE offers SET status = 2 WHERE id IN (${cancel});`].filter(Boolean).join('\n') + '\n');
const vt = t => new Date((t + 25200) * 1e3).toISOString().slice(5, 16).replace('T', ' '), row = o => `| ${o.id} | ${vt(o.at)} | ${name(o)} | ${o.price} | ${who(o.uid)} | ${who(o.buyer)} |`, H = '| Mã | Lúc | Thẻ | Giá | Người bán | Người mua |';
const diff = [...dirty].map(u => [who(u), before.get(u), G.get(u).st.coin]).sort((a, b) => a[2] - a[1] - b[2] + b[1]);
fs.writeFileSync(D + 'bao-cao.md', `# Hoàn tác giao dịch thẻ S và thẻ hiếm\n\nTổng ${os.length} giao dịch: hoàn được ${done.length}, xử lý riêng ${left.length}. Hệ thống trả lại ${fee} Coin.\n\n## Hoàn được\n\n${H} Nguyên liệu trả lại |\n|---|---|---|---|---|---|---|\n${done.map(o => row(o) + ` ${o.back || ''} |`).join('\n')}\n\n## Xử lý riêng\n\n${H} Lý do |\n|---|---|---|---|---|---|---|\n${left.map(o => row(o) + ` ${why.get(o.id)} |`).join('\n')}\n\n## Ví thay đổi\n\n| Người chơi | Trước | Sau |\n|---|---|---|\n${diff.map(d => `| ${d.join(' | ')} |`).join('\n')}\n`);
console.log(`${os.length} giao dịch, hoàn ${done.length}, xử lý riêng ${left.length}, ${dirty.size} người chơi, hệ thống trả ${fee} Coin, hủy ${cancel.length} tin đang rao, bù ${extra} thẻ D. Sổ khớp.`);
