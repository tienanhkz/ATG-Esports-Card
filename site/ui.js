// Giao diện. Luật nằm ở core.js, dữ liệu ở data.js (sinh từ tools/build.py).
{
const { RANKS, LANES, MAXU, player } = Core, KEY = 'atg-esports-card-v1', $ = s => document.querySelector(s);
const STN = ['DMG', 'TNK', 'FRM', 'CTR', 'SHT', 'HPL'], STV = ['Sát thương', 'Chống chịu', 'Farming', 'Kiểm soát', 'Chỉ huy', 'Bể tướng'];
const LV = { DSL: 'Đường Tà Thần', JGL: 'Rừng', MID: 'Đường Giữa', ADL: 'Xạ Thủ', SUP: 'Trợ Thủ', COA: 'Huấn luyện viên' }, LI = { DSL: 'dsl', JGL: 'rung', MID: 'mid', ADL: 'ad', SUP: 'sp' };
const SLOTS = [...LANES, 'COA'];
const TABS = { squad: 'Đội hình', pred: 'Dự đoán', pack: 'Pack', inv: 'Kho thẻ', market: 'Chợ', album: 'Album', admin: 'Admin' };
const PK = { Basic: ['r0', 'Tuyển thủ ngẫu nhiên'], Premium: ['r3', 'Tăng tỷ lệ thẻ cấp cao'], Position: ['r1', 'Theo vị trí bạn chọn'], Club: ['r5', 'Theo CLB bạn chọn'], Coach: ['r2', 'Thẻ Huấn luyện viên'], Event: ['r6', 'Chỉ nhận từ sự kiện, Giftcode'], Elite: ['r4', 'Tỷ lệ thẻ cấp cao lớn nhất'] };
const RC = ['#8d9299', '#c08a5c', '#dfe5ea', '#4aa3e0', '#ffe15a'];
let st, tab = 'squad', mk = 'card', F = { q: '', club: '', lane: '', r: '', sort: 'price' }, choice = { Position: 'JGL', Club: 'SGP' }, lastDay = null, evoSel = [];
try { st = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (!st || st.v !== 2) st = Core.newGame();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const vn = d => d.split('-').reverse().join('/');
const f1 = n => n.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
let tt;
const toast = m => { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 2600); };
const modal = h => { $('#modal').innerHTML = `<div class="box" role="dialog" aria-modal="true">${h}</div>`; $('#modal').hidden = false; };
const close = () => { $('#modal').hidden = true; };

const logo = c => DATA.clubs[c].logo ? `<img src="${DATA.clubs[c].logo}" alt="">` : '';
const him = (h, c = '') => `<img class="${c}" src="img/heroes/${h}.webp" alt="${esc(DATA.heroes[h].n)}" title="${esc(DATA.heroes[h].n)}">`;
const REG = { VN: 'Việt Nam', TH: 'Thái Lan', TW: 'Đài Loan' }, SEASON = DATA.dates[0].slice(0, 4);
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
const rankTag = c => `${RANKS[c.r]}+${c.u}`;
function card(c, act = '', tag = '', tagl = '') {
  const p = player(c.pid), k = DATA.clubs[p.club], T = act ? 'button' : 'div', co = p.lane === 'COA', s = Core.stats(c, st.cfg);
  const ph2 = p.photo2 ? `<img src="img/players/${p.id}-2.webp" alt="">` : k.logo ? `<img class="lo" src="${k.logo}" alt="">` : '';
  const body = co
    ? `<span class="sts co"><span><em>Cộng vào OVR đội hình</em><b>+${f1(Core.ovr(c) * st.cfg.coachPct / 100)}</b></span><span><em>${st.cfg.coachPct}% OVR Coach. Chỉ ghép với Coach</em></span></span>`
    : `<span class="sts">${s.map((v, i) => `<span><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[i]}</svg><em>${STV[i]}</em><em class="c">${STN[i]}</em><b>${v}</b></span>`).join('')}</span>`;
  return `<${T} class="card r${c.r}" ${act}><svg class="cf" viewBox="0 0 1024 1536" aria-hidden="true"><use href="#cardback"/></svg>
<span class="ph"><span class="ph2">${ph2}</span>${p.photo ? `<img class="pp" src="img/players/${p.id}.webp" alt="${p.name}">` : WHO(k)}</span>
<svg class="cf" viewBox="0 0 1024 1536" aria-hidden="true"><use href="#cardfront"/></svg>
<span class="yr">${SEASON}</span><span class="ov">${Core.ovr(c)}</span><span class="ovl">OVR</span><span class="rk">${RANKS[c.r]}</span>${c.u ? `<span class="up" title="Mốc nâng">+${c.u}</span>` : ''}
<span class="l1"><b>${LV[p.lane]}</b><i>${co ? 'HLV' : p.lane}</i></span><span class="l2">${co ? '' : `<img src="img/lanes/${LI[p.lane]}.png" alt="">`}<b>${REG[k.region] || k.region}</b><i>${k.region}</i></span>
<span class="cb" style="--n:${k.name.length}">${k.name}</span><span class="nm" style="--l:${p.name.length}">${p.name}</span>
${body}
<span class="fl">AOG Winter ${SEASON}</span><span class="fr2">${p.src ? 'Ảnh: ' + esc(p.src) : 'ATG · AoV Tactics &amp; Guides'}</span>${tag ? `<span class="tag">${tag}</span>` : ''}${tagl ? `<span class="tag l">${tagl}</span>` : ''}</${T}>`;
}
const opts = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === String(v) ? 'selected' : ''}>${n}</option>`).join('');
const clubO = Object.fromEntries(Object.entries(DATA.clubs).map(([k, c]) => [k, c.name]));
const rankO = Object.fromEntries(RANKS.map((r, i) => [i, r]));
const filters = sort => `<div class="row mt"><input id="f-q" data-f="q" placeholder="Tên tuyển thủ" value="${esc(F.q)}" style="flex:1 1 150px"><select id="f-club" data-f="club" aria-label="CLB">${opts({ '': 'Mọi CLB', ...clubO }, F.club)}</select><select id="f-lane" data-f="lane" aria-label="Vị trí">${opts({ '': 'Mọi vị trí', ...LV }, F.lane)}</select><select id="f-r" data-f="r" aria-label="Rank"><option value="">Mọi Rank</option>${opts(rankO, F.r)}</select>${sort ? `<select id="f-sort" data-f="sort" aria-label="Sắp xếp">${opts({ price: 'Giá thấp trước', high: 'Giá cao trước', new: 'Mới niêm yết' }, F.sort)}</select>` : ''}</div>`;
const match = x => { const p = player(x.pid); return (!F.q || p.name.toLowerCase().includes(F.q.toLowerCase())) && (!F.club || p.club === F.club) && (!F.lane || p.lane === F.lane) && (F.r === '' || x.r === +F.r); };
const packCount = () => Object.values(st.packs).reduce((a, b) => a + b, 0);
// Gom thẻ giống hệt nhau (cùng người, hạng, OVR gốc, mốc nâng) thành một chồng
function stacks() {
  const m = {};
  for (const c of st.cards) if (!Core.listed(st, c)) (m[[c.pid, c.r, c.b, c.u, c.starter ? 1 : 0].join('|')] ||= []).push(c);
  return Object.entries(m).map(([k, cs]) => ({ k, pid: cs[0].pid, r: cs[0].r, cs })).sort((a, b) => b.r - a.r || Core.ovr(b.cs[0]) - Core.ovr(a.cs[0]) || b.cs.length - a.cs.length);
}
const mats = () => `<div class="mats">${RANKS.map((r, i) => `<span class="r${i}"><i></i>${r}<b>${st.mat[i]}</b></span>`).join('')}</div>`;

const V = {
  squad() {
    const t = Core.team(st), co = Core.coachCard(st);
    return `<div class="stage">${SLOTS.map(l => { const c = l === 'COA' ? co : st.cards.find(c => c.id === st.squad[l]); return `<div class="slot ${l === 'COA' ? 'coa' : ''}">${c ? card(c, `data-a="slot" data-v="${l}" aria-label="Đổi ${LV[l]}"`) : `<button class="empty" data-a="slot" data-v="COA">+ Coach<small>Mở Coach Pack</small></button>`}<div class="cap">${LV[l]}</div></div>`; }).join('')}</div>
<div class="sum"><div><div class="big">${f1(t.ovr)}</div>OVR đội hình<div class="dim">${f1(t.base)} tuyển thủ${co ? ` + ${f1(t.add)} Coach` : ', chưa có Coach'}</div></div><div class="bars">${t.s.map((v, i) => `<div class="bar">${STV[i]}<i style="--v:${Math.min(100, v / 1.6)}%"></i><b>${v}</b></div>`).join('')}</div></div>
<div class="cols"><div class="panel"><h3>Việc hôm nay</h3><p class="dim" style="margin:4px 0 12px">Điểm danh ${st.streak} ngày liên tiếp. Mỗi ngày đấu nhận 1 Basic Pack, đủ 7 ngày thêm 1 Premium Pack.</p><div class="row"><button class="pri" data-a="tab" data-v="pack">Mở Pack (${packCount()})</button><button data-a="tab" data-v="pred">Dự đoán (${Core.today(st).length} trận)</button></div>
<form data-form="code" class="row" style="margin-top:14px"><input id="code" placeholder="Giftcode, thử ATG2026" style="flex:1" aria-label="Giftcode"><button>Nhập</button></form></div>
<div class="panel"><h3>Nhật ký</h3>${st.log.slice(0, 6).map(l => `<div class="dim" style="margin-top:6px">Ngày ${l.day + 1}: ${esc(l.t)}</div>`).join('')}</div></div>`;
  },
  pack() {
    return `<h2>Cửa hàng Pack</h2><p>Mỗi Pack có 3 thẻ. Hạng từng thẻ quay độc lập, rồi OVR gốc quay trong khoảng của hạng: D 50–55, C 60–65, B 70–75, A 80–85, S 90–95. Tuyển thủ có hạng sàn cao hơn hạng quay ra thì không rút được. Pack có sẵn được dùng trước khi trừ Coin.</p><div class="packs">${Object.entries(st.cfg.packs).map(([n, P]) => {
      const own = st.packs[n] || 0, sel = n === 'Position' ? Object.fromEntries(LANES.map(l => [l, LV[l]])) : n === 'Club' ? clubO : null;
      return `<div class="panel pk"><div class="foil ${PK[n][0]}">${n}</div><div><h3>${n} Pack</h3><div class="dim">${PK[n][1]}</div><div class="odds">${P.odds.map((o, i) => `<i style="width:${o}%;background:${RC[i]}"></i>`).join('')}</div><div class="dim num">A ${P.odds[3]}%, S ${P.odds[4]}%</div>${sel ? `<select id="ch-${n}" data-ch="${n}" aria-label="Chọn">${opts(sel, choice[n])}</select>` : ''}<button class="${own ? 'pri' : ''}" data-a="open" data-v="${n}" ${!own && (n === 'Event' || st.coin < P.price) ? 'disabled' : ''}>${own ? `Mở (có ${own})` : n === 'Event' ? 'Không bán' : `Mua ${P.price} Coin`}</button></div></div>`;
    }).join('')}</div>`;
  },
  inv() {
    return `<div class="row end"><h2>Kho thẻ</h2><button data-a="tab" data-v="market" data-mk="mat">Mua nguyên liệu</button></div>
<div class="panel mt"><div class="row end"><b>Nguyên liệu</b><span class="dim">Phân rã thẻ +N trả 1+N nguyên liệu cùng hạng. Nâng từ +N lên +N+1 tốn N+1 nguyên liệu cùng hạng.</span></div>${mats()}</div>${filters()}<div class="grid" id="list">${V.invList()}</div>`;
  },
  invList() {
    return stacks().filter(match).map(x => card(x.cs[0], `data-a="stack" data-v="${x.k}"`, x.cs.length > 1 ? '×' + x.cs.length : '', x.cs[0].starter ? 'Tân thủ' : x.cs.some(c => Core.inSquad(st, c)) ? 'Đội hình' : x.cs.some(c => c.lock) ? 'Khóa' : '')).join('') || '<p>Không có thẻ nào khớp bộ lọc.</p>';
  },
  market() {
    const sw = `<div class="seg"><button class="${mk === 'card' ? 'on' : ''}" data-a="mk" data-v="card">Thẻ</button><button class="${mk === 'mat' ? 'on' : ''}" data-a="mk" data-v="mat">Nguyên liệu</button></div>`;
    if (mk === 'mat') return V.matMarket(sw);
    return `<div class="row end"><h2>Chợ thẻ</h2>${sw}</div><p>Người mua bán khác là máy mô phỏng. Phí ${st.cfg.fee}% trên mỗi giao dịch bán được, niêm yết hết hạn sau 1 ngày đấu.</p>${filters(true)}<div class="grid" id="list">${V.marketList()}</div>`;
  },
  marketList() {
    const so = { price: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, new: (a, b) => b.lid - a.lid }[F.sort];
    return st.market.filter(m => m.pid && match(m)).sort((a, b) => !!b.mine - !!a.mine || so(a, b)).map(m => `<div>${card(m, '', m.mine ? 'Của bạn' : '')}<button style="width:100%;margin-top:6px;padding:0 4px" data-a="${m.mine ? 'unlist' : 'buy'}" data-v="${m.lid}" ${!m.mine && st.coin < m.price ? 'disabled' : ''}>${m.mine ? `Hủy bán (${m.price})` : `Mua ${m.price} Coin`}</button><div class="dim" style="text-align:center">${m.seller}</div></div>`).join('') || '<p>Không có thẻ nào khớp bộ lọc.</p>';
  },
  matMarket(sw) {
    const lots = st.market.filter(m => m.mat).sort((a, b) => !!b.mine - !!a.mine || a.r - b.r || a.price / a.n - b.price / b.n);
    return `<div class="row end"><h2>Chợ nguyên liệu</h2>${sw}</div><p>Cửa hàng hệ thống bán nguyên liệu D, C có hạn mức mỗi ngày. Nguyên liệu B trở lên chỉ có từ phân rã, phần thưởng và mua bán với người chơi khác.</p>
<div class="panel mt"><b>Kho của bạn</b>${mats()}</div>
<div class="cols"><div class="panel"><h3>Cửa hàng hệ thống</h3><table>${st.cfg.shop.map((s, r) => { const left = Core.shopLeft(st, r); return `<tr><td><b>${RANKS[r]}</b><td class="n">${s.price} Coin/cái<td class="n dim">còn ${left}/${s.limit} hôm nay<td class="n"><button data-a="shop" data-v="${r}|1" ${left < 1 || st.coin < s.price ? 'disabled' : ''}>+1</button> <button data-a="shop" data-v="${r}|5" ${left < 5 || st.coin < s.price * 5 ? 'disabled' : ''}>+5</button></tr>`; }).join('')}</table></div>
<div class="panel"><h3>Đăng bán nguyên liệu</h3><form data-form="mat" class="row"><select id="m-r" aria-label="Hạng">${opts(rankO, 0)}</select><input id="m-n" type="number" min="1" step="1" value="1" required aria-label="Số lượng" style="width:80px"><input id="m-p" type="number" min="1" step="1" value="${st.cfg.matFair[0]}" required aria-label="Tổng giá" style="width:100px"><button>Đăng bán</button></form><div class="dim" id="m-hint">${matHint(0)}</div></div></div>
<div class="panel mt scroll"><table><tr><th>Hạng<th class="n">Số lượng<th class="n">Tổng giá<th class="n">Giá 1 cái<th>Người bán<th></tr>${lots.map(m => `<tr><td><b>${RANKS[m.r]}</b><td class="n">${m.n}<td class="n">${m.price}<td class="n dim">${f1(m.price / m.n)}<td>${m.seller}<td class="n"><button data-a="${m.mine ? 'unlist' : 'buy'}" data-v="${m.lid}" ${!m.mine && st.coin < m.price ? 'disabled' : ''}>${m.mine ? 'Hủy bán' : 'Mua'}</button></tr>`).join('') || '<tr><td colspan="6" class="dim">Chưa có lô nào.</td></tr>'}</table></div>`;
  },
  pred() {
    const R = st.cfg.reward, stage = s => s.replace('Group Stage - First Leg', 'Vòng bảng, lượt đi').replace('Group Stage - Second Leg', 'Vòng bảng, lượt về');
    const past = lastDay ? `<div class="panel mt"><h3>Kết quả ngày ${vn(lastDay[0].m.date)}: +${lastDay.reduce((a, x) => a + x.o.total, 0)} Coin</h3>${lastDay.map(({ m, o }) => `<div class="row" style="margin-top:8px"><b>${m.a} ${m.sa}-${m.sb} ${m.b}</b>${o.skip ? '<span class="dim">Không dự đoán</span>' : `<span class="${o.win ? 'ok' : 'bad'}">Đội thắng +${o.win}</span><span class="${o.hero ? 'ok' : 'dim'}">Tướng +${o.hero}</span><span class="row hh">${(st.pred[m.id].heroes || []).map(h => him(h, o.hits.includes(h) ? 'hit' : 'miss')).join('')}</span>`}</div>`).join('')}</div>` : '';
    if (st.over) return `${past}<h2>Mùa giải đã kết thúc</h2><p>Bạn kiếm được ${st.stat.predCoin} Coin từ dự đoán, OVR đội hình ${f1(Core.team(st).ovr)}.</p><button data-a="reset">Chơi lại từ đầu</button>`;
    return `${past}<div class="row end"><div><h2>Trận đấu ngày ${vn(DATA.dates[st.day])}</h2><div class="dim">Diễn lại AOG Winter 2026 với kết quả thật. Đoán sai không mất Coin.</div></div><button class="pri" data-a="end">Chốt và xem kết quả</button></div>
${Core.today(st).map(m => {
      const p = st.pred[m.id] || {}, hs = p.heroes || [], w = (Core.bestOf(m) + 1) / 2;
      return `<div class="panel mt"><div class="dim">${m.time}, BO${Core.bestOf(m)}, ${stage(m.stage)}</div><div class="vs">${[m.a, m.b].map(c => `<button class="${p.win === c ? 'on' : ''}" data-a="win" data-v="${m.id}|${c}">${logo(c)}${c}</button>`).join('<span>gặp</span>')}</div>
<div class="row">${p.win ? `<span class="dim">${p.win} thắng</span>${Array.from({ length: w }, (_, i) => `<button class="${p.lose === i ? 'on' : ''}" data-a="lose" data-v="${m.id}|${i}">${w}-${i}</button>`).join('')}` : `<span class="dim">Chọn đội thắng (+${R.win}), đúng cả tỷ số được +${R.score}</span>`}<span class="row hh" style="margin-left:auto">${hs.map(h => him(h)).join('')}<button data-a="heroes" data-v="${m.id}">Chọn tướng ${hs.length}/${st.cfg.maxHeroes}</button></span></div></div>`;
    }).join('')}
<div class="dim">Đến nay: ${st.stat.predCoin} Coin, đúng đội thắng ${st.stat.winHit}/${st.stat.winTry}, đúng tướng ${st.stat.heroHit}/${st.stat.heroTry}. Dự đoán MVP chưa mở vì dữ liệu chưa có MVP.</div>`;
  },
  album() {
    return `<h2>Album ${Object.keys(st.owned).length}/${DATA.players.length * 8} thẻ</h2><p>Bán, phân rã hay tiến hóa thẻ không làm mất tiến độ. Đủ 5 tuyển thủ và Coach một CLB nhận ${st.cfg.achClub} Pack, đủ 9 người một vị trí nhận ${st.cfg.achLane} Pack.</p><div class="scroll"><div class="alb"><div class="dim">CLB</div>${SLOTS.map(l => `<div class="dim">${LV[l]}${st.ach[l] ? ' ✓' : ''}</div>`).join('')}${Object.entries(DATA.clubs).map(([c, k]) => `<div><b>${k.name}</b>${st.ach[k.name] ? ' <span class="ok">✓</span>' : ''}</div>` + SLOTS.map(l => {
      const p = DATA.players.find(p => p.club === c && p.lane === l), fl = Core.floorOf(st, p.id);
      return `<div class="${p.id in st.album ? '' : 'no'}">${p.name}${fl ? ` <span class="dim" title="Hạng sàn">≥${RANKS[fl]}</span>` : ''}<div class="dots">${RANKS.map((r, i) => `<i class="r${i} ${st.owned[p.id + '|' + i] ? 'h' : ''} ${i < fl ? 'x' : ''}" title="${r}"></i>`).join('')}</div></div>`;
    }).join('')).join('')}</div></div>`;
  },
  admin() {
    const inp = (path, v) => `<input id="c-${path.replace(/\W/g, '-')}" type="number" min="0" step="any" data-cfg="${path}" value="${v}" aria-label="${path}">`;
    const fls = DATA.players.map(p => `<label class="fl1">${p.name} <span class="dim">${p.club}</span><select data-cfg="floor.${p.id}" aria-label="Hạng sàn ${p.name}">${opts(Object.fromEntries(RANKS.slice(0, 5).map((r, i) => [i, r])), Core.floorOf(st, p.id))}</select></label>`).join('');
    return `<h2>Admin: cân bằng kinh tế</h2><p>Sửa số là có hiệu lực ngay. Hoàn vốn trên 100% nghĩa là người chơi mở Pack rồi bán lại để in Coin.</p><div class="panel mt scroll"><table><tr><th>Pack<th class="n">Giá${RANKS.slice(0, 5).map(r => `<th class="n">${r} %`).join('')}<th class="n">Tổng<th class="n">Quick Sell kỳ vọng<th class="n">Hoàn vốn</tr>${Object.entries(st.cfg.packs).map(([n, p]) => {
      const s = p.odds.reduce((a, b) => a + b, 0), ev = Core.packEV(st.cfg, n), rt = ev / p.price * 100;
      return `<tr><td>${n}<td class="n">${inp(`packs.${n}.price`, p.price)}${p.odds.map((o, i) => `<td class="n">${inp(`packs.${n}.odds.${i}`, o)}`).join('')}<td class="n ${Math.abs(s - 100) < .01 ? 'ok' : 'bad'}">${+s.toFixed(2)}<td class="n">${ev.toFixed(2)}<td class="n ${rt > 100 ? 'bad' : ''}">${p.price ? rt.toFixed(1) + '%' : '–'}</tr>`;
    }).join('')}</table></div>
<div class="cols"><div class="panel scroll"><h3>Thẻ và nguyên liệu theo hạng</h3><table><tr><th>Rank<th class="n">Quick Sell<th class="n">Giá thẻ chuẩn<th class="n">Giá 1 nguyên liệu<th class="n">Thẻ đang có<th class="n">Nguyên liệu</tr>${RANKS.map((r, i) => `<tr><td>${r}<td class="n">${inp('quickSell.' + i, st.cfg.quickSell[i])}<td class="n">${inp('fair.' + i, st.cfg.fair[i])}<td class="n">${inp('matFair.' + i, st.cfg.matFair[i])}<td class="n">${st.cards.filter(c => c.r === i).length}<td class="n">${st.mat[i]}</tr>`).join('')}</table>
<h3 class="mt">Cửa hàng nguyên liệu hệ thống</h3><table><tr><th>Hạng<th class="n">Giá<th class="n">Hạn mức/ngày</tr>${st.cfg.shop.map((s, r) => `<tr><td>${RANKS[r]}<td class="n">${inp(`shop.${r}.price`, s.price)}<td class="n">${inp(`shop.${r}.limit`, s.limit)}</tr>`).join('')}</table>
<table class="mt"><tr><td>OVR tiến hóa = trung bình OVR gốc + <td class="n">${inp('evoBonus', st.cfg.evoBonus)}<tr><td>Tiến hóa tối đa tới hạng (0 = D, 7 = SSS)<td class="n">${inp('evoCap', st.cfg.evoCap)}<tr><td>% OVR Coach cộng vào đội<td class="n">${inp('coachPct', st.cfg.coachPct)}<tr><td>% chỉ số theo lối chơi riêng<td class="n">${inp('styleMix', st.cfg.styleMix)}</table></div>
<div class="panel"><h3>Dòng Coin</h3><table>${Object.entries(st.flow).map(([k, v]) => `<tr><td>${k}<td class="n num ${v < 0 ? 'bad' : 'ok'}">${v > 0 ? '+' : ''}${v}</tr>`).join('')}<tr><td><b>Số dư</b><td class="n"><b>${st.coin}</b></tr></table><table style="margin:14px 0"><tr><td>Phí chợ %<td class="n">${inp('fee', st.cfg.fee)}<tr><td>Thưởng đúng đội<td class="n">${inp('reward.win', st.cfg.reward.win)}<tr><td>Thưởng đúng tỷ số<td class="n">${inp('reward.score', st.cfg.reward.score)}<tr><td>Thưởng mỗi tướng<td class="n">${inp('reward.hero', st.cfg.reward.hero)}</table><div class="row"><button data-a="gift">+1.000 Coin thử</button><button data-a="giftmat">+50 nguyên liệu mỗi hạng</button><button data-a="cfg0">Số gốc</button><button data-a="reset">Chơi lại từ đầu</button></div></div></div>
<details class="panel mt"><summary><b>Hạng sàn từng tuyển thủ</b> <span class="dim">(mặc định: 5 tuyển thủ đội thắng nhiều nhất bắt đầu từ B)</span></summary><div class="fls">${fls}</div></details>`;
  },
};
function matHint(r) { const a = Core.avgMat(st, r); return `Giá chuẩn ${st.cfg.matFair[r]} Coin/cái${a ? `, giao dịch trung bình ${f1(a.v)}` : ''}. Có ${st.mat[r]}. Phí ${st.cfg.fee}% khi bán được.`; }
function render() {
  save();
  $('#coin').textContent = st.coin.toLocaleString('vi-VN') + ' Coin';
  $('#day').innerHTML = `Ngày ${st.day + 1}/${DATA.dates.length}<br>AOG Winter`;
  $('#nav').innerHTML = Object.entries(TABS).map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-a="tab" data-v="${k}">${n}${k === 'pack' && packCount() ? `<b>${packCount()}</b>` : ''}</button>`).join('');
  $('#main').innerHTML = V[tab]();
}
const pickOne = x => x.cs.find(c => Core.free(st, c)) || x.cs[0];
function stackModal(k) {
  const x = stacks().find(x => x.k === k); if (!x) return close();
  const c = pickOne(x), fr = x.cs.filter(c => Core.free(st, c)), a = Core.avgPrice(st, x.pid, x.r), p = player(x.pid), sq = x.cs.some(c => Core.inSquad(st, c));
  const n = Core.upCost(c), canUp = c.u < MAXU && st.mat[c.r] >= n;
  modal(`<div class="two">${card(c)}<div class="acts"><h2>${p.name}</h2><div class="split"><span>Hạng <b>${RANKS[c.r]}</b></span><span>OVR gốc <b>${c.b}</b></span><span>Mốc nâng <b>+${c.u}</b></span><span>OVR <b>${Core.ovr(c)}</b></span></div>
<div class="dim">${DATA.clubs[p.club].name}, ${LV[p.lane]}. Có ${x.cs.length} thẻ giống hệt, ${fr.length} thẻ rảnh.${Core.floorOf(st, p.id) ? ` Hạng sàn ${RANKS[Core.floorOf(st, p.id)]}.` : ''}${p.tbd ? ' Chưa có tên HLV mùa này.' : ''}${p.src ? ` Ảnh: ${esc(p.src)}.` : ''}</div>
<button data-a="use" data-v="${c.id}" ${sq ? 'disabled' : ''}>${sq ? 'Đang trong đội hình' : 'Đưa vào đội hình'}</button>
${c.u < MAXU ? `<button class="${canUp ? 'pri' : ''}" data-a="up" data-v="${c.id}" ${canUp ? '' : 'disabled'}>Nâng lên ${rankTag({ ...c, u: c.u + 1 })}, OVR ${Core.ovr(c) + 1}: tốn ${n} nguyên liệu ${RANKS[c.r]} (có ${st.mat[c.r]})</button>` : `<div class="ok">Đã nâng tối đa +${MAXU}</div>`}
${c.starter ? '<div class="dim">Thẻ tân thủ nâng cấp được nhưng không bán, phân rã hay tiến hóa được.</div>' : `${c.r < st.cfg.evoCap ? `<button data-a="evo" data-v="${c.id}" ${c.u < MAXU || !fr.length ? 'disabled' : ''}>Tiến hóa lên ${RANKS[c.r + 1]}${c.u < MAXU ? ` (cần +${MAXU})` : ''}</button>` : ''}
<div class="row"><button data-a="dec" data-v="${k}" ${fr.length ? '' : 'disabled'} style="flex:1">Phân rã: +${Core.decompVal(c)} nguyên liệu ${RANKS[c.r]}</button><button data-a="qs" data-v="${k}" ${fr.length ? '' : 'disabled'} style="flex:1">Quick Sell: +${st.cfg.quickSell[x.r]} Coin</button></div>
<form data-form="list" data-k="${k}" class="row"><input id="price" type="number" min="1" max="999999" step="1" required value="${a && !c.u ? a.v : Math.round(st.cfg.fair[x.r] * (1 + c.u * .5))}" style="flex:1 1 90px" aria-label="Giá bán"><button ${fr.length ? '' : 'disabled'}>Đăng bán</button></form><div class="dim">${a ? `Giá trung bình thẻ +0 ${a.own ? 'của người này' : 'cùng hạng'}: ${a.v} Coin (${a.n} giao dịch).` : 'Chưa có giao dịch nào để tham khảo giá.'}</div>
<button data-a="lock" data-v="${k}">${x.cs.some(c => c.lock) ? 'Mở khóa' : 'Khóa chống bán nhầm'}</button>`}<button data-a="close">Đóng</button></div></div>`);
}
// Tiến hóa: chọn 3 thẻ cùng hạng, đều +5, kèm xem trước kết quả
function evoModal() {
  const c0 = st.cards.find(c => c.id === evoSel[0]); if (!c0) return close();
  const cand = st.cards.filter(c => c.r === c0.r && c.u === MAXU && Core.free(st, c) && Core.isCoach(c) === Core.isCoach(c0)).sort((a, b) => (b.pid === c0.pid) - (a.pid === c0.pid) || b.b - a.b);
  const e = evoSel.length === 3 ? Core.evoPreview(st, evoSel) : null;
  const pv = e && !e.err ? `<div class="panel ok-b"><b>Kết quả: thẻ ${RANKS[e.r]}+0, OVR gốc ${e.b}</b><div class="dim">${e.pids.length === 1 ? `Giữ nguyên ${player(e.pids[0]).name}.` : `Tuyển thủ quay đều trong ${e.pids.map(p => player(p).name).join(', ')} (mỗi người ${Math.round(100 / e.pids.length)}%).`} OVR gốc = trung bình ${e.cs.map(c => c.b).join(', ')} làm tròn xuống + ${st.cfg.evoBonus}.</div></div>` : `<div class="dim">${e ? e.err : `Chọn thêm ${3 - evoSel.length} thẻ ${RANKS[c0.r]}+${MAXU}. Ba thẻ trùng người thì giữ người đó, khác người thì quay ngẫu nhiên trong số họ.`}</div>`;
  modal(`<div class="row end"><h2>Tiến hóa ${RANKS[c0.r]} lên ${RANKS[c0.r + 1]}</h2><b>${evoSel.length}/3</b></div>${pv}
<div class="grid mt">${cand.map(c => card(c, `data-a="evopick" data-v="${c.id}"`, '', evoSel.includes(c.id) ? 'Đã chọn' : '')).join('')}</div>
${cand.length < 3 ? `<p class="bad">Mới có ${cand.length} thẻ ${RANKS[c0.r]}+${MAXU} rảnh. Cần 3 thẻ, mỗi thẻ tốn 15 nguyên liệu ${RANKS[c0.r]} để nâng lên +${MAXU}.</p>` : ''}
<div class="row"><button class="pri" data-a="evogo" ${e && !e.err ? '' : 'disabled'}>Tiến hóa</button><button data-a="close">Đóng</button></div>`);
}
function heroModal(id) {
  const p = st.pred[id] ||= {}; p.heroes ||= [];
  const m = DATA.matches.find(m => m.id === +id);
  modal(`<div class="row end"><h2>${m.a} gặp ${m.b}</h2><b id="hc">${p.heroes.length}/${st.cfg.maxHeroes} tướng</b></div><input id="hq" placeholder="Tìm tướng" style="width:100%"><div class="hs">${Object.entries(DATA.heroes).sort((a, b) => a[1].n.localeCompare(b[1].n, 'vi')).map(([h, x]) => `<button class="${p.heroes.includes(h) ? 'on' : ''}" data-a="hero" data-v="${id}|${h}" data-n="${esc(x.n.toLowerCase())}"><img src="img/heroes/${h}.webp" alt=""><span>${esc(x.n)}</span></button>`).join('')}</div><button class="pri" data-a="close" style="width:100%">Xong</button>`);
}
const reveal = (cs, again = '', title) => modal(`<h2 style="text-align:center">${title || (cs.length > 1 ? 'Thẻ mới của bạn' : 'Tiến hóa thành công')}</h2><div class="rev ${cs.length > 1 ? '' : 'one'}">${cs.map((c, i) => `<div style="--i:${i}">${card(c, '', c.isNew ? 'Mới' : '')}</div>`).join('')}</div><div class="row" style="justify-content:center">${again}<button data-a="close">Đóng</button></div>`);
const stackOf = k => stacks().find(x => x.k === k);
const A = {
  tab: (v, el) => { tab = v; if (el?.dataset.mk) mk = el.dataset.mk; close(); render(); scrollTo(0, 0); },
  mk: v => { mk = v; render(); },
  close: () => { close(); render(); },
  open: v => {
    const c = Core.openPack(st, v, choice[v]); render();
    const own = st.packs[v] || 0, price = st.cfg.packs[v].price;
    reveal(c, own || (v !== 'Event' && st.coin >= price) ? `<button class="pri" data-a="open" data-v="${v}">${own ? `Mở tiếp (còn ${own})` : `Mua thêm ${price} Coin`}</button>` : '');
  },
  slot: l => modal(`<div class="row end"><h2>Chọn ${LV[l]}</h2><button data-a="close">Đóng</button></div><div class="grid">${stacks().filter(x => player(x.pid).lane === l).map(x => card(pickOne(x), `data-a="use" data-v="${pickOne(x).id}"`, x.cs.some(c => Core.inSquad(st, c)) ? 'Đang dùng' : '')).join('') || (l === 'COA' ? '<p>Chưa có thẻ Coach. Mở Coach Pack ở tab Pack.</p>' : '')}</div>`),
  use: v => { Core.setSquad(st, +v); close(); render(); toast('Đã vào đội hình'); },
  stack: stackModal,
  up: v => { const c = Core.upgrade(st, +v); render(); stackModal(stacks().find(x => x.cs.includes(c)).k); toast(`Đã nâng lên ${rankTag(c)}, OVR ${Core.ovr(c)}`); },
  evo: v => { evoSel = [+v]; evoModal(); },
  evopick: v => { const id = +v, i = evoSel.indexOf(id); if (i > 0) evoSel.splice(i, 1); else if (i < 0 && evoSel.length < 3) evoSel.push(id); evoModal(); },
  evogo: () => { const c = Core.evolve(st, evoSel); evoSel = []; render(); reveal([c]); },
  dec: k => { const n = Core.decompose(st, stackOf(k).cs.find(c => Core.free(st, c)).id); render(); stackModal(k); toast(`+${n} nguyên liệu`); },
  qs: k => { const g = Core.quickSell(st, stackOf(k).cs.find(c => Core.free(st, c)).id); render(); stackModal(k); toast(`+${g} Coin`); },
  lock: k => { const cs = stackOf(k).cs, on = !cs.some(c => c.lock); cs.forEach(c => c.lock = on); render(); stackModal(k); },
  shop: v => { const [r, n] = v.split('|').map(Number); Core.buyShop(st, r, n); render(); toast(`+${n} nguyên liệu ${RANKS[r]}`); },
  buy: v => { const c = Core.buy(st, +v); render(); toast(c.mat ? `Đã mua ${c.n} nguyên liệu ${RANKS[c.r]}` : `Đã mua ${player(c.pid).name} ${rankTag(c)}`); },
  unlist: v => { Core.unlist(st, +v); render(); toast('Đã về kho'); },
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
  giftmat: () => { st.mat = st.mat.map(n => n + 50); render(); },
  cfg0: () => { st.cfg = Core.clone(Core.CFG0); render(); },
  reset: () => modal('<h2>Chơi lại từ đầu?</h2><p>Toàn bộ thẻ, Coin, nguyên liệu và thông số đã sửa sẽ mất.</p><div class="row"><button class="pri" data-a="reset2">Chơi lại</button><button data-a="close">Giữ nguyên</button></div>'),
  reset2: () => { st = Core.newGame(); lastDay = null; tab = 'squad'; close(); render(); },
};
const run = f => { try { f(); } catch (e) { toast(e.message); } };
addEventListener('click', e => { if (e.target.id === 'modal') return A.close(); const b = e.target.closest('[data-a]'); if (b && !b.disabled) run(() => A[b.dataset.a](b.dataset.v, b)); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) A.close(); });
addEventListener('submit', e => {
  e.preventDefault(); const f = e.target.dataset.form, k = e.target.dataset.k;
  run(() => {
    if (f === 'code') { const r = Core.redeem(st, $('#code').value); render(); toast('Nhận ' + r); }
    else if (f === 'mat') { Core.listMat(st, +$('#m-r').value, +$('#m-n').value, +$('#m-p').value); render(); toast('Đã đăng bán nguyên liệu'); }
    else { Core.list(st, stackOf(k).cs.find(c => Core.free(st, c))?.id, +$('#price').value); close(); render(); toast('Đã đăng bán trên chợ'); }
  });
});
addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f) { F[t.dataset.f] = t.value; $('#list').innerHTML = V[tab + 'List'](); }
  if (t.dataset.ch) choice[t.dataset.ch] = t.value;
  if (t.id === 'hq') document.querySelectorAll('.hs button').forEach(b => b.hidden = !b.dataset.n.includes(t.value.toLowerCase()));
  if (t.id === 'm-r' || t.id === 'm-n') { const r = +$('#m-r').value; $('#m-p').value = st.cfg.matFair[r] * Math.max(1, +$('#m-n').value || 1); $('#m-hint').textContent = matHint(r); }
});
addEventListener('change', e => {
  const p = e.target.dataset.cfg; if (!p) return;
  const v = +e.target.value, ks = p.split('.'), l = ks.pop();
  if (v >= 0) ks.reduce((o, k) => o[k], st.cfg)[l] = /^(quickSell|fair|matFair|reward|shop|floor|evo)|price$/.test(p) ? Math.round(v) : v;
  render();
});
render();
}
