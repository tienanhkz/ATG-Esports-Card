// Luật game ATG Esports Card, không đụng giao diện. Dùng chung cho web và tools/*.mjs.
// Bản chính thức phải chạy các hàm này phía server (mục VI.3 tài liệu).
{
const RANKS = ['D', 'C', 'B', 'A', 'S', 'S+', 'SS', 'SSS'];
const LANES = ['DSL', 'JGL', 'MID', 'ADL', 'SUP'];
const CFG0 = {
  packs: {
    Basic:    { price: 10, odds: [40, 30, 20, 9.5, .5] },
    Premium:  { price: 20, odds: [15, 25, 30, 27, 3] },
    Position: { price: 30, odds: [15, 25, 30, 27, 3] },
    Club:     { price: 30, odds: [15, 25, 30, 27, 3] },
    Event:    { price: 0,  odds: [15, 25, 30, 22, 8] }, // không bán
    Elite:    { price: 50, odds: [0, 10, 25, 45, 20] },
  },
  quickSell: [1, 2, 4, 8, 20, 60, 180, 540],
  fee: 5,                 // % phí Marketplace
  reward: { win: 5, score: 10, hero: 2 },
  maxHeroes: 5,
  // Tài liệu chưa quy định, tạm chọn:
  startCoin: 50,
  fair: [2, 5, 12, 28, 75, 230, 700, 2100], // giá máy dùng để mua bán trên chợ mô phỏng
  giftcodes: { ATG2026: { coin: 30, pack: 'Premium' }, AOGWINTER: { pack: 'Event' } },
  achClub: 'Premium', achLane: 'Elite',
};
const clone = o => JSON.parse(JSON.stringify(o));
const player = id => DATA.players.find(p => p.id === id);
const stats = c => player(c.pid).s.map(x => x + c.r * 10);
const ovr = c => Math.min(120, 50 + c.r * 10);
const fail = m => { throw new Error(m); };
let rnd = Math.random;
const pick = a => a[Math.floor(rnd() * a.length)];

function newCard(st, pid, r, starter) {
  const c = { id: st.seq++, pid, r };
  if (starter) c.starter = true;
  st.cards.push(c); seen(st, c);
  return c;
}
function seen(st, c) {
  st.album[c.pid] = Math.max(st.album[c.pid] ?? -1, c.r);
  st.owned[c.pid + '|' + c.r] = 1;
  // Thành tựu sưu tập
  const p = player(c.pid);
  const check = (key, list, pack) => {
    if (!st.ach[key] && list.every(x => x.id in st.album)) { st.ach[key] = 1; st.packs[pack] = (st.packs[pack] || 0) + 1; log(st, `Hoàn thành bộ ${key}: nhận 1 ${pack} Pack`); }
  };
  check(DATA.clubs[p.club].name, DATA.players.filter(x => x.club === p.club), st.cfg.achClub);
  check(p.lane, DATA.players.filter(x => x.lane === p.lane), st.cfg.achLane);
}
function log(st, t) { st.log.unshift({ day: st.day, t }); st.log.length = Math.min(st.log.length, 60); }
function coin(st, n, why) {
  if (st.coin + n < 0) fail('Không đủ Coin');
  st.coin += n;
  st.flow[why] = (st.flow[why] || 0) + n;
}
function newGame() {
  const st = { v: 1, cfg: clone(CFG0), seq: 1, coin: 0, day: 0, over: false, cards: [], squad: {}, packs: { Basic: 1 }, album: {}, owned: {}, ach: {},
    market: [], history: [], pred: {}, results: {}, codes: {}, log: [], flow: {}, streak: 1, stat: { packs: 0, fused: 0, predCoin: 0, heroHit: 0, heroTry: 0, winHit: 0, winTry: 0, sold: 0 } };
  coin(st, st.cfg.startCoin, 'Vốn ban đầu');
  for (const l of LANES) st.squad[l] = newCard(st, pick(DATA.players.filter(p => p.lane === l)).id, 0, true).id;
  stockMarket(st, 26);
  log(st, 'Nhận đội hình tân thủ và 1 Basic Pack điểm danh');
  return st;
}

/* Pack */
function rollRank(odds) {
  let x = rnd() * odds.reduce((a, b) => a + b, 0);
  for (let i = 0; i < odds.length; i++) if ((x -= odds[i]) < 0) return i;
  return odds.length - 1;
}
function packPool(type, choice) {
  if (type === 'Position') return DATA.players.filter(p => p.lane === choice);
  if (type === 'Club') return DATA.players.filter(p => p.club === choice);
  return DATA.players;
}
function openPack(st, type, choice) {
  const P = st.cfg.packs[type], pool = packPool(type, choice);
  if (!pool.length) fail('Chưa chọn vị trí hoặc CLB');
  if (st.packs[type] > 0) st.packs[type]--;
  else if (type === 'Event') fail('Event Pack không bán');
  else coin(st, -P.price, 'Mua Pack');
  st.stat.packs++;
  return [0, 1, 2].map(() => { const pid = pick(pool).id, r = rollRank(P.odds), isNew = !((pid + '|' + r) in st.owned); return { ...newCard(st, pid, r), isNew }; });
}

/* Kho thẻ */
const inSquad = (st, c) => Object.values(st.squad).includes(c.id);
const listed = (st, c) => st.market.some(m => m.cid === c.id);
const free = (st, c) => !c.starter && !c.lock && !inSquad(st, c) && !listed(st, c);
const freeOf = (st, pid, r) => st.cards.filter(c => c.pid === pid && c.r === r && free(st, c));
function drop(st, c) { st.cards.splice(st.cards.indexOf(c), 1); }
function fuse(st, pid, r) {
  if (r >= 7) fail('SSS là cấp cao nhất');
  const f = freeOf(st, pid, r);
  if (f.length < 3) fail('Cần 3 thẻ cùng tuyển thủ, cùng cấp, đang rảnh');
  f.slice(0, 3).forEach(c => drop(st, c));
  st.stat.fused++;
  return newCard(st, pid, r + 1);
}
function quickSell(st, id) {
  const c = st.cards.find(c => c.id === id);
  if (!c || !free(st, c)) fail('Thẻ này không bán được');
  drop(st, c); coin(st, st.cfg.quickSell[c.r], 'Quick Sell');
  return st.cfg.quickSell[c.r];
}
function setSquad(st, id) {
  const c = st.cards.find(c => c.id === id);
  if (!c || listed(st, c)) fail('Thẻ đang niêm yết');
  st.squad[player(c.pid).lane] = id;
}
function squadCards(st) { return LANES.map(l => st.cards.find(c => c.id === st.squad[l])); }
function team(st) {
  const cs = squadCards(st);
  return { ovr: cs.reduce((a, c) => a + ovr(c), 0) / 5, s: [0, 1, 2, 3, 4, 5].map(i => Math.round(cs.reduce((a, c) => a + stats(c)[i], 0) / 5)) };
}

/* Marketplace mô phỏng: người mua và bán khác là máy */
const BOTS = ['hoang.aov', 'linhDSL', 'minh_jgl', 'TuanMid', 'ngocADL', 'QuanSP', 'baoFan', 'khanh.trade'];
function stockMarket(st, n) {
  for (let i = 0; i < n; i++) {
    const r = rnd() < .04 ? 5 : rollRank([22, 26, 26, 19, 7]);
    const price = Math.max(st.cfg.quickSell[r] + 1, Math.round(st.cfg.fair[r] * (.75 + rnd() * .75)));
    st.market.push({ lid: st.seq++, pid: pick(DATA.players).id, r, price, seller: pick(BOTS), day: st.day });
  }
}
function buy(st, lid) {
  const m = st.market.find(m => m.lid === lid);
  if (!m || m.cid) fail('Thẻ không còn trên chợ');
  coin(st, -m.price, 'Mua trên chợ');
  st.market.splice(st.market.indexOf(m), 1);
  st.history.push({ pid: m.pid, r: m.r, price: m.price, day: st.day });
  return newCard(st, m.pid, m.r);
}
function list(st, id, price) {
  const c = st.cards.find(c => c.id === id);
  if (!c || !free(st, c)) fail('Thẻ này không niêm yết được');
  if (!Number.isInteger(price) || price < 1 || price > 99999) fail('Giá phải là số nguyên từ 1');
  st.market.push({ lid: st.seq++, cid: c.id, pid: c.pid, r: c.r, price, seller: 'Bạn', day: st.day });
}
function unlist(st, lid) { const m = st.market.find(m => m.lid === lid && m.cid); if (m) st.market.splice(st.market.indexOf(m), 1); }
const net = (st, price) => price - Math.ceil(price * st.cfg.fee / 100);
function avgPrice(st, pid, r) {
  let h = st.history.filter(x => x.r === r && x.pid === pid), own = h.length > 0;
  if (!own) h = st.history.filter(x => x.r === r);
  return h.length ? { v: Math.round(h.reduce((a, x) => a + x.price, 0) / h.length), n: h.length, own } : null;
}
function tickMarket(st) {
  for (const m of [...st.market]) {
    const q = m.price / st.cfg.fair[m.r];
    const p = q <= .8 ? .95 : q <= 1 ? .95 - (q - .8) * 1.5 : Math.max(.02, .65 - (q - 1) * 1.4);
    if (rnd() < p * (m.cid ? 1 : .5)) {
      st.history.push({ pid: m.pid, r: m.r, price: m.price, day: st.day });
      if (m.cid) {
        drop(st, st.cards.find(c => c.id === m.cid)); coin(st, net(st, m.price), 'Bán trên chợ'); st.stat.sold++;
        log(st, `Bán ${player(m.pid).name} ${RANKS[m.r]} giá ${m.price}, thực nhận ${net(st, m.price)} Coin`);
      }
    } else if (m.cid) log(st, `${player(m.pid).name} ${RANKS[m.r]} hết hạn niêm yết, đã về kho`);
  }
  st.history = st.history.slice(-400);
  st.market = []; // hết 24 giờ
}

/* Prediction: diễn lại AOG Winter 2026 theo từng ngày đấu */
const today = st => st.over ? [] : DATA.matches.filter(m => m.day === st.day);
const bestOf = m => Math.max(m.sa, m.sb) * 2 - 1;
function settle(st, m) {
  const p = st.pred[m.id]; if (!p) return null;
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
function endDay(st) {
  if (st.over) fail('Mùa giải đã kết thúc');
  const ms = today(st), out = ms.map(m => ({ m, o: st.results[m.id] = settle(st, m) || { total: 0, skip: true, hits: [] } }));
  tickMarket(st);
  if (st.day + 1 >= DATA.dates.length) st.over = true;
  else {
    st.day++; st.streak++;
    st.packs.Basic = (st.packs.Basic || 0) + 1;
    if (st.streak % 7 === 0) { st.packs.Premium = (st.packs.Premium || 0) + 1; log(st, 'Điểm danh đủ 7 ngày: nhận thêm 1 Premium Pack'); }
  }
  stockMarket(st, 26);
  return out;
}
function redeem(st, code) {
  code = code.trim().toUpperCase();
  const g = Object.hasOwn(st.cfg.giftcodes, code) ? st.cfg.giftcodes[code] : fail('Giftcode không tồn tại');
  if (st.codes[code]) fail('Giftcode đã dùng');
  st.codes[code] = 1;
  if (g.coin) coin(st, g.coin, 'Giftcode');
  if (g.pack) st.packs[g.pack] = (st.packs[g.pack] || 0) + 1;
  return [g.coin && g.coin + ' Coin', g.pack && '1 ' + g.pack + ' Pack'].filter(Boolean).join(' và ');
}
const packEV = (cfg, t) => 3 * cfg.packs[t].odds.reduce((a, o, i) => a + o / 100 * cfg.quickSell[i], 0);
globalThis.Core = { RANKS, LANES, CFG0, clone, player, stats, ovr, newGame, openPack, packPool, rollRank, inSquad, listed, free, freeOf, fuse, quickSell, setSquad, squadCards, team, buy, list, unlist, net, avgPrice, today, bestOf, endDay, redeem, packEV, log, setRandom: f => { rnd = f; } };
}
