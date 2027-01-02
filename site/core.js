// Luật game ATG Esports Card, không đụng giao diện. Dùng chung cho web và tools/*.mjs.
// Máy chủ (functions/api/play.js) chạy chính các hàm này; trình duyệt chỉ dùng để vẽ và xem trước.
// Thẻ 2 tài liệu: OVR roll theo khoảng, nâng cấp +0..+5, tiến hóa, phân rã, nguyên liệu, chỉ số theo vị trí, Coach.
{
const RANKS = ['D', 'C', 'B', 'A', 'S', 'S+', 'SS', 'SSS'];
const LANES = ['DSL', 'JGL', 'MID', 'ADL', 'SUP'];
const MAXU = 5; // mốc nâng cao nhất
// Hồ sơ chỉ số theo vị trí (Sát thương, Chống chịu, Farming, Kiểm soát, Chỉ huy, Bể tướng), trung bình 1
const LANE_W = {
  DSL: [1.00, 1.25, 0.95, 1.00, 0.95, 0.85],
  JGL: [1.10, 0.95, 1.25, 0.95, 0.90, 0.85],
  MID: [1.30, 0.80, 0.95, 1.15, 0.90, 0.90],
  ADL: [1.40, 0.70, 1.25, 0.85, 0.85, 0.95],
  SUP: [0.70, 1.20, 0.65, 1.25, 1.30, 0.90],
  COA: [0.85, 0.85, 0.95, 1.05, 1.30, 1.00],
};
const CFG0 = {
  packV: 25, // tăng số này mỗi khi đổi bất kỳ số nào trong CFG0, để save đang chỉnh bằng Admin nhận bộ số mới
  packs: {
    Champion: { price: 500, odds: [0, 0, 45, 35, 20], vip: 1, vipPct: 50 }, // thẻ quay ra S: vipPct% là bản VIP nhà vô địch, còn lại là S thường; B, A là thẻ AOG thường
    Legend:   { price: 1000, odds: [0, 0, 40, 35, 25], vip: 2 }, // mọi thẻ S là Legends
    Region:   { price: 20, odds: [25, 34.5, 27, 13, 0.5] }, // tuyển thủ một khu vực (AOG, RPL, GCS) hoặc một mùa cũ đang mở
    Basic:    { price: 10, odds: [50, 30, 16, 3.9, 0.1], regions: 1 }, // regions: mỗi thẻ quay khu vực trước, AOG và các bộ đang mở chia đều
    Premium:  { price: 20, odds: [25, 34.5, 27, 13, 0.5], regions: 1 },
    Position: { price: 30, odds: [25, 34.5, 27, 13, 0.5], regions: 1 },
    Event:    { price: 0,  odds: [15, 28, 35, 20, 2], regions: 1 }, // không bán
    Coach:    { price: 20, odds: [25, 34.5, 27, 13, 0.5], regions: 1, gift: 1 }, // chỉ ra Coach, không bán, chỉ có trong quà
    Elite:    { price: 50, odds: [0, 16, 45, 35, 4], regions: 1 },
  },
  seasons: ['RPL', 'GCS'], // bộ thẻ đang mở ngoài AOG mùa hiện tại; mùa AOG cũ thêm 'S26', 'W25', 'S25'
  quickSell: [1, 2, 4, 8, 20, 60, 180, 540],
  fee: 5,                 // % phí Marketplace
  reward: { win: 5, score: 10, hero: 2 },
  maxHeroes: 5,
  quest: { buy: 5, sell: 5 }, // Coin mỗi nhiệm vụ ngày: mua 1 thẻ, đăng bán 1 thẻ trên chợ
  pve: { pct: 30, rounds: [[50, 55], [65, 75], [80, 90], [95, 110]] }, // thưởng = OVR yêu cầu × số người × pct%; khoảng OVR yêu cầu từng vòng
  arena: { win: 10, turns: 5, reach: 10 }, // Đấu trường: Coin mỗi trận thắng, lượt thách đấu mỗi ngày, thách đấu được đội cách tối đa reach% hạng hiện tại, trên hoặc dưới
  // Tài liệu chưa quy định hoặc còn chờ chốt, tạm chọn:
  startCoin: 50,
  fair: [2, 5, 12, 28, 75, 230, 700, 2100],     // giá chuẩn thẻ +0: tính tài sản, gợi ý và chặn trên giá bán
  matFair: [1, 2, 4, 8, 20, 60, 180, 540],     // giá 1 nguyên liệu trên chợ: bằng Quick Sell, để phân rã Pack không lời hơn giá Pack
  shop: [{ price: 2, limit: 20 }, { price: 4, limit: 10 }], // cửa hàng hệ thống chỉ bán nguyên liệu D, C
  craft: [5, 10],          // ghép nguyên liệu lên một bậc: 5 D → 1 C, 10 C → 1 B; dừng ở B
  market: { days: 3, max: 30, floor: 400, rare: 4, wait: 60, night: 4, morning: 7, // chợ: số ngày một tin được treo, số tin mỗi người, giá sàn thẻ thường từ hạng `rare` (S). Thẻ đó đăng xong `wait` phút mới mua được, đăng từ 0h đến trước `night` giờ thì đợi `morning` giờ sáng
    cap: [10, 10, 10, 10], capMat: [10, 10, 10, 10, 10, 10, 10, 10] }, // giá trần theo bậc D, C, B, A...: mấy lần giá chuẩn (`fair`, `matFair`). Thẻ S trở lên không có trần
  auction: { hours: 24, step: 50, tax: 10 }, // đấu giá thẻ nhà vô địch, Legends: số giờ một phiên, mỗi lượt cao hơn giá dẫn đầu ít nhất `step` Coin, % thuế trên giá trúng
  evoBonus: 10, evoCap: 7, // OVR gốc mới = trung bình làm tròn xuống + 10; tiến hóa tối đa tới SSS
  styleMix: 40,            // % lệch theo lối chơi riêng của tuyển thủ, còn lại theo hồ sơ vị trí
  spread: 12,              // % lệch tối đa của từng chỉ số phụ giữa các thẻ cùng người, cùng hạng, cùng OVR
  coachPct: 10,            // % mỗi chỉ số của Coach cộng thẳng vào chỉ số đội; OVR đội hình tăng theo cùng tỷ lệ
  bond: { club: 5, coach: 3, season: 2 }, // % cộng cho cả đội và Coach: 5 tuyển thủ cùng CLB, thêm Coach cùng CLB đó, 5 tuyển thủ cùng mùa giải
  achClub: 'Premium', achLane: 'Elite',
};
// Lối chơi của HLV: không có số trận riêng nên lấy lối chơi trung bình 5 tuyển thủ của đội mùa đó, nhân 3 độ lệch cho rõ nét
for (const list of [DATA.players, DATA.past]) for (const p of list) if (p.lane === 'COA') {
  const t = list.filter(x => x.s && x.club === p.club && x.ss === p.ss && x.lane !== 'COA' && !x.sub);
  p.s = [0, 1, 2, 3, 4, 5].map(i => t.length ? 50 + 3 * (t.reduce((a, x) => a + x.s[i], 0) / t.length - 50) : 50);
}

const clone = o => JSON.parse(JSON.stringify(o));
const ALL = Object.fromEntries([...DATA.players, ...DATA.past, ...DATA.vips, ...DATA.legends].map(p => [p.id, p])), player = id => ALL[id];
const isVip = c => { const p = player(c.pid); return !!(p.vip || p.leg); }; // thẻ vô địch và Legends: bán qua sàn Đấu giá, không Quick Sell, tiến hóa thì giữ nguyên người
const vipRank = () => VIP_R, vipBase = p => p.ttl ? lo(VIP_R) + 5 : p.leg ? lo(VIP_R) + Math.min(5, Math.floor(p.cup / 2)) : p.fmvp ? lo(VIP_R) + 5 : undefined; // Legends càng nhiều cúp OVR gốc càng cao, người có danh hiệu riêng (ttl) luôn cao nhất hạng
const VIP_R = 4;                                   // mở Pack cao nhất ra S, muốn lên S+, SS, SSS phải tiến hóa; FMVP luôn có OVR gốc cao nhất hạng
const isCoach = c => player(c.pid).lane === 'COA';
const lo = r => 50 + r * 10;                       // OVR gốc thấp nhất của hạng
const ovr = c => c.b + c.u;
// Chỉ số phụ riêng của từng thẻ: hạt giống k chốt lúc thẻ sinh ra, cho sáu độ lệch tổng bằng 0. Thẻ cũ chưa có k thì lấy theo mã thẻ
const quirk = (c, amp) => {
  let s = c.k ?? c.cid ?? c.id ?? c.lid; if (s == null) return [0, 0, 0, 0, 0, 0]; // thẻ mẫu trong album
  const d = Array.from({ length: 6 }, () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 * 2 - 1; }), m = d.reduce((a, b) => a + b, 0) / 6;
  return d.map(x => (x - m) * amp);
};
const stats = (c, cfg = CFG0) => {
  const p = player(c.pid), m = cfg.styleMix / 100, o = ovr(c), d = quirk(c, cfg.spread / 100);
  const v = LANE_W[p.lane].map((w, i) => o * ((1 - m) * w + m * p.s[i] / 50 + d[i])), r = v.map(Math.floor);
  // làm tròn mà trung bình sáu số vẫn đúng bằng OVR: phần còn thiếu dồn cho các số có phần lẻ lớn nhất
  let left = 6 * o - r.reduce((a, b) => a + b, 0);
  for (const i of [0, 1, 2, 3, 4, 5].sort((a, b) => v[b] - r[b] - v[a] + r[a])) if (left > 0) { r[i]++; left--; }
  return r;
};
const fail = m => { throw Object.assign(new Error(m), { rule: 1 }); }; // rule: lỗi luật, đưa thẳng cho người chơi xem
let rnd = Math.random;
const pick = a => a[Math.floor(rnd() * a.length)];
const rollSeed = () => Math.floor(rnd() * 1e9);
const rollBase = r => lo(r) + Math.floor(rnd() * 6);

function newCard(st, pid, r, o = {}) {
  const c = { id: st.seq++, pid, r, b: o.b ?? rollBase(r), u: o.u ?? 0, k: o.k ?? rollSeed() }; if (o.g) c.g = 1;
  st.cards.push(c); seen(st, c);
  return c;
}
function seen(st, c) {
  st.album[c.pid] = Math.max(st.album[c.pid] ?? -1, c.r);
  st.owned[c.pid + '|' + c.r] = 1;
  // Thành tựu sưu tập
  const p = player(c.pid); if (p.vip || p.leg) return; // thẻ VIP, Legends là bộ riêng, không tính vào thành tựu AOG
  const from = p.ss ? DATA.past.filter(x => x.ss === p.ss && !x.sub) : DATA.players.filter(x => !x.sub), sfx = p.ss ? ' ' + DATA.seasons[p.ss] : ''; // mỗi mùa, mỗi khu vực một bộ; người dự bị không bắt buộc
  const check = (key, list, pack) => {
    if (!st.ach[key] && list.every(x => x.id in st.album)) { st.ach[key] = 1; st.packs[pack] = (st.packs[pack] || 0) + 1; log(st, `Hoàn thành bộ ${key}: nhận 1 ${pack} Pack`); }
  };
  check(DATA.clubs[p.club].name + sfx, from.filter(x => x.club === p.club), st.cfg.achClub);
  check(p.lane + sfx, from.filter(x => x.lane === p.lane), st.cfg.achLane);
}
function log(st, t) { st.log.unshift({ day: st.day, date: st.date, t }); st.log.length = Math.min(st.log.length, 60); }
function coin(st, n, why) {
  if (st.coin + n < 0) fail('Không đủ Coin');
  st.coin += n; flow(st, n, why);
}
function flow(st, n, why) { st.flow[why] = (st.flow[why] || 0) + n; }
/* Hàng quà (từ giftcode): khóa giao dịch. Coin quà st.gcoin chỉ tiêu ở cửa hàng hệ thống, Pack quà st.gpacks, nguyên liệu quà st.gmat, thẻ quà có g = 1.
   Thứ gì làm ra hoặc mua bằng hàng quà thì cũng khóa, nếu không thì tài khoản phụ vẫn dồn được của sang tài khoản chính */
const spendGift = (st, n) => n > 0 && st.gcoin > 0 && (st.gcoin >= n || st.coin < n); // khoản này có đụng tới Coin quà không
function spend(st, n, why) { // trả true nếu món mua được phải khóa. Coin quà đủ thì dùng trước, không đủ thì dùng Coin thường, cả hai đều thiếu mới gộp
  if (!spendGift(st, n)) { coin(st, -n, why); return false; }
  if (st.coin + st.gcoin < n) fail('Không đủ Coin');
  const g = Math.min(st.gcoin, n); st.gcoin -= g; flow(st, -g, why + ' (Coin quà)'); if (n > g) coin(st, g - n, why); return true;
}
const matFor = (st, c) => st.mat[c.r] + (c.g ? st.gmat[c.r] : 0); // nguyên liệu nâng được thẻ này mà không làm nó bị khóa
function newGame(again) { // again: lập lại sau khi xóa tài khoản, vốn tân thủ bị khóa như hàng quà
  const st = { v: 3, cfg: clone(CFG0), seq: 1, coin: 0, day: 0, date: vnDate(), cards: [], squad: {}, packs: { Basic: 1 }, album: {}, owned: {}, ach: {},
    mat: Array(8).fill(0), gcoin: 0, gpacks: {}, gmat: Array(8).fill(0), shopDay: { day: 0, n: [0, 0] }, orders: [],
    market: [], pred: {}, results: {}, codes: {}, log: [], flow: {}, streak: 1,
    stat: { packs: 0, evolved: 0, upgraded: 0, decomposed: 0, predCoin: 0, heroHit: 0, heroTry: 0, winHit: 0, winTry: 0, sold: 0 } };
  coin(st, st.cfg.startCoin, 'Vốn ban đầu');
  for (const l of LANES) st.squad[l] = newCard(st, pick(DATA.players.filter(p => p.lane === l)).id, 0).id;
  if (again) { st.again = 1; st.gcoin = st.coin; st.coin = 0; st.gpacks = st.packs; st.packs = {}; for (const c of st.cards) c.g = 1; }
  log(st, 'Nhận đội hình tân thủ và 1 Basic Pack điểm danh');
  return st;
}

/* Pack */
function rollRank(odds) {
  let x = rnd() * odds.reduce((a, b) => a + b, 0);
  for (let i = 0; i < odds.length; i++) if ((x -= odds[i]) < 0) return i;
  return odds.length - 1;
}
const NOW = 'W26'; // mã mùa AOG hiện tại trong DATA.seasons
const poolOf = ss => ss && ss !== NOW ? DATA.past.filter(p => p.ss === ss) : DATA.players;
function packPool(type, choice, ss) { // ss: khu vực vừa quay ra, bỏ trống là AOG mùa hiện tại
  if (type === 'Region') return poolOf(choice || '-');
  const ps = poolOf(ss); // Coach là một vị trí như năm vị trí tuyển thủ, Pack nào cũng ra
  return type === 'Position' ? ps.filter(p => p.lane === choice) : type === 'Coach' ? ps.filter(p => p.lane === 'COA') : ps;
}
function openPack(st, type, choice) {
  if (type === 'Region' && choice && choice !== NOW && !st.cfg.seasons.includes(choice)) fail('Bộ thẻ này chưa mở');
  const P = st.cfg.packs[type];
  if (!packPool(type, choice).length) fail('Chưa chọn vị trí hoặc khu vực');
  let g = false;
  if (st.gpacks[type] > 0) { st.gpacks[type]--; g = true; }
  else if (st.packs[type] > 0) st.packs[type]--;
  else if (type === 'Event' || P.gift) fail(`${type} Pack không bán`);
  else g = spend(st, P.price, 'Mua Pack');
  st.stat.packs++;
  return [0, 1, 2].map(() => {
    const r = rollRank(P.odds), top = P.vip && r === VIP_R && rnd() * 100 < (P.vipPct ?? 100);
    const v = top && player(pick(P.vip === 2 ? DATA.legends : DATA.vips).id);
    const pid = v ? v.id : pick(packPool(type, choice, P.regions && pick([undefined, ...st.cfg.seasons]))).id, isNew = !((pid + '|' + r) in st.owned);
    return { ...newCard(st, pid, r, { g, ...v ? { b: vipBase(v) } : {} }), isNew };
  });
}

/* Kho thẻ */
const inSquad = (st, c) => Object.values(st.squad).includes(c.id);
const listed = (st, c) => st.market.some(m => m.cid === c.id);
const enrolled = (st, c) => !!st.arena && [...st.arena.atk, ...st.arena.def].some(t => t[player(c.pid).lane] === c.id); // đang đứng trong đội đấu trường, tấn công hoặc phòng thủ
const free = (st, c) => !c.lock && !inSquad(st, c) && !listed(st, c) && !enrolled(st, c); // bán, phân rã được
const usable = (st, c) => !c.lock && !listed(st, c); // nguyên liệu tiến hóa: thẻ đang trong đội hình vẫn được
const card = (st, id) => st.cards.find(c => c.id === id) || fail('Không tìm thấy thẻ');
function drop(st, c) { st.cards.splice(st.cards.indexOf(c), 1); }
const upCost = c => c.u + 1; // D+0 → D+1 tốn 1, D+4 → D+5 tốn 5; tổng lên +5 là 15
function upgrade(st, id, gift) { // gift: chịu dùng nguyên liệu quà cho thẻ thường, thẻ sẽ bị khóa giao dịch
  const c = card(st, id);
  if (listed(st, c)) fail('Thẻ đang niêm yết');
  if (c.u >= MAXU) fail(`Thẻ đã +${MAXU}`);
  const n = upCost(c), all = st.mat[c.r] + st.gmat[c.r];
  if (all < n) fail(`Cần ${n} nguyên liệu ${RANKS[c.r]}, đang có ${all}`);
  if (matFor(st, c) < n && !gift) fail('Không đủ nguyên liệu thường. Dùng nguyên liệu quà thì thẻ sẽ bị khóa giao dịch');
  const g = c.g ? Math.min(n, st.gmat[c.r]) : Math.max(0, n - st.mat[c.r]);
  st.gmat[c.r] -= g; st.mat[c.r] -= n - g; if (g) c.g = 1; c.u++; st.stat.upgraded++;
  return c;
}
// Thẻ mạnh nhất còn lại để thế vào vị trí l khi thẻ trong đội hình đem đi tiến hóa
const spare = (st, l, out) => st.cards.filter(c => player(c.pid).lane === l && !out.includes(c) && !listed(st, c)).sort((a, b) => ovr(b) - ovr(a))[0];
// Xem trước tiến hóa: trả lỗi đầu tiên hoặc kết quả dự kiến
function evoPreview(st, ids) {
  const cs = [...new Set(ids)].map(id => card(st, id));
  if (cs.length !== 3) return { err: 'Chọn đủ 3 thẻ khác nhau' };
  const r = cs[0].r, coach = isCoach(cs[0]);
  if (cs.some(c => !usable(st, c))) return { err: 'Thẻ đang bán hoặc bị khóa không ghép được' };
  const top = [...new Set(cs.filter(isVip).map(c => c.pid))]; // có thẻ đặc biệt thì kết quả luôn là thẻ đó, hai thẻ thường làm nguyên liệu
  if (top.length > 1) return { err: 'Mỗi lần chỉ ghép được một thẻ VIP hoặc Legends, trừ khi trùng người' };
  if (cs.some(c => c.r !== r)) return { err: 'Ba thẻ phải cùng hạng' };
  if (cs.some(c => isCoach(c) !== coach)) return { err: 'Coach chỉ ghép với Coach' };
  if (cs.some(c => c.u < MAXU)) return { err: `Cả ba thẻ phải đã +${MAXU}` };
  if (r >= st.cfg.evoCap) return { err: `${RANKS[r]} là hạng tiến hóa cao nhất` };
  const pids = top.length ? top : [...new Set(cs.map(c => c.pid))], lanes = cs.filter(c => inSquad(st, c)).map(c => player(c.pid).lane);
  // Thẻ mới vào thẳng chỗ của thẻ trong đội hình; có thể ra người khác vị trí thì phải có thẻ dự phòng để đội không bị trống
  for (const l of lanes) if (pids.some(p => player(p).lane !== l) && !spare(st, l, cs)) return { err: `Cần thêm một thẻ ${l} dự phòng để thế chỗ trong đội hình` };
  return { cs, lanes, r: r + 1, b: Math.floor(cs.reduce((a, c) => a + c.b, 0) / 3) + st.cfg.evoBonus, pids, g: cs.some(c => c.g) }; // g: có thẻ quà thì thẻ mới cũng khóa
}
function evolve(st, ids) {
  const e = evoPreview(st, ids);
  if (e.err) fail(e.err);
  e.cs.forEach(c => drop(st, c)); st.stat.evolved++;
  const c = newCard(st, pick(e.pids), e.r, { b: e.b, g: e.g });
  for (const l of e.lanes) st.squad[l] = (player(c.pid).lane === l ? c : spare(st, l, [])).id;
  return c;
}
const decompVal = c => 1 + c.u;
function decompose(st, id) {
  const c = card(st, id);
  if (!free(st, c)) fail('Thẻ này không phân rã được');
  drop(st, c); (c.g ? st.gmat : st.mat)[c.r] += decompVal(c); st.stat.decomposed++;
  return decompVal(c);
}
// Ghép nguyên liệu lên một bậc, chắc chắn thành công, không tốn Coin, không đổi ngược
function craft(st, r, n = 1) {
  const k = st.cfg.craft[r]; if (!k) fail(`Chỉ ghép được tới bậc ${RANKS[st.cfg.craft.length]}`);
  if (!Number.isInteger(n) || n < 1) fail('Số lượng phải từ 1');
  const need = k * n, all = st.mat[r] + st.gmat[r]; if (all < need) fail(`Cần ${need} nguyên liệu ${RANKS[r]}, đang có ${all}`);
  const g = st.gmat[r] >= need ? need : st.mat[r] >= need ? 0 : st.gmat[r]; // như Coin quà: hàng quà đủ thì dùng trước, gộp hai loại thì ra hàng quà
  st.gmat[r] -= g; st.mat[r] -= need - g; (g ? st.gmat : st.mat)[r + 1] += n;
}
function quickSell(st, id) {
  const c = st.cards.find(c => c.id === id);
  if (!c || !free(st, c) || isVip(c)) fail('Thẻ này không bán được');
  const n = st.cfg.quickSell[c.r]; drop(st, c);
  if (c.g) { st.gcoin += n; flow(st, n, 'Quick Sell (Coin quà)'); } else coin(st, n, 'Quick Sell');
  return { n, g: !!c.g };
}
function setSquad(st, id) {
  const c = card(st, id);
  if (listed(st, c)) fail('Thẻ đang niêm yết');
  st.squad[player(c.pid).lane] = id;
}
const squadCards = (st, sq = st.squad) => LANES.map(l => st.cards.find(c => c.id === sq[l]));
const coachCard = (st, sq = st.squad) => st.cards.find(c => c.id === sq.COA) || null;
// Mùa giải của thẻ để tính gắn kết: AOG, RPL, GCS từng mùa; VIP là AIC 2026; Legends không thuộc mùa nào
const seasonOf = p => p.leg ? null : p.vip || p.ss || 'now';
const same = (cs, f) => { const v = f(player(cs[0].pid)); return !!v && cs.every(c => f(player(c.pid)) === v); };
// Chỉ số đội = trung bình 5 tuyển thủ + 10% từng chỉ số của Coach (cs); OVR đội hình cũng tăng 10% OVR Coach.
// Gắn kết: 5 tuyển thủ cùng CLB (Coach cùng CLB thì cộng thêm), cùng mùa giải thì cả đội lẫn phần của Coach nhân thêm (cfg.bond)
function team(st, sq = st.squad) {
  const cs = squadCards(st, sq), co = coachCard(st, sq), B = st.cfg.bond, club = same(cs, p => p.club), season = same(cs, seasonOf);
  const coach = !!co && club && player(co.pid).club === player(cs[0].pid).club, x = 1 + ((club ? B.club : 0) + (coach ? B.coach : 0) + (season ? B.season : 0)) / 100;
  const base = cs.reduce((a, c) => a + ovr(c), 0) / 5, add = co ? ovr(co) * st.cfg.coachPct / 100 : 0, k = co ? stats(co, st.cfg).map(v => v * st.cfg.coachPct / 100 * x) : [0, 0, 0, 0, 0, 0];
  return { base, add, club, coach, season, bond: Math.round((x - 1) * 100), ovr: Math.round((base + add) * x * 10) / 10, cs: k.map(Math.round), s: k.map((v, i) => Math.round(cs.reduce((a, c) => a + stats(c, st.cfg)[i], 0) / 5 * x + v)) };
}
// Đội hình mạnh nhất từ kho: thử đội tự do, từng CLB, từng mùa giải và từng cặp CLB + mùa, lấy OVR cao nhất
// pool: chỉ xếp từ các thẻ này (Đấu trường), không đủ 5 vị trí thì trả sq rỗng
function bestSquad(st, pool) {
  const own = (pool || st.cards).filter(c => !listed(st, c)), top = (l, ok) => own.reduce((b, c) => player(c.pid).lane === l && ok(player(c.pid)) && (!b || ovr(c) > ovr(b)) ? c : b, null);
  const any = () => true, clubs = [...new Set(own.map(c => player(c.pid).club))], seasons = [...new Set(own.map(c => seasonOf(player(c.pid))))].filter(Boolean), co = top('COA', any);
  // mỗi luật: điều kiện chọn tuyển thủ và CLB (để thử thêm Coach cùng CLB)
  const rules = [[any], ...clubs.map(k => [p => p.club === k, k]), ...seasons.map(s => [p => seasonOf(p) === s]), ...clubs.flatMap(k => seasons.map(s => [p => p.club === k && seasonOf(p) === s, k]))];
  let best = pool ? { sq: null, ovr: -1 } : { sq: st.squad, ovr: team(st).ovr };
  for (const [ok, k] of rules) {
    const cs = LANES.map(l => top(l, ok)); if (cs.includes(null)) continue;
    for (const h of new Set([co, k && top('COA', p => p.club === k) || co])) {
      const sq = Object.fromEntries(LANES.map((l, i) => [l, cs[i].id])); if (h) sq.COA = h.id;
      const o = team(st, sq).ovr; if (o > best.ovr) best = { sq, ovr: o };
    }
  }
  return best;
}

/* Nguyên liệu: cửa hàng hệ thống (D, C có hạn mức ngày) */
function shopLeft(st, r) {
  if (st.shopDay.day !== st.day) st.shopDay = { day: st.day, n: [0, 0] };
  return st.cfg.shop[r] ? st.cfg.shop[r].limit - st.shopDay.n[r] : 0;
}
function buyShop(st, r, n) {
  if (!st.cfg.shop[r]) fail('Cửa hàng chỉ bán nguyên liệu D và C');
  if (n > shopLeft(st, r)) fail(`Hôm nay chỉ còn mua được ${shopLeft(st, r)}`);
  const g = spend(st, st.cfg.shop[r].price * n, 'Mua nguyên liệu');
  st.shopDay.n[r] += n; (g ? st.gmat : st.mat)[r] += n; return g;
}

/* Nhiệm vụ ngày và Cử người đi thi đấu: làm mới khi sang ngày */
function daily(st) {
  if (st.dq?.day !== st.day) {
    // Đề bài tính từ ngày, nên mọi người chơi cùng ngày gặp đúng bốn vòng như nhau
    let s = +st.date.replace(/-/g, '') * 7919 % 2147483647; const day = () => (s = s * 48271 % 2147483647) / 2147483647; day();
    const tm = Math.floor(day() * st.cfg.pve.rounds.length); // mỗi ngày một vòng dành cho cả đội hình
    st.dq = { day: st.day, buy: 0, sell: 0, paid: {}, used: [], rounds: st.cfg.pve.rounds.map(([a, b], i) => ({ min: a + 5 * Math.floor(day() * ((b - a) / 5 + 1)), n: i === tm ? 5 : 1 + Math.floor(day() * 5), team: i === tm })) };
  }
  return st.dq;
}
function claim(st, k) {
  const q = daily(st);
  if (!Object.hasOwn(st.cfg.quest, k) || q[k] < 1) fail('Nhiệm vụ chưa xong');
  if (q.paid[k]) fail('Đã nhận thưởng nhiệm vụ này');
  q.paid[k] = 1; coin(st, st.cfg.quest[k], 'Nhiệm vụ ngày');
  return st.cfg.quest[k];
}
const roundPay = (st, r) => Math.round(r.min * r.n * st.cfg.pve.pct / 100);
const whoOf = c => player(c.pid).who || c.pid;
// Thẻ đủ OVR và chưa ra sân hôm nay, yếu nhất đứng trước
const fit = (st, r) => st.cards.filter(c => !isCoach(c) && !listed(st, c) && !daily(st).used.includes(c.id) && ovr(c) >= r.min).sort((a, b) => ovr(a) - ovr(b));
// Gợi ý người ra sân: mỗi tuyển thủ một thẻ, lấy thẻ vừa đủ để dành thẻ mạnh cho vòng khó
const suggest = (st, r) => { const s = new Set(); return fit(st, r).filter(c => !s.has(whoOf(c)) && s.add(whoOf(c))).slice(0, r.n); };
const canSend = (st, r) => !r.done && (r.team ? team(st).ovr >= r.min : suggest(st, r).length === r.n);
function send(st, i, ids = []) {
  const q = daily(st), r = q.rounds[i];
  if (!r || r.done) fail('Vòng này đã đấu xong');
  let cs;
  if (r.team) { if (!canSend(st, r)) fail('OVR đội hình chưa đạt yêu cầu'); cs = squadCards(st); }
  else {
    const ok = fit(st, r); cs = [...new Set(ids)].map(id => ok.find(c => c.id === id) || fail('Có thẻ không đạt yêu cầu hoặc đã ra sân hôm nay'));
    if (cs.length !== r.n) fail(`Cần đúng ${r.n} tuyển thủ`);
    if (new Set(cs.map(whoOf)).size !== r.n) fail('Mỗi tuyển thủ chỉ được một thẻ trong một vòng');
    q.used.push(...cs.map(c => c.id));
  }
  r.done = cs.map(c => c.pid); coin(st, roundPay(st, r), 'Thi đấu');
  return roundPay(st, r);
}

/* Đấu trường: ba đội hình, mỗi đội 5 tuyển thủ và 1 Coach, so OVR từng cặp đội, thắng ít nhất 2 kèo là thắng và đổi hạng với đối thủ.
   Đối thủ là đội phòng thủ của người chơi thật, máy chủ giữ bảng xếp hạng chung (bảng ladder) và đưa vào đây */
const SIX = [...LANES, 'COA'], TEAMS = 3, SLOT = { DSL: 'Đường Tà Thần', JGL: 'Rừng', MID: 'Đường Giữa', ADL: 'Xạ Thủ', SUP: 'Trợ Thủ', COA: 'Coach' }, HIST = 30;
// atk, def: đội hình tấn công và phòng thủ, lưu riêng. rank: hạng máy chủ báo, chưa vào bảng thì null. log: lịch sử, mới nhất ở cuối
function arena(st) {
  const none3 = () => Array.from({ length: TEAMS }, () => ({})), A = st.arena ||= { atk: none3(), def: none3(), rank: null, log: [] };
  for (const t of [...A.atk, ...A.def]) for (const l of SIX) { const c = t[l] && st.cards.find(c => c.id === t[l]); if (!c || listed(st, c)) delete t[l]; } // thẻ đã bán, phân rã, tiến hóa thì để trống ô
  return A;
}
// Những ô còn trống, ví dụ ['Đội 3 thiếu Coach']
const arenaMiss = (st, set = 'atk') => arena(st)[set].flatMap((t, n) => { const l = SIX.filter(l => !t[l]); return l.length ? [`Đội ${n + 1} thiếu ${l.length === 6 ? 'cả 6 thẻ' : l.map(l => SLOT[l]).join(', ')}`] : []; });
// Đặt thẻ vào đội n; thẻ đang ở đội khác cùng bộ thì hai đội đổi thẻ cho nhau
function setArena(st, set, n, id) {
  const T = arena(st)[set], c = card(st, id), l = player(c.pid).lane;
  if (listed(st, c)) fail('Thẻ đang niêm yết');
  const from = T.find(t => t[l] === id), old = T[n][l];
  if (from) { if (old) from[l] = old; else delete from[l]; }
  T[n][l] = id;
}
function swapArena(st, set, a, b) { const T = arena(st)[set]; if (!T[a] || !T[b]) return; [T[a], T[b]] = [T[b], T[a]]; }
const copyArena = st => { const A = arena(st); A.def = clone(A.atk); };
const teamOf = (st, cards) => team({ cfg: st.cfg, cards }, Object.fromEntries(SIX.map((l, i) => [l, cards[i].id])));
const arenaCards = (st, set, n) => { const t = arena(st)[set][n]; return SIX.map(l => t[l] && st.cards.find(c => c.id === t[l]) || null); };
// Bản chụp đội phòng thủ để người khác thách đấu; chưa xếp đủ thì dùng đội tấn công, cả hai chưa đủ thì chưa vào bảng
function defense(st) {
  const set = ['def', 'atk'].find(s => !arenaMiss(st, s).length); if (!set) return null;
  const teams = [0, 1, 2].map(n => arenaCards(st, set, n).map((c, j) => ({ id: j + 1, pid: c.pid, r: c.r, b: c.b, u: c.u, k: c.k })));
  return { teams, ovr: Math.round(teams.reduce((a, t) => a + teamOf(st, t).ovr, 0) / TEAMS * 10) / 10 };
}
const arenaToday = st => arena(st).log.filter(r => r.day === st.day);
const arenaLeft = st => Math.max(0, st.cfg.arena.turns - arenaToday(st).length);
// Từ hạng nào đến hạng nào thách đấu được, trên và dưới mình. Mỗi đối thủ chỉ đấu một lần mỗi ngày, dù đã đổi hạng
const arenaSpan = (st, rank) => { const n = Math.max(5, Math.round(rank * st.cfg.arena.reach / 100)); return [Math.max(1, rank - n), rank + n]; };
const fought = (st, n) => arenaToday(st).some(r => r.n === n);
function pickFoes(st, rows, rank) { // rows: [{ n, rank }] trong phạm vi, xếp theo hạng. Gợi ý năm người: ba người trên, hai người dưới, bên nào thiếu thì bên kia bù
  const all = rows.filter(x => !fought(st, x.n)), up = all.filter(x => x.rank < rank), down = all.filter(x => x.rank > rank), a = Math.min(up.length, Math.max(3, 5 - down.length));
  const some = (xs, k) => xs.length <= k ? xs : Array.from({ length: k }, (_, i) => xs[k === 1 ? 0 : Math.round(i * (xs.length - 1) / (k - 1))]);
  return [...some(up, a), ...some(down, 5 - a)];
}
// Kèo hiện tại: OVR ba đội mình và mã kèo. OVR, đội hình đối thủ giấu tới khi đấu xong. Chốt trận phải đưa đúng mã đang xem
// foe: { n, name, rank } do máy chủ đưa; lúc đấu có thêm teams
function quote(st, foe) {
  const { rank } = arena(st), at = foe?.rank;
  if (!rank) fail('Xếp đủ ba đội để vào bảng xếp hạng');
  const [a, b] = arenaSpan(st, rank); if (!foe || at === rank || at < a || at > b) fail(`Chỉ thách đấu được từ hạng ${a} đến ${b}`);
  if (fought(st, foe.n)) fail('Đối thủ này đã đấu hôm nay');
  const mine = [0, 1, 2].map(n => arenaCards(st, 'atk', n)), me = mine.map(cs => cs.includes(null) ? null : teamOf(st, cs).ovr);
  return { at, foe, me, key: JSON.stringify([st.date, rank, at, foe.n, mine.map(cs => cs.map(c => c && [c.id, ovr(c)])), me]) };
}
// Chốt đội hình và đấu. Mọi kiểm tra nằm trước khi ghi, nên bị chặn thì không mất lượt; mỗi trận ghi và trả thưởng đúng một lần
function fight(st, foe, key) {
  const A = arena(st), miss = arenaMiss(st);
  if (!arenaLeft(st)) fail('Hôm nay đã hết lượt thách đấu');
  if (miss.length) fail(miss.join('. '));
  const q = quote(st, foe);
  if (key !== q.key) fail('Kèo đã thay đổi, xem lại rồi chốt. Chưa trừ lượt');
  const m = q.me.map((a, n) => ({ a, b: teamOf(st, foe.teams[n]).ovr, p: arenaCards(st, 'atk', n).map(c => c.pid), q: foe.teams[n].map(c => c.pid) }));
  const w = m.filter(x => x.a > x.b).length, l = m.filter(x => x.a < x.b).length, res = w >= 2 ? 'win' : l >= 2 ? 'lose' : 'draw', from = A.rank;
  if (res === 'win') { A.rank = Math.min(from, q.at); coin(st, st.cfg.arena.win, 'Đấu trường'); }
  A.log.push({ day: st.day, date: st.date, res, m, n: foe.n, name: foe.name, at: q.at, from, to: A.rank });
  A.log = A.log.slice(-HIST);
  return A.log.at(-1);
}

/* Tổng tài sản và trang cá nhân */
// Giá trị một thẻ: giá chuẩn trên chợ theo hạng và mốc nâng; thẻ VIP, Legends lấy giá Pack có nó, lên hạng thì cộng phần chênh hạng
const cardVal = (st, c) => Math.round((isVip(c) ? st.cfg.packs[player(c.pid).leg ? 'Legend' : 'Champion'].price + st.cfg.fair[c.r] - st.cfg.fair[VIP_R] : st.cfg.fair[c.r]) + st.cfg.fair[c.r] * c.u * .5);
function assets(st) {
  const cards = st.cards.reduce((a, c) => a + cardVal(st, c), 0), mats = st.mat.reduce((a, n, r) => a + (n + st.gmat[r] + matListed(st, r)) * st.cfg.matFair[r], 0), money = st.coin + st.gcoin + held(st);
  return { coin: money, cards, mats, total: money + cards + mats };
}
const SHOW = 5;
const showcase = st => Array.from({ length: SHOW }, (_, i) => st.cards.find(c => c.id === st.show?.[i]) || null); // thẻ đã bán, phân rã thì ô tự trống
function setShow(st, i, id) {
  if (!(i >= 0 && i < SHOW)) fail('Không có ô này');
  if (id) card(st, id);
  st.show = showcase(st).map((c, j) => j === i ? id || null : c && c.id !== id ? c.id : null);
}

/* Chợ giữa người chơi với nhau. st.market chỉ giữ tin của mình; tin của người khác nằm ở bảng offers, máy chủ đưa vào khi mua.
   Một tin là thẻ (pid) hoặc lô nguyên liệu (mat) */
const fairOf = (st, m) => m.pid ? st.cfg.fair[m.r] * (1 + (m.u || 0) * .5) : st.cfg.matFair[m.r]; // giá chuẩn một thẻ hoặc một nguyên liệu
const rare = (st, m) => !!m.pid && m.r >= st.cfg.market.rare, MAXP = 99999999;
const priceRange = (st, m) => { const { floor, cap, capMat } = st.cfg.market; return rare(st, m) ? [Math.max(floor, st.cfg.quickSell[m.r]), MAXP] : [m.pid ? st.cfg.quickSell[m.r] : 1, Math.round(fairOf(st, m) * (m.pid ? cap : capMat)[m.r])]; };
const rangeText = (st, m) => { const [a, b] = priceRange(st, m); return b === MAXP ? `từ ${a} Coin trở lên, không giới hạn` : `từ ${a} đến ${b} Coin`; };
// Lúc bắt đầu mua được (giây), giờ Việt Nam. t: lúc đăng bán
function opensAt(st, m, t) {
  if (!rare(st, m)) return 0;
  const { wait, night, morning } = st.cfg.market, s = (t + 7 * 3600) % 86400; return s < night * 3600 ? t - s + morning * 3600 : t + wait * 60;
}
const inRange = (st, m) => { const [a, b] = priceRange(st, m), p = m.mat ? m.unit : m.price; return p >= a && p <= b; }; // tin đăng từ trước khi đổi giá sàn, giá trần
function buy(st, m) {
  if (!m || !inRange(st, m) || isVip(m)) fail('Tin này không còn trên chợ');
  coin(st, -m.price, 'Mua trên chợ');
  daily(st).buy++;
  return newCard(st, m.pid, m.r, { b: m.b, u: m.u, k: m.k });
}
function okPrice(st, m, p) {
  const [a, b] = priceRange(st, m); if (!Number.isInteger(p) || p < a || p > b) fail('Giá phải là số nguyên ' + rangeText(st, m));
  if (st.market.length >= st.cfg.market.max) fail(`Mỗi người treo tối đa ${st.cfg.market.max} tin`);
}
function list(st, id, price) {
  const c = st.cards.find(c => c.id === id);
  if (c && enrolled(st, c)) fail('Thẻ đang đăng ký đấu trường, gỡ ra mới bán được');
  if (!c || !free(st, c)) fail('Thẻ này không niêm yết được');
  if (c.g) fail('Thẻ quà khóa giao dịch, không rao bán được');
  if (isVip(c)) fail('Thẻ nhà vô địch, Legends bán qua sàn Đấu giá');
  okPrice(st, c, price);
  const m = { lid: st.seq++, mine: 1, cid: c.id, pid: c.pid, r: c.r, b: c.b, u: c.u, k: c.k, n: 1, unit: price, price, day: st.day };
  st.market.push(m); order(st, m); daily(st).sell++; // đăng bán là xong nhiệm vụ, không đợi có người mua
  return m;
}
// Chợ nguyên liệu: máy chủ đưa các lệnh đang bán, rẻ trước, cùng giá thì đăng trước. Trả lệnh nào còn bao nhiêu và tổng tiền
function matchMat(rows, n) {
  const takes = []; let left = n, total = 0;
  for (const o of rows) { if (!left) break; const k = Math.min(left, o.left); takes.push([o.id, o.left, o.left - k]); total += k * o.unit; left -= k; }
  return { takes, total, got: n - left };
}
function buyMat(st, r, n, max, rows) { // max: tổng Coin người mua đã thấy, giá đổi cao hơn thì hỏi lại
  const q = matchMat((rows || []).filter(o => inRange(st, { mat: 1, r, unit: o.unit })), n);
  if (q.got < n) fail(q.got ? `Chợ chỉ còn ${q.got} nguyên liệu ${RANKS[r]}` : `Chợ hết nguyên liệu ${RANKS[r]}`);
  if (q.total > max) fail(`Giá vừa đổi, tổng mới là ${q.total} Coin. Chưa trừ Coin, xem lại rồi mua`);
  coin(st, -q.total, 'Mua nguyên liệu'); st.mat[r] += n; return { n, total: q.total, takes: q.takes };
}
/* Sàn đấu giá thẻ nhà vô địch, Legends. Coin của người dẫn đầu bị giữ (st.hold: mã phiên → số Coin), bị vượt giá thì máy chủ trả lại */
const held = st => Object.values(st.hold || {}).reduce((a, b) => a + b, 0);
const nextBid = (st, a) => a.bid ? a.bid + st.cfg.auction.step : a.start;
const netAuction = (st, p) => p - Math.floor(p * st.cfg.auction.tax / 100);
function auction(st, id, start) {
  const c = card(st, id);
  if (enrolled(st, c)) fail('Thẻ đang đăng ký đấu trường, gỡ ra mới bán được');
  if (!free(st, c)) fail('Thẻ này không đưa lên sàn được');
  if (c.g) fail('Thẻ quà khóa giao dịch, không đấu giá được');
  if (!isVip(c)) fail('Chỉ thẻ nhà vô địch, Legends mới lên sàn Đấu giá');
  if (!Number.isInteger(start) || start < st.cfg.quickSell[c.r] || start > MAXP) fail(`Giá khởi điểm phải là số nguyên từ ${st.cfg.quickSell[c.r]} Coin`);
  if (st.market.length >= st.cfg.market.max) fail(`Mỗi người treo tối đa ${st.cfg.market.max} tin`);
  const m = { lid: st.seq++, mine: 1, auc: 1, cid: c.id, pid: c.pid, r: c.r, b: c.b, u: c.u, k: c.k, n: 1, unit: start, price: start, day: st.day };
  st.market.push(m); order(st, m); daily(st).sell++; return m;
}
function bid(st, n, a) { // a: phiên do máy chủ đưa { id, start, bid, lead: mình đang dẫn, mine }
  if (!a) fail('Phiên đấu giá này đã kết thúc');
  if (a.mine) fail('Đây là thẻ của bạn'); if (a.lead) fail('Bạn đang trả giá cao nhất');
  const min = nextBid(st, a); if (n < min) fail(`Phải trả từ ${min} Coin`);
  coin(st, -n, 'Đấu giá'); (st.hold ||= {})[a.id] = (st.hold[a.id] || 0) + n; return n;
}
const unhold = (st, aid, n) => { const left = (st.hold?.[aid] || 0) - n; if (left > 0) st.hold[aid] = left; else if (st.hold) delete st.hold[aid]; };
function outbid(st, aid, n, m) { unhold(st, aid, n); coin(st, n, 'Đấu giá'); log(st, `Bị vượt giá ${whatOf(m)}, hoàn lại ${n} Coin`); return `Bị vượt giá ${whatOf(m)}, hoàn ${n} Coin`; }
function won(st, aid, n, m) { unhold(st, aid, n); newCard(st, m.pid, m.r, { b: m.b, u: m.u, k: m.k }); log(st, `Trúng đấu giá ${whatOf(m)} giá ${n} Coin`); return `Trúng đấu giá ${whatOf(m)}, ${n} Coin`; }
// Lệnh của tôi: mỗi tin đăng bán là một lệnh, trạng thái open → sold | cancel | expired
function order(st, m) { (st.orders ||= []).unshift({ lid: m.lid, pid: m.pid, mat: m.mat, r: m.r, u: m.u, n: m.n, unit: m.unit, price: m.price, auc: m.auc, day: st.day, status: 'open' }); st.orders.length = Math.min(st.orders.length, 120); }
function close(st, m, status, got) { const o = (st.orders || []).find(o => o.lid === m.lid); if (o) { o.status = status; o.end = st.day; if (got != null) o.net = got; } }
function listMat(st, r, n, unit) { // unit = đơn giá 1 nguyên liệu
  if (!Number.isInteger(n) || n < 1) fail('Số lượng phải từ 1');
  if (st.mat[r] < n) fail(st.gmat[r] ? `Chỉ có ${st.mat[r]} nguyên liệu ${RANKS[r]} bán được, phần quà bị khóa` : `Chỉ có ${st.mat[r]} nguyên liệu ${RANKS[r]}`);
  okPrice(st, { r }, unit);
  st.mat[r] -= n; // giữ lại trong lúc niêm yết
  const m = { lid: st.seq++, mine: 1, mat: 1, r, n, unit, price: unit * n, day: st.day };
  st.market.push(m); order(st, m);
  return m;
}
const matListed = (st, r) => st.market.filter(m => m.mine && m.mat && m.r === r).reduce((a, m) => a + m.n, 0);
function unlist(st, lid) {
  const m = st.market.find(m => m.lid === lid && m.mine); if (!m) fail('Tin này không còn');
  st.market.splice(st.market.indexOf(m), 1);
  if (m.mat) st.mat[m.r] += m.n;
  close(st, m, 'cancel');
}
const net = (st, price) => price - Math.floor(price * st.cfg.fee / 100); // phí làm tròn xuống (Tùng, 31/12/2026): dưới 20 Coin không mất phí
// h: giao dịch gần đây của cả chợ, máy chủ đưa
function avgPrice(h, pid, r) {
  const cs = h.filter(x => x.pid && x.r === r && !x.u), me = cs.filter(x => x.pid === pid), own = me.length > 0, a = own ? me : cs;
  return a.length ? { v: Math.round(a.reduce((n, x) => n + x.price, 0) / a.length), n: a.length, own } : null;
}
const whatOf = m => m.mat ? `${m.n} nguyên liệu ${RANKS[m.r]}` : `${player(m.pid).name} ${RANKS[m.r]}+${m.u}`;
const pull = (st, lid) => st.market.splice(st.market.findIndex(m => m.lid === lid), 1)[0];
// Tin đã có người mua: giao thẻ đi, nhận Coin
function sold(st, lid, price) { // price: giá trúng của phiên đấu giá
  const m = pull(st, lid), got = m.auc ? netAuction(st, price) : net(st, price = m.price); if (m.cid) drop(st, st.cards.find(c => c.id === m.cid));
  coin(st, got, m.auc ? 'Bán đấu giá' : 'Bán trên chợ'); st.stat.sold++; close(st, m, 'sold', got);
  const o = st.orders.find(o => o.lid === lid); if (o) o.price = price;
  log(st, `Bán ${whatOf(m)} giá ${price}, thực nhận ${got} Coin`); return `Đã bán ${whatOf(m)}, +${got} Coin`;
}
// Lệnh nguyên liệu bán được một phần: left là số còn lại. Phí tính trên tổng đã bán của cả lệnh để bán lẻ không né được phí
function filled(st, lid, left) {
  const m = st.market.find(m => m.lid === lid), q = m.n - left, was = m.done || 0, now = was + q * m.unit, got = net(st, now) - net(st, was), what = `${q} nguyên liệu ${RANKS[m.r]}`;
  m.done = now; m.n = left; m.price = left * m.unit; coin(st, got, 'Bán nguyên liệu'); log(st, `Bán ${what} giá ${q * m.unit}, thực nhận ${got} Coin`);
  const o = st.orders.find(o => o.lid === lid); if (o) { o.left = left; o.net = net(st, now); }
  if (!left) { pull(st, lid); st.stat.sold++; close(st, m, 'sold'); } return `Đã bán ${what}, +${got} Coin`;
}
function expired(st, lid, why = 'expired') {
  const m = pull(st, lid), txt = why === 'expired' ? m.auc ? 'hết phiên không ai trả giá, đã về kho' : 'hết hạn niêm yết, đã về kho' : 'bị hủy theo luật giá mới, đã về kho';
  if (m.mat) st.mat[m.r] += m.n; close(st, m, why); log(st, `${whatOf(m)} ${txt}`); return `${whatOf(m)} ${txt}`;
}

/* Dự đoán theo lịch thật: data/esports.json của repo ATG, sync từ Liquipedia mỗi đêm */
const vnDate = (t = Date.now()) => new Date(t + 7 * 36e5).toISOString().slice(0, 10);
const vnNow = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 16).replace('T', ' ');
let LIVE = { ok: false, teams: {}, tours: {}, played: [], upcoming: [] };
const mkey = m => `${m.date}|${m.t1}|${m.t2}`;
function setLive(j) {
  const picks = {};
  for (const g of j.games) (picks[g.mid] ||= new Set(), g.bp.concat(g.rp).forEach(h => h && picks[g.mid].add(h)));
  const tours = Object.fromEntries(j.tournaments.map(t => [t.id, t.name]));
  const one = (m, done) => ({ key: mkey(m), tid: m.tid, tour: tours[m.tid] || '', date: m.date, time: m.time || '', a: m.t1, b: m.t2, stage: m.stage, done,
    bo: m.bo || (done ? Math.max(m.s1, m.s2) * 2 - 1 : 5), sa: m.s1, sb: m.s2, picks: done ? [...(picks[m.id] || [])] : [] });
  LIVE = { ok: true, synced: j.syncedAt, teams: Object.fromEntries(j.teams.map(t => [t.code, { name: t.name, logo: t.logo, region: t.region }])), tours,
    // Trận đang đấu dở (chưa đội nào đủ số ván thắng) chưa tính là kết thúc
    played: j.matches.filter(m => m.date).map(m => one(m, !m.bo || Math.max(m.s1, m.s2) * 2 > m.bo)), upcoming: (j.upcoming || []).map(m => one(m, false)) };
  return LIVE;
}
const byTime = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);
// Trận một ngày: trận đã đấu thay cho lịch cùng cặp đấu
function onDay(d) {
  const done = LIVE.played.filter(m => m.date === d), pair = m => [m.a, m.b].sort().join('|');
  return done.concat(LIVE.upcoming.filter(m => m.date === d && !done.some(x => pair(x) === pair(m)))).sort(byTime);
}
const today = st => onDay(st.date);
// Ngày gần nhất từ hôm nay còn trận chưa đấu
const nextDay = st => (LIVE.upcoming.find(m => m.date > st.date) || {}).date;
const locked = m => m.done || m.sa + m.sb > 0 || vnNow() >= `${m.date} ${m.time || '23:59'}`;
// Kết quả của một dự đoán: cùng cặp đội, cùng giải, đấu từ ngày dự đoán trở đi (lịch có thể dời)
function resultOf(key) {
  const [d, a, b] = key.split('|'), pr = [a, b].sort().join('|');
  return LIVE.played.filter(m => m.done && m.date >= d && [m.a, m.b].sort().join('|') === pr).sort(byTime)[0];
}
const bestOf = m => m.bo;
function settle(st, p, m) {
  const won = m.sa > m.sb ? m.a : m.b, loser = Math.min(m.sa, m.sb), R = st.cfg.reward;
  const o = { win: 0, hero: 0, hits: [] };
  if (p.win) { st.stat.winTry++; if (p.win === won) { st.stat.winHit++; o.win = p.lose === loser ? R.score : R.win; } }
  o.hits = (p.heroes || []).filter(h => m.picks.includes(h));
  o.hero = o.hits.length * R.hero;
  st.stat.heroTry += (p.heroes || []).length; st.stat.heroHit += o.hits.length;
  o.total = o.win + o.hero; st.stat.predCoin += o.total;
  if (o.total) coin(st, o.total, 'Dự đoán');
  return o;
}
// Trả thưởng mọi dự đoán đã có kết quả; gọi mỗi lần tải dữ liệu mới
function settleAll(st) {
  if (!LIVE.ok) return [];
  const out = [];
  for (const [k, p] of Object.entries(st.pred)) {
    if (st.results[k] || !(p.win || p.heroes?.length)) continue;
    const m = resultOf(k); if (!m) continue;
    const o = settle(st, p, m);
    st.results[k] = { ...o, m: { a: m.a, b: m.b, sa: m.sa, sb: m.sb, date: m.date, tour: m.tour }, heroes: p.heroes || [], at: st.date };
    out.push({ k, m, o });
  }
  return out;
}
const unsettled = st => Object.entries(st.pred).some(([k, p]) => !st.results[k] && (p.win || p.heroes?.length) && k.slice(0, 10) <= st.date);
const pending = st => Object.entries(st.pred).filter(([k, p]) => !st.results[k] && (p.win || p.heroes?.length) && k.slice(0, 10) < st.date).map(([k]) => k);
// Sang ngày thật: điểm danh
function catchUp(st, d = vnDate()) {
  if (!st.date || st.date >= d) return 0;
  const gap = Math.round((Date.parse(d) - Date.parse(st.date)) / 864e5);
  st.day += gap; st.date = d; st.streak = gap === 1 ? st.streak + 1 : 1;
  st.packs.Basic = (st.packs.Basic || 0) + 1;
  if (st.streak % 7 === 0) { st.packs.Premium = (st.packs.Premium || 0) + 1; log(st, 'Điểm danh đủ 7 ngày: nhận thêm 1 Premium Pack'); }
  return gap;
}
// g: quà của mã, máy chủ tra từ database: { coin, pack: '{"Elite":8}' }
function redeem(st, code, g) {
  code = code.trim().toUpperCase(); if (!g) fail('Giftcode không tồn tại');
  if (Object.hasOwn(st.codes, code) || st.again) fail('Giftcode đã dùng'); // again: tài khoản lập lại sau khi xóa
  st.codes[code] = 1;
  const packs = g.pack ? JSON.parse(g.pack) : {}; for (const k in packs) st.gpacks[k] = (st.gpacks[k] || 0) + packs[k]; // mọi quà từ mã đều khóa giao dịch
  if (g.coin) { st.gcoin += g.coin; flow(st, g.coin, 'Giftcode (Coin quà)'); }
  return [g.coin && g.coin + ' Coin quà', ...Object.entries(packs).map(([k, n]) => `${n} ${k} Pack`)].filter(Boolean).join(', ');
}
// Đưa save về đúng dữ liệu hiện tại: bộ số mới, Pack đã bỏ, tuyển thủ đã bỏ
function tidy(s) {
  s.cfg ||= clone(CFG0);
  s.orders ||= []; s.gcoin ||= 0; s.gpacks ||= {}; s.gmat ||= Array(8).fill(0);
  if (s.cfg.packV !== CFG0.packV) s.cfg = clone(CFG0); // bộ số gốc đã đổi: bỏ số cũ trong save
  for (const g of ['Season', 'Club', 'Coach']) { if (s.packs[g]) s.packs.Premium = (s.packs.Premium || 0) + s.packs[g]; delete s.packs[g]; } // Pack đã bỏ: đổi sang Premium cùng tỷ lệ
  const GONE = { 'HD-ADL-R2': 'HD-ADL' }; // người đã bỏ hẳn: đổi sang người cùng đội
  for (const [to, ids] of [['bang', 'bronzev jiro fish red khoa'], ['xb', 'gau elly datkoiii proe'], ['maris', 'birdlb quanghai hoangtd han']]) for (const x of ids.split(' ')) GONE['LEG-' + x] = 'LEG-' + to;
  const ren = pid => GONE[pid] || pid;
  const fix = o => Object.fromEntries(Object.entries(o).map(([k, v]) => { const [pid, ...r] = k.split('|'); return [[ren(pid), ...r].join('|'), v]; }).filter(([k]) => player(k.split('|')[0])));
  const moved = s.cards.filter(c => GONE[c.pid]?.startsWith('LEG-'));
  for (const c of [...s.cards, ...s.market, ...s.orders]) if (c.pid) c.pid = ren(c.pid);
  for (const c of moved) { // Legends đổi người: OVR gốc không thấp hơn trước; khác vị trí thì rời ô cũ
    c.b = Math.max(c.b, vipBase(player(c.pid)) + lo(c.r) - lo(VIP_R));
    for (const t of [s.squad, ...(s.arena?.atk || []), ...(s.arena?.def || [])]) for (const l in t) if (t[l] === c.id && player(c.pid).lane !== l) {
      delete t[l]; if (t === s.squad) t[l] = (spare(s, l, []) || newCard(s, pick(DATA.players.filter(p => p.lane === l)).id, 0)).id;
    }
  }
  s.owned = fix(s.owned); s.album = fix(s.album); // bỏ người không còn trong dữ liệu, nếu không Album sẽ lỗi
  s.cards = s.cards.filter(c => player(c.pid));
  s.market = s.market.filter(m => m.mine && (!m.pid || player(m.pid))); delete s.history; // bỏ tin và giao dịch của máy (trước 01/01/2027)
  if (s.arena && (s.arena.at || !s.arena.atk)) s.arena = s.arena.atk && { atk: s.arena.atk, def: s.arena.def, rank: null, log: [] }; // bảng xếp hạng với đội máy: chỉ giữ đội hình
  return s;
}
const packEV = (cfg, t) => 3 * cfg.packs[t].odds.reduce((a, o, i) => a + ((cfg.packs[t].vip && i === VIP_R ? 1 - (cfg.packs[t].vipPct ?? 100) / 100 : 1) * o / 100 * cfg.quickSell[i]), 0); // bản VIP, Legends không Quick Sell được
globalThis.Core = { fail, tidy, unsettled, RANKS, LANES, MAXU, LANE_W, CFG0, clone, player, isCoach, isVip, VIP_R, vipRank, vipBase, lo, stats, ovr, newGame, openPack, inSquad, listed, enrolled, free, usable,
  upCost, upgrade, evoPreview, evolve, decompVal, decompose, craft, quickSell, setSquad, squadCards, coachCard, team, bestSquad, shopLeft, buyShop,
  buy, buyMat, matchMat, inRange, auction, bid, nextBid, netAuction, held, outbid, won, spendGift, matFor, filled, list, listMat, matListed, unlist, net, avgPrice, priceRange, rangeText, rare, opensAt, sold, expired, today, bestOf, onDay, nextDay, locked, resultOf, settleAll, pending, catchUp, setLive, vnDate, live: () => LIVE, redeem, packEV, daily, claim, roundPay, whoOf, fit, suggest, canSend, send, SIX, SLOT, arena, arenaMiss, setArena, swapArena, copyArena, arenaCards, arenaToday, arenaLeft, arenaSpan, teamOf, defense, pickFoes, quote, fight, cardVal, assets, SHOW, showcase, setShow, log, setRandom: f => { rnd = f; } };
}
