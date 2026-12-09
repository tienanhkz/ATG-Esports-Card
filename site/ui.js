// Giao diện. Luật nằm ở core.js, dữ liệu ở data.js (sinh từ tools/build.py).
{
const { RANKS, LANES, player } = Core, KEY = 'atg-esports-card-v1', $ = s => document.querySelector(s);
const STN = ['DMG', 'TNK', 'FRM', 'CTR', 'SHT', 'HPL'], STV = ['Sát thương', 'Chống chịu', 'Farming', 'Kiểm soát', 'Chỉ huy', 'Bể tướng'];
const LV = { DSL: 'Đường Tà Thần', JGL: 'Rừng', MID: 'Đường Giữa', ADL: 'Xạ Thủ', SUP: 'Trợ Thủ' }, LI = { DSL: 'dsl', JGL: 'rung', MID: 'mid', ADL: 'ad', SUP: 'sp' };
const TABS = { squad: 'Đội hình', pred: 'Dự đoán', pack: 'Pack', inv: 'Kho thẻ', market: 'Chợ', album: 'Album', admin: 'Admin' };
const PK = { Basic: ['r0', 'Tuyển thủ ngẫu nhiên'], Premium: ['r3', 'Tăng tỷ lệ thẻ cấp cao'], Position: ['r1', 'Theo vị trí bạn chọn'], Club: ['r5', 'Theo CLB bạn chọn'], Event: ['r6', 'Chỉ nhận từ sự kiện, Giftcode'], Elite: ['r4', 'Tỷ lệ thẻ cấp cao lớn nhất'] };
const RC = ['#8d9299', '#c08a5c', '#dfe5ea', '#4aa3e0', '#ffe15a'];
let st, tab = 'squad', F = { q: '', club: '', lane: '', r: '', sort: 'price' }, choice = { Position: 'JGL', Club: 'SGP' }, lastDay = null;
try { st = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (!st || st.v !== 1) st = Core.newGame();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const vn = d => d.split('-').reverse().join('/');
let tt;
const toast = m => { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 2600); };
const modal = h => { $('#modal').innerHTML = `<div class="box" role="dialog" aria-modal="true">${h}</div>`; $('#modal').hidden = false; };
const close = () => { $('#modal').hidden = true; };

const logo = c => DATA.clubs[c].logo ? `<img src="${DATA.clubs[c].logo}" alt="">` : '';
const him = (h, c = '') => `<img class="${c}" src="img/heroes/${h}.webp" alt="${esc(DATA.heroes[h].n)}" title="${esc(DATA.heroes[h].n)}">`;
const REG = { VN: 'Việt Nam', TH: 'Thái Lan', TW: 'Đài Loan' }, SEASON = DATA.dates[0].slice(0, 4);
// Icon 6 chỉ số, vẽ tay theo kiểu icon trắng của mẫu (24×24)
const ICO = [
  '<path d="M4 3c3 7 7.5 11 13.5 15M20 3c-3 7-7.5 11-13.5 15M15 15.5l3.5-3.5M9 15.5L5.5 12"/><circle cx="19" cy="19.5" r="1.8"/><circle cx="5" cy="19.5" r="1.8"/>',
  '<path d="M12 2.5l8 3v6.2c0 4.8-3.4 8.6-8 10.3-4.6-1.7-8-5.5-8-10.3V5.5z"/><path class="f" d="M12 2.5V12H4V5.5zM12 12h8c0 4.8-3.4 8.6-8 10.3z"/>',
  '<ellipse cx="7" cy="6" rx="4" ry="1.6"/><path d="M3 6v12c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6V6M3 10c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6M3 14c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6"/><ellipse cx="17" cy="10" rx="4" ry="1.6"/><path d="M13 10v8c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6v-8M13 14c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6"/>',
  '<circle cx="12" cy="12" r="7.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle class="f" cx="12" cy="12" r="1.3"/>',
  '<path class="f" d="M5 2.5h1.6v9H5zM6.6 3.5H20l-3.2 3 3.2 3H6.6z"/><path d="M4 21.5v-5M8.5 21.5v-5M13 21.5v-5M17.5 21.5v-5"/><circle class="f" cx="4" cy="14.5" r="1.2"/><circle class="f" cx="8.5" cy="14.5" r="1.2"/><circle class="f" cx="13" cy="14.5" r="1.2"/><circle class="f" cx="17.5" cy="14.5" r="1.2"/>',
  '<path class="f" d="M11.2 6.2C8.8 4.7 5.6 4.2 2 4.7v14.4c3.6-.4 6.8.1 9.2 1.6zM12.8 6.2c2.4-1.5 5.6-2 9.2-1.5v14.4c-3.6-.4-6.8.1-9.2 1.6z"/>',
];
const WHO = k => `<svg class="who" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M50 4c10 0 15 7 15 17S59 40 50 40 35 31 35 21 40 4 50 4" fill="#16131d"/><path d="M33 24C32 8 40 1 50 1s18 7 17 23" fill="none" stroke="#16131d" stroke-width="4"/><rect x="29" y="17" width="8" height="15" rx="4" fill="${k.color}" stroke="#16131d" stroke-width="2"/><rect x="63" y="17" width="8" height="15" rx="4" fill="${k.color}" stroke="#16131d" stroke-width="2"/><path d="M43 35h14v10H43z" fill="#16131d"/><path d="M38 42l12 8 12-8 22 8c7 3 9 10 10 18l3 32H3l3-32c1-8 3-15 10-18z" fill="#f1efe8"/><path d="M38 42l-22 8C9 53 7 60 6 68l-3 32h20l1-50zM62 42l22 8c7 3 9 10 10 18l3 32H77l-1-50z" fill="${k.color}"/><path d="M62 42l22 8c7 3 9 10 10 18l3 32H77l-1-50z" fill="#0003"/>${k.logo ? `<image href="${k.logo}" x="42" y="54" width="16" height="16"/>` : ''}</svg>`;
// Bố cục theo mẫu thẻ NUNU: khung SVG (frame.js) + chữ đặt theo % của ảnh mẫu 1024×1536
function card(c, act = '', tag = '', tagl = '') {
  const p = player(c.pid), k = DATA.clubs[p.club], T = act ? 'button' : 'div', s = Core.stats(c);
  const ph2 = p.photo2 ? `<img src="img/players/${p.id}-2.webp" alt="">` : k.logo ? `<img class="lo" src="${k.logo}" alt="">` : '';
  return `<${T} class="card r${c.r}" ${act}><svg class="cf" viewBox="0 0 1024 1536" aria-hidden="true"><use href="#cardback"/></svg>
<span class="ph"><span class="ph2">${ph2}</span>${p.photo ? `<img class="pp" src="img/players/${p.id}.webp" alt="${p.name}">` : WHO(k)}</span>
<svg class="cf" viewBox="0 0 1024 1536" aria-hidden="true"><use href="#cardfront"/></svg>
<span class="yr">${SEASON}</span><span class="ov">${Core.ovr(c)}</span><span class="ovl">OVR</span><span class="rk">${RANKS[c.r]}</span>
<span class="l1"><b>${LV[p.lane]}</b><i>${p.lane}</i></span><span class="l2"><img src="img/lanes/${LI[p.lane]}.png" alt=""><b>${REG[k.region] || k.region}</b><i>${k.region}</i></span>
<span class="cb" style="--n:${k.name.length}">${k.name}</span><span class="nm" style="--l:${p.name.length}">${p.name}</span>
<span class="sts">${s.map((v, i) => `<span><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[i]}</svg><em>${STV[i]}</em><em class="c">${STN[i]}</em><b>${v}</b></span>`).join('')}</span>
<span class="fl">AOG Winter ${SEASON}</span><span class="fr2">${p.src ? 'Ảnh: ' + esc(p.src) : 'ATG · AoV Tactics &amp; Guides'}</span>${tag ? `<span class="tag">${tag}</span>` : ''}${tagl ? `<span class="tag l">${tagl}</span>` : ''}</${T}>`;
}
const opts = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === String(v) ? 'selected' : ''}>${n}</option>`).join('');
const clubO = Object.fromEntries(Object.entries(DATA.clubs).map(([k, c]) => [k, c.name]));
const rankO = Object.fromEntries(RANKS.map((r, i) => [i, r]));
const filters = sort => `<div class="row mt"><input id="f-q" data-f="q" placeholder="Tên tuyển thủ" value="${esc(F.q)}" style="flex:1 1 150px"><select id="f-club" data-f="club" aria-label="CLB">${opts({ '': 'Mọi CLB', ...clubO }, F.club)}</select><select id="f-lane" data-f="lane" aria-label="Vị trí">${opts({ '': 'Mọi vị trí', ...LV }, F.lane)}</select><select id="f-r" data-f="r" aria-label="Rank"><option value="">Mọi Rank</option>${opts(rankO, F.r)}</select>${sort ? `<select id="f-sort" data-f="sort" aria-label="Sắp xếp">${opts({ price: 'Giá thấp trước', high: 'Giá cao trước', new: 'Mới niêm yết' }, F.sort)}</select>` : ''}</div>`;
const match = x => { const p = player(x.pid); return (!F.q || p.name.toLowerCase().includes(F.q.toLowerCase())) && (!F.club || p.club === F.club) && (!F.lane || p.lane === F.lane) && (F.r === '' || x.r === +F.r); };
const packCount = () => Object.values(st.packs).reduce((a, b) => a + b, 0);
function stacks() {
  const m = {};
  for (const c of st.cards) if (!Core.listed(st, c)) (m[[c.pid, c.r, c.starter ? 1 : 0].join('|')] ||= []).push(c);
  return Object.entries(m).map(([k, cs]) => ({ k, pid: cs[0].pid, r: cs[0].r, cs })).sort((a, b) => b.r - a.r || b.cs.length - a.cs.length);
}
const canFuse = x => x.r < 7 && !x.cs[0].starter && Core.freeOf(st, x.pid, x.r).length >= 3;

const V = {
  squad() {
    const t = Core.team(st);
    return `<div class="stage">${Core.squadCards(st).map((c, i) => `<div class="slot">${card(c, `data-a="slot" data-v="${LANES[i]}" aria-label="Đổi ${LV[LANES[i]]}"`)}<div class="cap">${LV[LANES[i]]}</div></div>`).join('')}</div>
<div class="sum"><div><div class="big">${+t.ovr.toFixed(1)}</div>OVR đội hình</div><div class="bars">${t.s.map((v, i) => `<div class="bar">${STV[i]}<i style="--v:${Math.min(100, v / 1.4)}%"></i><b>${v}</b></div>`).join('')}</div></div>
<div class="cols"><div class="panel"><h3>Việc hôm nay</h3><p class="dim" style="margin:4px 0 12px">Điểm danh ${st.streak} ngày liên tiếp. Mỗi ngày đấu nhận 1 Basic Pack, đủ 7 ngày thêm 1 Premium Pack.</p><div class="row"><button class="pri" data-a="tab" data-v="pack">Mở Pack (${packCount()})</button><button data-a="tab" data-v="pred">Dự đoán (${Core.today(st).length} trận)</button></div>
<form data-form="code" class="row" style="margin-top:14px"><input id="code" placeholder="Giftcode, thử ATG2026" style="flex:1" aria-label="Giftcode"><button>Nhập</button></form></div>
<div class="panel"><h3>Nhật ký</h3>${st.log.slice(0, 6).map(l => `<div class="dim" style="margin-top:6px">Ngày ${l.day + 1}: ${esc(l.t)}</div>`).join('')}</div></div>`;
  },
  pack() {
    return `<h2>Cửa hàng Pack</h2><p>Mỗi Pack có 3 thẻ, cấp từng thẻ quay độc lập. Pack có sẵn được dùng trước khi trừ Coin.</p><div class="packs">${Object.entries(st.cfg.packs).map(([n, P]) => {
      const own = st.packs[n] || 0, sel = n === 'Position' ? LV : n === 'Club' ? clubO : null;
      return `<div class="panel pk"><div class="foil ${PK[n][0]}">${n}</div><div><h3>${n} Pack</h3><div class="dim">${PK[n][1]}</div><div class="odds">${P.odds.map((o, i) => `<i style="width:${o}%;background:${RC[i]}"></i>`).join('')}</div><div class="dim num">A ${P.odds[3]}%, S ${P.odds[4]}%</div>${sel ? `<select id="ch-${n}" data-ch="${n}" aria-label="Chọn">${opts(sel, choice[n])}</select>` : ''}<button class="${own ? 'pri' : ''}" data-a="open" data-v="${n}" ${!own && (n === 'Event' || st.coin < P.price) ? 'disabled' : ''}>${own ? `Mở (có ${own})` : n === 'Event' ? 'Không bán' : `Mua ${P.price} Coin`}</button></div></div>`;
    }).join('')}</div>`;
  },
  inv() {
    const n = stacks().filter(canFuse).length;
    return `<div class="row end"><h2>Kho thẻ</h2><button class="pri" data-a="fuseall" ${n ? '' : 'disabled'}>Ghép tất cả (${n})</button></div>${filters()}<div class="grid" id="list">${V.invList()}</div>`;
  },
  invList() {
    return stacks().filter(match).map(x => card(x.cs[0], `data-a="stack" data-v="${x.k}"`, x.cs.length > 1 ? '×' + x.cs.length : '', x.cs[0].starter ? 'Tân thủ' : x.cs.some(c => Core.inSquad(st, c)) ? 'Đội hình' : x.cs.some(c => c.lock) ? 'Khóa' : '')).join('') || '<p>Không có thẻ nào khớp bộ lọc.</p>';
  },
  market() {
    return `<h2>Chợ thẻ</h2><p>Người mua bán khác là máy mô phỏng. Phí ${st.cfg.fee}% trên mỗi thẻ bán được, niêm yết hết hạn sau 1 ngày đấu.</p>${filters(true)}<div class="grid" id="list">${V.marketList()}</div>`;
  },
  marketList() {
    const so = { price: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, new: (a, b) => b.lid - a.lid }[F.sort];
    return st.market.filter(match).sort((a, b) => !!b.cid - !!a.cid || so(a, b)).map(m => `<div>${card(m, '', m.cid ? 'Của bạn' : '')}<button style="width:100%;margin-top:6px;padding:0 4px" data-a="${m.cid ? 'unlist' : 'buy'}" data-v="${m.lid}" ${!m.cid && st.coin < m.price ? 'disabled' : ''}>${m.cid ? `Hủy bán (${m.price})` : `Mua ${m.price} Coin`}</button><div class="dim" style="text-align:center">${m.seller}</div></div>`).join('') || '<p>Không có thẻ nào khớp bộ lọc.</p>';
  },
  pred() {
    const R = st.cfg.reward, stage = s => s.replace('Group Stage - First Leg', 'Vòng bảng, lượt đi').replace('Group Stage - Second Leg', 'Vòng bảng, lượt về');
    const past = lastDay ? `<div class="panel mt"><h3>Kết quả ngày ${vn(lastDay[0].m.date)}: +${lastDay.reduce((a, x) => a + x.o.total, 0)} Coin</h3>${lastDay.map(({ m, o }) => `<div class="row" style="margin-top:8px"><b>${m.a} ${m.sa}-${m.sb} ${m.b}</b>${o.skip ? '<span class="dim">Không dự đoán</span>' : `<span class="${o.win ? 'ok' : 'bad'}">Đội thắng +${o.win}</span><span class="${o.hero ? 'ok' : 'dim'}">Tướng +${o.hero}</span><span class="row hh">${(st.pred[m.id].heroes || []).map(h => him(h, o.hits.includes(h) ? 'hit' : 'miss')).join('')}</span>`}</div>`).join('')}</div>` : '';
    if (st.over) return `${past}<h2>Mùa giải đã kết thúc</h2><p>Bạn kiếm được ${st.stat.predCoin} Coin từ dự đoán, OVR đội hình ${+Core.team(st).ovr.toFixed(1)}.</p><button data-a="reset">Chơi lại từ đầu</button>`;
    return `${past}<div class="row end"><div><h2>Trận đấu ngày ${vn(DATA.dates[st.day])}</h2><div class="dim">Diễn lại AOG Winter 2026 với kết quả thật. Đoán sai không mất Coin.</div></div><button class="pri" data-a="end">Chốt và xem kết quả</button></div>
${Core.today(st).map(m => {
      const p = st.pred[m.id] || {}, hs = p.heroes || [], w = (Core.bestOf(m) + 1) / 2;
      return `<div class="panel mt"><div class="dim">${m.time}, BO${Core.bestOf(m)}, ${stage(m.stage)}</div><div class="vs">${[m.a, m.b].map(c => `<button class="${p.win === c ? 'on' : ''}" data-a="win" data-v="${m.id}|${c}">${logo(c)}${c}</button>`).join('<span>gặp</span>')}</div>
<div class="row">${p.win ? `<span class="dim">${p.win} thắng</span>${Array.from({ length: w }, (_, i) => `<button class="${p.lose === i ? 'on' : ''}" data-a="lose" data-v="${m.id}|${i}">${w}-${i}</button>`).join('')}` : `<span class="dim">Chọn đội thắng (+${R.win}), đúng cả tỷ số được +${R.score}</span>`}<span class="row hh" style="margin-left:auto">${hs.map(h => him(h)).join('')}<button data-a="heroes" data-v="${m.id}">Chọn tướng ${hs.length}/${st.cfg.maxHeroes}</button></span></div></div>`;
    }).join('')}
<div class="dim">Đến nay: ${st.stat.predCoin} Coin, đúng đội thắng ${st.stat.winHit}/${st.stat.winTry}, đúng tướng ${st.stat.heroHit}/${st.stat.heroTry}. Dự đoán MVP chưa mở vì dữ liệu chưa có MVP.</div>`;
  },
  album() {
    return `<h2>Album ${Object.keys(st.owned).length}/${DATA.players.length * 8} thẻ</h2><p>Bán hay ghép thẻ không làm mất tiến độ. Đủ 5 người một CLB nhận ${st.cfg.achClub} Pack, đủ 9 người một vị trí nhận ${st.cfg.achLane} Pack.</p><div class="scroll"><div class="alb"><div class="dim">CLB</div>${LANES.map(l => `<div class="dim">${LV[l]}${st.ach[l] ? ' ✓' : ''}</div>`).join('')}${Object.entries(DATA.clubs).map(([c, k]) => `<div><b>${k.name}</b>${st.ach[k.name] ? ' <span class="ok">✓</span>' : ''}</div>` + LANES.map(l => {
      const p = DATA.players.find(p => p.club === c && p.lane === l);
      return `<div class="${p.id in st.album ? '' : 'no'}">${p.name}<div class="dots">${RANKS.map((r, i) => `<i class="r${i} ${st.owned[p.id + '|' + i] ? 'h' : ''}" title="${r}"></i>`).join('')}</div></div>`;
    }).join('')).join('')}</div></div>`;
  },
  admin() {
    const inp = (path, v) => `<input id="c-${path.replace(/\W/g, '-')}" type="number" min="0" step="any" data-cfg="${path}" value="${v}" aria-label="${path}">`;
    return `<h2>Admin: cân bằng kinh tế</h2><p>Sửa số là có hiệu lực ngay. Hoàn vốn trên 100% nghĩa là người chơi mở Pack rồi bán lại để in Coin.</p><div class="panel mt scroll"><table><tr><th>Pack<th class="n">Giá${RANKS.slice(0, 5).map(r => `<th class="n">${r} %`).join('')}<th class="n">Tổng<th class="n">Quick Sell kỳ vọng<th class="n">Hoàn vốn</tr>${Object.entries(st.cfg.packs).map(([n, p]) => {
      const s = p.odds.reduce((a, b) => a + b, 0), ev = Core.packEV(st.cfg, n), rt = ev / p.price * 100;
      return `<tr><td>${n}<td class="n">${inp(`packs.${n}.price`, p.price)}${p.odds.map((o, i) => `<td class="n">${inp(`packs.${n}.odds.${i}`, o)}`).join('')}<td class="n ${Math.abs(s - 100) < .01 ? 'ok' : 'bad'}">${+s.toFixed(2)}<td class="n">${ev.toFixed(2)}<td class="n ${rt > 100 ? 'bad' : ''}">${p.price ? rt.toFixed(1) + '%' : '–'}</tr>`;
    }).join('')}</table></div>
<div class="cols"><div class="panel scroll"><h3>Quick Sell và thẻ lưu hành</h3><table><tr><th>Rank<th class="n">Quick Sell<th class="n">Giá chợ chuẩn<th class="n">Đang có</tr>${RANKS.map((r, i) => `<tr><td>${r}<td class="n">${inp('quickSell.' + i, st.cfg.quickSell[i])}<td class="n">${inp('fair.' + i, st.cfg.fair[i])}<td class="n">${st.cards.filter(c => c.r === i).length}</tr>`).join('')}</table></div>
<div class="panel"><h3>Dòng Coin</h3><table>${Object.entries(st.flow).map(([k, v]) => `<tr><td>${k}<td class="n num ${v < 0 ? 'bad' : 'ok'}">${v > 0 ? '+' : ''}${v}</tr>`).join('')}<tr><td><b>Số dư</b><td class="n"><b>${st.coin}</b></tr></table><table style="margin:14px 0"><tr><td>Phí chợ %<td class="n">${inp('fee', st.cfg.fee)}<tr><td>Thưởng đúng đội<td class="n">${inp('reward.win', st.cfg.reward.win)}<tr><td>Thưởng đúng tỷ số<td class="n">${inp('reward.score', st.cfg.reward.score)}<tr><td>Thưởng mỗi tướng<td class="n">${inp('reward.hero', st.cfg.reward.hero)}</table><div class="row"><button data-a="gift">+1.000 Coin thử</button><button data-a="cfg0">Số gốc</button><button data-a="reset">Chơi lại từ đầu</button></div></div></div>`;
  },
};
function render() {
  save();
  $('#coin').textContent = st.coin.toLocaleString('vi-VN') + ' Coin';
  $('#day').innerHTML = `Ngày ${st.day + 1}/${DATA.dates.length}<br>AOG Winter`;
  $('#nav').innerHTML = Object.entries(TABS).map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-a="tab" data-v="${k}">${n}${k === 'pack' && packCount() ? `<b>${packCount()}</b>` : ''}</button>`).join('');
  $('#main').innerHTML = V[tab]();
}
function stackModal(k) {
  const x = stacks().find(x => x.k === k); if (!x) return close();
  const c = x.cs[0], fr = x.cs.filter(c => Core.free(st, c)), a = Core.avgPrice(st, x.pid, x.r), p = player(x.pid), sq = x.cs.some(c => Core.inSquad(st, c));
  modal(`<div class="two">${card(c)}<div class="acts"><h2>${p.name} ${RANKS[x.r]}</h2><div class="dim">${DATA.clubs[p.club].name}, ${LV[p.lane]}. Có ${x.cs.length} thẻ, ${fr.length} thẻ rảnh.${p.src ? ` Ảnh: ${esc(p.src)}.` : ''}</div>
<button data-a="use" data-v="${c.id}" ${sq ? 'disabled' : ''}>${sq ? 'Đang trong đội hình' : 'Đưa vào đội hình'}</button>
${c.starter ? '<div class="dim">Thẻ tân thủ không bán, không ghép được.</div>' : `${x.r < 7 ? `<button class="pri" data-a="fuse" data-v="${k}" ${fr.length < 3 ? 'disabled' : ''}>Ghép 3 thẻ lên ${RANKS[x.r + 1]} (${Math.min(fr.length, 3)}/3)</button>` : ''}
<button data-a="qs" data-v="${k}" ${fr.length ? '' : 'disabled'}>Quick Sell 1 thẻ, nhận ${st.cfg.quickSell[x.r]} Coin</button>
<form data-form="list" data-k="${k}" class="row"><input id="price" type="number" min="1" max="99999" step="1" required value="${a ? a.v : st.cfg.fair[x.r]}" style="flex:1 1 90px" aria-label="Giá bán"><button ${fr.length ? '' : 'disabled'}>Đăng bán</button></form><div class="dim">${a ? `Giá trung bình ${a.own ? 'thẻ này' : 'thẻ cùng Rank'}: ${a.v} Coin (${a.n} giao dịch).` : 'Chưa có giao dịch nào để tham khảo giá.'}</div>
<button data-a="lock" data-v="${k}">${x.cs.some(c => c.lock) ? 'Mở khóa' : 'Khóa chống bán nhầm'}</button>`}<button data-a="close">Đóng</button></div></div>`);
}
function heroModal(id) {
  const p = st.pred[id] ||= {}; p.heroes ||= [];
  const m = DATA.matches.find(m => m.id === +id);
  modal(`<div class="row end"><h2>${m.a} gặp ${m.b}</h2><b id="hc">${p.heroes.length}/${st.cfg.maxHeroes} tướng</b></div><input id="hq" placeholder="Tìm tướng" style="width:100%"><div class="hs">${Object.entries(DATA.heroes).sort((a, b) => a[1].n.localeCompare(b[1].n, 'vi')).map(([h, x]) => `<button class="${p.heroes.includes(h) ? 'on' : ''}" data-a="hero" data-v="${id}|${h}" data-n="${esc(x.n.toLowerCase())}"><img src="img/heroes/${h}.webp" alt=""><span>${esc(x.n)}</span></button>`).join('')}</div><button class="pri" data-a="close" style="width:100%">Xong</button>`);
}
const reveal = (cs, again = '') => modal(`<h2 style="text-align:center">${cs.length > 1 ? 'Thẻ mới của bạn' : 'Ghép thành công'}</h2><div class="rev ${cs.length > 1 ? '' : 'one'}">${cs.map((c, i) => `<div style="--i:${i}">${card(c, '', c.isNew ? 'Mới' : '')}</div>`).join('')}</div><div class="row" style="justify-content:center">${again}<button data-a="close">Đóng</button></div>`);
const A = {
  tab: v => { tab = v; render(); scrollTo(0, 0); },
  close: () => { close(); render(); },
  open: v => {
    const c = Core.openPack(st, v, choice[v]); render();
    const own = st.packs[v] || 0, price = st.cfg.packs[v].price;
    reveal(c, own || (v !== 'Event' && st.coin >= price) ? `<button class="pri" data-a="open" data-v="${v}">${own ? `Mở tiếp (còn ${own})` : `Mua thêm ${price} Coin`}</button>` : '');
  },
  slot: l => modal(`<div class="row end"><h2>Chọn ${LV[l]}</h2><button data-a="close">Đóng</button></div><div class="grid">${stacks().filter(x => player(x.pid).lane === l).map(x => card(x.cs[0], `data-a="use" data-v="${x.cs[0].id}"`, x.cs.some(c => Core.inSquad(st, c)) ? 'Đang dùng' : '')).join('')}</div>`),
  use: v => { Core.setSquad(st, +v); close(); render(); toast('Đã vào đội hình'); },
  stack: stackModal,
  fuse: k => { const [p, r] = k.split('|'), c = Core.fuse(st, p, +r); render(); reveal([c]); },
  fuseall: () => { let n = 0, x; while ((x = stacks().find(canFuse))) { Core.fuse(st, x.pid, x.r); n++; } render(); toast(`Đã ghép ${n} lần`); },
  qs: k => { const g = Core.quickSell(st, stacks().find(x => x.k === k).cs.find(c => Core.free(st, c)).id); render(); stackModal(k); toast(`+${g} Coin`); },
  lock: k => { const cs = stacks().find(x => x.k === k).cs, on = !cs.some(c => c.lock); cs.forEach(c => c.lock = on); render(); stackModal(k); },
  buy: v => { const c = Core.buy(st, +v); render(); toast(`Đã mua ${player(c.pid).name} ${RANKS[c.r]}`); },
  unlist: v => { Core.unlist(st, +v); render(); toast('Thẻ đã về kho'); },
  win: v => { const [id, c] = v.split('|'), p = st.pred[id] ||= {}; if (p.win !== c) { p.win = c; delete p.lose; } render(); },
  lose: v => { const [id, n] = v.split('|'); st.pred[id].lose = +n; render(); },
  heroes: heroModal,
  hero: (v, el) => {
    const [id, h] = v.split('|'), a = st.pred[id].heroes, i = a.indexOf(h);
    if (i >= 0) a.splice(i, 1); else if (a.length >= st.cfg.maxHeroes) return toast(`Tối đa ${st.cfg.maxHeroes} tướng`); else a.push(h);
    el.classList.toggle('on'); $('#hc').textContent = `${a.length}/${st.cfg.maxHeroes} tướng`; save();
  },
  end: () => { lastDay = Core.endDay(st); render(); scrollTo(0, 0); toast(`Nhận ${lastDay.reduce((a, x) => a + x.o.total, 0)} Coin từ dự đoán`); },
  gift: () => { st.coin += 1000; st.flow['Admin cấp'] = (st.flow['Admin cấp'] || 0) + 1000; render(); },
  cfg0: () => { st.cfg = Core.clone(Core.CFG0); render(); },
  reset: () => modal('<h2>Chơi lại từ đầu?</h2><p>Toàn bộ thẻ, Coin và thông số đã sửa sẽ mất.</p><div class="row"><button class="pri" data-a="reset2">Chơi lại</button><button data-a="close">Giữ nguyên</button></div>'),
  reset2: () => { st = Core.newGame(); lastDay = null; tab = 'squad'; close(); render(); },
};
const run = f => { try { f(); } catch (e) { toast(e.message); } };
addEventListener('click', e => { if (e.target.id === 'modal') return A.close(); const b = e.target.closest('[data-a]'); if (b && !b.disabled) run(() => A[b.dataset.a](b.dataset.v, b)); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) A.close(); });
addEventListener('submit', e => {
  e.preventDefault(); const k = e.target.dataset.k;
  run(() => {
    if (!k) { const r = Core.redeem(st, $('#code').value); render(); toast('Nhận ' + r); }
    else { Core.list(st, stacks().find(x => x.k === k).cs.find(c => Core.free(st, c))?.id, +$('#price').value); close(); render(); toast('Đã đăng bán trên chợ'); }
  });
});
addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f) { F[t.dataset.f] = t.value; $('#list').innerHTML = V[tab + 'List'](); }
  if (t.dataset.ch) choice[t.dataset.ch] = t.value;
  if (t.id === 'hq') document.querySelectorAll('.hs button').forEach(b => b.hidden = !b.dataset.n.includes(t.value.toLowerCase()));
});
addEventListener('change', e => {
  const p = e.target.dataset.cfg; if (!p) return;
  const v = +e.target.value, ks = p.split('.'), l = ks.pop();
  if (v >= 0) ks.reduce((o, k) => o[k], st.cfg)[l] = /^(quickSell|fair|reward)|price$/.test(p) ? Math.round(v) : v;
  render();
});
render();
}
