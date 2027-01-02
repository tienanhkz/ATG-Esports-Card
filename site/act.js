// Những lệnh người chơi được gửi. Dùng chung: máy chủ (functions/api/play.js) và bản thử trên máy. Mọi tham số đều không đáng tin, kiểm trước rồi mới gọi luật
{
const bad = () => Core.fail('Yêu cầu không hợp lệ');
const int = (n, a = 0, b = 1e9) => Number.isInteger(n) && n >= a && n <= b ? n : bad();
const ids = (a, max) => Array.isArray(a) && a.length <= max ? a.map(n => int(n)) : bad();
const one = (v, list) => list.includes(v) ? v : bad();
const SETS = ['atk', 'def'];
const Acts = {
  open(st, type, choice) {
    one(type, Object.keys(st.cfg.packs)); if (st.cards.length > 2990) Core.fail('Kho đã đầy, phân rã hoặc bán bớt thẻ');
    return Core.openPack(st, type, type === 'Position' ? one(choice, Core.SIX) : type === 'Region' ? one(choice, ['W26', ...st.cfg.seasons]) : undefined);
  },
  squad(st, a) { for (const id of ids(a, 6)) Core.setSquad(st, id); },
  up(st, id, n, gift) { let c; for (let i = 0; i < int(n, 1, Core.MAXU); i++) c = Core.upgrade(st, int(id), gift === 1); return c.id; },
  evolve: (st, a) => Core.evolve(st, ids(a, 3)),
  dec: (st, a) => [...new Set(ids(a, 3000))].reduce((n, id) => n + Core.decompose(st, id), 0),
  craft: (st, r, n) => Core.craft(st, int(r, 0, 7), int(n, 1)),
  qs: (st, id) => Core.quickSell(st, int(id)),
  lock(st, id) { const c = st.cards.find(c => c.id === int(id)) || bad(); if (c.lock) delete c.lock; else c.lock = true; },
  shop: (st, r, n) => Core.buyShop(st, int(r, 0, 1), int(n, 1, 100)),
  buy: (st, lid, ...r) => Core.buy(st, r.at(-1)), // tham số cuối do máy chủ tra: tin đang bán, đối thủ, quà của mã
  list(st, id, price) { Core.list(st, int(id), int(price, 1, 99999999)); },
  listMat(st, r, n, unit) { Core.listMat(st, int(r, 0, 7), int(n, 1, 999999), int(unit, 1, 999999)); },
  // Mua nguyên liệu theo bậc và số lượng, máy chủ tự khớp lệnh rẻ nhất
  buyMat: (st, r, n, max, ...x) => Core.buyMat(st, int(r, 0, 7), int(n, 1, 999999), int(max, 1), x.at(-1)),
  auction(st, id, start) { Core.auction(st, int(id), int(start, 1, 99999999)); },
  bid: (st, aid, n, ...x) => Core.bid(st, int(n, 1, 99999999), x.at(-1)),
  unlist: (st, lid) => Core.unlist(st, int(lid)),
  // Cả dự đoán của một trận: đội thắng, số ván thua của đội thắng, các tướng
  pred(st, key, win, lose, heroes) {
    const m = typeof key === 'string' && key.length < 80 && Core.onDay(key.slice(0, 10)).find(m => m.key === key) || bad();
    if (Core.locked(m)) Core.fail('Trận đã bắt đầu, không sửa dự đoán được nữa');
    const p = {}, hs = heroes || []; if (win) p.win = one(win, [m.a, m.b]); if (win && lose != null) p.lose = int(lose, 0, Math.floor(m.bo / 2));
    if (!Array.isArray(hs) || hs.length > st.cfg.maxHeroes || new Set(hs).size !== hs.length || hs.some(h => typeof h !== 'string' || !Object.hasOwn(DATA.heroes, h))) bad();
    p.heroes = hs; st.pred[m.key] = p;
  },
  claim: (st, k) => Core.claim(st, one(k, Object.keys(st.cfg.quest))),
  send: (st, i, a) => Core.send(st, int(i, 0, 9), ids(a || [], 5)),
  // Trình duyệt tự xếp, máy chủ kiểm: đủ ba đội, đúng vị trí, thẻ không trùng
  // R: mã vai từng vị trí, ví dụ [{ DSL: 'T' }, {}, {}]; không gửi thì giữ vai đang có
  arteams(st, set, T, R) {
    const A = Core.arena(st), used = new Set(); if (!Array.isArray(T) || T.length !== A.atk.length) bad(); one(set, SETS);
    if (Array.isArray(R)) { if (R.length !== T.length) bad(); R.forEach((o, n) => { for (const l of Object.keys(Core.ROLES)) if (o?.[l] !== undefined) Core.setRole(st, set, n, l, o[l]); }); }
    A[set] = T.map(t => { const o = {}; for (const l of Core.SIX) if (t?.[l]) { const c = st.cards.find(c => c.id === t[l]); if (!c || Core.player(c.pid).lane !== l || Core.listed(st, c) || used.has(c.id)) bad(); used.add(c.id); o[l] = c.id; } return o; });
  },
  arset: (st, set, n, id) => Core.setArena(st, one(set, SETS), int(n, 0, 2), int(id)),
  fight: (st, at, key, ...r) => Core.fight(st, r.at(-1), typeof key === 'string' ? key : bad()),
  show(st, a) { if (!Array.isArray(a) || a.length > Core.SHOW) bad(); const s = a.map(id => id ? (st.cards.some(c => c.id === id) ? id : bad()) : null); if (new Set(s.filter(Boolean)).size !== s.filter(Boolean).length) bad(); st.show = s; },
  // Minigame, Gacha Pack: tham số cuối { old } do máy chủ tra, tài khoản đã đủ 24 giờ chưa
  mini: (st, g, bet, pick, ...x) => Core.play(st, typeof g === 'string' ? g : bad(), int(bet, 1, 10), pick, x.at(-1)),
  bjgo: (st, hit) => Core.bjGo(st, hit === 1),
  gacha: (st, ...x) => Core.gacha(st, x.at(-1)),
  gachapick: (st, d) => Core.gachaPick(st, int(d, 0, 1)),
  name(st, n) { if (typeof n !== 'string') bad(); st.name = n.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, 20); },
  redeem: (st, code, ...r) => Core.redeem(st, typeof code === 'string' ? code : bad(), r.at(-1)),
};
Acts.pred.live = true;
globalThis.Acts = Acts;
}
