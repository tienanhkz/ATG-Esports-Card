// Giao diện. Luật nằm ở core.js, dữ liệu ở data.js (sinh từ tools/build.py).
{
const { RANKS, LANES, MAXU, player } = Core, KEY = 'atg-esports-card-v1', $ = s => document.querySelector(s);
const STN = ['DMG', 'TNK', 'FRM', 'CTR', 'SHT', 'HPL'], STV = ['Sát thương', 'Chống chịu', 'Farming', 'Kiểm soát', 'Chỉ huy', 'Bể tướng'];
const LV = { DSL: 'Đường Tà Thần', JGL: 'Rừng', MID: 'Đường Giữa', ADL: 'Xạ Thủ', SUP: 'Trợ Thủ', COA: 'Huấn luyện viên' }, LI = { DSL: 'dsl', JGL: 'rung', MID: 'mid', ADL: 'ad', SUP: 'sp' };
const SLOTS = [...LANES, 'COA'];
const TABS = { squad: 'Đội hình', pred: 'Dự đoán', pack: 'Pack', inv: 'Kho thẻ', market: 'Chợ', album: 'Album', admin: 'Admin' };
const PK = { Champion: '2 thẻ thường + 1 thẻ VIP nhà vô địch AIC 2026', Basic: 'Tuyển thủ ngẫu nhiên', Premium: 'Tăng tỷ lệ thẻ cấp cao', Position: 'Theo vị trí bạn chọn', Club: 'Theo CLB bạn chọn', Coach: 'Thẻ Huấn luyện viên', Event: 'Chỉ nhận từ sự kiện, Giftcode', Elite: 'Tỷ lệ thẻ cấp cao lớn nhất' };
const RC = ['#8d9299', '#c08a5c', '#dfe5ea', '#4aa3e0', '#ffe15a'];
let OP = null; // các thẻ của Pack vừa mở
const U = { iv: 'card', mk: 'buy', mb: 'card', sk: 'card', sel: '', sr: '0', sn: 1, sp: '' }; // tab con và form bán
let st, tab = 'squad', F = { q: '', club: '', lane: '', r: '', sort: 'price' }, choice = { Position: 'JGL', Club: 'SGP' }, evoSel = [];
try { st = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (!st || st.v < 2) st = Core.newGame();
if (st.v === 2) { st.v = 3; st.date = Core.vnDate(); st.pred = {}; st.results = {}; delete st.over; } // bản cũ diễn lại AOG Winter: bỏ dự đoán cũ, giữ thẻ
st.orders ||= [];
for (const g of ['packs', 'giftcodes']) st.cfg[g] = { ...Core.clone(Core.CFG0[g]), ...st.cfg[g] }; // save cũ nhận thêm Pack và Giftcode mới
// Lịch và kết quả thật: repo ATG sync từ Liquipedia mỗi đêm 23:30 giờ VN
const SRC = 'https://atg-tools.pages.dev/', LIVE_ERR = { e: '' };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const vn = d => d.split('-').reverse().join('/');
const f1 = n => n.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
let tt;
const toast = m => { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 2600); };
const modal = h => { $('#modal').innerHTML = `<div class="box" role="dialog" aria-modal="true">${h}</div>`; $('#modal').hidden = false; };
const close = () => { $('#modal').hidden = true; };

const logo = c => { const t = Core.live().teams[c]; return t?.logo ? `<img src="${SRC + t.logo}" alt="">` : DATA.clubs[c]?.logo ? `<img src="${DATA.clubs[c].logo}" alt="">` : ''; };
const him = (h, c = '') => `<img class="${c}" src="img/heroes/${h}.webp" alt="${esc(DATA.heroes[h].n)}" title="${esc(DATA.heroes[h].n)}">`;
const REG = { VN: 'Việt Nam', TH: 'Thái Lan', TW: 'Đài Loan' }, SEASON = DATA.season;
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
  return `<${T} class="card r${c.r}${p.vip ? ' vip' : ''}" ${act}><svg class="cf" viewBox="0 0 1024 1536" aria-hidden="true"><use href="#cardback"/>${p.vip ? '<use href="#vipback"/>' : ''}</svg>
<span class="ph"><span class="ph2">${ph2}</span>${p.photo ? `<img class="pp${p.photo > 1 ? ' bust' : ''}" src="img/players/${p.id}.webp" alt="${p.name}">` : WHO(k)}</span>
<svg class="cf" viewBox="0 0 1024 1536" aria-hidden="true"><use href="#cardfront"/>${p.vip ? '<use href="#vipfront"/>' : ''}</svg>
<span class="yr">${SEASON}</span><span class="ov">${Core.ovr(c)}</span><span class="ovl">OVR</span><span class="rk">${RANKS[c.r]}</span>${c.u ? `<span class="up" title="Mốc nâng">+${c.u}</span>` : ''}
<span class="l1"><b>${LV[p.lane]}</b><i>${co ? 'HLV' : p.lane}</i></span><span class="l2">${co ? '' : `<img src="img/lanes/${LI[p.lane]}.png" alt="">`}<b>${REG[k.region] || k.region}</b><i>${k.region}</i></span>
<span class="cb" style="--n:${k.name.length}">${k.name}</span><span class="nm" style="--l:${p.name.length}">${p.name}</span>
${body}
${p.vip ? `<span class="vbd ${p.fmvp ? 'f' : ''}"><small>${p.vip}</small><b>${p.fmvp ? 'FMVP' : 'VÔ ĐỊCH'}</b></span><span class="foil"></span>` : ''}<span class="fl">${p.vip ? p.vip + ' Champions' : `AOG Winter ${SEASON}`}</span><span class="fr2">${p.src ? 'Ảnh: ' + esc(p.src) : 'ATG · AoV Tactics &amp; Guides'}</span>${tag ? `<span class="tag">${tag}</span>` : ''}${tagl ? `<span class="tag l">${tagl}</span>` : ''}</${T}>`;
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
const stackOf = k => stacks().find(x => x.k === k);
const pickOne = x => x.cs.find(c => Core.free(st, c)) || x.cs[0];
const seg = (key, items) => `<div class="seg" role="tablist">${items.map(([v, n]) => `<button role="tab" aria-selected="${U[key] === v}" class="${U[key] === v ? 'on' : ''}" data-a="u" data-v="${key}|${v}">${n}</button>`).join('')}</div>`;
const BOX = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l9 5v10l-9 5-9-5V7zm0 2.3L5.6 7.8 12 11.3l6.4-3.5zM5 9.5v6.3l6 3.4v-6.4zm8 9.7l6-3.4V9.5l-6 3.3z"/></svg>';
const curOf = l => l === 'COA' ? Core.coachCard(st) : st.cards.find(c => c.id === st.squad[l]);
const freeCount = x => x.cs.filter(c => Core.free(st, c)).length;

const V = {
  squad() {
    const t = Core.team(st), co = Core.coachCard(st), b = st.packs.Basic || 0, n = Core.today(st).length;
    return `<div class="cta">${b ? `<button class="pri xl" data-a="open" data-v="Basic">${BOX}Mở Basic miễn phí${b > 1 ? ` (${b})` : ''}<span>›</span></button>` : `<button class="xl" data-a="tab" data-v="pack">${BOX}Cửa hàng Pack<span>›</span></button>`}
<button class="xl ${b ? '' : 'pri'}" data-a="tab" data-v="pred">Dự đoán hôm nay<small>${n ? `${n} trận hôm nay` : 'Hôm nay không có trận'} · đúng đội thắng +${st.cfg.reward.win} Coin</small><span>›</span></button></div>
<div class="sum"><div class="ovrb"><small>OVR</small><div class="big">${f1(t.ovr)}</div></div><div><b>Đội hình chính</b><div class="dim">${f1(t.base)} trung bình 5 tuyển thủ${co ? ` + ${f1(t.add)} từ Coach` : ', chưa có Coach'}</div></div><div class="bars">${t.s.map((v, i) => `<div class="bar">${STV[i]}<i style="--v:${Math.min(100, v / 1.6)}%"></i><b>${v}</b></div>`).join('')}</div></div>
<div class="stage compact">${LANES.map(l => `<div class="slot">${card(curOf(l), `data-a="slot" data-v="${l}" aria-label="Đổi ${LV[l]}"`)}<div class="cap">${LV[l]}</div></div>`).join('')}</div>
<div class="coarow"><span class="lbl">COACH</span>${co ? `<div class="cosm">${card(co, `data-a="slot" data-v="COA" aria-label="Đổi Coach"`)}</div><div><b class="cop">+${f1(t.add)} OVR</b><div class="dim">${esc(player(co.pid).name)} · ${st.cfg.coachPct}% OVR Coach cộng vào đội hình</div></div>` : `<button class="empty sm" data-a="slot" data-v="COA">+ Coach</button><div class="dim">Chưa có Coach. Mở Coach Pack để nhận thêm ${st.cfg.coachPct}% OVR Coach cho đội.</div>`}</div>
<div class="cols"><div class="panel"><h3>Điểm danh</h3><p class="dim" style="margin:4px 0 12px">${st.streak} ngày liên tiếp. Mỗi ngày vào game nhận 1 Basic Pack, đủ 7 ngày liền thêm 1 Premium Pack.</p>
<form data-form="code" class="row"><input id="code" placeholder="Giftcode, thử ATG2026" style="flex:1" aria-label="Giftcode"><button>Nhập</button></form></div>
<div class="panel"><h3>Nhật ký</h3>${st.log.slice(0, 6).map(l => `<div class="dim" style="margin-top:6px">${l.date ? vn(l.date).slice(0, 5) : `Ngày ${l.day + 1}`}: ${esc(l.t)}</div>`).join('')}</div></div>`;
  },
  pack() {
    return `<h2>Cửa hàng Pack</h2><p>Mỗi Pack 3 thẻ. Hạng từng thẻ quay độc lập, rồi OVR gốc quay trong khoảng của hạng. Pack có sẵn được dùng trước khi trừ Coin.</p><div class="packs">${Object.entries(st.cfg.packs).map(([n, P]) => {
      const own = st.packs[n] || 0, sel = n === 'Position' ? Object.fromEntries(LANES.map(l => [l, LV[l]])) : n === 'Club' ? Object.fromEntries(Object.entries(clubO).filter(([c]) => !DATA.clubs[c].vip)) : null, no = !own && (n === 'Event' || st.coin < P.price);
      return `<div class="panel pk"><button class="pkart" data-a="odds" data-v="${n}" aria-label="Tỷ lệ ${n} Pack">${packArt(n)}</button><div class="pki"><h3>${n} Pack</h3><div class="dim">${PK[n]}</div>${sel ? `<select id="ch-${n}" data-ch="${n}" aria-label="Chọn">${opts(sel, choice[n])}</select>` : ''}
<div class="odds">${P.odds.map((o, i) => `<i style="width:${o}%;background:${RC[i]}"></i>`).join('')}</div><div class="ol num">${P.odds.map((o, i) => o ? `<span><i style="background:${RC[i]}"></i>${RANKS[i]} ${o}%</span>` : '').join('')}</div>
<div class="buy"><button class="pri" data-a="open" data-v="${n}" ${no ? 'disabled' : ''}>${BOX}Mở 1 pack</button><div class="pr">${own ? `<b>Có ${own}</b><span class="dim">miễn phí</span>` : n === 'Event' ? '<b>—</b><span class="dim">không bán</span>' : `<b>${P.price}</b><span class="dim">Coin</span>`}</div><button data-a="odds" data-v="${n}">Tỷ lệ</button></div></div></div>`;
    }).join('')}</div>`;
  },
  inv() {
    return `<div class="row end"><h2>Kho</h2>${seg('iv', [['card', `Thẻ (${st.cards.length})`], ['mat', `Nguyên liệu (${st.mat.reduce((a, b) => a + b, 0)})`]])}</div>` + (U.iv === 'mat' ? V.matInv() : `${filters()}<div class="grid" id="list">${V.invList()}</div>`);
  },
  invList() {
    return stacks().filter(match).map(x => card(x.cs[0], `data-a="stack" data-v="${x.k}"`, x.cs.length > 1 ? '×' + x.cs.length : '', x.cs[0].starter ? 'Tân thủ' : x.cs.some(c => Core.inSquad(st, c)) ? 'Đội hình' : x.cs.some(c => c.lock) ? 'Khóa' : '')).join('') || '<p>Không có thẻ nào khớp bộ lọc.</p>';
  },
  matInv() {
    return `<p>Phân rã thẻ +N trả 1+N nguyên liệu cùng bậc. Nâng thẻ từ +N lên +N+1 tốn N+1 nguyên liệu cùng bậc. Nguyên liệu đang rao trên chợ chưa dùng được cho đến khi bán xong hoặc hủy lệnh.</p>
<div class="panel scroll"><table><tr><th>Bậc<th class="n">Dùng được<th class="n">Đang rao<th class="n">Giá chuẩn/cái<th class="n">Thẻ cùng bậc<th></tr>${RANKS.map((r, i) => {
      const ls = Core.matListed(st, i);
      return `<tr><td><span class="rd r${i}"></span><b>${r}</b><td class="n num"><b>${st.mat[i]}</b><td class="n num ${ls ? '' : 'dim'}">${ls}<td class="n num dim">${st.cfg.matFair[i]}<td class="n num dim">${st.cards.filter(c => c.r === i).length}<td class="n"><span class="row" style="justify-content:flex-end;gap:6px">${st.cfg.shop[i] ? `<button data-a="go" data-v="buy|mat|${i}">Mua</button>` : ''}<button data-a="go" data-v="sell|mat|${i}" ${st.mat[i] ? '' : 'disabled'}>Bán</button></span></tr>`;
    }).join('')}</table></div>`;
  },
  market() {
    const open = st.market.filter(m => m.mine).length;
    const head = `<div class="row end"><h2>Chợ</h2>${seg('mk', [['buy', 'Mua'], ['sell', 'Bán'], ['mine', `Lệnh của tôi${open ? ` (${open})` : ''}`]])}</div>`;
    return head + V['m_' + U.mk]();
  },
  m_buy() {
    const sw = seg('mb', [['card', 'Thẻ'], ['mat', 'Nguyên liệu']]);
    if (U.mb === 'card') return `<div class="row end"><p style="margin:0">Người bán khác là máy mô phỏng. Tin hết hạn sau 1 ngày đấu.</p>${sw}</div>${filters(true)}<div class="grid" id="list">${V.marketList()}</div>`;
    const lots = st.market.filter(m => m.mat && !m.mine).sort((a, b) => a.r - b.r || a.price / a.n - b.price / b.n);
    return `<div class="row end"><p style="margin:0">Cửa hàng hệ thống bán D, C có hạn mức ngày. Bậc B trở lên chỉ có từ phân rã, phần thưởng và người chơi khác.</p>${sw}</div>
<div class="panel mt"><h3>Cửa hàng hệ thống</h3><table>${st.cfg.shop.map((s, r) => { const left = Core.shopLeft(st, r); return `<tr class="${+U.sr === r ? 'hl' : ''}"><td><span class="rd r${r}"></span><b>${RANKS[r]}</b><td class="n num">${s.price} Coin/cái<td class="n dim">còn ${left}/${s.limit} hôm nay<td class="n"><button data-a="shop" data-v="${r}|1" ${left < 1 || st.coin < s.price ? 'disabled' : ''}>+1</button> <button data-a="shop" data-v="${r}|5" ${left < 5 || st.coin < s.price * 5 ? 'disabled' : ''}>+5</button></tr>`; }).join('')}</table></div>
<div class="panel scroll"><h3>Lô người chơi khác</h3><table><tr><th>Bậc<th class="n">Số lượng<th class="n">Đơn giá<th class="n">Tổng<th>Người bán<th></tr>${lots.map(m => `<tr><td><span class="rd r${m.r}"></span><b>${RANKS[m.r]}</b><td class="n num">${m.n}<td class="n num">${f1(m.price / m.n)}<td class="n num"><b>${m.price}</b><td class="dim">${m.seller}<td class="n"><button data-a="buy" data-v="${m.lid}" ${st.coin < m.price ? 'disabled' : ''}>Mua</button></tr>`).join('') || '<tr><td colspan="6" class="dim">Hôm nay chưa có lô nào.</td></tr>'}</table></div>`;
  },
  marketList() {
    const so = { price: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, new: (a, b) => b.lid - a.lid }[F.sort];
    return st.market.filter(m => m.pid && !m.mine && match(m)).sort(so).map(m => `<div>${card(m)}<button class="pri" style="width:100%;margin-top:6px;padding:0 4px" data-a="buy" data-v="${m.lid}" ${st.coin < m.price ? 'disabled' : ''}>Mua ${m.price} Coin</button><div class="dim" style="text-align:center">${m.seller}</div></div>`).join('') || '<p>Không có thẻ nào khớp bộ lọc.</p>';
  },
  m_sell() {
    const sw = seg('sk', [['card', 'Thẻ'], ['mat', 'Nguyên liệu']]);
    if (U.sk === 'mat') {
      const r = +U.sr, n = Math.min(Math.max(1, +U.sn || 1), Math.max(1, st.mat[r])), pr = +U.sp || st.cfg.matFair[r];
      return `<div class="row end"><p style="margin:0">Nguyên liệu rao bán được giữ lại cho đến khi bán xong, hủy lệnh hoặc hết hạn.</p>${sw}</div>
<form data-form="sell" class="panel sell"><label>Bậc<select id="s-r" aria-label="Bậc">${RANKS.map((x, i) => `<option value="${i}" ${i === r ? 'selected' : ''}>${x} · có ${st.mat[i]}</option>`).join('')}</select></label>
<label>Số lượng<input id="s-n" type="number" min="1" max="${st.mat[r]}" step="1" value="${n}" required></label><label>Đơn giá (Coin)<input id="s-p" type="number" min="1" step="1" value="${pr}" required></label>
<div id="s-sum" class="ssum">${sellSum(n, pr)}</div><button class="pri" ${st.mat[r] ? '' : 'disabled'}>Xác nhận đăng bán</button></form>`;
    }
    const xs = stacks().filter(x => freeCount(x) && !Core.isVip(x.cs[0])), x = xs.find(x => x.k === U.sel) || xs[0];
    if (!x) return `<div class="row end"><p style="margin:0">Chọn thẻ rảnh để rao bán.</p>${sw}</div><p>Chưa có thẻ nào bán được. Thẻ tân thủ, đang trong đội hình hoặc bị khóa không bán được.</p>`;
    U.sel = x.k;
    const c = pickOne(x), a = Core.avgPrice(st, x.pid, x.r), n = Math.min(+U.sn || 1, freeCount(x)), pr = +U.sp || (a && !c.u ? a.v : Math.round(st.cfg.fair[x.r] * (1 + c.u * .5)));
    return `<div class="row end"><p style="margin:0">Mỗi thẻ là một tin riêng, phí tính trên từng thẻ bán được.</p>${sw}</div>
<div class="two"><div>${card(c)}</div><form data-form="sell" class="panel sell"><label>Thẻ<select id="s-k" aria-label="Thẻ">${xs.map(y => { const z = pickOne(y), p = player(y.pid); return `<option value="${y.k}" ${y.k === x.k ? 'selected' : ''}>${esc(p.name)} ${rankTag(z)} · OVR ${Core.ovr(z)} · rảnh ${freeCount(y)}</option>`; }).join('')}</select></label>
<label>Số lượng<input id="s-n" type="number" min="1" max="${freeCount(x)}" step="1" value="${n}" required></label><label>Đơn giá (Coin)<input id="s-p" type="number" min="1" step="1" value="${pr}" required></label>
<div class="dim">${a ? `Giá trung bình thẻ +0 ${a.own ? 'của người này' : 'cùng hạng'}: ${a.v} Coin (${a.n} giao dịch).` : 'Chưa có giao dịch nào để tham khảo giá.'} Quick Sell: ${st.cfg.quickSell[x.r]} Coin.</div>
<div id="s-sum" class="ssum">${sellSum(n, pr)}</div><button class="pri">Xác nhận đăng bán</button></form></div>`;
  },
  m_mine() {
    const ST = { open: ['Đang rao', ''], sold: ['Đã bán', 'ok'], cancel: ['Đã hủy', 'dim'], expired: ['Hết hạn', 'bad'] };
    const what = o => o.mat ? `Nguyên liệu ${RANKS[o.r]}` : `${esc(player(o.pid).name)} ${RANKS[o.r]}+${o.u}`;
    const os = st.orders || [], open = os.filter(o => o.status === 'open'), done = os.filter(o => o.status !== 'open');
    const tb = (list, act) => `<table><tr><th>Ngày<th>Món<th class="n">SL<th class="n">Đơn giá<th class="n">Tổng<th>${act ? '' : 'Kết quả'}<th></tr>${list.map(o => `<tr><td class="num dim">${o.day + 1}${o.end != null && o.end !== o.day ? '→' + (o.end + 1) : ''}<td>${what(o)}<td class="n num">${o.n}<td class="n num">${o.unit}<td class="n num">${o.price}<td><span class="st ${ST[o.status][1]}">${ST[o.status][0]}</span>${o.status === 'sold' ? ` <span class="ok num">+${o.net}</span>` : ''}<td class="n">${act ? `<button data-a="unlist" data-v="${o.lid}">Hủy</button>` : ''}</tr>`).join('')}</table>`;
    return `<p>Tin chưa bán sẽ hết hạn khi chốt ngày đấu, thẻ và nguyên liệu tự về kho.</p><div class="panel mt scroll"><h3>Đang rao (${open.length})</h3>${open.length ? tb(open, 1) : '<p class="dim" style="margin:8px 0 0">Chưa có lệnh nào. Rao bán ở tab Bán.</p>'}</div>
<div class="panel scroll"><h3>Lịch sử</h3>${done.length ? tb(done) : '<p class="dim" style="margin:8px 0 0">Chưa có lệnh nào kết thúc.</p>'}</div>`;
  },
  pred() {
    const R = st.cfg.reward, L = Core.live();
    if (!L.ok) return `<h2>Dự đoán</h2><p class="dim">${LIVE_ERR.e ? `Không tải được lịch thi đấu: ${esc(LIVE_ERR.e)}. <button data-a="reload">Thử lại</button>` : 'Đang tải lịch thi đấu…'}</p>`;
    const res = Object.entries(st.results).filter(([, r]) => r.m).sort((a, b) => b[1].m.date.localeCompare(a[1].m.date)).slice(0, 8);
    const past = res.length ? `<div class="panel mt"><h3>Kết quả gần đây</h3>${res.map(([, r]) => `<div class="row" style="margin-top:8px"><span class="dim">${vn(r.m.date).slice(0, 5)}</span><b>${r.m.a} ${r.m.sa}-${r.m.sb} ${r.m.b}</b><span class="${r.win ? 'ok' : 'bad'}">Đội thắng +${r.win}</span><span class="${r.hero ? 'ok' : 'dim'}">Tướng +${r.hero}</span><span class="row hh">${r.heroes.map(h => him(h, r.hits.includes(h) ? 'hit' : 'miss')).join('')}</span></div>`).join('')}</div>` : '';
    const wait = Core.pending(st);
    const box = m => {
      const p = st.pred[m.key] || {}, hs = p.heroes || [], w = (m.bo + 1) / 2, lk = Core.locked(m), r = st.results[m.key], dis = lk ? 'disabled' : '';
      const head = `<div class="dim">${m.tour}, ${stage(m.stage)} · ${m.time || 'chưa có giờ'} · BO${m.bo}${m.done ? ` · <b class="ok">Kết thúc ${m.sa}-${m.sb}</b>` : lk ? ` · Đang đấu${m.sa + m.sb ? ` ${m.sa}-${m.sb}` : ''}, đã khóa dự đoán` : ''}</div>`;
      const vs = `<div class="vs">${[m.a, m.b].map(c => `<button class="${p.win === c ? 'on' : ''} ${m.done ? ((c === m.a) === (m.sa > m.sb) ? 'won' : 'lost') : ''}" data-a="win" data-v="${m.key}|${c}" ${dis}>${logo(c)}${c}</button>`).join('<span>gặp</span>')}</div>`;
      const sc = p.win ? `<span class="dim">${p.win} thắng</span>${Array.from({ length: w }, (_, i) => `<button class="${p.lose === i ? 'on' : ''}" data-a="lose" data-v="${m.key}|${i}" ${dis}>${w}-${i}</button>`).join('')}` : `<span class="dim">${lk ? 'Không dự đoán trận này' : `Chọn đội thắng (+${R.win}), đúng cả tỷ số được +${R.score}`}</span>`;
      const st2 = r ? `<span class="ok">+${r.total} Coin</span>` : m.done && (p.win || hs.length) ? '<span class="dim">Đang tính thưởng</span>' : '';
      return `<div class="panel mt">${head}${vs}<div class="row">${sc}${st2}<span class="row hh" style="margin-left:auto">${hs.map(h => him(h, r ? (r.hits.includes(h) ? 'hit' : 'miss') : '')).join('')}${lk ? '' : `<button data-a="heroes" data-v="${m.key}">Chọn tướng ${hs.length}/${st.cfg.maxHeroes}</button>`}</span></div></div>`;
    };
    const ms = Core.today(st), nd = Core.nextDay(st), next = nd ? Core.onDay(nd) : [];
    const t = new Date(Date.parse(L.synced) + 7 * 36e5).toISOString(), sync = `${t.slice(11, 16)} ngày ${vn(t.slice(0, 10)).slice(0, 5)}`;
    return `<div><h2>Trận hôm nay ${vn(st.date)}</h2><div class="dim">Lịch và kết quả thật từ Liquipedia, cập nhật mỗi đêm (lần gần nhất ${sync}). Dự đoán khóa khi trận bắt đầu, thưởng cộng sau khi có kết quả. Đoán sai không mất Coin.</div></div>
${ms.length ? ms.map(box).join('') : `<p class="panel mt dim">Hôm nay không có trận.</p>`}
${wait.length ? `<p class="dim mt">${wait.length} dự đoán ngày trước đang chờ kết quả.</p>` : ''}
${next.length ? `<h3 class="mt">Trận sắp tới ${vn(nd)}</h3>${next.map(box).join('')}` : ''}${past}
<div class="dim mt">Đến nay: ${st.stat.predCoin} Coin, đúng đội thắng ${st.stat.winHit}/${st.stat.winTry}, đúng tướng ${st.stat.heroHit}/${st.stat.heroTry}. Dự đoán MVP chưa mở vì dữ liệu chưa có MVP.</div>`;
  },
  album() {
    const base = Object.keys(st.owned).filter(k => !player(k.split('|')[0]).vip).length, has = v => v.id in st.album;
    return `<div class="panel"><h2>Nhà vô địch AIC 2026 ${DATA.vips.filter(has).length}/${DATA.vips.length}</h2><div class="dim">Tenacity thắng ANK Gaming 4-0 ở chung kết. Thẻ VIP hạng ${RANKS[Core.VIP_R]}, chỉ có trong Champion Pack.</div><div class="vipset">${DATA.vips.map(v => `<div class="${has(v) ? '' : 'miss'}">${card({ pid: v.id, r: Core.VIP_R, b: Core.lo(Core.VIP_R) + 5, u: 0 }, '', '', has(v) ? '' : 'Chưa có')}</div>`).join('')}</div></div><h2 class="mt">Album ${base}/${DATA.players.length * 8} thẻ</h2><p>Bán, phân rã hay tiến hóa thẻ không làm mất tiến độ. Đủ 5 tuyển thủ và Coach một CLB nhận ${st.cfg.achClub} Pack, đủ 9 người một vị trí nhận ${st.cfg.achLane} Pack.</p><div class="scroll"><div class="alb"><div class="dim">CLB</div>${SLOTS.map(l => `<div class="dim">${LV[l]}${st.ach[l] ? ' ✓' : ''}</div>`).join('')}${Object.entries(DATA.clubs).filter(([, k]) => !k.vip).map(([c, k]) => `<div><b>${k.name}</b>${st.ach[k.name] ? ' <span class="ok">✓</span>' : ''}</div>` + SLOTS.map(l => {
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
<div class="panel"><h3>Dòng Coin</h3><table>${Object.entries(st.flow).map(([k, v]) => `<tr><td>${k}<td class="n num ${v < 0 ? 'bad' : 'ok'}">${v > 0 ? '+' : ''}${v}</tr>`).join('')}<tr><td><b>Số dư</b><td class="n"><b>${st.coin}</b></tr></table><table style="margin:14px 0"><tr><td>Phí chợ %<td class="n">${inp('fee', st.cfg.fee)}<tr><td>Thưởng đúng đội<td class="n">${inp('reward.win', st.cfg.reward.win)}<tr><td>Thưởng đúng tỷ số<td class="n">${inp('reward.score', st.cfg.reward.score)}<tr><td>Thưởng mỗi tướng<td class="n">${inp('reward.hero', st.cfg.reward.hero)}</table><div class="row"><button data-a="gift">+1.000 Coin thử</button><button data-a="giftmat">+50 nguyên liệu mỗi hạng</button><button data-a="cfg0">Số gốc</button><button data-a="nextday">Sang ngày mới (thử)</button><button data-a="reset">Chơi lại từ đầu</button></div></div></div>
<details class="panel mt"><summary><b>Hạng sàn từng tuyển thủ</b> <span class="dim">(mặc định: 5 tuyển thủ đội thắng nhiều nhất bắt đầu từ B)</span></summary><div class="fls">${fls}</div></details>`;
  },
};
// Tóm tắt lệnh bán: số lượng × đơn giá, phí, Coin thực nhận (mỗi thẻ là một tin, nguyên liệu là một lô)
function sellSum(n, p) {
  n = Math.max(1, Math.floor(n) || 1); p = Math.max(0, Math.floor(p) || 0);
  if (!p) return '<span class="dim">Nhập đơn giá để xem số Coin thực nhận.</span>';
  const tot = n * p, got = U.sk === 'mat' ? Core.net(st, tot) : n * Core.net(st, p);
  return `<div><span>${n} × ${p}</span><b class="num">${tot} Coin</b></div><div><span>Phí chợ ${st.cfg.fee}%${U.sk === 'mat' ? '' : ', tính trên từng thẻ'}</span><b class="num bad">−${tot - got}</b></div><div class="tot"><span>Thực nhận nếu bán hết</span><b class="num ok">${got} Coin</b></div>`;
}
function render() {
  save();
  $('#coin').textContent = st.coin.toLocaleString('vi-VN') + ' Coin';
  $('#day').innerHTML = `${vn(st.date)}<br>${Core.today(st)[0]?.tour || 'Ngày ' + (st.day + 1)}`;
  $('#nav').innerHTML = Object.entries(TABS).map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-a="tab" data-v="${k}">${n}${k === 'pack' && packCount() ? `<b>${packCount()}</b>` : ''}</button>`).join('');
  $('#main').innerHTML = V[tab]();
}
function stackModal(k) {
  const x = stackOf(k); if (!x) return close();
  const c = pickOne(x), fr = x.cs.filter(c => Core.free(st, c)), p = player(x.pid), sq = x.cs.some(c => Core.inSquad(st, c));
  const n = Core.upCost(c), canUp = c.u < MAXU && st.mat[c.r] >= n;
  modal(`<div class="two">${card(c)}<div class="acts"><h2>${p.name}</h2><div class="split"><span>Hạng <b>${RANKS[c.r]}</b></span><span>OVR gốc <b>${c.b}</b></span><span>Mốc nâng <b>+${c.u}</b></span><span>OVR <b>${Core.ovr(c)}</b></span></div>
<div class="dim">${DATA.clubs[p.club].name}, ${LV[p.lane]}. Có ${x.cs.length} thẻ giống hệt, ${fr.length} thẻ rảnh.${Core.floorOf(st, p.id) ? ` Hạng sàn ${RANKS[Core.floorOf(st, p.id)]}.` : ''}${p.tbd ? ' Chưa có tên HLV mùa này.' : ''}${p.src ? ` Ảnh: ${esc(p.src)}.` : ''}</div>
<button data-a="use" data-v="${c.id}" ${sq ? 'disabled' : ''}>${sq ? 'Đang trong đội hình' : 'Đưa vào đội hình'}</button>
${c.u < MAXU ? `<button class="${canUp ? 'pri' : ''}" data-a="up" data-v="${c.id}" ${canUp ? '' : 'disabled'}>Nâng lên ${rankTag({ ...c, u: c.u + 1 })}, OVR ${Core.ovr(c) + 1}: tốn ${n} nguyên liệu ${RANKS[c.r]} (có ${st.mat[c.r]})</button>` : `<div class="ok">Đã nâng tối đa +${MAXU}</div>`}
${Core.isVip(c) ? `<div class="dim">Thẻ VIP nhà vô địch: nâng cấp được, không bán và không tiến hóa. Thẻ trùng có thể phân rã.</div><button data-a="dec" data-v="${k}" ${fr.length ? '' : 'disabled'}>Phân rã: +${Core.decompVal(c)} nguyên liệu ${RANKS[c.r]}</button><button data-a="lock" data-v="${k}">${x.cs.some(c => c.lock) ? 'Mở khóa' : 'Khóa chống phân rã nhầm'}</button>` : c.starter ? '<div class="dim">Thẻ tân thủ nâng cấp được nhưng không bán, phân rã hay tiến hóa được.</div>' : `${c.r < st.cfg.evoCap ? `<button data-a="evo" data-v="${c.id}" ${c.u < MAXU || !fr.length ? 'disabled' : ''}>Tiến hóa lên ${RANKS[c.r + 1]}${c.u < MAXU ? ` (cần +${MAXU})` : ''}</button>` : ''}
<div class="row"><button data-a="dec" data-v="${k}" ${fr.length ? '' : 'disabled'} style="flex:1">Phân rã: +${Core.decompVal(c)} nguyên liệu ${RANKS[c.r]}</button><button data-a="qs" data-v="${k}" ${fr.length ? '' : 'disabled'} style="flex:1">Quick Sell: +${st.cfg.quickSell[x.r]} Coin</button></div>
<button data-a="go" data-v="sell|card|${k}" ${fr.length ? '' : 'disabled'}>Bán trên chợ</button>
<button data-a="lock" data-v="${k}">${x.cs.some(c => c.lock) ? 'Mở khóa' : 'Khóa chống bán nhầm'}</button>`}<button data-a="close">Đóng</button></div></div>`);
}
// Tiến hóa: chọn 3 thẻ cùng hạng, đều +5, kèm xem trước kết quả
function evoModal() {
  const c0 = st.cards.find(c => c.id === evoSel[0]); if (!c0) return close();
  const cand = st.cards.filter(c => c.r === c0.r && c.u === MAXU && Core.free(st, c) && Core.isCoach(c) === Core.isCoach(c0) && !Core.isVip(c)).sort((a, b) => (b.pid === c0.pid) - (a.pid === c0.pid) || b.b - a.b);
  const e = evoSel.length === 3 ? Core.evoPreview(st, evoSel) : null;
  const pv = e && !e.err ? `<div class="panel ok-b"><b>Kết quả: thẻ ${RANKS[e.r]}+0, OVR gốc ${e.b}</b><div class="dim">${e.pids.length === 1 ? `Giữ nguyên ${player(e.pids[0]).name}.` : `Tuyển thủ quay đều trong ${e.pids.map(p => player(p).name).join(', ')} (mỗi người ${Math.round(100 / e.pids.length)}%).`} OVR gốc = trung bình ${e.cs.map(c => c.b).join(', ')} làm tròn xuống + ${st.cfg.evoBonus}.</div></div>` : `<div class="dim">${e ? e.err : `Chọn thêm ${3 - evoSel.length} thẻ ${RANKS[c0.r]}+${MAXU}. Ba thẻ trùng người thì giữ người đó, khác người thì quay ngẫu nhiên trong số họ.`}</div>`;
  modal(`<div class="row end"><h2>Tiến hóa ${RANKS[c0.r]} lên ${RANKS[c0.r + 1]}</h2><b>${evoSel.length}/3</b></div>${pv}
<div class="grid mt">${cand.map(c => card(c, `data-a="evopick" data-v="${c.id}"`, '', evoSel.includes(c.id) ? 'Đã chọn' : '')).join('')}</div>
${cand.length < 3 ? `<p class="bad">Mới có ${cand.length} thẻ ${RANKS[c0.r]}+${MAXU} rảnh. Cần 3 thẻ, mỗi thẻ tốn 15 nguyên liệu ${RANKS[c0.r]} để nâng lên +${MAXU}.</p>` : ''}
<div class="row"><button class="pri" data-a="evogo" ${e && !e.err ? '' : 'disabled'}>Tiến hóa</button><button data-a="close">Đóng</button></div>`);
}
const stage = s => s.replace('Group Stage - First Leg', 'Vòng bảng, lượt đi').replace('Group Stage - Second Leg', 'Vòng bảng, lượt về').replace('Swiss Stage', 'Vòng Thụy Sĩ').replace('Playoffs', 'Playoff');
const matchOf = k => { const d = k.slice(0, 10); return Core.onDay(d).find(m => m.key === k); };
function heroModal(id) {
  const p = st.pred[id] ||= {}; p.heroes ||= [];
  const m = matchOf(id); if (!m || Core.locked(m)) return close();
  modal(`<div class="row end"><h2>${m.a} gặp ${m.b}</h2><b id="hc">${p.heroes.length}/${st.cfg.maxHeroes} tướng</b></div><input id="hq" placeholder="Tìm tướng" style="width:100%"><div class="hs">${Object.entries(DATA.heroes).sort((a, b) => a[1].n.localeCompare(b[1].n, 'vi')).map(([h, x]) => `<button class="${p.heroes.includes(h) ? 'on' : ''}" data-a="hero" data-v="${id}|${h}" data-n="${esc(x.n.toLowerCase())}"><img src="img/heroes/${h}.webp" alt=""><span>${esc(x.n)}</span></button>`).join('')}</div><button class="pri" data-a="close" style="width:100%">Xong</button>`);
}
const reveal = c => modal(`<h2 style="text-align:center">Tiến hóa thành công</h2><div class="rev one"><div style="--i:0">${card(c, '', 'Mới')}</div></div><div class="row" style="justify-content:center"><button data-a="close">Đóng</button></div>`);
// Mở Pack: màn 3D ở open.js. Kết quả đã chốt lúc mở, lật chỉ là hiển thị.
const back = c => `<div class="card r${c.r}${player(c.pid).vip ? ' vip' : ''}"><svg class="cf" viewBox="0 0 1024 1536" aria-hidden="true"><use href="#cardrear"/></svg></div>`;
const about = c => {
  const p = player(c.pid), k = DATA.clubs[p.club], co = p.lane === 'COA', ovr = Core.ovr(c), rank = RANKS[c.r];
  return { ovr, rank, region: k.region, regionName: REG[k.region] || k.region, lane: co ? 'HLV' : LV[p.lane], laneIcon: co ? '' : `img/lanes/${LI[p.lane]}.png`, logo: k.logo, club: k.name,
    stats: co ? null : Core.stats(c, st.cfg).map((v, i) => [STN[i], v]), note: ['CỘNG VÀO OVR ĐỘI', '+' + f1(ovr * st.cfg.coachPct / 100)],
    title: p.vip ? [p.vip, p.fmvp ? 'FMVP' : 'VÔ ĐỊCH'] : null, say: `${p.name}, hạng ${rank}, OVR ${ovr}${c.isNew ? ', thẻ mới' : ''}` };
};
const again = type => { const own = st.packs[type] || 0, price = st.cfg.packs[type].price; return own ? `<button data-a="open" data-v="${type}">Mở tiếp (còn ${own})</button>` : type !== 'Event' && st.coin >= price ? `<button data-a="open" data-v="${type}">Mua thêm ${price} Coin</button>` : ''; };
const stageJs = () => import('./open.js');
function showPack(type, cs) {
  OP = cs;
  stageJs().then(m => m.play({ type, cs, title: `${type} Pack`, pack: packArt(type), back, info: about, card: (c, small) => card(c, '', !small && c.isNew ? 'Mới' : ''), rate: c => (player(c.pid).vip ? 1e3 : 0) + c.r * 100 + Core.ovr(c), done: () => `${again(type)}<button class="pri" data-a="cmp">So với đội hình</button>`, close: A.close }))
    .catch(e => { console.error(e); modal(`<h2>${type} Pack</h2><div class="rev">${cs.map((c, i) => `<div style="--i:${i}">${card(c, '', c.isNew ? 'Mới' : '')}</div>`).join('')}</div><div class="row opb">${again(type)}<button class="pri" data-a="cmp">So với đội hình</button></div>`); });
}
function cmpModal() {
  const t = Core.team(st);
  modal(`<div class="row end"><h2>So với đội hình</h2><span class="dim">OVR đội hiện tại <b>${f1(t.ovr)}</b></span></div><div class="cmpl"><div class="cmh dim"><span>Thẻ mới</span><span></span><span>Đang dùng</span></div>${OP.map(c => {
    const l = player(c.pid).lane, cur = curOf(l), live = st.cards.find(x => x.id === c.id), d = Core.ovr(c) - (cur ? Core.ovr(cur) : 0), on = cur && cur.id === c.id;
    const nt = l === 'COA' ? t.base + Core.ovr(c) * st.cfg.coachPct / 100 : t.ovr + (Core.ovr(c) - (cur ? Core.ovr(cur) : 0)) / 5;
    return `<div class="cmp"><div class="cw">${card(c)}</div><div class="cmid"><div class="dim">${LV[l]}</div><b class="dl ${on ? 'dim' : d > 0 ? 'ok' : d < 0 ? 'bad' : 'dim'}">${on ? 'Đang dùng' : `${d > 0 ? '+' : ''}${d} OVR`}</b>${on ? '' : `<div class="dim">Đội: ${f1(t.ovr)} → <b class="${nt > t.ovr ? 'ok' : nt < t.ovr ? 'bad' : ''}">${f1(nt)}</b></div><button class="${d > 0 ? 'pri' : ''}" data-a="use2" data-v="${c.id}" ${live ? '' : 'disabled'}>Đưa vào đội hình</button>`}</div><div class="cw">${cur && !on ? card(cur) : `<div class="empty sm">${on ? '' : 'Trống'}</div>`}</div></div>`;
  }).join('')}</div><div class="row" style="justify-content:center"><button data-a="close">Xong</button></div>`);
}
const A = {
  tab: v => { tab = v; close(); render(); scrollTo(0, 0); },
  u: v => { const [k, x] = v.split('|'); U[k] = x; if (k === 'sk' || k === 'sel' || k === 'sr') { U.sn = 1; U.sp = ''; } render(); },
  go: v => { const [mk, kind, x] = v.split('|'); tab = 'market'; U.mk = mk; if (mk === 'buy') { U.mb = kind; U.sr = x; } else { U.sk = kind; if (kind === 'mat') U.sr = x; else U.sel = x; U.sn = 1; U.sp = ''; } close(); render(); scrollTo(0, 0); },
  close: () => { close(); if ($('#op')) stageJs().then(m => m.close()); render(); },
  open: v => { const cs = Core.openPack(st, v, choice[v]); render(); showPack(v, cs); },
  cmp: () => { stageJs().then(m => m.close()); cmpModal(); },
  use2: v => { Core.setSquad(st, +v); render(); cmpModal(); toast('Đã vào đội hình'); },
  odds: n => { const P = st.cfg.packs[n]; modal(`<div class="row end"><h2>Tỷ lệ ${n} Pack</h2><button data-a="close">Đóng</button></div><div class="oddm"><div class="pkbig">${packArt(n)}</div><div><table><tr><th>Hạng<th class="n">Tỷ lệ mỗi thẻ<th class="n">OVR gốc</tr>${P.odds.map((o, i) => `<tr><td><span class="rd r${i}"></span><b>${RANKS[i]}</b><td class="n num">${o}%<td class="n num dim">${Core.lo(i)}–${Core.lo(i) + 5}</tr>`).join('')}</table><p class="dim mt" style="margin-top:12px">${P.vip ? '2 thẻ đầu' : '3 thẻ, mỗi thẻ'} quay hạng độc lập. ${P.vip ? `Thẻ thứ ba chắc chắn là 1 trong ${DATA.vips.length} tuyển thủ Tenacity bản VIP (chia đều), hạng ${RANKS[Core.VIP_R]}, OVR gốc ${Core.lo(Core.VIP_R)}–${Core.lo(Core.VIP_R) + 5}, SRY (FMVP) luôn ${Core.lo(Core.VIP_R) + 5}.` : n === 'Coach' ? 'Chỉ ra thẻ Coach.' : 'Tuyển thủ có hạng sàn cao hơn hạng quay ra thì không rút được.'} Giá ${P.price ? P.price + ' Coin' : 'không bán'}. Quick Sell kỳ vọng ${Core.packEV(st.cfg, n).toFixed(1)} Coin.</p></div></div>`); },
  slot: l => modal(`<div class="row end"><h2>Chọn ${LV[l]}</h2><button data-a="close">Đóng</button></div><div class="grid">${stacks().filter(x => player(x.pid).lane === l).map(x => card(pickOne(x), `data-a="use" data-v="${pickOne(x).id}"`, x.cs.some(c => Core.inSquad(st, c)) ? 'Đang dùng' : '')).join('') || (l === 'COA' ? '<p>Chưa có thẻ Coach. Mở Coach Pack ở tab Pack.</p>' : '')}</div>`),
  use: v => { Core.setSquad(st, +v); close(); render(); toast('Đã vào đội hình'); },
  stack: stackModal,
  up: v => { const c = Core.upgrade(st, +v); render(); stackModal(stacks().find(x => x.cs.includes(c)).k); toast(`Đã nâng lên ${rankTag(c)}, OVR ${Core.ovr(c)}`); },
  evo: v => { evoSel = [+v]; evoModal(); },
  evopick: v => { const id = +v, i = evoSel.indexOf(id); if (i > 0) evoSel.splice(i, 1); else if (i < 0 && evoSel.length < 3) evoSel.push(id); evoModal(); },
  evogo: () => { const c = Core.evolve(st, evoSel); evoSel = []; render(); reveal(c); },
  dec: k => { const n = Core.decompose(st, stackOf(k).cs.find(c => Core.free(st, c)).id); render(); stackModal(k); toast(`+${n} nguyên liệu`); },
  qs: k => { const g = Core.quickSell(st, stackOf(k).cs.find(c => Core.free(st, c)).id); render(); stackModal(k); toast(`+${g} Coin`); },
  lock: k => { const cs = stackOf(k).cs, on = !cs.some(c => c.lock); cs.forEach(c => c.lock = on); render(); stackModal(k); },
  shop: v => { const [r, n] = v.split('|').map(Number); Core.buyShop(st, r, n); render(); toast(`+${n} nguyên liệu ${RANKS[r]}`); },
  buy: v => { const c = Core.buy(st, +v); render(); toast(c.mat ? `Đã mua ${c.n} nguyên liệu ${RANKS[c.r]}` : `Đã mua ${player(c.pid).name} ${rankTag(c)}`); },
  unlist: v => { Core.unlist(st, +v); render(); toast('Đã hủy lệnh, món hàng về kho'); },
  win: v => { const [id, c] = v.split(/\|(?=[^|]+$)/), p = st.pred[id] ||= {}; if (Core.locked(matchOf(id))) return render(); if (p.win !== c) { p.win = c; delete p.lose; } render(); },
  lose: v => { const [id, n] = v.split(/\|(?=[^|]+$)/); if (!Core.locked(matchOf(id))) st.pred[id].lose = +n; render(); },
  heroes: heroModal,
  hero: (v, el) => {
    const [id, h] = v.split(/\|(?=[^|]+$)/), a = st.pred[id].heroes, i = a.indexOf(h);
    if (i >= 0) a.splice(i, 1); else if (a.length >= st.cfg.maxHeroes) return toast(`Tối đa ${st.cfg.maxHeroes} tướng`); else a.push(h);
    el.classList.toggle('on'); $('#hc').textContent = `${a.length}/${st.cfg.maxHeroes} tướng`; save();
  },
  nextday: () => { st.date = new Date(Date.parse(st.date) - 864e5).toISOString().slice(0, 10); newDay(); },
  gift: () => { st.coin += 1000; st.flow['Admin cấp'] = (st.flow['Admin cấp'] || 0) + 1000; render(); },
  giftmat: () => { st.mat = st.mat.map(n => n + 50); render(); },
  cfg0: () => { st.cfg = Core.clone(Core.CFG0); render(); },
  reset: () => modal('<h2>Chơi lại từ đầu?</h2><p>Toàn bộ thẻ, Coin, nguyên liệu và thông số đã sửa sẽ mất.</p><div class="row"><button class="pri" data-a="reset2">Chơi lại</button><button data-a="close">Giữ nguyên</button></div>'),
  reset2: () => { st = Core.newGame(); tab = 'squad'; close(); render(); },
};
const run = f => { try { f(); } catch (e) { toast(e.message); } };
addEventListener('click', e => { if (e.target.id === 'modal') return A.close(); const b = e.target.closest('[data-a]'); if (b && !b.disabled) run(() => A[b.dataset.a](b.dataset.v, b)); });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal').hidden) return A.close();
  const b = e.target.closest?.('[role=button][data-a]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); run(() => A[b.dataset.a](b.dataset.v, b)); }
});
addEventListener('submit', e => {
  e.preventDefault(); const f = e.target.dataset.form;
  run(() => {
    if (f === 'code') { const r = Core.redeem(st, $('#code').value); render(); toast('Nhận ' + r); return; }
    const n = +$('#s-n').value, p = +$('#s-p').value;
    if (U.sk === 'mat') { Core.listMat(st, +$('#s-r').value, n, p); }
    else {
      const fr = stackOf(U.sel).cs.filter(c => Core.free(st, c));
      if (!Number.isInteger(n) || n < 1 || n > fr.length) throw new Error(`Số lượng từ 1 đến ${fr.length}`);
      fr.slice(0, n).forEach(c => Core.list(st, c.id, p));
    }
    U.mk = 'mine'; U.sn = 1; U.sp = ''; render(); toast(`Đã đăng bán ${n} ${U.sk === 'mat' ? 'nguyên liệu' : 'thẻ'}`);
  });
});
addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f && $('#list')) { F[t.dataset.f] = t.value; $('#list').innerHTML = V[tab === 'market' ? 'marketList' : 'invList'](); }
  if (t.dataset.ch) choice[t.dataset.ch] = t.value;
  if (t.id === 'hq') document.querySelectorAll('.hs button').forEach(b => b.hidden = !b.dataset.n.includes(t.value.toLowerCase()));
  if (t.id === 's-k' || t.id === 's-r') return A.u((t.id === 's-k' ? 'sel|' : 'sr|') + t.value);
  if (t.id === 's-n' || t.id === 's-p') { U[t.id === 's-n' ? 'sn' : 'sp'] = t.value; $('#s-sum').innerHTML = sellSum(+$('#s-n').value, +$('#s-p').value); }
});
addEventListener('change', e => {
  const p = e.target.dataset.cfg; if (!p) return;
  const v = +e.target.value, ks = p.split('.'), l = ks.pop();
  if (v >= 0) ks.reduce((o, k) => o[k], st.cfg)[l] = /^(quickSell|fair|matFair|reward|shop|floor|evo)|price$/.test(p) ? Math.round(v) : v;
  render();
});
function newDay() {
  const g = Core.catchUp(st);
  if (g) { Core.log(st, `Ngày mới ${vn(st.date)}: nhận 1 Basic Pack điểm danh`); toast('Ngày mới: nhận 1 Basic Pack điểm danh'); }
  render();
}
function loadLive() {
  LIVE_ERR.e = '';
  fetch(SRC + 'data/esports.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))).then(j => {
    Core.setLive(j);
    const out = Core.settleAll(st), n = out.reduce((a, x) => a + x.o.total, 0);
    if (out.length) toast(`Có kết quả ${out.length} trận: nhận ${n} Coin từ dự đoán`);
    render();
  }).catch(e => { LIVE_ERR.e = e.message; render(); });
}
A.reload = loadLive;
if (new URLSearchParams(location.search).has('fx')) globalThis.showPack = showPack; // ?fx: soi màn mở thẻ với thẻ tự chọn
addEventListener('load', () => (globalThis.requestIdleCallback || setTimeout)(() => stageJs().then(m => m.build()).catch(() => {}))); // dựng sẵn màn mở thẻ
newDay();
loadLive();
// Để mở qua nửa đêm vẫn sang ngày mới
setInterval(() => { if (Core.vnDate() !== st.date) newDay(); }, 60e3);
}