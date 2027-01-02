// Giao diện. Luật nằm ở core.js, dữ liệu ở data.js (sinh từ tools/build.py).
{
const { RANKS, LANES, MAXU, player } = Core, KEY = 'atg-esports-card-v1', $ = s => document.querySelector(s);
const STN = ['DMG', 'TNK', 'FRM', 'CTR', 'SHT', 'HPL'], STV = ['Sát thương', 'Chống chịu', 'Farming', 'Kiểm soát', 'Chỉ huy', 'Bể tướng'];
const LV = { DSL: 'Đường Tà Thần', JGL: 'Rừng', MID: 'Đường Giữa', ADL: 'Xạ Thủ', SUP: 'Trợ Thủ', COA: 'Huấn luyện viên' }, LI = { DSL: 'dsl', JGL: 'rung', MID: 'mid', ADL: 'ad', SUP: 'sp' };
const SLOTS = [...LANES, 'COA'];
// CLOUD: bản chính thức, tiến trình nằm ở máy chủ. Còn lại (máy phát triển) chơi thử bằng localStorage
const CLOUD = location.hostname.endsWith('.pages.dev') || location.port === '8788', HOME = 'https://atg-esports-card.pages.dev/';
if (location.hostname.endsWith('.github.io')) { location.replace(HOME); document.body.innerHTML = `<p style="padding:32px;text-align:center">Game đã chuyển sang <a href="${HOME}" target="_blank">${HOME}</a></p>`; throw new Error('Đã chuyển địa chỉ'); }
const TABS = { squad: 'Đội hình', pack: 'Pack', inv: 'Kho thẻ', forge: 'Nâng cấp', market: 'Chợ', pve: 'Thi đấu', pred: 'Dự đoán' };
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  squad: ic('<path d="M12 2.5l8 3v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10v-6z"/><path d="M12 7.5l3.5 4.5-3.5 4.5L8.5 12z"/>'),
  pack: ic('<path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.800V7.3z"/><path d="M3.5 7.3L12 12l8.5-4.7M12 12v9.5"/>'),
  inv: ic('<rect x="8" y="3" width="12" height="16" rx="1.5"/><path d="M8 6H5.5A1.5 1.5 0 0 0 4 7.5v12A1.5 1.5 0 0 0 5.5 21H14M14 8l2.5 3-2.5 3-2.5-3z"/>'),
  forge: ic('<path d="M5 12l7-7 7 7M5 18l7-7 7 7"/>'),
  market: ic('<path d="M4 9.5V20h16V9.5M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM9.5 20v-5h5v5"/>'),
  pred: ic('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>'),
  pve: ic('<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3.5v1.500A3.500 3.500 0 0 0 7 10M17 5h3.500v1.500A3.500 3.500 0 0 1 17 10M12 14v4M8 21h8M9.500 18h5"/>'),
  me: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.500 3.700-7 8-7s7.400 2.500 8 7"/>'),
  snd: ic('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
  cog: ic('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>'),
  x: ic('<path d="M5 5l14 14M19 5L5 19"/>'),
};
const COIN = '<i class="cn" aria-hidden="true"></i>';
// Màu ánh sau từng túi Pack trong cửa hàng
const GLOW = { Legend: '#b88a2a', Region: '#c23a86', Champion: '#1f8a5c', Basic: '#5b5238', Premium: '#3f6fe0', Position: '#a8602a', Event: '#c99a1e', Elite: '#7a3fe0', Coach: '#2a8fa8', Gacha: '#c2477a' };
const SEA = DATA.seasons, NOW = 'W26', ssOf = p => p.ss || NOW; // bộ của thẻ: mùa AOG hoặc khu vực RPL, GCS; thẻ AOG mùa hiện tại không ghi ss
// Chữ trên thẻ từng bộ: góc trái, dòng chân, hoa văn nền
const SET = { W26: ['ĐÔNG 2026', 'AOG Winter 2026', 'winter'], RPL: ['RPL 2026', 'RPL Winter 2026', 'winter'], GCS: ['GCS 2026', 'GCS Summer 2026', 'summer'], S26: ['XUÂN 2026', 'AOG Spring 2026', 'spring'], W25: ['ĐÔNG 2025', 'AOG Winter 2025', 'winter'], S25: ['XUÂN 2025', 'AOG Spring 2025', 'spring'] };
const PK = { Legend: 'Chỉ ra B, A, S. Thẻ S luôn là một trong 6 Legends', Region: 'Chọn một khu vực: AOG, RPL hoặc GCS', Champion: 'Chỉ ra B, A, S. Thẻ S có 50% là bản vô địch AIC 2026', Basic: 'Tuyển thủ và Coach AOG, RPL, GCS', Premium: 'Ba khu vực, tăng tỷ lệ thẻ cấp cao', Position: 'Ba khu vực, theo vị trí bạn chọn', Event: 'Chỉ nhận từ sự kiện', Coach: 'Ba khu vực, chỉ ra Coach. Chỉ có trong quà, không bán', Elite: 'Ba khu vực, không ra hạng D' };
let OP = null; // các thẻ của Pack vừa mở
const U = { iv: 'card', mk: 'buy', mb: 'card', sk: 'card', pv: 'day', fg: 'up', fs: '', sel: '', sr: '0', sn: 1, sp: '', al: NOW, as: 'atk', mg: 'flip', bet: 5, lot: '', tp: 'asset', fd: 'open', af: 0, ak: '' }; // tab con, form bán; Đấu trường: bộ đội đang xếp, hạng đang xem kèo, mã kèo đang hiện
let st, tab = 'squad', F = { q: '', ss: '', club: '', lane: '', r: '', miss: false, sort: 'rank', order: 'rank' }, choice = { Position: 'JGL', Region: NOW }, evoSel = [];
const isOpen = (s, x = st) => s === NOW || x.cfg.seasons.includes(s), openSea = () => Object.fromEntries(Object.entries(SEA).filter(([s]) => isOpen(s)));
function load(raw) { // đọc save và đưa về bản mới nhất
  let s; try { s = JSON.parse(raw); } catch {}
  if (!s || s.v < 2) return Core.newGame();
  if (s.v === 2) { s.v = 3; s.date = Core.vnDate(); s.pred = {}; s.results = {}; delete s.over; } // bản cũ diễn lại AOG Winter: bỏ dự đoán cũ, giữ thẻ
  return Core.tidy(s);
}
let saved = CLOUD ? null : localStorage.getItem(KEY); // bản lưu mới nhất mà tab này biết
st = load(saved);
// Trang Admin chỉ hiện trên máy đã mở link #admin=<khóa>. Ở đây chỉ có mã băm nên đọc mã nguồn không ra khóa.
// Chỉ có ở bản chơi thử trên máy: bản chính thức do máy chủ giữ số, sửa ở đây không có tác dụng.
const AKEY = 'atg-esports-card-admin', AHASH = ['b836e536ea29fd8fb08a2af128a30badd54d9100a4e8cfaa6085b8e81423092d', 'abd4e5541089e4c99448598c76ccd888074be7cadb01d3a0a0c7d918aff7df47']; // mỗi khóa một mã băm, muốn khóa link nào thì xóa mã đó
let admin = !CLOUD && location.hostname === 'localhost';
async function checkAdmin() {
  if (CLOUD) return;
  const m = location.hash.match(/^#admin=(.+)$/);
  if (m) { localStorage.setItem(AKEY, m[1]); history.replaceState(null, '', location.pathname + location.search); }
  const k = localStorage.getItem(AKEY);
  if (k) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k)); admin ||= AHASH.includes([...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('')); if (!admin) localStorage.removeItem(AKEY); }
  sync(); if (!admin) st.cfg = Core.clone(Core.CFG0); // máy thường luôn chạy bộ số gốc, kể cả save từng sửa trong Admin
  render();
  if (m) toast(admin ? 'Đã bật Admin trên máy này' : 'Đã tắt Admin trên máy này');
}
// Lịch và kết quả thật: repo ATG sync từ Liquipedia mỗi đêm 23:30 giờ VN
const SRC = 'https://atg-tools.pages.dev/', LIVE_ERR = { e: '' };
const save = () => { if (CLOUD) return; const now = JSON.stringify(st); if (now === saved) return; saved = now; try { localStorage.setItem(KEY, saved); } catch { toast('Trình duyệt đang chặn lưu dữ liệu, tải lại trang sẽ mất tiến trình', 1); } };
// Mở nhiều tab: tab khác vừa lưu thì lấy bản đó trước khi làm tiếp. Không có bước này thì tab cũ ghi đè save cũ, Coin đã mở Pack quay lại
function sync() {
  if (CLOUD) return false;
  const raw = localStorage.getItem(KEY);
  if (!raw || raw === saved) return false;
  saved = raw; st = load(raw); return true;
}
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const vn = d => d.split('-').reverse().join('/');
const pct = n => n.toLocaleString('vi-VN') + '%';
const f1 = n => n.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
// Lucian #435: thông báo xếp chồng, tối đa 3. bad = báo lỗi hoặc nhắc, hiện dấu chấm than thay dấu tích
function toast(m, bad) {
  const box = $('#toast'), el = document.createElement('div'), off = t => { t.classList.add('gone'); lay(); setTimeout(() => t.remove(), 400); };
  const lay = () => [...box.querySelectorAll('.u435-t:not(.gone)')].reverse().forEach((t, i) => { t.style.cssText = `--y:${-i * 11}px;--s:${1 - i * .055};--o:${i < 3 ? 1 : 0};z-index:${20 - i}`; t.classList.toggle('is-back', i > 0); });
  el.className = 'u435-t gone' + (bad ? ' bad' : '');
  el.innerHTML = `<span class="u435-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${bad ? 'M12 5v8M12 18v.5' : 'm6 12.5 4 4 8-9'}"/></svg></span><b></b><span class="u435-pb" aria-hidden="true"><i></i></span>`;
  el.children[1].textContent = m; box.append(el); void el.offsetWidth;
  el.classList.remove('gone'); el.classList.add('is-in'); lay(); setTimeout(off, 3200, el);
}
// Lucian #039: viền chọn trượt từ chỗ cũ sang chỗ mới. Trang vẽ lại bằng innerHTML nên phải nhớ chỗ cũ theo khóa
const SL = {};
function slide(box, key) {
  const on = box.querySelector('.on'); if (!on) { delete SL[key]; return; }
  const p = document.createElement('i'), to = [on.offsetLeft, on.offsetWidth], put = ([x, w]) => { p.style.setProperty('--x', x + 'px'); p.style.setProperty('--w', w + 'px'); };
  p.className = 'u039-pill'; p.style.transition = 'none'; put(SL[key] || to); box.prepend(p); void p.offsetWidth; p.style.transition = ''; put(SL[key] = to);
}
const slides = () => { document.querySelectorAll('.u039-pill').forEach(p => p.remove()); slide($('#nav'), 'nav'); document.querySelectorAll('#main .seg').forEach(s => slide(s, s.firstElementChild.dataset.v.split('|')[0])); };
addEventListener('resize', slides); document.fonts.ready.then(slides);
addEventListener('keydown', e => { // mũi tên trái, phải đổi mục trong thanh chọn
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], b = d && e.target.closest?.('.seg button'); if (!b) return;
  const a = [...b.parentNode.querySelectorAll('button')], n = a[(a.indexOf(b) + d + a.length) % a.length]; e.preventDefault(); n.focus(); n.click();
});
// Lucian #098: từng chữ số lăn tới số mới
function roll(box, n) {
  const s = n.toLocaleString('vi-VN'), shape = s.replace(/\d/g, '0');
  if (box.dataset.shape !== shape) {
    box.dataset.shape = shape;
    box.innerHTML = COIN + '<span class="u098-num" role="img">' + [...s].map((c, i) => c === '.' ? '<span>.</span>' : `<span class="u098-col" style="--d:0;--i:${i}">${[...'0123456789'].map(d => `<span>${d}</span>`).join('')}</span>`).join('') + '</span>';
    void box.offsetWidth;
  }
  box.lastChild.setAttribute('aria-label', s + ' Coin');
  const d = s.replace(/\D/g, ''); box.querySelectorAll('.u098-col').forEach((c, i) => c.style.setProperty('--d', d[i]));
}
// Vẽ lại bằng innerHTML làm mất focus bàn phím, nên nhớ phần tử theo id hoặc hành động rồi trả lại
const keyOf = e => e?.id ? '#' + CSS.escape(e.id) : e?.dataset?.a ? `[data-a="${e.dataset.a}"]${e.dataset.v ? `[data-v="${CSS.escape(e.dataset.v)}"]` : ''}` : '';
const focus = e => e?.focus({ preventScroll: true });
let opener = '';
const modal = h => {
  const M = $('#modal'), k = keyOf(document.activeElement), fresh = M.hidden;
  if (fresh) opener = k;
  M.innerHTML = `<div class="box" role="dialog" aria-modal="true" tabindex="-1"><button class="x" data-a="close" aria-label="Đóng">${IC.x}</button>${h}</div>`; watch();
  M.hidden = false; document.documentElement.classList.add('lock');
  const t = M.querySelector('h2'); if (t) { t.id = 'mt'; M.firstChild.setAttribute('aria-labelledby', 'mt'); }
  focus(!fresh && k && M.querySelector(k + ':not(:disabled)') || M.firstChild);
};
const close = () => {
  if ($('#modal').hidden) return;
  $('#modal').hidden = true; $('#modal').innerHTML = ''; document.documentElement.classList.remove('lock');
  const k = opener; opener = ''; queueMicrotask(() => { if (k && $('#modal').hidden) focus($(k)); });
};

const logo = (c, cls = 'tl') => { const t = Core.live().teams[c]; return t?.logo ? `<img class="${cls}" src="${SRC + t.logo}" alt="">` : DATA.clubs[c]?.logo ? `<img class="${cls}" src="${DATA.clubs[c].logo}" alt="">` : ''; };
const him = (h, c = '') => `<img class="${c}" src="img/heroes/${h}.webp" alt="${esc(DATA.heroes[h].n)}" title="${esc(DATA.heroes[h].n)}">`;
const REG = { VN: 'Việt Nam', TH: 'Thái Lan', TW: 'Đài Loan' };
// Tên mùa trên thẻ, class màu theo mùa và người giữ thẻ ở các mùa khác
const ssTag = p => p.leg ? 'LEGEND' : p.vip ? p.vip : SET[ssOf(p)][0], ssCls = p => p.leg || p.vip ? '' : ' s-' + ssOf(p), ssArt = p => SET[ssOf(p)][2];
const life = p => [...DATA.past, ...DATA.players].filter(x => p.who && x.who === p.who && (x.lane === 'COA') === (p.lane === 'COA')).sort((a, b) => ORD.indexOf(ssOf(a)) - ORD.indexOf(ssOf(b))), ORD = Object.keys(SEA).reverse();
const ICO = [
  '<path d="M4 3c3 7 7.5 11 13.5 15M20 3c-3 7-7.5 11-13.5 15M15 15.5l3.5-3.5M9 15.5L5.5 12"/><circle cx="19" cy="19.5" r="1.8"/><circle cx="5" cy="19.5" r="1.8"/>',
  '<path d="M12 2.5l8 3v6.2c0 4.8-3.4 8.6-8 10.3-4.6-1.7-8-5.5-8-10.3V5.5z"/><path class="f" d="M12 2.5V12H4V5.5zM12 12h8c0 4.8-3.4 8.6-8 10.3z"/>',
  '<ellipse cx="7" cy="6" rx="4" ry="1.6"/><path d="M3 6v12c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6V6M3 10c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6M3 14c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6"/><ellipse cx="17" cy="10" rx="4" ry="1.6"/><path d="M13 10v8c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6v-8M13 14c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6"/>',
  '<circle cx="12" cy="12" r="7.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle class="f" cx="12" cy="12" r="1.3"/>',
  '<path class="f" d="M5 2.5h1.6v9H5zM6.6 3.5H20l-3.2 3 3.2 3H6.6z"/><path d="M4 21.5v-5M8.5 21.5v-5M13 21.5v-5M17.5 21.5v-5"/><circle class="f" cx="4" cy="14.5" r="1.2"/><circle class="f" cx="8.5" cy="14.5" r="1.2"/><circle class="f" cx="13" cy="14.5" r="1.2"/><circle class="f" cx="17.5" cy="14.5" r="1.2"/>',
  '<path class="f" d="M11.2 6.2C8.8 4.7 5.6 4.2 2 4.7v14.4c3.6-.4 6.8.1 9.2 1.6zM12.8 6.2c2.4-1.5 5.6-2 9.2-1.5v14.4c-3.6-.4-6.8.1-9.2 1.6z"/>',
];
const WHO = k => `<svg class="who" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M50 4c10 0 15 7 15 17S59 40 50 40 35 31 35 21 40 4 50 4" fill="#16131d"/><path d="M33 24C32 8 40 1 50 1s18 7 17 23" fill="none" stroke="#16131d" stroke-width="4"/><rect x="29" y="17" width="8" height="15" rx="4" fill="${k.color}" stroke="#16131d" stroke-width="2"/><rect x="63" y="17" width="8" height="15" rx="4" fill="${k.color}" stroke="#16131d" stroke-width="2"/><path d="M43 35h14v10H43z" fill="#16131d"/><path d="M38 42l12 8 12-8 22 8c7 3 9 10 10 18l3 32H3l3-32c1-8 3-15 10-18z" fill="#f1efe8"/><path d="M38 42l-22 8C9 53 7 60 6 68l-3 32h20l1-50zM62 42l22 8c7 3 9 10 10 18l3 32H77l-1-50z" fill="${k.color}"/><path d="M62 42l22 8c7 3 9 10 10 18l3 32H77l-1-50z" fill="#0003"/>${k.logo ? `<image href="${k.logo}" x="42" y="54" width="16" height="16"/>` : ''}</svg>`;
// Lưới nhiều thẻ: chỉ dựng thẻ ở gần khung nhìn, ô ở xa để trống giữ chỗ (.cell). Kho vài trăm thẻ vẫn nhẹ như vài chục thẻ
const CELLS = new Map(), FULL = new Set(); let gridNo = 0;
const watcher = new IntersectionObserver(es => { for (const { target: e, isIntersecting: near } of es) {
  const g = CELLS.get(+e.dataset.g), i = +e.dataset.i; if (!g) continue;
  if (near) { FULL.add(i); if (!e.firstChild) e.innerHTML = g(i); } else if (e.firstChild && !e.contains(document.activeElement)) { FULL.delete(i); e.textContent = ''; }
} }, { rootMargin: '500px 0px', scrollMargin: '500px 0px' });
// now: số ô đầu dựng ngay, các ô sau đợi cuộn tới gần. keep: vẽ lại danh sách ở trang thì dựng ngay các ô đang hiện, không chớp; hộp thoại luôn bắt đầu từ đầu
const cells = (xs, html, keep, now = 18) => { const g = ++gridNo; CELLS.set(g, i => html(xs[i])); return xs.map((x, i) => `<div class="cell" data-g="${g}" data-i="${i}">${keep && FULL.size ? FULL.has(i) ? html(x) : '' : i < now ? html(x) : ''}</div>`).join(''); };
const watch = () => { watcher.disconnect(); const live = new Set(); document.querySelectorAll('.cell').forEach(e => { live.add(+e.dataset.g); watcher.observe(e); }); for (const g of CELLS.keys()) if (!live.has(g)) CELLS.delete(g); };
// Bố cục theo mẫu thẻ NUNU: khung SVG (frame.js) + chữ đặt theo % của ảnh mẫu 1024×1536
const rankTag = c => RANKS[c.r] + (c.u ? ` (+${c.u})` : ''); // có ngoặc để S+ không thành "S++1"
// lite: thẻ nhỏ, dùng khung vẽ sẵn, ảnh 320 px và biểu tượng dạng ảnh
const ICON = ICO.map(d => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d.replace(/class="f"/g, 'fill="#fff" stroke="none"')}</svg>`));
function card(c, act = '', tag = '', tagl = '', lite = !!act) {
  const p = player(c.pid), k = DATA.clubs[p.club], T = act ? 'button' : 'div', co = p.lane === 'COA', s = Core.stats(c, st.cfg);
  const ph2 = p.photo2 ? `<img src="img/players/${p.id}-2.webp" alt="">` : k.logo ? `<img class="lo" src="${k.logo}" alt="">` : '';
  const body = `<span class="sts">${s.map((v, i) => `<span>${lite ? `<img src="${ICON[i]}" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[i]}</svg>`}<em>${STV[i]}</em><em class="c">${STN[i]}</em><b>${v}</b></span>`).join('')}</span>`;
  const top = p.vip || p.leg, art = p.leg ? 'legback' : p.vip ? 'vipback' : ssArt(p);
  const cls = `r${c.r}${p.leg ? ' leg' : p.vip ? ' vip' : ''}`, cf = ids => lite ? `<img class="cf" src="img/plate/${cls.replace(' ', '')}-${ids.replace(/ /g, '-')}.webp" alt="">` : `<svg class="cf" viewBox="0 0 1024 1536" aria-hidden="true">${ids.split(' ').map(i => `<use href="#${i}"/>`).join('')}</svg>`;
  return `<${T} class="card ${cls}${ssCls(p)}${lite ? ' lite' : ''}" ${act}>${cf('cardback ' + art)}
<span class="ph"><span class="ph2">${ph2}</span>${p.photo ? `<img class="pp${p.photo > 1 ? ' bust' : ''}" ${lite ? 'decoding="async"' : ''} src="img/players/${lite ? 's/' : ''}${p.id}.webp" alt="${p.name}">` : WHO(k)}</span>
${cf('cardfront' + (top ? ' vipfront' : ''))}
<span class="yr">${ssTag(p)}</span><span class="ov">${Core.ovr(c)}</span><span class="ovl">OVR</span><span class="rk">${RANKS[c.r]}</span>${c.u ? `<span class="up" title="Mốc nâng">+${c.u}</span>` : ''}${c.g ? '<span class="gft" title="Thẻ quà, khóa giao dịch">QUÀ</span>' : ''}
<span class="l1"><b>${LV[p.lane]}</b><i>${co ? 'HLV' : p.lane}</i></span><span class="l2">${co ? '' : `<img src="img/lanes/${LI[p.lane]}.png" alt="">`}<b>${REG[k.region] || k.region}</b><i>${k.region}</i></span>
<span class="cb" style="--n:${k.name.length}">${k.name}</span><span class="nm" style="--l:${p.name.length}">${p.name}</span>
${body}
${top ? `<span class="vbd ${p.ttl ? 't' : p.fmvp || p.leg ? 'f' : ''}"><small>${p.ttl ? p.ttl[0] : p.leg ? 'Vô địch' : p.vip}</small><b>${p.ttl ? p.ttl[1] : p.leg ? p.cup + ' CÚP' : p.fmvp ? 'FMVP' : 'VÔ ĐỊCH'}</b></span><span class="foil"></span>` : ''}<span class="fl">${p.leg ? 'ATG Legends' : p.vip ? p.vip + ' Champions' : SET[ssOf(p)][1]}</span><span class="fr2">${p.src ? 'Ảnh: ' + esc(p.src) : 'ATG · AoV Tactics &amp; Guides'}</span>${tag ? `<span class="tag">${tag}</span>` : ''}${tagl ? `<span class="tag l">${tagl}</span>` : ''}</${T}>`;
}
const legNames = DATA.legends.map(p => p.name).join(', '), LEGFAN = ['LEG-bang', 'LEG-xb', 'LEG-maris']; // LEGFAN: ba thẻ bày ở cửa hàng và màn đăng nhập
const vipCard = (v, tag = '') => card({ pid: v.id, r: Core.vipRank(v), b: Core.vipBase(v) ?? Core.lo(Core.VIP_R) + 5, u: 0 }, '', '', tag, true);
const opts = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === String(v) ? 'selected' : ''}>${n}</option>`).join('');
const clubO = () => { const on = new Set([...DATA.players, ...DATA.past.filter(p => isOpen(p.ss))].map(p => p.club)); return Object.fromEntries(Object.entries(DATA.clubs).filter(([k]) => on.has(k)).map(([k, c]) => [k, c.name])); }; // chỉ đội có người ở bộ thẻ đang mở, không hiện đội đã giải thể
const rankO = Object.fromEntries(RANKS.map((r, i) => [i, r]));
// Điện thoại: chỉ hiện ô tìm và nút Lọc, bấm nút mới mở các ô chọn
const fBtn = () => { const n = ['ss', 'club', 'lane', 'r'].filter(k => F[k]).length; return `Lọc${n ? ` (${n})` : ''}`; };
const filters = sort => `<div class="flt${U.fo ? ' open' : ''}"><input id="f-q" data-f="q" type="search" placeholder="Tên tuyển thủ" aria-label="Tên tuyển thủ" value="${esc(F.q)}"><button class="fbtn" data-a="fopen" aria-expanded="${!!U.fo}">${fBtn()}</button><select id="f-ss" data-f="ss" aria-label="Bộ thẻ">${opts({ '': 'Mọi bộ thẻ', ...openSea(), ...(sort ? {} : { vip: 'Vô địch AIC', leg: 'Legends' }) }, F.ss)}</select><select id="f-club" data-f="club" aria-label="CLB">${opts({ '': 'Mọi CLB', ...clubO() }, F.club)}</select><select id="f-lane" data-f="lane" aria-label="Vị trí">${opts({ '': 'Mọi vị trí', ...LV }, F.lane)}</select><select id="f-r" data-f="r" aria-label="Hạng"><option value="">Mọi hạng</option>${opts(rankO, F.r)}</select>${sort ? `<select id="f-sort" data-f="sort" aria-label="Sắp xếp">${opts({ rank: 'Bậc cao trước', high: 'Giá cao trước', price: 'Giá thấp trước', new: 'Mới niêm yết' }, F.sort)}</select>` : `<select id="f-order" data-f="order" aria-label="Sắp xếp">${opts({ rank: tab === 'forge' && U.fg === 'dec' ? 'Hạng thấp trước' : 'Hạng cao trước', ovr: 'OVR cao trước', name: 'Cùng người cạnh nhau', new: 'Mới nhận trước' }, F.order)}</select>`}</div>`;
const none = () => `<div class="none"><p>Không có thẻ nào khớp bộ lọc.</p><button class="mt" data-a="clear">Xóa bộ lọc</button></div>`;
const bare = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const match = x => { const p = player(x.pid); return (!F.q || bare(p.name).includes(bare(F.q))) && (!F.ss || (p.leg ? 'leg' : p.vip ? 'vip' : ssOf(p)) === F.ss) && (!F.club || p.club === F.club) && (!F.lane || p.lane === F.lane) && (F.r === '' || x.r === +F.r); };
// Tin của người chơi khác (MK) và bảng xếp hạng (AR), máy chủ đưa. Bản thử trên máy không có người khác nên để trống
const MK = { list: [], book: [], aucs: [], hist: [], at: 0 }, AR = { rank: null, total: 0, foes: [], at: 0 }, TOP = { asset: [], arena: [], n: {}, mine: {}, at: 0 };
async function pull(o, url, show) { // đang tải thì thôi, lỗi mạng thì giữ dữ liệu cũ
  if (!CLOUD || !AC.ready || o.busy) return; o.busy = 1;
  try { Object.assign(o, await ask(url)); } catch (e) { toast(e.message, 1); } finally { o.busy = 0; o.at = Date.now(); } // lỗi cũng tính là vừa tải, nếu không thì vẽ lại sẽ gọi tiếp không dừng
  show();
}
// Thẻ hiếm chưa tới giờ mua: chữ báo giờ mở bán
const soon = m => m.opens * 1000 > Date.now() + AC.skew ? 'Mở bán ' + new Date(m.opens * 1000 + 7 * 36e5).toISOString().slice(11, 16) : '';
const left = (end, full) => { const m = Math.max(0, Math.round((end * 1000 - Date.now() - AC.skew) / 6e4)); return m < 1 ? 'Sắp kết thúc' : m < 60 ? `Còn ${m} phút` : `Còn ${Math.floor(m / 60)} giờ${full && m % 60 ? ` ${m % 60} phút` : ''}`; };
const vnN = n => n.toLocaleString('vi-VN');
const rate = x => x.play ? `Thắng ${Math.round(x.win / x.play * 100)}%` : 'Chưa đấu';
const inArena = () => tab === 'pve' && U.pv === 'arena', inTop = () => tab === 'pve' && U.pv === 'top', idle = () => $('#modal').hidden && !['INPUT', 'SELECT'].includes(document.activeElement?.tagName);
const loadMarket = () => pull(MK, '/api/market', () => { if (tab === 'market' && idle()) render(); });
const loadArena = at => pull(AR, '/api/arena' + (at ? '?at=' + at : ''), () => { Core.arena(st).rank = AR.rank; if (inArena() && idle()) render(); });
// Mỗi lượt gọi máy chủ đều tính vào hạn mức miễn phí 100.000 lượt/ngày: chỉ tự cập nhật khi đang xem và còn thao tác trong 2 phút qua
let touched = Date.now(); for (const t of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(t, () => { touched = Date.now(); }, { passive: true });
const FR = { pairs: [], again: [], at: 0 }, loadFraud = () => pull(FR, '/api/fraud', () => { if (tab === 'fraud') render(); }); // chỉ quản trị viên
const loadTop = () => pull(TOP, '/api/top', () => { if (inTop()) render(); });
const fresh = () => { if (document.hidden || Date.now() - touched > 12e4) return; if (tab === 'market' && Date.now() - MK.at > 30e3) loadMarket(); if (inArena() && Date.now() - AR.at > 12e4) loadArena(U.af); if (inTop() && Date.now() - TOP.at > 12e4) loadTop(); if (tab === 'fraud' && Date.now() - FR.at > 12e4) loadFraud(); };
const arenaLeft = () => Core.arenaMiss(st).length || AR.at && !AR.foes.length ? 0 : Core.prizeLeft(st), no = n => '#' + n.toLocaleString('vi-VN');
const pveCount = () => { const q = Core.daily(st); return arenaLeft() + q.rounds.filter(r => Core.canSend(st, r)).length + Object.keys(st.cfg.quest).filter(k => q[k] && !q.paid[k]).length; }; // việc làm được ngay hôm nay
const packsOf = n => (st.packs[n] || 0) + (st.gpacks[n] || 0), packCount = () => Object.keys(st.cfg.packs).reduce((a, n) => a + packsOf(n), 0);
// Thẻ trong kho (trừ thẻ đang rao), hạng cao trước. Thẻ nào cũng có chỉ số phụ riêng nên không gom chồng
const stock = () => st.cards.filter(c => !Core.listed(st, c)).sort((a, b) => b.r - a.r || Core.ovr(b) - Core.ovr(a));
// Người chưa có thẻ nào trong kho; chọn hạng thì là người chưa có thẻ hạng đó
const lacking = r => {
  const own = new Set(st.cards.flatMap(c => [c.pid, c.pid + '|' + c.r]));
  return [...DATA.players, ...DATA.past.filter(p => isOpen(p.ss)), ...DATA.vips, ...DATA.legends].map(p => { const R = p.vip || p.leg ? Core.VIP_R : +r; return { id: 0, pid: p.id, r: R, b: Core.vipBase(p) ?? Core.lo(R), u: 0 }; }).filter(c => !own.has(r === '' ? c.pid : c.pid + '|' + c.r));
};
const cardOf = id => st.cards.find(c => c.id === +id);
const inField = c => !c.lock && !Core.inSquad(st, c) && Core.enrolled(st, c); // thẻ đấu trường và thẻ quà hiện ở danh sách bán nhưng không chọn được
const noSale = c => inField(c) ? 'Đấu trường' : Core.free(st, c) && c.g ? 'Quà' : '';
const sellable = () => stock().filter(c => Core.free(st, c) && !c.g);
// Mốc cao nhất nâng được với số nguyên liệu đang có
const canUpTo = c => { let u = c.u, m = Core.matFor(st, c); while (u < MAXU && m >= u + 1) m -= ++u; return u; };
let decSel = []; // mã các thẻ đang chọn để phân rã
const decCards = () => decSel.map(cardOf).filter(c => c && Core.free(st, c));
const craftBtns = r => { const k = st.cfg.craft[r], n = Math.max(Math.floor(st.mat[r] / k), Math.floor(st.gmat[r] / k)) || +(st.mat[r] + st.gmat[r] >= k); return `<div class="mb"><button data-a="craft" data-v="${r}|1" ${n ? '' : 'disabled'}>Ghép 1 ${RANKS[r + 1]}</button>${n > 1 ? `<button data-a="craft" data-v="${r}|${n}">Ghép ${n} ${RANKS[r + 1]}</button>` : ''}</div>`; };
const matTag = r => `${matArt(r)}<b>${RANKS[r]}</b>`;
const sorted = xs => { const nm = c => player(c.pid).name, so = { ovr: (a, b) => Core.ovr(b) - Core.ovr(a), name: (a, b) => nm(a).localeCompare(nm(b), 'vi') || b.r - a.r, new: (a, b) => b.id - a.id }[F.order]; return so ? xs.sort(so) : xs; };
const seg = (key, items) => `<div class="seg" role="tablist">${items.map(([v, n]) => `<button role="tab" aria-selected="${U[key] === v}" class="${U[key] === v ? 'on' : ''}" data-a="u" data-v="${key}|${v}">${n}</button>`).join('')}</div>`;
const curOf = l => l === 'COA' ? Core.coachCard(st) : st.cards.find(c => c.id === st.squad[l]);
// Đội mạnh nhất xếp được từ kho: thẻ cần thay ở từng vị trí và OVR đội tăng thêm
function better() {
  const b = Core.bestSquad(st), pick = Object.fromEntries(SLOTS.filter(l => b.sq[l] && b.sq[l] !== st.squad[l]).map(l => [l, cardOf(b.sq[l])]));
  return { pick, gain: b.ovr - Core.team(st).ovr };
}
const face = pid => { const p = player(pid); return `<span class="face" title="${esc(p.name)}">${p.photo ? `<img src="img/players/s/${p.id}.webp" alt="${esc(p.name)}">` : WHO(DATA.clubs[p.club])}</span>`; };
const RES = { win: ['Thắng', 'ok'], lose: ['Thua', 'bad'], draw: ['Hòa', 'dim'] };
// Đấu trường: kết quả một trận nhỏ, tỷ số chung, hàng sáu mặt
const resOf = m => { const d = m.w ?? m.a - m.b; return d > 0 ? 'win' : d < 0 ? 'lose' : 'draw'; }, sideOf = m => ({ win: 'w', lose: 'l', draw: '' })[resOf(m)];
const scoreOf = r => ['win', 'lose'].map(k => r.m.filter(m => resOf(m) === k).length), NOFACE = '<span class="face"></span>', faces = ps => ps.map(p => player(p) ? face(p) : NOFACE).join('');
const lane = l => l === 'COA' ? '' : `<img src="img/lanes/${LI[l]}.png" alt="">`;
const hd = (t, x = '') => `<div class="hd"><h2>${t}</h2>${x}</div>`;
// Bản đồ ba đường nằm nghiêng, vẽ mờ sau đội hình
const MAP = `<svg class="map" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke-linejoin="round"><path d="M600 40L1130 235 600 430 70 235z" fill="#3a2d7a55" stroke="#8a74d8" stroke-opacity=".5" stroke-width="2"/><path d="M365 126c150 60 330 160 470 218" stroke="#58c8e8" stroke-opacity=".28" stroke-width="26"/><path d="M130 235L600 62l470 173M130 235h940M130 235l470 173 470-173" stroke="#ffe15a" stroke-opacity=".2" stroke-width="12"/><path d="M130 235L600 62l470 173M130 235h940M130 235l470 173 470-173" stroke="#ffe15a" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="2 9"/></g><g fill="#ffe15a" fill-opacity=".75">${[[130, 235, 15], [1070, 235, 15], [290, 176, 7], [450, 117, 7], [750, 117, 7], [910, 176, 7], [330, 235, 7], [480, 235, 7], [720, 235, 7], [870, 235, 7], [290, 294, 7], [450, 353, 7], [750, 353, 7], [910, 294, 7]].map(([x, y, r]) => `<path d="M${x} ${y - r}l${r} ${r}-${r} ${r}-${r}-${r}z"/>`).join('')}</g></svg>`;

const V = {
  squad() {
    const t = Core.team(st), co = Core.coachCard(st), b = packsOf('Basic'), n = Core.today(st).length, up = better(), sd = (st.streak - 1) % 7 + 1;
    const slot = l => {
      const c = curOf(l), u = up.pick[l], who = LV[l];
      return `<div class="slot${l === 'COA' ? ' coa' : ''}">${c ? card(c, `data-a="slot" data-v="${l}" aria-label="Xem và đổi ${who}: ${esc(player(c.pid).name)}, OVR ${Core.ovr(c)}"`) : `<button class="empty" data-a="slot" data-v="${l}">+ Coach<small>thêm ${st.cfg.coachPct}% mỗi chỉ số</small></button>`}<div class="cap">${lane(l)}<span>${l === 'COA' ? 'Coach' : who.replace('Đường ', '')}</span>${u ? `<b class="ok num" title="Đội mạnh nhất dùng ${esc(player(u.pid).name)}">${Core.ovr(u) > (c ? Core.ovr(c) : 0) ? '▲' + (Core.ovr(u) - (c ? Core.ovr(c) : 0)) : '⇄'}</b>` : ''}</div></div>`;
    };
    return `<button class="news" data-a="news"><b>Fix lỗi Patch ${NEWS.date.slice(0, 5)}</b><span>Chi tiết cập nhật và thông báo xử phạt</span><i aria-hidden="true">›</i></button><div class="cta">${b ? `<button class="pri xl" data-a="open" data-v="Basic">${IC.pack}<span class="one">Mở Basic miễn phí${b > 1 ? ` (${b})` : ''}</span><span class="go">›</span></button>` : `<button class="xl" data-a="tab" data-v="pack">${IC.pack}<span class="one">Cửa hàng Pack</span><span class="go">›</span></button>`}
<button class="xl ${!b && n ? 'pri' : ''}" data-a="tab" data-v="pred">${IC.pred}<span>Dự đoán trận đấu</span><small>${n ? `${n} trận hôm nay, đúng đội thắng +${st.cfg.reward.win} Coin` : 'Hôm nay không có trận, xem kết quả mới nhất'}</small><span class="go">›</span></button></div>
<section class="panel arena" aria-label="Đội hình chính"><div class="sum"><div class="big num"><small>OVR đội hình</small>${f1(t.ovr)}</div><div class="meta"><div class="dim">${f1(t.base)} trung bình 5 tuyển thủ<br>${co ? `Coach ${esc(player(co.pid).name)} cộng ${st.cfg.coachPct}% mỗi chỉ số` : 'Chưa có Coach'}</div><div class="bond"><span class="${t.club ? 'on' : ''}">Chung đội +${st.cfg.bond.club}%</span><span class="${t.coach ? 'on' : ''}">Coach chung đội +${st.cfg.bond.coach}%</span><span class="${t.season ? 'on' : ''}">Chung mùa +${st.cfg.bond.season}%</span></div>${up.gain >= .1 ? `<button class="pri" data-a="best">Xếp đội mạnh nhất, +${f1(up.gain)}</button>` : ''}</div><div class="bars">${t.s.map((v, i) => `<div class="bar">${STV[i]}<i style="--v:${Math.min(100, v / 1.6)}%"></i><b>${v}</b>${t.cs[i] ? `<small class="ok num" title="Từ Coach">+${t.cs[i]}</small>` : ''}</div>`).join('')}</div></div>
<div class="team">${MAP}${SLOTS.map(slot).join('')}</div></section>
<div class="cols"><div class="panel"><h3>Điểm danh ${st.streak} ngày liên tiếp</h3><div class="streak" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i class="${i < sd ? 'h' : ''}">${i + 1}</i>`).join('')}</div><p class="dim">Mỗi ngày vào game nhận 1 Basic Pack, đủ 7 ngày liền thêm 1 Premium Pack.</p>
<form data-form="code" class="row mt"><input id="code" placeholder="Nhập giftcode" style="flex:1" aria-label="Giftcode" autocomplete="off" required><button>Nhập</button></form></div>
<div class="panel"><h3>Nhật ký</h3><div class="logs">${st.log.slice(0, 6).map(l => `<div><span class="num">${l.date ? vn(l.date).slice(0, 5) : `N${l.day + 1}`}</span><span>${esc(l.t)}</span></div>`).join('')}</div></div></div>`;
  },
  pack() {
    const pk = ([n, P]) => {
      const own = packsOf(n), sel = n === 'Position' ? LV : n === 'Region' ? openSea() : null, ev = n === 'Event', lack = own || ev ? 0 : P.price - st.coin - st.gcoin, lock = st.gpacks[n] ? 'Có Pack quà, mở trước: thẻ khóa giao dịch' : !own && !ev && lack <= 0 && Core.spendGift(st, P.price) ? 'Trả bằng Coin quà: thẻ khóa giao dịch' : '';
      return `<div class="panel pk${P.vip ? ' top' : ''}" style="--g:${GLOW[n]}"><button class="pkart" data-a="odds" data-v="${n}" aria-label="Xem tỷ lệ ${n} Pack">${pack3d(n)}</button><div class="pki"><div class="pkh"><h3>${n} Pack</h3><button data-a="odds" data-v="${n}" aria-label="Tỷ lệ ${n} Pack">Tỷ lệ</button><div class="dim">${PK[n]}</div>${P.vip === 2 ? `<div class="rnd2"><b>${legNames}</b></div>` : ''}</div>${sel ? `<select id="ch-${n}" data-ch="${n}" aria-label="${n === 'Region' ? 'Chọn khu vực' : 'Chọn vị trí'}">${opts(sel, choice[n])}</select>` : ''}
<div><div class="odds">${P.odds.map((o, i) => o ? `<i class="r${i}" style="width:${o}%"></i>` : '').join('')}</div><div class="ol num mt" style="margin-top:6px">${P.odds.map((o, i) => o ? `<span><i class="rd r${i}" style="margin-right:5px"></i>${RANKS[i]} ${pct(o)}</span>` : '').join('')}</div></div>
<button class="pri buy" data-a="open" data-v="${n}" ${lack > 0 || ev && !own ? 'disabled' : ''}>${ev && !own ? 'Chưa có Pack' : `Mở 1 pack <b>${own ? 'Có ' + own : `${COIN}${P.price.toLocaleString('vi-VN')}`}</b>`}</button>${lack > 0 ? `<div class="dim">Còn thiếu ${lack} Coin</div>` : lock ? `<div class="dim">${lock}</div>` : ''}</div>${P.vip ? `<div class="fan" aria-hidden="true">${(P.vip === 2 ? LEGFAN : ['TEN-JGL-V', 'TEN-DSL-V', 'TEN-MID-V']).map(id => vipCard(player(id))).join('')}</div>` : ''}</div>`;
    };
    const G = st.cfg.mini.gacha, gp = Core.mini(st).gacha, gl = Core.playsLeft(st, 'gacha'), wait = young(), gno = !gp && (wait || !gl || st.coin < G.price);
    const gacha = `<div class="panel pk" style="--g:${GLOW.Gacha}"><button class="pkart" data-a="ginfo" aria-label="Xem luật Gacha Pack">${pack3d('Gacha')}</button><div class="pki"><div class="pkh"><h3>Gacha Pack</h3><button data-a="ginfo">Luật</button><div class="dim">Thẻ như Basic, thêm phần đoán OVR của 1 thẻ để lấy lại Coin. Kết quả nào cũng giữ đủ 3 thẻ</div></div>
<div class="dim">Còn <b class="num">${gl}/${G.plays}</b> gói hôm nay. Chỉ dùng Coin thường.</div><button class="pri buy" data-a="gacha" ${gno ? 'disabled' : ''}>${gp ? 'Chọn cửa để lật thẻ' : `Mở 1 gói <b>${COIN}${G.price}</b>`}</button>${gp ? '' : wait ? `<div class="dim">${wait}</div>` : !gl ? '<div class="dim">0h có lượt mới</div>' : st.coin < G.price ? `<div class="dim">Còn thiếu ${G.price - st.coin} Coin thường</div>` : ''}</div></div>`;
    return `${hd('Cửa hàng Pack')}<p>Mỗi Pack 3 thẻ, hạng từng thẻ quay độc lập. Pack có sẵn được dùng trước khi trừ Coin.${st.gcoin ? ` Bạn có <b class="num">${vnN(st.gcoin)}</b> Coin quà, chỉ tiêu được ở đây và cửa hàng nguyên liệu, món mua bằng Coin quà không bán lại được.` : ''}</p><div class="packs">${[...packsOf('Coach') ? ['Coach'] : [], 'Champion', 'Region', 'Legend', 'Basic', 'Premium', 'Elite', 'Position', 'Event'].map(n => pk([n, st.cfg.packs[n]]) + (n === 'Basic' ? gacha : '')).join('')}</div>`;
  },
  inv() {
    return hd('Kho', seg('iv', [['card', `Thẻ (${st.cards.length})`], ['mat', 'Nguyên liệu'], ['album', 'Album']])) + (U.iv === 'album' ? V.album() : U.iv === 'mat' ? V.matInv() : `${filters()}<label class="tick"><input id="f-miss" data-f="miss" type="checkbox" ${F.miss ? 'checked' : ''}>Chưa có (${lacking('').length} người)</label><div class="grid" id="list">${V.invList()}</div>`);
  },
  invList() {
    if (F.miss) return cells(sorted(lacking(F.r).filter(match)), c => `<div class="lack${F.r === '' && !Core.isVip(c) ? ' any' : ''}">${card(c, '', '', 'Chưa có', true)}</div>`) || none();
    return cells(sorted(stock().filter(match)), c => card(c, `data-a="stack" data-v="${c.id}"`, '', Core.inSquad(st, c) ? 'Đội hình' : c.lock ? 'Khóa' : ''), 1) || none();
  },
  matInv() {
    return `<p class="mt">Phân rã thẻ +N trả 1+N nguyên liệu cùng bậc, thẻ quà ra nguyên liệu quà. Nguyên liệu quà không bán được. Nâng thẻ từ +N lên +N+1 tốn N+1 nguyên liệu cùng bậc. Nguyên liệu đang rao trên chợ chưa dùng được cho đến khi bán xong hoặc hủy lệnh.</p>
<p>Ghép ${st.cfg.craft.map((k, i) => `${k} ${RANKS[i]} thành 1 ${RANKS[i + 1]}`).join(', ')}: chắc chắn thành công, không tốn Coin, không đổi ngược lại được.</p>
<div class="mgrid mt">${RANKS.map((r, i) => {
      const ls = Core.matListed(st, i);
      return `<div class="panel mt1 r${i}${st.mat[i] + st.gmat[i] ? '' : ' zero'}"><b class="mr">${r}</b>${matArt(i)}<div class="mq num">${vnN(st.mat[i] + st.gmat[i])}</div><div class="dim">${st.gmat[i] ? `Trong đó ${vnN(st.gmat[i])} là quà` : ls ? `Đang rao ${ls}` : `Giá chuẩn ${st.cfg.matFair[i]} Coin`}</div><div class="mb">${st.cfg.shop[i] ? `<button data-a="go" data-v="buy|mat|${i}">Mua</button>` : ''}<button data-a="go" data-v="sell|mat|${i}" ${st.mat[i] ? '' : 'disabled'}>Bán</button></div>${st.cfg.craft[i] ? craftBtns(i) : ''}</div>`;
    }).join('')}</div>`;
  },
  forge() {
    const own = `<div class="mpick mt">${RANKS.map((r, i) => `<div class="r${i}">${matArt(i)}<b>${r}</b><small class="num">${vnN(st.mat[i] + st.gmat[i])}</small></div>`).join('')}</div>`;
    return hd('Nâng cấp', seg('fg', [['up', 'Nâng cấp'], ['dec', 'Phân rã']])) + own + (U.fg === 'up' ? V.forgeUp() : V.forgeDec()) + `${filters()}<div class="grid" id="list">${V.forgeList()}</div>`;
  },
  forgeUp() {
    const xs = stock(), c = xs.find(c => c.id === +U.fs) || xs[0]; U.fs = c.id;
    const p = player(c.pid), n = Core.upCost(c), have = Core.matFor(st, c), all = st.mat[c.r] + st.gmat[c.r], k = canUpTo(c) - c.u, evo = c.r < st.cfg.evoCap, fr = Core.usable(st, c);
    return `<div class="two"><div>${card(c)}</div><div class="panel sell"><h3>${esc(p.name)} ${RANKS[c.r]}</h3><div class="pips" aria-label="Mốc nâng ${c.u}/${MAXU}">${Array.from({ length: MAXU }, (_, i) => `<i class="${i < c.u ? 'h' : ''}">+${i + 1}</i>`).join('')}</div>
${c.u < MAXU ? `<div class="ssum"><div><span>OVR</span><b class="num">${Core.ovr(c)} → <span class="ok">${Core.ovr(c) + 1}</span></b></div><div><span>${matArt(c.r)} Nguyên liệu ${RANKS[c.r]}</span><b class="num ${have < n ? 'bad' : ''}">cần ${n}, có ${have}</b></div></div>
<button class="pri" data-a="up" data-v="${c.id}|1" ${k ? '' : 'disabled'}>Nâng lên +${c.u + 1}</button>${k > 1 ? `<button data-a="up" data-v="${c.id}|${k}">Nâng thẳng lên +${c.u + k}<small>tốn ${Array.from({ length: k }, (_, i) => n + i).reduce((a, b) => a + b, 0)} nguyên liệu</small></button>` : ''}${k ? '' : all >= n ? `<button data-a="up" data-v="${c.id}|1|1" data-sure="Thẻ sẽ khóa giao dịch, bấm lần nữa">Nâng bằng nguyên liệu quà<small>thẻ sẽ không bán được nữa</small></button>` : `<p class="dim">Thiếu ${n - have} nguyên liệu ${RANKS[c.r]}. Phân rã thẻ ${RANKS[c.r]} hoặc mua trên chợ.</p><button data-a="go" data-v="buy|mat|${c.r}">Mua nguyên liệu</button>`}` : `<div class="ok">Đã nâng tối đa +${MAXU}.</div>`}
${evo ? `<button class="${c.u === MAXU && fr ? 'pri' : ''}" data-a="evo" data-v="${c.id}" ${c.u === MAXU && fr ? '' : 'disabled'}>Tiến hóa lên ${RANKS[c.r + 1]}</button><p class="dim">${c.u < MAXU ? `Tiến hóa cần 3 thẻ ${RANKS[c.r]} đều đã +${MAXU}.` : !fr ? 'Thẻ đang bị khóa, mở khóa trước khi tiến hóa.' : `Chọn thêm 2 thẻ cùng hạng ở bước sau.${Core.inSquad(st, c) ? ' Thẻ mới tự vào thay chỗ trong đội hình.' : ''}`}${Core.isVip(c) ? ' Ghép cùng 2 thẻ thường thì vẫn giữ người này.' : ''}</p>` : ''}</div></div>${statGrid(c, null, 'mob mt')}<h3 class="mt">Chọn thẻ để nâng cấp</h3>`;
  },
  forgeDec() {
    const cs = decCards(), got = RANKS.map((_, i) => cs.filter(c => c.r === i).reduce((a, c) => a + Core.decompVal(c), 0)), dear = cs.some(c => c.r >= 3 || c.u || Core.isVip(c));
    return `<div class="panel mt decb"><div>${cs.length ? `<b>${cs.length} thẻ</b><span class="dim">nhận được</span>${got.map((n, i) => n ? `<span class="num">${matArt(i)}<b>${n}</b></span>` : '').join('')}` : '<span class="dim">Bấm vào thẻ để chọn, bấm lại để bỏ. Thẻ +N trả 1+N nguyên liệu cùng bậc.</span>'}</div>
<div class="row"><button class="pri" data-a="decgo" ${dear ? 'data-sure="Có thẻ quý, bấm lần nữa"' : ''} ${cs.length ? '' : 'disabled'}>Phân rã${cs.length ? ` ${cs.length} thẻ` : ''}</button>${cs.length ? '<button data-a="decnone">Bỏ chọn</button>' : ''}</div></div>`;
  },
  forgeList() {
    if (U.fg === 'up') return cells(sorted(stock().filter(match)), c => card(c, `data-a="u" data-v="fs|${c.id}" aria-pressed="${c.id === U.fs}"`, '', c.id === U.fs ? 'Đang chọn' : Core.inSquad(st, c) ? 'Đội hình' : ''), 1) || none();
    const xs = stock().filter(c => Core.free(st, c) && match(c)); // mặc định thẻ hạng thấp đứng trước để khỏi chọn nhầm thẻ quý
    return cells(F.order === 'rank' ? xs.reverse() : sorted(xs), c => { const on = decSel.includes(c.id); return card(c, `data-a="decpick" data-v="${c.id}" aria-pressed="${on}"`, '', on ? 'Đã chọn' : ''); }, 1) || none();
  },
  market() {
    const open = st.market.filter(m => m.mine).length;
    const head = hd('Chợ', seg('mk', [['buy', 'Mua'], ['auc', 'Đấu giá'], ['sell', 'Bán'], ['mine', `Của tôi${open ? ` (${open})` : ''}`]]));
    return head + V['m_' + U.mk]();
  },
  m_buy() {
    const sw = seg('mb', [['card', 'Thẻ'], ['mat', 'Nguyên liệu']]);
    if (U.mb === 'card') return `<div class="row end tool"><p class="keep">Toàn bộ tin ở đây do người chơi đăng. Thẻ nhà vô địch, Legends, SS và SSS nằm ở mục Đấu giá.</p>${sw}</div>${filters(true)}<div class="grid" id="list">${V.marketList()}</div>`;
    const r = +U.sr, max = MK.book.filter(o => o.r === r).reduce((a, o) => a + o.n, 0);
    return `<div class="row end tool"><p>Cửa hàng hệ thống chỉ bán D và C, có hạn mức mỗi ngày. Bậc A trở lên chỉ có từ phân rã thẻ và người chơi khác. D và C ghép lên được tới B ở Kho, mục Nguyên liệu.</p>${sw}</div>
<div class="panel mt"><h3>Cửa hàng hệ thống</h3><table class="mats">${st.cfg.shop.map((s, r) => { const left = Core.shopLeft(st, r); return `<tr class="${+U.sr === r ? 'hl' : ''}"><td>${matTag(r)}<td class="n num">${s.price} Coin/cái<td class="n dim num">còn ${left}/${s.limit}<td class="n num"><button data-a="shop" data-v="${r}|1" ${left < 1 || st.coin + st.gcoin < s.price ? 'disabled' : ''}>+1</button> <button data-a="shop" data-v="${r}|5" ${left < 5 || st.coin + st.gcoin < s.price * 5 ? 'disabled' : ''}>+5</button></tr>`; }).join('')}</table></div>
<form data-form="mbuy" class="panel sell mt"><h3>Mua của người chơi</h3><div class="mpick" role="group" aria-label="Bậc nguyên liệu">${RANKS.map((x, i) => `<button type="button" class="r${i}" data-a="u" data-v="sr|${i}" aria-pressed="${i === r}">${matArt(i)}<b>${x}</b><small class="num">${vnN(MK.book.filter(o => o.r === i).reduce((a, o) => a + o.n, 0))}</small></button>`).join('')}</div>
${max ? `<table class="mats"><tr><th>Đơn giá<th class="n">Còn</tr>${bookOf(r).slice(0, 6).map(o => `<tr><td class="num"><b>${o.unit}</b> Coin<td class="n num">${vnN(o.n)}</tr>`).join('')}</table>
<label>Số lượng, tối đa ${vnN(max)}<input id="b-n" type="number" inputmode="numeric" min="1" max="${max}" step="1" value="${Math.min(max, +U.bn || 1)}" required></label><div id="b-sum" class="ssum">${buySum(r, Math.min(max, +U.bn || 1))}</div><button class="pri">Mua</button>` : `<p class="dim">${CLOUD && !MK.at ? 'Đang tải chợ...' : `Chưa có ai rao nguyên liệu ${RANKS[r]}.`}</p>`}</form>`;
  },
  marketList() {
    const so = { rank: (a, b) => b.r - a.r || a.price - b.price, price: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, new: (a, b) => b.lid - a.lid }[F.sort];
    const all = [...st.market.filter(m => !m.auc), ...MK.list].filter(m => m.pid); if (!all.length) return `<p class="mt" style="grid-column:1/-1">${CLOUD && !MK.at ? 'Đang tải chợ...' : 'Chợ chưa có thẻ nào. Bạn đăng bán ở mục Bán thì mọi người đều thấy.'}</p>`;
    const look = m => `data-a="look" data-v="m|${m.lid}" aria-label="Xem chỉ số ${esc(player(m.pid).name)}, OVR ${Core.ovr(m)}"`;
    return all.filter(match).sort(so).map(m => m.mine ? `<div class="lot mine">${card(m, look(m), '', 'Của bạn')}<button data-a="unlist" data-v="${m.lid}" aria-label="Hủy bán ${esc(player(m.pid).name)} giá ${m.price} Coin">Hủy ${COIN}${m.price}</button><div class="dim">${soon(m) || 'Đang rao bán'}</div></div>` : `<div class="lot">${card(m, look(m))}<button class="pri" data-a="buy" data-v="${m.lid}" ${st.coin < m.price || soon(m) ? 'disabled' : ''} aria-label="Mua ${esc(player(m.pid).name)} giá ${m.price} Coin">Mua ${COIN}${m.price}</button><div class="dim">${soon(m) || esc(m.seller)}</div></div>`).join('') || none();
  },
  // Sàn đấu giá: thẻ nhà vô địch, Legends, SS, SSS
  m_auc() {
    const { hours, step, tax } = st.cfg.auction, held = Core.held(st);
    return `<p class="mt">Mỗi phiên ${hours} giờ, lượt sau cao hơn giá dẫn đầu ít nhất ${step} Coin. Coin trả giá được giữ lại, bị vượt giá thì hoàn đủ. Hết giờ, người trả cao nhất nhận thẻ. Người bán chịu thuế ${tax}%.${held ? ` Bạn đang bị giữ <b class="num">${vnN(held)}</b> Coin.` : ''}</p>${filters()}<div class="grid" id="list">${V.aucList()}</div>`;
  },
  aucList() {
    const one = a => `<div class="lot auc${a.lead ? ' lead' : ''}">${card(a, `data-a="look" data-v="a|${a.id}" aria-label="Xem chỉ số ${esc(player(a.pid).name)}, OVR ${Core.ovr(a)}"`, '', a.mine ? 'Của bạn' : a.lead ? 'Đang dẫn' : '')}<div class="num"><small class="dim">${a.bids ? `${a.bids} lượt` : 'Khởi điểm'}</small><b>${COIN}${vnN(a.bid || a.start)}</b></div>
${a.mine ? `<button data-a="unlist" data-v="${a.lid}" ${a.bids ? 'disabled' : ''}>${a.bids ? 'Đang có người trả' : 'Hủy phiên'}</button>` : a.lead ? '<button disabled>Đang dẫn</button>' : `<button class="pri" data-a="bidbox" data-v="${a.id}" aria-label="Trả giá ${esc(player(a.pid).name)}, từ ${Core.nextBid(st, a)} Coin">Trả từ ${COIN}${vnN(Core.nextBid(st, a))}</button>`}<div class="dim">${left(a.end)}</div><div class="dim">${a.bids ? 'Dẫn đầu: ' + esc(a.lead ? 'bạn' : a.bname) : 'Bán: ' + esc(a.name)}</div></div>`;
    if (!MK.aucs.length) return `<p style="grid-column:1/-1">${CLOUD && !MK.at ? 'Đang tải sàn đấu giá...' : 'Chưa có phiên nào. Đưa thẻ nhà vô địch, Legends, SS hoặc SSS của bạn lên ở mục Bán.'}</p>`;
    return MK.aucs.filter(match).map(one).join('') || none();
  },
  m_sell() {
    const sw = seg('sk', [['card', 'Thẻ'], ['mat', 'Nguyên liệu']]);
    if (U.sk === 'mat') {
      const r = +U.sr, n = Math.min(Math.max(1, +U.sn || 1), Math.max(1, st.mat[r])), pr = +U.sp || st.cfg.matFair[r];
      return `<div class="row end tool"><p>Nguyên liệu rao bán được giữ lại cho đến khi bán xong, hủy lệnh hoặc hết hạn.</p>${sw}</div>
<form data-form="sell" class="panel sell mt"><div class="mpick" role="group" aria-label="Bậc nguyên liệu">${RANKS.map((x, i) => `<button type="button" class="r${i}" data-a="u" data-v="sr|${i}" aria-pressed="${i === r}" ${st.mat[i] ? '' : 'disabled'}>${matArt(i)}<b>${x}</b><small class="num">${st.mat[i]}</small></button>`).join('')}</div>
<label>Số lượng<input id="s-n" type="number" min="1" max="${st.mat[r]}" step="1" value="${n}" required></label><label>Đơn giá (Coin)<input id="s-p" type="number" min="1" step="1" value="${pr}" required></label>
<div id="s-sum" class="ssum">${sellSum(n, pr)}</div><button class="pri" ${st.mat[r] ? '' : 'disabled'}>Xác nhận đăng bán</button></form>`;
    }
    const xs = sellable(), c = xs.find(c => c.id === +U.sel) || xs[0];
    if (!c) return `<div class="row end tool"><p>Chọn thẻ rảnh để rao bán.</p>${sw}</div><p class="mt">Chưa có thẻ nào bán được. Thẻ quà, thẻ đang trong đội hình, đăng ký đấu trường hoặc bị khóa không bán được.</p>`;
    U.sel = c.id;
    const h = Core.avgPrice(MK.hist, c.pid, c.r), a = h, auc = Core.aucOnly(st, c), pr = +U.sp || (auc ? Core.cardVal(st, c) : Math.max(Core.minPrice(st, c), a && !c.u ? a.v : Core.cardVal(st, c)));
    return `<div class="row end tool"><p class="keep">${auc ? `Thẻ này bán qua sàn Đấu giá: phiên ${st.cfg.auction.hours} giờ mở ngay khi lên sàn, có người trả giá thì không hủy được. Không ai trả thì thẻ về kho, không mất thuế.` : `Người chơi khác thấy tin ngay. Tin treo ${st.cfg.market.days} ngày, không ai mua thì thẻ tự về kho, không mất phí.`}</p>${sw}</div>
<div class="two"><div>${card(c)}</div><form data-form="sell" class="panel sell"><h3>${esc(player(c.pid).name)} ${rankTag(c)}, OVR ${Core.ovr(c)}</h3><label>${auc ? 'Giá khởi điểm' : 'Giá bán'} (Coin)<input id="s-p" type="number" min="1" step="1" value="${pr}" required></label>
<div class="dim">${auc ? `Từ ${st.cfg.quickSell[c.r]} Coin trở lên.` : `${a ? `Giá trung bình thẻ +0 ${a.own ? 'của người này' : 'cùng hạng'}: ${a.v} Coin (${a.n} giao dịch).` : 'Chưa có giao dịch nào để tham khảo giá.'} Giá thấp nhất ${Core.minPrice(st, c)} Coin.${Core.rare(st, c) ? ` Thẻ S, S+: đăng xong ${st.cfg.market.wait} phút mới mua được, đăng từ 0h đến ${st.cfg.market.night}h thì ${st.cfg.market.morning}h sáng mới mua được.` : ''}`}</div>
<div id="s-sum" class="ssum">${sellSum(1, pr, auc)}</div><button class="pri">${auc ? 'Mở phiên đấu giá' : 'Xác nhận đăng bán'}</button></form></div>${statGrid(c, null, 'mob mt')}
<h3 class="mt">Chọn thẻ để bán</h3>${filters()}<div class="grid" id="list">${V.sellList()}</div>`;
  },
  sellList() {
    return cells(sorted(stock().filter(c => (Core.free(st, c) || inField(c)) && match(c))), c => noSale(c) ? card(c, 'disabled', '', noSale(c)) : card(c, `data-a="u" data-v="sel|${c.id}" aria-pressed="${c.id === U.sel}"`, '', c.id === U.sel ? 'Đang chọn' : ''), 1) || none();
  },
  m_mine() {
    const lead = MK.aucs.filter(a => a.lead), ST = { open: ['Đang rao', ''], sold: ['Đã bán', 'ok'], cancel: ['Đã hủy', 'dim'], expired: ['Hết hạn', 'bad'] };
    const what = o => o.mat ? `${matArt(o.r)}Nguyên liệu ${RANKS[o.r]}` : `${esc(player(o.pid).name)} ${rankTag(o)}${o.auc ? ' <small class="dim">đấu giá</small>' : ''}`;
    const os = st.orders || [], open = os.filter(o => o.status === 'open'), done = os.filter(o => o.status !== 'open');
    const tb = (list, act) => `<table><tr><th>Ngày<th>Món<th class="n">SL<th class="n">Đơn giá<th class="n">Tổng<th>${act ? '' : 'Kết quả'}<th></tr>${list.map(o => `<tr><td class="num dim">${o.day + 1}${o.end != null && o.end !== o.day ? '→' + (o.end + 1) : ''}<td>${what(o)}<td class="n num">${o.left < o.n ? `${o.n - o.left}/` : ''}${o.n}<td class="n num">${o.unit}<td class="n num">${o.price}<td><span class="st ${ST[o.status][1]}">${ST[o.status][0]}</span>${o.net ? ` <span class="ok num">+${o.net}</span>` : ''}<td class="n">${act ? `<button data-a="unlist" data-v="${o.lid}">Hủy</button>` : ''}</tr>`).join('')}</table>`;
    return `<p class="mt">Tin treo ${st.cfg.market.days} ngày, chưa bán được thì thẻ và nguyên liệu tự về kho.</p>${lead.length ? `<div class="panel mt"><h3>Đang dẫn đầu đấu giá (${lead.length})</h3>${lead.map(a => `<div class="row end" style="margin-top:8px"><span><b>${esc(player(a.pid).name)}</b> ${rankTag(a)}</span><span class="num">${vnN(a.bid)} Coin, ${left(a.end, 1).toLowerCase()}</span></div>`).join('')}</div>` : ''}<div class="panel mt scroll"><h3>Đang rao (${open.length})</h3>${open.length ? tb(open, 1) : '<p class="dim" style="margin:8px 0 0">Chưa có lệnh nào. Rao bán ở tab Bán.</p>'}</div>
<div class="panel mt scroll"><h3>Lịch sử</h3>${done.length ? tb(done) : '<p class="dim" style="margin:8px 0 0">Chưa có lệnh nào kết thúc.</p>'}</div>`;
  },
  pred() {
    const R = st.cfg.reward, L = Core.live();
    if (!L.ok) return `${hd('Dự đoán')}<div class="panel mt">${LIVE_ERR.e ? `<p>Không tải được lịch thi đấu: ${esc(LIVE_ERR.e)}.</p><button class="mt" data-a="reload">Thử lại</button>` : '<p>Đang tải lịch thi đấu…</p>'}</div>`;
    const res = Object.entries(st.results).filter(([, r]) => r.m).sort((a, b) => b[1].m.date.localeCompare(a[1].m.date)).slice(0, 8);
    const past = res.length ? `<div class="panel mt"><h3>Dự đoán đã có kết quả</h3>${res.map(([, r]) => `<div class="row" style="margin-top:8px"><span class="dim num">${vn(r.m.date).slice(0, 5)}</span><b>${r.m.a} ${r.m.sa}-${r.m.sb} ${r.m.b}</b><span class="${r.win ? 'ok' : 'dim'}">Đội thắng +${r.win}</span><span class="${r.hero ? 'ok' : 'dim'}">Tướng +${r.hero}</span><span class="hh">${r.heroes.map(h => him(h, r.hits.includes(h) ? 'hit' : 'miss')).join('')}</span></div>`).join('')}</div>` : '';
    const wait = Core.pending(st), full = c => { const n = L.teams[c]?.name; return n && n !== c ? `<small>${esc(n)}</small>` : ''; };
    const box = m => {
      const p = st.pred[m.key] || {}, hs = p.heroes || [], w = (m.bo + 1) / 2, lk = Core.locked(m), r = st.results[m.key], dis = lk ? 'disabled' : '', sc0 = m.sa + m.sb > 0;
      const mid = `<div>${m.done || sc0 ? `<span class="num">${m.sa} - ${m.sb}</span>` : m.time || 'VS'}<small>${m.done ? 'Kết thúc' : lk ? 'Đang đấu' : `BO${m.bo}`}</small></div>`;
      const vs = `<div class="vs">${[m.a, m.b].map(c => `<button class="${p.win === c ? 'on' : ''} ${m.done ? ((c === m.a) === (m.sa > m.sb) ? 'won' : 'lost') : ''}" data-a="win" data-v="${m.key}|${c}" aria-pressed="${p.win === c}" ${dis}>${logo(c)}<span>${c}${full(c)}</span></button>`).join(mid)}</div>`;
      const sc = p.win ? `<span class="dim">${p.win} thắng</span>${Array.from({ length: w }, (_, i) => `<button class="num ${p.lose === i ? 'on' : ''}" data-a="lose" data-v="${m.key}|${i}" aria-pressed="${p.lose === i}" ${dis}>${w}-${i}</button>`).join('')}` : `<span class="dim">${lk ? 'Bạn không dự đoán trận này' : `Chọn đội thắng +${R.win} Coin, đúng cả tỷ số +${R.score}, mỗi tướng đúng +${R.hero}`}</span>`;
      const st2 = r ? `<b class="ok">+${r.total} Coin</b>` : m.done && (p.win || hs.length) ? '<span class="dim">Đang tính thưởng</span>' : '';
      return `<div class="panel mt"><div class="mh"><span>${m.tour}, ${stage(m.stage)}</span><span>${lk && !m.done ? 'Đã khóa dự đoán' : `BO${m.bo}`}</span></div>${vs}<div class="pick">${sc}${st2}${hs.length || !lk ? `<span class="hh">${hs.map(h => him(h, r ? (r.hits.includes(h) ? 'hit' : 'miss') : '')).join('')}${lk ? '' : `<button data-a="heroes" data-v="${m.key}">Chọn tướng ${hs.length}/${st.cfg.maxHeroes}</button>`}</span>` : ''}</div></div>`;
    };
    const ms = Core.today(st), nd = Core.nextDay(st), next = nd ? Core.onDay(nd) : [];
    const last = L.played.filter(m => m.done && m.date < st.date).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 6);
    const recent = `<div class="panel mt"><h3>Kết quả mới nhất</h3><div class="recent">${last.map(m => `<div title="${esc(m.tour)}"><small class="dim num">${vn(m.date).slice(0, 5)}</small><span class="${m.sa < m.sb ? 'lost' : ''}">${logo(m.a)}${m.a}</span><b class="num">${m.sa} - ${m.sb}</b><span class="${m.sb < m.sa ? 'lost' : ''}">${m.b}${logo(m.b)}</span></div>`).join('')}</div></div>`;
    const t = new Date(Date.parse(L.synced) + 7 * 36e5).toISOString(), sync = `${t.slice(11, 16)} ngày ${vn(t.slice(0, 10)).slice(0, 5)}`;
    return `${hd('Dự đoán')}<p>Lịch và kết quả thật từ Liquipedia, cập nhật lúc ${sync}. Dự đoán khóa khi trận bắt đầu, đoán sai không mất Coin.</p>
<h3 class="mt">Hôm nay ${vn(st.date)}</h3>${ms.length ? ms.map(box).join('') : `<div class="panel mt"><p>Hôm nay không có trận${next.length ? '.' : ' và chưa có lịch trận mới. Khi giải công bố lịch, trận sẽ tự hiện ở đây.'}</p></div>`}
${wait.length ? `<p class="mt">${wait.length} dự đoán ngày trước đang chờ kết quả.</p>` : ''}
${next.length ? `<h3 class="mt">Trận sắp tới ${vn(nd)}</h3>${next.map(box).join('')}` : ''}${past}${recent}
<p class="dim mt">Đến nay: ${st.stat.predCoin} Coin, đúng đội thắng ${st.stat.winHit}/${st.stat.winTry}, đúng tướng ${st.stat.heroHit}/${st.stat.heroTry}.</p>`;
  },
  pve() {
    const tabs = seg('pv', [['day', 'Vòng ngày'], ['arena', 'Đấu trường'], ['top', 'Xếp hạng'], ['mini', 'Minigame']]);
    if (U.pv === 'mini') return V.mini(tabs);
    if (U.pv === 'top') return V.top(tabs);
    if (U.pv === 'arena') return V.arena(tabs);
    const q = Core.daily(st), Q = { buy: ['Mua 1 thẻ bất kỳ trên chợ', 'Mua lô nguyên liệu không tính.', 'buy|card|'], sell: ['Bán 1 thẻ trên chợ', 'Đăng bán là nhận thưởng ngay, không cần đợi có người mua.', 'sell|card|'] };
    const quest = ([k, [t, d, go]]) => `<div class="qs"><div><b>${t}</b><small class="dim">${d}</small></div>${q.paid[k] ? '<b class="ok">Đã nhận</b>' : q[k] ? `<button class="pri" data-a="claim" data-v="${k}">Nhận ${st.cfg.quest[k]} Coin</button>` : `<button data-a="go" data-v="${go}">Đến chợ, +${st.cfg.quest[k]}</button>`}</div>`;
    const round = (r, i) => {
      const have = r.team ? f1(Core.team(st).ovr) : Core.suggest(st, r).length, ok = Core.canSend(st, r);
      return `<div class="panel rnd${r.done ? ' done' : ''}"><div class="mh"><span>Vòng ${i + 1}</span><span>${r.team ? 'Đội hình chính' : `${r.n} tuyển thủ`}</span></div>
<div class="req"><div class="big num"><small>OVR từ</small>${r.min}</div><div class="win num"><small>Thưởng</small><span>${COIN}${Core.roundPay(st, r)}</span></div></div>
${r.done ? `<div class="sent">${r.done.map(face).join('')}<b class="ok">Đã thắng</b></div>` : `<div class="dim">${r.team ? `OVR đội hình đang là <b class="${ok ? 'ok' : 'bad'}">${have}</b>.` : ok ? 'Đã đủ người đạt.' : `Mới có <b class="bad">${have}/${r.n}</b> tuyển thủ đạt yêu cầu và chưa ra sân.`}</div><button class="${ok ? 'pri' : ''}" data-a="${r.team ? 'sendteam' : 'round'}" data-v="${i}" ${ok ? '' : 'disabled'}>${r.team ? 'Cử đội hình' : 'Chọn người'}</button>`}</div>`;
    };
    return `${hd('Thi đấu', tabs)}<p>Cử người đi thi đấu. Mỗi ngày ${q.rounds.length} vòng, làm mới lúc 0 giờ. Mỗi thẻ chỉ ra sân một vòng trong ngày, riêng vòng đội hình không tính lượt.</p><div class="rnds">${q.rounds.map(round).join('')}</div>
<div class="panel mt"><h3>Nhiệm vụ hằng ngày</h3>${Object.entries(Q).map(quest).join('')}</div>`;
  },
  // Minigame cược Coin: số liệu ở cfg.mini, máy chủ quay
  mini(tabs) {
    const M = st.cfg.mini, g = U.mg, left = Core.playsLeft(st, g), m = Core.mini(st), last = m.log.findLast(r => r.g === g), wait = young(), bj = m.bj, stop = wait || !left || st.coin < U.bet, pick2 = n => String(n).padStart(2, '0');
    const odds = { flip: [['Đúng mặt', '50%', M.flip]], slots: [['Ba hình giống nhau', M.slots.three[0] + '%', M.slots.three[1]], ['Đúng hai hình giống nhau', M.slots.pair[0] + '%', M.slots.pair[1]]], bj: [['Thắng', '', M.bj], ['Hòa', '', 1]], lot: [['Trùng cả hai số', '1%', M.lot.two], ['Chỉ trùng số cuối', '9%', M.lot.one]] }[g];
    const back = { flip: '100%', slots: '95%', bj: 'khoảng 95,3% nếu chơi khéo', lot: '95%' }[g];
    const pc = c => c == null ? '<i class="pc hid" aria-label="Lá úp"></i>' : `<i class="pc${[1, 2].includes(c / 13 | 0) ? ' red' : ''}"><b>${['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'][c % 13]}</b>${'♠♥♦♣'[c / 13 | 0]}</i>`;
    const hand = (t, cs, hide) => `<div class="hand"><span>${t} <b class="num">${hide ? '' : Core.bjVal(cs)}</b></span><div>${cs.map(pc).join('')}${hide ? pc(null) : ''}</div></div>`, tell = r => r ? `<p class="mres ${r.pay > r.bet ? 'ok' : r.pay === r.bet ? '' : 'bad'}" role="status">${r.pay > r.bet ? `Thắng, nhận ${r.pay} Coin` : r.pay ? `Hòa, hoàn ${r.pay} Coin` : `Thua ${r.bet} Coin`}</p>` : '<p class="mres dim">Chọn mức cược rồi chơi.</p>';
    const show = { flip: () => `<div class="xu ${last?.got ? 'ngua' : ''}"><i>SẤP</i><i>NGỬA</i></div>`, slots: () => `<div class="reels">${(last?.got || [0, 1, 2]).map((i, k) => `<span style="--k:${k}">${matArt(i)}</span>`).join('')}</div>`, lot: () => `<div class="balls num">${(last ? pick2(last.got) : '??').split('').map((c, k) => `<span style="--k:${k}">${c}</span>`).join('')}</div>${last ? `<p class="dim">Bạn chọn ${pick2(last.pick)}</p>` : ''}`,
      bj: () => bj ? hand('Nhà cái', bj.him.slice(0, 1), true) + hand('Bạn', bj.you) : last ? hand('Nhà cái', last.him) + hand('Bạn', last.you) : `<div class="reels"><span>${pc(0)}</span><span>${pc(25)}</span></div>` }[g]();
    const go = { flip: () => `<button class="pri" data-a="mini" data-v="flip|0" ${stop ? 'disabled' : ''}>Sấp</button><button class="pri" data-a="mini" data-v="flip|1" ${stop ? 'disabled' : ''}>Ngửa</button>`, slots: () => `<button class="pri" data-a="mini" data-v="slots|" ${stop ? 'disabled' : ''}>Quay</button>`,
      lot: () => `<input id="lot" type="number" inputmode="numeric" min="0" max="99" step="1" placeholder="00 đến 99" value="${esc(U.lot)}" aria-label="Số bạn chọn, từ 00 đến 99"><button class="pri" data-a="mini" data-v="lot|" ${stop ? 'disabled' : ''}>Mở số</button>`, bj: () => bj ? '<button class="pri" data-a="bjgo" data-v="1">Rút</button><button data-a="bjgo" data-v="0">Dừng</button>' : `<button class="pri" data-a="mini" data-v="bj|" ${stop ? 'disabled' : ''}>Chia bài</button>` }[g]();
    return `${hd('Minigame', tabs)}${seg('mg', Object.entries(MINI))}
<div class="panel mg mt"><div class="row end"><span class="dim">Còn <b class="num">${left}/${M.plays}</b> lượt hôm nay</span><span class="dim">Cược bằng Coin thường</span></div><div class="stage" id="stage">${show}${g === 'bj' && bj ? `<p class="mres">Cược ${bj.bet} Coin. Rút thêm hay dừng?</p>` : tell(last)}</div>
${bj && g === 'bj' ? '' : `<div class="bets" role="group" aria-label="Mức cược"><button data-a="bet" data-v="-1" aria-label="Giảm cược">−</button><b class="num">${U.bet} Coin</b><button data-a="bet" data-v="1" aria-label="Tăng cược">+</button>${[1, 5, 10].map(n => `<button class="${U.bet === n ? 'on' : ''}" data-a="bet" data-v="=${n}">${n}</button>`).join('')}</div>`}
<div class="mgo">${go}</div>${wait ? `<p class="bad">${wait}</p>` : !left && !(bj && g === 'bj') ? '<p class="dim">Hết lượt trò này hôm nay, 0h có lượt mới.</p>' : st.coin < U.bet && !bj ? '<p class="bad">Không đủ Coin thường.</p>' : ''}
<table class="mt"><tr><th>Kết quả<th class="n">Tỷ lệ<th class="n">Trả</tr>${odds.map(([t, p, x]) => `<tr><td>${t}<td class="n num">${p}<td class="n num"><b>×${x}</b></tr>`).join('')}</table><p class="dim">Hệ số đã gồm tiền cược. Tỷ lệ trả lại về lâu dài: ${back}.${g === 'bj' ? ' Chỉ có Rút và Dừng. Nhà cái rút tới khi đủ 17. 21 điểm ngay hai lá đầu vẫn trả ×2.' : ''}${g === 'flip' ? '' : ' Chơi càng nhiều càng dễ hao Coin.'}</p></div>
${m.log.length ? `<div class="panel mt"><h3>Lượt gần đây</h3>${m.log.slice().reverse().slice(0, 8).map(r => `<div class="row end mlog"><span>${r.g === 'gacha' ? 'Gacha Pack' : MINI[r.g]}, cược ${r.bet}</span><b class="num ${r.pay > r.bet ? 'ok' : r.pay === r.bet ? 'dim' : 'bad'}">${r.pay > r.bet ? '+' : ''}${r.pay - r.bet} Coin</b></div>`).join('')}</div>` : ''}`;
  },
  // Bảng xếp hạng tài sản và đấu trường
  top(tabs) {
    const k = U.tp, xs = TOP[k], me = TOP.mine[k], row = x => `<tr class="${x.me ? 'hl' : ''}"><td class="num"><b class="${x.rank < 4 ? 'top' + x.rank : ''}">${no(x.rank)}</b><td>${esc(x.name || 'Người chơi')}${x.me ? ' <span class="ok">(bạn)</span>' : ''}<td class="n num">${k === 'asset' ? `<b>${vnN(x.v)}</b> Coin` : `${rate(x)}${x.play ? ` <small class="dim">${x.win}/${x.play} trận</small>` : ''}`}</tr>`;
    return `${hd('Xếp hạng', tabs)}<div class="row end tool"><p class="keep">${k === 'asset' ? 'Tổng tài sản gồm Coin, thẻ và nguyên liệu quy ra Coin. Cập nhật mỗi khi người chơi có thao tác.' : 'Thắng người đứng trên thì đổi hạng. Tỷ lệ thắng tính cả lúc bị thách đấu, mỗi cặp một lần mỗi ngày.'}</p>${seg('tp', [['asset', 'Tài sản'], ['arena', 'Đấu trường']])}</div>
<div class="panel mt">${xs.length ? `<h3>${k === 'asset' ? 'BXH Tài sản' : 'BXH Đấu trường'}, ${vnN(TOP.n[k])} người</h3><table class="bxh">${xs.map(row).join('')}${me ? `<tr><td colspan="3" class="dim">···</tr>${row(me)}` : ''}</table>` : `<p>${!CLOUD ? 'Bảng xếp hạng chỉ có ở bản chính thức.' : TOP.at ? 'Chưa có ai trong bảng.' : 'Đang tải bảng xếp hạng...'}</p>`}</div>`;
  },
  arena(tabs) {
    const A = Core.arena(st), set = U.as, { win, prizes, reach } = st.cfg.arena, left = Core.prizeLeft(st), miss = Core.arenaMiss(st), lackDef = Core.arenaMiss(st, 'def'), [top, low] = A.rank ? Core.arenaSpan(st, A.rank) : [0, 0], last = Math.min(low, AR.total);
    const fs = AR.foes.flatMap(f => { try { return [Core.quote(st, f)]; } catch { return []; } }); // người vừa đấu hoặc ra khỏi phạm vi thì bỏ
    // Chưa chọn thì lấy người đứng ngay trên, không có thì người ngay dưới
    const f = fs.find(q => q.at === U.af) || fs.filter(q => q.at < A.rank).at(-1) || fs[0]; U.ak = f?.key || '';
    const lack = Core.SIX.map(l => [l, 3 - stock().filter(c => player(c.pid).lane === l).length]).filter(x => x[1] > 0);
    const step = q => `<button role="tab" aria-selected="${q === f}" data-a="foe" data-v="${q.at}"><b class="num">${no(q.at)}</b><span class="num" title="Tỷ lệ thắng">${rate(q.foe).replace('Thắng ', '<i>Thắng </i>')}</span><small>${esc(q.foe.name)}</small></button>`;
    const swap = (s, n) => n < 2 ? `<button class="sw" data-a="armove" data-v="${s}|${n}">⇅ Đổi chỗ Đội ${n + 1} và Đội ${n + 2}</button>` : '';
    // Trước trận chỉ thấy đội mình, đội hình và OVR đối thủ hiện sau khi đấu
    const pair = n => { const cs = Core.arenaCards(st, 'atk', n), a = f.me[n];
      return `<div class="dm pre"><div class="ds"><b class="num">${a === null ? `${cs.filter(Boolean).length}/6` : f1(a)}</b><div class="fl">${cs.map(c => c ? face(c.pid) : NOFACE).join('')}</div></div><span class="dn">Kèo ${n + 1}</span><div class="ds" role="img" aria-label="Đội hình đối thủ được giấu"><b>?</b><div class="fl">${NOFACE.repeat(6)}</div></div></div>${swap('atk', n)}`; };
    const act = !miss.length ? `<button class="pri go" data-a="fight">Chốt đội hình &amp; đấu${left ? `<span>${COIN}${win}</span>` : ''}</button><p class="dim">${f?.at > A.rank ? 'Đối thủ đứng dưới bạn: thắng không tăng hạng. ' : ''}${left ? `Còn ${left} trận thắng có thưởng hôm nay.` : 'Hôm nay đã nhận đủ thưởng, đấu tiếp vẫn lên hạng được.'}</p>`
      : `<p class="bad">${miss.join('. ')}.</p>${lack.length ? '<button class="pri go" data-a="tab" data-v="pack">Mở Pack lấy thêm thẻ</button>' : '<button class="pri go" data-a="arup">Xếp đội</button>'}`;
    const slot = (n, l, c) => { const s = l === 'COA' ? 'Coach' : Core.ROLES[l][Core.roleAt(st, set, n, l)][0], at = `data-a="arslot" data-v="${set}|${n}|${l}"`; return c ? `<button class="at r${c.r}" ${at} aria-label="Đội ${n + 1}, xem và đổi ${LV[l]}: ${esc(player(c.pid).name)}, vai ${s}, hạng ${RANKS[c.r]}, OVR ${Core.ovr(c)}"><i>${RANKS[c.r]}</i>${face(c.pid)}<b>${esc(player(c.pid).name)}</b><small>${s} <span class="num">${Core.ovr(c)}</span></small></button>` : `<button class="at no" ${at} aria-label="Đội ${n + 1}, chọn ${LV[l]}"><span class="face">+</span><b>Trống</b><small>${s}</small></button>`; };
    const team = n => { const cs = Core.arenaCards(st, set, n), k = cs.filter(Boolean).length; return `<div class="panel atm"><div class="ah"><h3>Đội ${n + 1}</h3>${k < 6 ? `<span class="bad">Mới có ${k}/6</span>` : `<span>OVR <b class="num">${f1(Core.teamOf(st, cs).ovr)}</b></span>`}</div><p class="dim atf">${(ro => { const k = Core.frontOf(ro).filter(Boolean).length, t = ro.filter((a, i) => a === 'T' && i !== 2).length; return `Tuyến trước ${k}/2 Tank${t > 2 ? ', Tank thứ ba đứng tuyến sau' : k ? '' : ', địch đánh thẳng tuyến sau'}`; })(Core.LANES.map(l => Core.roleAt(st, set, n, l)))}</p><div class="ats">${cs.map((c, j) => slot(n, Core.SIX[j], c)).join('')}</div></div>${set === 'def' ? swap('def', n) : ''}`; };
    const past = (r, i) => `<div class="qs"><div><b class="${RES[r.res][1]}">${RES[r.res][0]} ${no(r.at)}</b><small class="dim">${vn(r.date).slice(0, 5)}, gặp ${esc(r.name)}, tỷ số ${scoreOf(r).join(' - ')}, ${r.to < r.from ? `${no(r.from)} lên ${no(r.to)}` : `giữ ${no(r.to)}`}${r.res === 'win' && r.pay !== 0 ? `, +${win} Coin` : ''}</small></div><button data-a="arview" data-v="${i}">Xem lại</button></div>`;
    return `${hd('Thi đấu', tabs)}
<div class="ark"><h3>Bảng xếp hạng <b class="no num">${A.rank ? no(A.rank) : 'Chưa vào'}</b></h3><span>Còn <b class="num">${left}/${prizes}</b> lần thưởng<i class="tn" aria-hidden="true">${Array.from({ length: prizes }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('')}</i></span></div>
${f ? `<div class="ladder" role="tablist" aria-label="Chọn đối thủ">${fs.map(step).join('')}</div>
<form data-form="foe" class="row pickr"><label for="foe" class="dim">Hạng khác, từ ${no(top)} đến ${no(last)}</label><input id="foe" type="number" inputmode="numeric" min="${top}" max="${last}" required><button>Xem kèo</button></form>
<section class="panel duel" aria-label="Kèo đấu"><div class="dh"><div><small>Bạn</small><b class="num">${no(A.rank)}</b></div><strong>VS</strong><div><small>${esc(f.foe.name)}</small><b class="num">${no(f.at)}</b></div></div>
${[0, 1, 2].map(pair).join('')}<div class="da">${act}</div></section>` : `<div class="panel mt"><p>${!CLOUD ? 'Đấu trường chỉ chạy ở bản chính thức.' : !AR.at ? 'Đang tải bảng xếp hạng...' : !A.rank ? `Xếp đủ ba đội tấn công để vào bảng xếp hạng. ${miss.join('. ')}.` : AR.total === 1 ? 'Chưa có người chơi nào khác trong bảng.' : 'Chưa tìm được đối thủ trong phạm vi của bạn.'}</p>${A.rank || !CLOUD ? '' : miss.length && lack.length ? '<button class="pri mt" data-a="tab" data-v="pack">Mở Pack lấy thêm thẻ</button>' : '<button class="pri mt" data-a="arup">Xếp đội</button>'}</div>`}
<details class="arl"><summary>Luật đấu</summary><ul><li>Đối thủ là đội phòng thủ của người chơi khác. Xếp đủ ba đội là vào bảng, người mới đứng cuối.</li><li>Thách đấu được người đứng trên hoặc dưới bạn, xa nhất ${reach}% hạng hiện tại, ít nhất là 5 hạng. Thắng người đứng trên thì hai bên đổi hạng cho nhau. Thắng người đứng dưới vẫn nhận Coin nhưng không tăng hạng. Hòa hoặc thua giữ nguyên hạng.</li><li>Ba đội, mỗi đội 5 tuyển thủ và 1 Coach. Mỗi thẻ chỉ đứng trong một đội, thẻ ở đội hình chính vẫn dùng được.</li><li>Đội 1 gặp Đội 1, Đội 2 gặp Đội 2, Đội 3 gặp Đội 3. Đội hình đối thủ chỉ hiện khi đấu. Thắng ít nhất 2 kèo mới thắng trận.</li><li>Mỗi kèo là một ván 5v5, mỗi tuyển thủ 100 HP, đội nào hết người trước thì thua. Bấm vào thẻ ở ba đội bên dưới để chọn vai: Top, Rừng, Mid và Trợ thủ có nhiều vai, mỗi vai một chiêu.</li><li>Tuyến trước tối đa 2 Tank, đòn thường phải đánh hết tuyến trước mới tới tuyến sau.</li><li>Sát thương quyết định lực đánh, Chống chịu giảm sát thương nhận vào, Kiểm soát làm chiêu mạnh hơn, Chỉ huy giúp ra đòn nhanh hơn, Bể tướng hồi mana, Farming tăng dần chỉ số mạnh nhất theo thời gian.</li><li>Coach và điểm cộng chung đội chưa tác động vào ván đấu.</li><li>Tỷ lệ thắng tính cả lúc bạn thách đấu và lúc đội phòng thủ của bạn bị thách đấu, mỗi cặp chỉ tính lần gặp đầu trong ngày. Hòa không tính là thắng.</li><li>Đấu bao nhiêu trận cũng được, kể cả gặp lại một người. ${prizes} trận thắng đầu tiên mỗi ngày được ${win} Coin, làm mới lúc 0 giờ. Hòa hoặc thua không mất gì.</li></ul></details>
<div class="row end mt"><h3>Ba đội của bạn</h3>${seg('as', [['atk', 'Tấn công'], ['def', 'Phòng thủ']])}</div>
<p class="dim">${set === 'atk' ? 'Dùng khi bạn đi thách đấu.' : `Dùng khi người khác thách đấu bạn.${lackDef.length ? ` Chưa xếp đủ nên đang dùng đội tấn công: <span class="bad">${lackDef.join('. ')}.</span>` : ''}`}</p>
${set === 'def' ? '<div class="row mt"><button data-a="arcopy">Chép từ đội tấn công</button></div>' : ''}
<div class="atl">${[0, 1, 2].map(team).join('')}</div>
${A.log.length ? `<div class="panel mt"><h3>Lịch sử đấu</h3>${A.log.map(past).reverse().slice(0, 10).join('')}</div>` : ''}`;
  },
  me() {
    const a = Core.assets(st), sh = Core.showcase(st), vnN = n => n.toLocaleString('vi-VN');
    return `${hd(esc(st.name || 'Người chơi'))}${accPanel()}<section class="panel arena prof" aria-label="Tổng tài sản"><div class="sum"><div class="big num"><small>Tổng tài sản</small>${vnN(a.total)}</div><div class="split"><span>Thẻ <b class="num">${vnN(a.cards)}</b></span><span>Coin <b class="num">${vnN(a.coin)}</b></span><span>Nguyên liệu <b class="num">${vnN(a.mats)}</b></span><span>Số thẻ <b class="num">${st.cards.length}</b></span><span>OVR đội hình <b class="num">${f1(Core.team(st).ovr)}</b></span>${Core.arena(st).rank ? `<span>Đấu trường <b class="num">${no(Core.arena(st).rank)}</b></span>` : ''}</div></div>
<div class="case"><div class="vipset">${sh.map((c, i) => `<div>${c ? card(c, `data-a="showpick" data-v="${i}" aria-label="Xem và đổi thẻ ô ${i + 1}: ${esc(player(c.pid).name)}"`) : `<button class="empty" data-a="showpick" data-v="${i}">+ Gắn thẻ</button>`}<div class="cap num">${c ? COIN + vnN(Core.cardVal(st, c)) : `Ô ${i + 1}`}</div></div>`).join('')}</div><button data-a="showtop">Gắn ${Core.SHOW} thẻ giá trị nhất</button></div></section>
<div class="cols"><form class="panel" data-form="name"><h3>Tên hiển thị</h3><div class="row mt"><input id="name" maxlength="20" value="${esc(st.name || '')}" placeholder="Người chơi" aria-label="Tên hiển thị" style="flex:1"><button>Lưu</button></div></form>
<div class="panel"><h3>Cách tính tài sản</h3><p class="dim">Thẻ và nguyên liệu quy ra Coin theo giá chuẩn trên chợ, thẻ đã nâng thì cao hơn. Thẻ AIC và Legends tính theo giá Pack có thẻ đó.</p><div class="row mt">${admin ? '<button data-a="tab" data-v="admin">Admin: cân bằng kinh tế</button>' : ''}<button data-a="bgm">${BGM.on ? 'Tắt' : 'Bật'} nhạc nền</button>${CLOUD ? '' : '<button data-a="reset">Chơi lại từ đầu</button>'}</div>
${CLOUD ? '' : `<h3 class="mt">File tiến trình</h3><p class="dim">Xuất tiến trình ra file để cất giữ, hoặc nhập ở trình duyệt khác và trong app để chơi tiếp.</p><div class="row mt"><button data-a="savefile">Xuất file tiến trình</button><button data-a="loadfile">Nhập file tiến trình</button>${/Windows/.test(navigator.userAgent) && !INAPP ? `<a class="btn" href="${APPURL}">Tải app Windows</a>` : ''}</div>`}<p class="dim mt">Nhạc: E.P.I.C Lives On và Vinh Quang Đang Chờ Ta của Garena Liên Quân Mobile; các bài khác của Kevin MacLeod, <a href="https://incompetech.com" target="_blank" rel="noopener">incompetech.com</a>, giấy phép <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</p></div></div>`;
  },
  // Kiểm soát gian lận: chỉ quản trị viên, máy chủ chặn người khác
  fraud() {
    const who = (n, u) => n ? `<b>${esc(n)}</b> <small class="dim">${u}</small>` : `<b class="bad">đã xóa</b> <small class="dim">${u}</small>`, time = t => { const d = new Date(t * 1e3 + 7 * 36e5).toISOString(); return `${d.slice(8, 10)}/${d.slice(5, 7)} ${d.slice(11, 16)}`; };
    const item = t => t.mat != null ? `${vnN(t.n)} nguyên liệu ${RANKS[t.mat]}` : `${esc(player(t.pid).name)} ${RANKS[t.r]}+${t.u || 0}`, xs = FR.pairs.filter(p => U.fd === 'done' ? p.done : !p.done);
    const one = p => `<details class="panel fra ${p.score >= 60 ? 'hi' : ''}"><summary><span class="sc num">${p.score}</span><span class="who">${who(p.fromName, p.from)}<i aria-label="đưa cho"> → </i>${who(p.toName, p.to)}</span><span class="num amt">${vnN(p.sum)} Coin</span></summary><ul>${p.reasons.map(r => `<li>${r}</li>`).join('')}</ul>
<div class="scroll"><table><tr><th>Lúc<th>Món<th class="n">Giá<th class="n">Giá thường</tr>${p.list.map(t => `<tr><td class="num dim">${time(t.at)}<td>${item(t)} <small class="dim">${t.kind}</small><td class="n num ${t.why === 'over' ? 'bad' : 'ok'}">${vnN(t.price)}<td class="n num dim">${vnN(t.ref)}</tr>`).join('')}</table></div>${p.n > p.list.length ? `<p class="dim">Còn ${p.n - p.list.length} giao dịch cũ hơn.</p>` : ''}<button class="mt" data-a="seen" data-v="${p.key}|${p.sum}${p.done ? '|1' : ''}">${p.done ? 'Đưa lại vào danh sách' : 'Đã xem, ẩn đi'}</button></details>`;
    return `${hd('Kiểm soát gian lận', seg('fd', [['open', `Cần xem (${FR.pairs.filter(p => !p.done).length})`], ['done', 'Đã xem']]))}<p>Máy dò hai kiểu chuyển của trong 14 ngày: mua giá quá cao để đưa Coin, và bán quá rẻ để đưa thẻ, nguyên liệu. Điểm từ 60 là rất đáng ngờ, 40 đến 59 nên xem qua. Máy chỉ báo, không tự phạt ai.</p>
${xs.length ? xs.map(one).join('') : `<div class="panel mt"><p>${FR.at ? 'Không có gì cần xem.' : 'Đang tải...'}</p></div>`}${FR.again.length && U.fd !== 'done' ? `<div class="panel mt"><h3>Xóa tài khoản rồi lập lại</h3><table>${FR.again.map(x => `<tr><td>${who(x.name, x.uid)}<td class="n num">đã xóa ${x.n} lần</tr>`).join('')}</table></div>` : ''}`;
  },
  album() {
    const ss = U.al, list = ss === NOW ? DATA.players : DATA.past.filter(p => p.ss === ss), sfx = ss === NOW ? '' : ' ' + SEA[ss], base = Object.keys(st.owned).filter(k => { const p = player(k.split('|')[0]); return !p.vip && !p.leg && ssOf(p) === ss; }).length, has = v => v.id in st.album, clubs = Object.keys(DATA.clubs).filter(c => list.some(p => p.club === c));
    const set = (t, d, vs) => `<div class="panel mt"><h3>${t}: ${vs.filter(has).length}/${vs.length}</h3><div class="dim">${d}</div><div class="vipset">${vs.map(v => `<div class="${has(v) ? '' : 'miss'}">${vipCard(v, has(v) ? '' : 'Chưa có')}</div>`).join('')}</div></div>`;
    // Mỗi người một thẻ: thẻ tốt nhất đang có, đã bán hết thì hiện hạng cao nhất từng có, chưa có thì thẻ xám
    const cell = (p, now) => {
      const got = p.id in st.album, own = st.cards.filter(c => c.pid === p.id).sort((a, b) => Core.ovr(b) - Core.ovr(a))[0], c = own || { id: 0, pid: p.id, r: st.album[p.id] ?? 0, b: Core.lo(st.album[p.id] ?? 0), u: 0 };
      return `<div class="al${got ? '' : ' lack any'}">${cells([c], c => card(c, own ? `data-a="stack" data-v="${c.id}"` : '', p.sub ? 'Dự bị' : '', '', true), 0, now ? 1 : 0)}<div class="dots" aria-label="Hạng đã có">${RANKS.map((r, i) => `<i class="r${i} ${st.owned[p.id + '|' + i] ? 'h' : ''}" title="${r}"></i>`).join('')}</div></div>`;
    };
    const lanes = SLOTS.map(l => { const xs = list.filter(p => p.lane === l && !p.sub), n = xs.filter(has).length; return `<span class="${st.ach[l + sfx] ? 'on' : ''}">${LV[l]} ${n}/${xs.length}${st.ach[l + sfx] ? ' ✓' : ''}</span>`; }).join('');
    return `<div class="row end mt"><h3>Đã sưu tập ${base}/${list.length * 8} thẻ</h3>${Object.keys(openSea()).length > 1 ? seg('al', Object.entries(openSea()).map(([k, n]) => [k, k === NOW ? 'AOG' : k === 'RPL' || k === 'GCS' ? k : n])) : ''}</div><p>Bán, phân rã hay tiến hóa thẻ không làm mất tiến độ. Đủ 5 tuyển thủ và Coach một CLB nhận ${st.cfg.achClub} Pack, đủ ${clubs.length} người một vị trí nhận ${st.cfg.achLane} Pack. Người dự bị nằm cuối mỗi đội, không tính vào bộ 6. Thẻ quà vẫn được tính.</p>
<div class="bond mt">${lanes}</div><div class="alb">${clubs.map(c => [c, DATA.clubs[c]]).map(([c, k], n) => `<div class="club"><div class="cn1">${logo(c, '')}<span><b>${k.name}${DATA.champ[ss] === c ? ' <span class="cup">Vô địch</span>' : ''}</b><small>${list.filter(p => p.club === c && !p.sub && p.id in st.album).length}/6 chính thức${(n => n ? `, ${list.filter(p => p.club === c && p.sub && p.id in st.album).length}/${n} dự bị` : '')(list.filter(p => p.club === c && p.sub).length)}${st.ach[k.name + sfx] ? ' <span class="ok">đã nhận thưởng</span>' : ''}</small></span></div>${SLOTS.map(l => cell(list.find(p => p.club === c && p.lane === l && !p.sub), n < 2)).join('')}${list.filter(p => p.club === c && p.sub).map(p => cell(p, n < 2)).join('')}</div>`).join('')}</div>
${ss !== NOW ? '' : set('Legends', `Mở ra ở hạng ${RANKS[Core.VIP_R]}, chỉ có trong Legend Pack.`, DATA.legends) + set('Nhà vô địch AIC 2026', `Tenacity thắng ANK Gaming 4-0 ở chung kết. Mở ra ở hạng ${RANKS[Core.VIP_R]}, chỉ có trong Champion Pack.`, DATA.vips)}`;
  },
  admin() {
    const inp = (path, v) => `<input id="c-${path.replace(/\W/g, '-')}" type="number" min="0" step="any" data-cfg="${path}" value="${v}" aria-label="${path}">`;
    return `${hd('Admin: cân bằng kinh tế')}<p>Sửa số là có hiệu lực ngay. Hoàn vốn trên 100% nghĩa là người chơi mở Pack rồi bán lại để in Coin.</p><div class="panel mt scroll"><table><tr><th>Pack<th class="n">Giá${RANKS.slice(0, 5).map(r => `<th class="n">${r} %`).join('')}<th class="n">Tổng<th class="n">Quick Sell kỳ vọng<th class="n">Hoàn vốn</tr>${Object.entries(st.cfg.packs).map(([n, p]) => {
      const s = p.odds.reduce((a, b) => a + b, 0), ev = Core.packEV(st.cfg, n), rt = ev / p.price * 100;
      return `<tr><td>${n}<td class="n">${inp(`packs.${n}.price`, p.price)}${p.odds.map((o, i) => `<td class="n">${inp(`packs.${n}.odds.${i}`, o)}`).join('')}<td class="n ${Math.abs(s - 100) < .01 ? 'ok' : 'bad'}">${+s.toFixed(2)}<td class="n">${ev.toFixed(2)}<td class="n ${rt > 100 ? 'bad' : ''}">${p.price ? rt.toFixed(1) + '%' : '–'}</tr>`;
    }).join('')}</table></div>
<div class="cols"><div class="panel scroll"><h3>Thẻ và nguyên liệu theo hạng</h3><table><tr><th>Rank<th class="n">Quick Sell<th class="n">Giá thẻ chuẩn<th class="n">Giá 1 nguyên liệu<th class="n">Thẻ đang có<th class="n">Nguyên liệu</tr>${RANKS.map((r, i) => `<tr><td>${r}<td class="n">${inp('quickSell.' + i, st.cfg.quickSell[i])}<td class="n">${inp('fair.' + i, st.cfg.fair[i])}<td class="n">${inp('matFair.' + i, st.cfg.matFair[i])}<td class="n">${st.cards.filter(c => c.r === i).length}<td class="n">${st.mat[i]}</tr>`).join('')}</table>
<h3 class="mt">Cửa hàng nguyên liệu hệ thống</h3><table><tr><th>Hạng<th class="n">Giá<th class="n">Hạn mức/ngày</tr>${st.cfg.shop.map((s, r) => `<tr><td>${RANKS[r]}<td class="n">${inp(`shop.${r}.price`, s.price)}<td class="n">${inp(`shop.${r}.limit`, s.limit)}</tr>`).join('')}</table>
<table class="mt"><tr><td>OVR tiến hóa = trung bình OVR gốc + <td class="n">${inp('evoBonus', st.cfg.evoBonus)}<tr><td>Tiến hóa tối đa tới hạng (0 = D, 7 = SSS)<td class="n">${inp('evoCap', st.cfg.evoCap)}<tr><td>% chỉ số Coach cộng vào đội<td class="n">${inp('coachPct', st.cfg.coachPct)}<tr><td>% chỉ số theo lối chơi riêng<td class="n">${inp('styleMix', st.cfg.styleMix)}</table></div>
<div class="panel"><h3>Dòng Coin</h3><table>${Object.entries(st.flow).map(([k, v]) => `<tr><td>${k}<td class="n num ${v < 0 ? 'bad' : 'ok'}">${v > 0 ? '+' : ''}${v}</tr>`).join('')}<tr><td><b>Số dư</b><td class="n"><b>${st.coin}</b></tr></table><table style="margin:14px 0"><tr><td>Phí chợ %<td class="n">${inp('fee', st.cfg.fee)}<tr><td>Thưởng đúng đội<td class="n">${inp('reward.win', st.cfg.reward.win)}<tr><td>Thưởng đúng tỷ số<td class="n">${inp('reward.score', st.cfg.reward.score)}<tr><td>Thưởng mỗi tướng<td class="n">${inp('reward.hero', st.cfg.reward.hero)}<tr><td>Chung đội: % OVR<td class="n">${inp('bond.club', st.cfg.bond.club)}<tr><td>Coach chung đội: % OVR<td class="n">${inp('bond.coach', st.cfg.bond.coach)}<tr><td>Chung mùa: % OVR<td class="n">${inp('bond.season', st.cfg.bond.season)}<tr><td>Nhiệm vụ mua thẻ<td class="n">${inp('quest.buy', st.cfg.quest.buy)}<tr><td>Nhiệm vụ bán thẻ<td class="n">${inp('quest.sell', st.cfg.quest.sell)}<tr><td>Thi đấu: % của OVR × số người<td class="n">${inp('pve.pct', st.cfg.pve.pct)}</table><div class="row"><button data-a="gift">+1.0 Coin thử</button><button data-a="giftmat">+50 nguyên liệu mỗi hạng</button><button data-a="cfg0">Số gốc</button><button data-a="nextday">Sang ngày mới (thử)</button></div></div></div>`;
  },
};
// Tóm tắt lệnh bán: số lượng × đơn giá, phí, Coin thực nhận
function sellSum(n, p, auc) {
  if (auc && p > 0) { const q = Core.netAuction(st, Math.floor(p)); return `<div><span>Chốt đúng giá khởi điểm</span><b class="num">${vnN(Math.floor(p))} Coin</b></div><div><span>Thuế ${st.cfg.auction.tax}%</span><b class="num bad">−${vnN(Math.floor(p) - q)}</b></div><div class="tot"><span>Thực nhận ít nhất</span><b class="num ok">${vnN(q)} Coin</b></div>`; }
  n = Math.max(1, Math.floor(n) || 1); p = Math.max(0, Math.floor(p) || 0);
  if (!p) return '<span class="dim">Nhập đơn giá để xem số Coin thực nhận.</span>';
  const tot = n * p, got = Core.net(st, tot);
  return `<div><span>${n} × ${p}</span><b class="num">${tot} Coin</b></div><div><span>Phí chợ ${st.cfg.fee}%</span><b class="num bad">−${tot - got}</b></div><div class="tot"><span>Thực nhận nếu bán hết</span><b class="num ok">${got} Coin</b></div>`;
}
// Sổ lệnh nguyên liệu: máy chủ đã gộp theo đơn giá, ở đây tính tổng cho người mua xem trước
const bookOf = r => MK.book.filter(o => o.r === r).sort((a, b) => a.unit - b.unit), quoteMat = (r, n) => Core.matchMat(bookOf(r).map(o => ({ id: 0, unit: o.unit, left: o.n })), n);
function buySum(r, n) {
  n = Math.floor(n) || 0; const q = quoteMat(r, n); if (n < 1) return '<span class="dim">Nhập số lượng để xem tổng Coin.</span>'; if (q.got < n) return `<span class="bad">Chợ chỉ còn ${vnN(q.got)}.</span>`;
  return `<div><span>${vnN(n)} nguyên liệu ${RANKS[r]}, giá thấp trước</span><b class="num">trung bình ${f1(q.total / n)}</b></div><div class="tot"><span>Tổng phải trả</span><b class="num ${q.total > st.coin ? 'bad' : ''}">${vnN(q.total)} Coin</b></div>`;
}
let shown;
function render() {
  if (CLOUD && !AC.ready) return gate();
  document.documentElement.classList.remove('out', 'door');
  save();
  const k = $('#main').contains(document.activeElement) || $('#nav').contains(document.activeElement) ? keyOf(document.activeElement) : '';
  roll($('#coin'), st.coin);
  $('#day').innerHTML = `${vn(st.date)}<br>${Core.today(st)[0]?.tour || 'Ngày chơi thứ ' + (st.day + 1)}`;
  $('#cog').hidden = !admin; $('#cog').className = tab === 'admin' ? 'on' : ''; $('#me').className = tab === 'me' ? 'on' : '';
  $('#snd').className = BGM.on ? '' : 'off'; $('#snd').title = BGM.on ? 'Tắt nhạc nền' : 'Bật nhạc nền'; $('#snd').setAttribute('aria-label', $('#snd').title);
  const todo = { pack: packCount(), pve: pveCount() };
  $('#nav').innerHTML = Object.entries(TABS).map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''} data-a="tab" data-v="${k}">${IC[k]}<span>${n}</span>${todo[k] ? `<b>${todo[k]}</b>` : ''}</button>`).join('');
  $('#main').innerHTML = V[tab](); watch(); slides();
  fresh();
  if (shown !== tab) { // đổi trang: nội dung trượt vào từ phía vừa bấm
    const o = Object.keys(TABS), m = $('#main'); m.style.setProperty('--dir', o.indexOf(tab) < o.indexOf(shown) ? -1 : 1);
    m.classList.remove('in'); void m.offsetWidth; m.classList.add('in'); shown = tab;
  } else $('#main').classList.remove('in'); // vẽ lại cùng trang thì không trượt nữa
  if (tab === 'pack') { packPace(); prep(); }
  if (k) focus($(k));
}
// Sáu chỉ số phụ có tên đầy đủ, ref là thẻ đem so. Dùng ở chỗ thẻ nhỏ không hiện đủ chỉ số
const statGrid = (c, ref, cls = '') => { const r = ref && Core.stats(ref, st.cfg); return `<div class="stg ${cls}">${Core.stats(c, st.cfg).map((v, i) => { const d = r ? v - r[i] : 0; return `<span>${STV[i]}<b class="num">${v}</b>${r ? `<small class="num ${d > 0 ? 'ok' : d < 0 ? 'bad' : 'dim'}">${d > 0 ? '+' : ''}${d || '='}</small>` : ''}</span>`; }).join('')}</div>`; };
const sumCard = (c, x) => `<div class="swc"><div>${card(c, '', '', '', true)}</div><div><h3>${esc(player(c.pid).name)} ${rankTag(c)}</h3><div class="dim">${DATA.clubs[player(c.pid).club].name}</div>${x}</div></div>`;
// Xem và đổi thẻ ở một ô (đội hình, đấu trường, trưng bày): trên là chỉ số thẻ đang chọn, dưới là thẻ thay được. Chạm thẻ dưới để so, bấm nút mới đổi
let SW = null;
function swapTop() {
  const { cur, pick: c, team, out } = SW; if (!c) return '';
  const on = c === cur, d = cur ? Core.ovr(c) - Core.ovr(cur) : 0, a = team && team(cur), b = team && team(c);
  return sumCard(c, `<div>OVR <b class="num">${Core.ovr(c)}</b>${on || !cur ? '' : ` <b class="num ${d > 0 ? 'ok' : d < 0 ? 'bad' : 'dim'}">${d > 0 ? '+' : ''}${d || '='}</b>`}${b ? `, đội <b class="num">${on || !a ? f1(b) : `${f1(a)} → ${f1(b)}`}</b>` : ''}</div>
<div class="row">${on ? `<button data-a="stack" data-v="${c.id}">Chi tiết</button>${out || ''}` : '<button class="pri" data-a="swgo">Dùng thẻ này</button>'}</div>`) + statGrid(c, !on && cur);
}
function swapModal(o) {
  SW = { ...o, pick: o.cur || o.cs[0] };
  modal(`<h2>${o.title}</h2>${o.head || ''}<div id="swp" class="swp">${swapTop()}</div>${o.cs.length ? `<h3 class="mt">${o.cur ? 'Đổi thẻ' : 'Chọn thẻ'}</h3><p class="dim">Chạm vào thẻ để xem và so chỉ số.</p><div class="grid">${cells(o.cs, c => card(c, `data-a="swpick" data-v="${c.id}" aria-pressed="${c === SW.pick}"`, o.tag(c)))}</div>` : `<p>${o.none || 'Chưa có thẻ nào.'}</p>`}`);
}
// Chọn vai cho một vị trí ở đấu trường
const rolePick = (s, n, l) => { const now = Core.roleAt(st, s, n, l), R = Core.ROLES[l]; return `<div class="rp">${Object.keys(R).length > 1 ? `<div class="bc" role="group" aria-label="Vai trong đội">${Object.entries(R).map(([a, [t]]) => `<button class="${a === now ? 'on' : ''}" aria-pressed="${a === now}" data-a="arrole" data-v="${s}|${n}|${l}|${a}">${t}</button>`).join('')}</div>` : ''}<p class="dim"><b>${R[now][0]}:</b> ${R[now][1]}</p></div>`; };
// Thẻ trên chợ và sàn đấu giá: xem chỉ số, so với người đang đá vị trí đó rồi mua hoặc trả giá
function lookModal(v) {
  const [k, id] = v.split('|'), m = (k === 'a' ? MK.aucs.find(a => a.id === +id) : [...st.market, ...MK.list].find(x => x.lid === +id)); if (!m) return;
  const cur = curOf(player(m.pid).lane), on = cur && !m.mine, d = on ? Core.ovr(m) - Core.ovr(cur) : 0;
  modal(`<h2>Thẻ đang ${k === 'a' ? 'đấu giá' : 'bán'}</h2><div class="swp">${sumCard(m, `<div>OVR <b class="num">${Core.ovr(m)}</b>${on ? ` <b class="num ${d > 0 ? 'ok' : d < 0 ? 'bad' : 'dim'}">${d > 0 ? '+' : ''}${d || '='}</b>` : ''}</div><div class="row">${k === 'a' ? m.mine || m.lead ? `<b>${COIN}${vnN(m.bid || m.start)}</b>` : `<button class="pri" data-a="bidbox" data-v="${m.id}">Trả từ ${COIN}${vnN(Core.nextBid(st, m))}</button>`
    : m.mine ? `<b>${COIN}${m.price}</b>` : `<button class="pri" data-a="buy" data-v="${m.lid}" ${st.coin < m.price || soon(m) ? 'disabled' : ''}>Mua ${COIN}${m.price}</button>`}</div>`)}${statGrid(m, on && cur)}</div>${on ? `<p class="dim mt">So với ${esc(player(cur.pid).name)} ${rankTag(cur)} trong đội hình của bạn.</p>` : ''}`);
}
function cardModal(k) {
  const c = cardOf(k); if (!c) return close();
  const p = player(c.pid), sq = Core.inSquad(st, c), off = Core.free(st, c) ? '' : 'disabled';
  const top = Core.isVip(c), dear = c.r >= 3 || c.u || top, ls = life(p); // thẻ quý: phải bấm hai lần mới mất
  const lock = `<button data-a="lock" data-v="${k}">${c.lock ? 'Mở khóa' : 'Khóa thẻ'}<small>${c.lock ? 'cho bán và phân rã lại' : 'chống bán, phân rã nhầm'}</small></button>`;
  modal(`<div class="sm">${card(c)}<div class="smi"><h2>${esc(p.name)}</h2><div class="split"><span>OVR <b>${Core.ovr(c)}</b></span><span>Hạng <b>${RANKS[c.r]}</b></span><span>Mốc nâng <b>+${c.u}</b></span><span>OVR gốc <b>${c.b}</b></span><span>Giá trị <b>${Core.cardVal(st, c).toLocaleString('vi-VN')} Coin</b></span></div>
${ls.length > 1 ? `<div class="life">${ls.map(x => `<span class="${x.id === p.id ? 'on' : ''}">${logo(x.club, '')}<b>${SEA[ssOf(x)]}</b>${DATA.clubs[x.club].name}${x.lane !== p.lane ? `, ${LV[x.lane]}` : ''}</span>`).join('')}</div>` : ''}${p.aw ? `<div class="split aw">${p.aw.map(a => `<span>${a}</span>`).join('')}</div>` : ''}
<div class="dim">${DATA.clubs[p.club].name}, ${LV[p.lane]}${p.leg || p.vip ? '' : ', ' + SEA[ssOf(p)]}. Bạn có ${st.cards.filter(x => x.pid === c.pid && x.r === c.r).length} thẻ ${esc(p.name)} hạng ${RANKS[c.r]}, mỗi thẻ có chỉ số phụ riêng.${p.tbd ? ' Chưa có tên HLV mùa này.' : ''}</div></div>${statGrid(c, null, 'mob')}
${inField(c) ? '<p class="dim">Thẻ đang đăng ký đấu trường, gỡ khỏi đội mới bán hoặc phân rã được.</p>' : ''}<div class="acts"><button data-a="use" data-v="${c.id}" ${sq ? 'disabled' : ''}>${sq ? 'Đang trong đội hình' : 'Đưa vào đội hình'}</button>
<button class="pri" data-a="forge" data-v="${k}">Nâng cấp, tiến hóa, phân rã</button>
${top ? '' : `<button class="h" data-a="qs" data-v="${k}" ${dear ? 'data-sure="Bấm lần nữa để bán"' : ''} ${off}>Quick Sell<small>nhận ${st.cfg.quickSell[c.r]} Coin${c.g ? ' quà' : ''}</small></button>`}
<button class="h" data-a="go" data-v="sell|card|${k}" ${c.g ? 'disabled' : off}>${Core.aucOnly(st, c) ? `Đấu giá<small>${c.g ? 'thẻ quà, không bán được' : `phiên ${st.cfg.auction.hours} giờ`}</small>` : `Bán trên chợ<small>${c.g ? 'thẻ quà, không bán được' : 'tự đặt giá'}</small>`}</button>${lock}</div></div>`);
}
// Kết quả một trận đấu trường. live: vừa đấu xong thì phát từng kèo trước. Trận cũ trước luật 5v5 chỉ có OVR (m.w không có)
const canPlay = m => m.s !== undefined && m.v === Core.DUEL_V, pidOf = x => x.pid || x;
function fightModal(i, live) {
  const r = Core.arena(st).log[i]; if (live && r.m.every(canPlay) && !matchMedia('(prefers-reduced-motion:reduce)').matches) return duelModal(i, 0, true);
  const near = r.res === 'lose' && r.m.map((m, n) => [m.w === undefined ? m.b - m.a : 0, n + 1]).filter(x => x[0] > 0).sort((a, b) => a[0] - b[0])[0], num = (m, v) => m.w === undefined ? f1(v) : v;
  const mvp = m => { const d = Core.duel(st.cfg, m.p, m.q, m.s).dmg, k = d.indexOf(Math.max(...d)); return `${esc(player([...m.p, ...m.q][k].pid).name)} gây nhiều sát thương nhất: ${d[k]}`; };
  modal(`<div class="fg"><div class="fh"><h2>Thách đấu ${no(r.at)} ${esc(r.name)}</h2><div class="fp" aria-hidden="true">${r.m.map(m => `<i class="${sideOf(m)}"></i>`).join('')}</div></div>
${r.m.map((m, n) => `<div class="fm ${sideOf(m)}" role="group" aria-label="Kèo ${n + 1}: ${m.w === undefined ? '' : 'còn '}${num(m, m.a)} gặp ${num(m, m.b)}, ${RES[resOf(m)][0]}"><div class="ds"><b class="num">${num(m, m.a)}</b><div class="fl">${faces(m.p.map(pidOf))}</div></div><span class="dn">Kèo ${n + 1}<b>${RES[resOf(m)][0]}</b></span><div class="ds"><b class="num">${num(m, m.b)}</b><div class="fl">${faces(m.q.map(pidOf))}</div></div>${canPlay(m) ? `<div class="fv"><span>${mvp(m)}</span><button data-a="duel" data-v="${i}|${n}">Xem lại</button></div>` : ''}</div>`).join('')}
${r.m[0].w === undefined ? '' : '<p class="dim">Số lớn là số tuyển thủ còn đứng khi hết kèo.</p>'}
<div class="fe"><strong class="${RES[r.res][1]}">${RES[r.res][0]} ${scoreOf(r).join(' - ')}</strong>${r.to < r.from ? `<div class="fk num"><s>${no(r.from)}</s><b>${no(r.to)}</b></div>` : `<p>Vẫn giữ ${no(r.to)}.${near ? ` Sát nhất là Kèo ${near[1]}, kém ${f1(near[0])} OVR.` : ''}</p>`}${r.pay ?? r.res === 'win' ? `<p class="fc">${COIN}+${st.cfg.arena.win} Coin</p>` : r.res === 'win' ? '<p class="dim">Hôm nay đã nhận đủ thưởng.</p>' : ''}<div class="row"><button data-a="close">Xong</button><button class="pri" data-a="foe" data-v="">Đấu trận khác</button></div></div></div>`);
}
// Phát một kèo 5v5: dựng lại ván từ hai đội và mã ván, mỗi khung là một lượt
let DU = null, duSpeed = 2;
function duelModal(i, n, all) {
  const r = Core.arena(st).log[i], m = r.m[n], cs = [...m.p, ...m.q], F = [Core.frontOf(m.p.map(c => c.a)), Core.frontOf(m.q.map(c => c.a))].flat(), D = Core.duel(st.cfg, m.p, m.q, m.s, true);
  const un = k => { const c = cs[k], l = Core.LANES[k % 5]; return `<div class="un r${c.r}" id="un${k}">${face(c.pid)}<span class="ub hp"><i></i><s></s></span><span class="ub mp"><i></i></span><b>${esc(player(c.pid).name)}</b><small>${Core.ROLES[l][c.a][0]}</small></div>`; };
  const row = (s, f) => { const ks = [0, 1, 2, 3, 4].map(k => s * 5 + k).filter(k => F[k] === f); return `<div class="ur${f ? ' ft' : ''}">${ks.map(un).join('') || '<p class="dim">Không có Tank tuyến trước</p>'}</div>`; };
  modal(`<div class="bt"><div class="bh"><h2>Kèo ${n + 1}</h2><span class="dim">gặp ${esc(r.name)}</span></div><div class="bd" id="bd">${row(1, false)}${row(1, true)}<div class="bl" id="bl" role="status"></div>${row(0, true)}${row(0, false)}</div>
<div class="bc">${[1, 2, 4].map(v => `<button class="${v === duSpeed ? 'on' : ''}" data-a="dspeed" data-v="${v}" aria-pressed="${v === duSpeed}">×${v}</button>`).join('')}<button data-a="dskip">${all && n < r.m.length - 1 ? 'Kèo sau' : 'Kết quả'}</button>${all && n < r.m.length - 1 ? '<button data-a="dend">Kết quả</button>' : ''}</div></div>`);
  DU = { i, n, all, D, cs, k: 0, el: $('#bd') }; duelStep(DU);
}
function duelStep(d) {
  if (d !== DU || !d.el.isConnected) return; // đã đóng hoặc sang kèo khác
  const f = d.D.frames[d.k], name = k => esc(player(d.cs[k].pid).name), N = { hit: '', skill: ' dùng chiêu', stun: ' bị choáng, mất lượt' };
  if (!f) {
    $('#bl').innerHTML = `<b class="${d.D.w > 0 ? 'ok' : d.D.w < 0 ? 'bad' : ''}">${d.D.w > 0 ? 'Thắng kèo' : d.D.w < 0 ? 'Thua kèo' : 'Hòa'}, còn ${d.D.a} - ${d.D.b}</b>`;
    return setTimeout(() => d === DU && d.el.isConnected && A.dskip(), 1500);
  }
  d.cs.forEach((_, k) => { const e = $('#un' + k); e.classList.toggle('act', k === f.i); e.classList.toggle('sk', k === f.i && f.k === 'skill'); e.classList.toggle('out', !f.hp[k]); e.classList.toggle('stn', !!f.stun[k]); e.style.cssText = `--hp:${f.hp[k]}%;--sh:${Math.min(100, f.sh[k])}%;--mp:${f.mp[k] * 100}%`; });
  const sum = new Map(); for (const [k, v, t] of f.to) if (v >= .5 || t === 'stun') { const key = k + t; sum.set(key, [k, (sum.get(key)?.[1] || 0) + v, t]); }
  const seen = {}; for (const [k, v, t] of sum.values()) if (t !== 'down') { const s = document.createElement('span'); s.style.marginTop = (seen[k] = (seen[k] ?? -1) + 1) * 18 + 'px'; s.className = 'fx ' + t; s.textContent = t === 'stun' ? 'Choáng' : t === 'guard' ? 'Chắn ' + Math.round(v) : (t === 'hit' || t === 'burn' ? '−' : '+') + Math.round(v); $('#un' + k).append(s); setTimeout(() => s.remove(), 900); }
  if (f.i >= 0) $('#bl').innerHTML = `<b class="${f.i < 5 ? 'me' : 'foe'}">${name(f.i)}</b>${N[f.k]}`; else if (f.k === 'burn') $('#bl').textContent = 'Thiêu đốt'; else $('#bl').textContent = 'Bắt đầu';
  d.k++; setTimeout(() => duelStep(d), (f.k === 'start' ? 900 : f.k === 'skill' ? 620 : f.k === 'burn' ? 300 : 440) / duSpeed);
}
// Tiến hóa: chọn 3 thẻ cùng hạng, đều +5, kèm xem trước kết quả
function evoModal() {
  const c0 = st.cards.find(c => c.id === evoSel[0]); if (!c0) return close();
  const cand = st.cards.filter(c => c.r === c0.r && c.u === MAXU && Core.usable(st, c) && Core.isCoach(c) === Core.isCoach(c0) && (!Core.isVip(c) || c.pid === c0.pid)).sort((a, b) => (b.pid === c0.pid) - (a.pid === c0.pid) || b.b - a.b);
  const e = evoSel.length === 3 ? Core.evoPreview(st, evoSel) : null;
  const pv = e && !e.err ? `<div class="panel ok-b"><b>Kết quả: thẻ hạng ${RANKS[e.r]}, OVR gốc ${e.b}</b><div class="dim">${e.pids.length === 1 ? `Giữ nguyên ${player(e.pids[0]).name}.` : `Tuyển thủ quay đều trong ${e.pids.map(p => player(p).name).join(', ')} (mỗi người ${Math.round(100 / e.pids.length)}%).`} OVR gốc = trung bình ${e.cs.map(c => c.b).join(', ')} làm tròn xuống + ${st.cfg.evoBonus}.${e.lanes.length ? ' Có thẻ đang trong đội hình: thẻ mới tự vào thay, khác vị trí thì thẻ mạnh nhất còn lại vào thay.' : ''}${e.g ? ' <b class="bad">Có thẻ quà nên thẻ mới khóa giao dịch.</b>' : ''}</div></div>` : `<div class="dim">${e ? e.err : `Chọn thêm ${3 - evoSel.length} thẻ ${RANKS[c0.r]} đã +${MAXU}. ${Core.isVip(c0) ? `Hai thẻ kia là nguyên liệu, kết quả vẫn là ${player(c0.pid).name}.` : 'Ba thẻ trùng người thì giữ người đó, khác người thì quay ngẫu nhiên trong số họ.'}`}${evoSel.some(id => cardOf(id)?.g) ? ' Có thẻ quà nên thẻ mới khóa giao dịch.' : ''}</div>`;
  modal(`<div class="row end"><h2>Tiến hóa ${RANKS[c0.r]} lên ${RANKS[c0.r + 1]}</h2><b>${evoSel.length}/3</b></div>${pv}
<div class="grid">${cells(cand, c => card(c, `data-a="evopick" data-v="${c.id}"`, '', evoSel.includes(c.id) ? 'Đã chọn' : Core.inSquad(st, c) ? 'Đội hình' : ''))}</div>
${cand.length < 3 ? `<p class="bad mt">Mới có ${cand.length} thẻ ${RANKS[c0.r]} đã +${MAXU} dùng được. Cần 3 thẻ, mỗi thẻ tốn 15 nguyên liệu ${RANKS[c0.r]} để nâng lên +${MAXU}.</p>` : ''}
<div class="row mt"><button class="pri" data-a="evogo" ${e && !e.err ? '' : 'disabled'}>Tiến hóa</button><button data-a="close">Đóng</button></div>`);
}
// Cử người ra sân: chọn sẵn những thẻ vừa đủ OVR
let sq = { i: 0, ids: [] };
function roundModal() {
  const r = Core.daily(st).rounds[sq.i], cs = Core.fit(st, r), on = cs.filter(c => sq.ids.includes(c.id)), same = c => on.some(x => x !== c && Core.whoOf(x) === Core.whoOf(c));
  modal(`<div class="row end"><h2>Vòng ${sq.i + 1}: OVR từ ${r.min}</h2><b>${on.length}/${r.n}</b></div><div class="grid">${cells(cs, c => card(c, `data-a="rndpick" data-v="${c.id}" aria-pressed="${on.includes(c)}" ${same(c) ? 'disabled' : ''}`, '', on.includes(c) ? 'Đã chọn' : ''))}</div>
<div class="row mt stick"><button class="pri" data-a="rndgo" ${on.length === r.n ? '' : 'disabled'}>Cử đi, nhận ${Core.roundPay(st, r)} Coin</button><button data-a="close">Đóng</button></div>`);
}
const stage = s => s.replace('Group Stage - First Leg', 'Vòng bảng, lượt đi').replace('Group Stage - Second Leg', 'Vòng bảng, lượt về').replace('Swiss Stage', 'Vòng Thụy Sĩ').replace('Playoffs', 'Playoff');
const matchOf = k => { const d = k.slice(0, 10); return Core.onDay(d).find(m => m.key === k); };
function heroModal(id) {
  const p = st.pred[id] ||= {}; p.heroes ||= [];
  const m = matchOf(id); if (!m || Core.locked(m)) return close();
  modal(`<div class="row end"><h2>${m.a} gặp ${m.b}</h2><b id="hc">${p.heroes.length}/${st.cfg.maxHeroes} tướng</b></div><input id="hq" type="search" placeholder="Tìm tướng" aria-label="Tìm tướng" style="width:100%;margin-top:12px"><div class="pickh">${Object.entries(DATA.heroes).sort((a, b) => a[1].n.localeCompare(b[1].n, 'vi')).map(([h, x]) => `<button class="${p.heroes.includes(h) ? 'on' : ''}" data-a="hero" data-v="${id}|${h}" data-n="${esc(x.n.toLowerCase())}"><img src="img/heroes/${h}.webp" alt="" loading="lazy"><span>${esc(x.n)}</span></button>`).join('')}</div><button class="pri" data-a="close" style="width:100%">Xong</button>`);
}
const reveal = c => modal(`<h2 style="text-align:center">Tiến hóa thành công</h2><div class="rev one"><div style="--i:0">${card(c, '', 'Mới')}</div></div><div class="row" style="justify-content:center"><button data-a="close">Đóng</button></div>`);
// Mở Pack: màn 3D ở open.js. Kết quả đã chốt lúc mở, lật chỉ là hiển thị.
const back = c => `<div class="card r${c.r}${player(c.pid).leg ? ' leg' : player(c.pid).vip ? ' vip' : ''}"><svg class="cf" viewBox="0 0 1024 1536" aria-hidden="true"><use href="#cardrear"/></svg></div>`;
const about = c => {
  const p = player(c.pid), k = DATA.clubs[p.club], co = p.lane === 'COA', ovr = Core.ovr(c), rank = RANKS[c.r];
  return { ovr, rank, region: k.region, regionName: REG[k.region] || k.region, lane: co ? 'HLV' : LV[p.lane], laneIcon: co ? '' : `img/lanes/${LI[p.lane]}.png`, logo: k.logo, club: k.name,
    stats: Core.stats(c, st.cfg).map((v, i) => [STN[i], v]),
    title: p.ttl ? ['LEGEND', p.ttl.join(' ').toUpperCase()] : p.leg ? ['LEGEND', p.cup + ' CÚP'] : p.vip ? [p.vip, p.fmvp ? 'FMVP' : 'VÔ ĐỊCH'] : p.aw?.[1] && p.aw[0] === 'Vô địch' ? ['VÔ ĐỊCH', SEA[ssOf(p)].toUpperCase()] : null, say: `${p.name}, hạng ${rank}, OVR ${ovr}${c.isNew ? ', thẻ mới' : ''}` };
};
// Lật xong: nút chính mở luôn Pack cùng loại (túi còn thì dùng túi), hết Coin thì nút chính là so đội hình
const again = type => { const own = packsOf(type), { price, gift } = st.cfg.packs[type]; return own ? `Mở tiếp (còn ${own})` : type !== 'Event' && !gift && st.coin + st.gcoin >= price ? `Mua thêm ${price.toLocaleString('vi-VN')} Coin` : ''; };
const doneBtns = type => { const t = again(type), cmp = (c, k) => `<button class="${c}" data-a="cmp" data-k="${k}">So với đội hình<kbd>${k}</kbd></button>`;
  return `<button data-a="close">Xong<kbd>Esc</kbd></button>${t ? `<button class="pri" data-a="open" data-v="${type}" data-k="Space">${t}<kbd>Space</kbd></button>${cmp('rt', 'S')}` : cmp('pri', 'Space')}`; };
const INAPP = /Electron/.test(navigator.userAgent), APPURL = 'https://github.com/tienanhkz/ATG-Esports-Card/releases/latest/download/ATG-Esports-Card-Setup.exe'; let incoming = '';
const stageJs = () => import('./open.js?v=dev');
// Vào trang Pack mới dựng cảnh mở thẻ và tải phim, đợi lúc máy rảnh; người không mở Pack thì không tốn gì
let prepped = false;
const prep = () => { if (prepped) return; prepped = true; setTimeout(() => (globalThis.requestIdleCallback || setTimeout)(() => stageJs().then(m => { m.build(); m.ahead(Object.keys(st.cfg.packs)); }).catch(() => {})), 400); };
function showPack(type, cs) {
  OP = cs;
  stageJs().then(m => m.play({ type, cs, title: `${type} Pack`, pack: packArt(type), back, info: about, card: (c, small) => card(c, '', !small && c.isNew ? 'Mới' : ''), rate: c => (Core.isVip(c) ? 1e3 : 0) + c.r * 100 + Core.ovr(c), done: () => doneBtns(type), close: A.close }))
    .catch(e => { console.error(e); modal(`<h2>${type} Pack</h2><div class="rev">${cs.map((c, i) => `<div style="--i:${i}">${card(c, '', c.isNew ? 'Mới' : '')}</div>`).join('')}</div><div class="row">${doneBtns(type)}</div>`); });
}
function cmpModal() {
  const t = Core.team(st);
  modal(`<div class="row end"><h2>So với đội hình</h2><span class="dim">OVR đội hiện tại <b>${f1(t.ovr)}</b></span></div><div class="cmpl"><div class="cmh dim"><span>Thẻ mới</span><span></span><span>Đang dùng</span></div>${OP.map(c => {
    const l = player(c.pid).lane, cur = curOf(l), live = st.cards.find(x => x.id === c.id), d = Core.ovr(c) - (cur ? Core.ovr(cur) : 0), on = cur && cur.id === c.id;
    const nt = live ? Core.team(st, { ...st.squad, [l]: c.id }).ovr : t.ovr;
    return `<div class="cmp"><div class="cw">${card(c)}</div><div class="cmid"><div class="dim">${LV[l]}</div><b class="dl ${on ? 'dim' : d > 0 ? 'ok' : d < 0 ? 'bad' : 'dim'}">${on ? 'Đang dùng' : `${d > 0 ? '+' : ''}${d} OVR`}</b>${on ? '' : `<div class="dim">Đội: ${f1(t.ovr)} → <b class="${nt > t.ovr ? 'ok' : nt < t.ovr ? 'bad' : ''}">${f1(nt)}</b></div><button class="${d > 0 ? 'pri' : ''}" data-a="use2" data-v="${c.id}" ${live ? '' : 'disabled'}>Dùng thẻ này</button>`}</div><div class="cw">${cur && !on ? card(cur) : `<div class="empty sm">${on ? '' : 'Trống'}</div>`}</div>${statGrid(c, !on && cur)}</div>`;
  }).join('')}</div><div class="row" style="justify-content:center"><button data-a="close">Xong</button></div>`);
}
const MINI = { flip: 'Tung Xu', slots: 'Slots', bj: 'Blackjack', lot: 'Xổ Số' };
// Tài khoản chưa đủ tuổi: câu báo giờ mở, đủ rồi thì rỗng. Bản thử trên máy không tính tuổi
const young = () => { if (!CLOUD || !AC.user?.born) return ''; const t = (AC.user.born + st.cfg.mini.hours * 3600) * 1e3; if (t <= Date.now() + AC.skew) return ''; const d = new Date(t + 7 * 36e5).toISOString(); return `Tài khoản phải lập đủ ${st.cfg.mini.hours} giờ: chơi được từ ${d.slice(11, 16)} ngày ${d.slice(8, 10)}/${d.slice(5, 7)}`; };
// Cho hình chạy một nhịp rồi mới vẽ kết quả. Máy chủ đã chốt xong từ trước, tắt giữa chừng vẫn giữ kết quả
const spin = async (ms = 1100) => { const e = $('#stage'); if (!e || matchMedia('(prefers-reduced-motion: reduce)').matches) return; e.closest('.mg').classList.add('go'); await new Promise(r => setTimeout(r, ms)); };
function gachaModal(res) {
  const G = st.cfg.mini.gacha, g = Core.mini(st).gacha, lo = Core.lo(res ? res.cards[res.mark].r : g.r), span = ([a, b]) => `${lo + a} đến ${lo + b}`;
  if (res) { const c = res.cards[res.mark]; return modal(`<h2>${res.pay ? `Đúng cửa, nhận ${res.pay} Coin` : 'Sai cửa'}</h2><p class="dim">Thẻ dự đoán có OVR <b class="num">${c.b}</b>, bạn chọn ${span(G.doors[res.pick])}. Cả 3 thẻ đã vào kho.</p><div class="rev">${res.cards.map((c, i) => `<div class="${i === res.mark ? 'mark' : ''}" style="--i:${i}">${card(c, `data-a="stack" data-v="${c.id}"`, c.isNew ? 'Mới' : '')}</div>`).join('')}</div><div class="row" style="justify-content:center">${Core.playsLeft(st, 'gacha') && st.coin >= G.price ? `<button class="pri" data-a="gacha">Mở gói nữa, ${G.price} Coin</button>` : ''}<button data-a="close">Xong</button></div>`); }
  modal(`<h2>Đoán OVR thẻ hạng ${RANKS[g.r]}</h2><p class="dim">Thẻ được đánh dấu là hạng <b>${RANKS[g.r]}</b>, OVR từ ${lo} đến ${lo + 5}, mỗi mức ra đều nhau. Chọn một cửa rồi lật, chọn xong không đổi được.</p><div class="rev gback">${[0, 1, 2].map(i => `<div class="${i === g.mark ? 'mark' : ''}" style="--i:${i}">${back({ r: i === g.mark ? g.r : 0, pid: DATA.players[0].id })}<span class="tag">${i === g.mark ? 'Hạng ' + RANKS[g.r] : '?'}</span></div>`).join('')}</div>
<div class="doors">${G.doors.map((d, i) => `<button class="pri" data-a="gpick" data-v="${i}"><b>${span(d)}</b><small>${pct(Math.round((d[1] - d[0] + 1) / 6 * 1000) / 10)} trúng, nhận ${d[2]} Coin</small></button>`).join('')}</div>`);
}
const A = {
  bet: v => { U.bet = Math.min(st.cfg.mini.bet, Math.max(1, v[0] === '=' ? +v.slice(1) : U.bet + +v)); if ($('#lot')) U.lot = $('#lot').value; render(); },
  mini: async v => {
    const [g] = v.split('|'); let pick = null; if (g === 'flip') pick = +v.split('|')[1];
    if (g === 'lot') { U.lot = $('#lot').value; pick = U.lot === '' ? NaN : +U.lot; if (!(Number.isInteger(pick) && pick >= 0 && pick <= 99)) Core.fail('Nhập số từ 00 đến 99'); }
    await act('mini', g, U.bet, pick); if (g !== 'bj') await spin(); render();
  },
  bjgo: async v => { await act('bjgo', +v); render(); },
  gacha: async () => { if (nowDate() !== st.date) await newDay(); if (!Core.mini(st).gacha) await act('gacha'); render(); gachaModal(); },
  gpick: async v => { const r = await act('gachapick', +v); render(); gachaModal(r); },
  ginfo: () => { const G = st.cfg.mini.gacha, ev = d => 20 - d[2] * (d[1] - d[0] + 1) / 6, n = x => x.toLocaleString('vi-VN', { maximumFractionDigits: 1 }); modal(`<h2>Luật Gacha Pack</h2><ul class="glaw"><li>${G.price} Coin một gói, tối đa ${G.plays} gói mỗi ngày. 3 thẻ, tỷ lệ hạng như Basic Pack.</li><li>Game đánh dấu 1 thẻ và cho biết hạng, giấu OVR. Mỗi hạng có 6 mức OVR ra đều nhau.</li>${G.doors.map(d => `<li>Cửa ${d[1] - d[0] + 1} mức ${d[0] ? 'cao' : 'thấp'}: trúng ${pct(Math.round((d[1] - d[0] + 1) / 6 * 1000) / 10)}, nhận ${d[2]} Coin.</li>`).join('')}<li>Đúng hay sai đều giữ đủ 3 thẻ, thẻ bán được như thường.</li><li>Tính trung bình mỗi gói tốn khoảng ${n(Math.min(...G.doors.map(ev)))} đến ${n(Math.max(...G.doors.map(ev)))} Coin, nên về lâu dài Basic ${st.cfg.packs.Basic.price} Coin vẫn rẻ hơn.</li></ul><button class="pri" data-a="close">Đã hiểu</button>`); },
  news: () => notice(),
  seen: async v => { const [key, sum, undo] = v.split('|'); Object.assign(FR, await ask('/api/fraud', { key, sum: +sum, undo: !!undo }), { at: Date.now() }); AC.user.fraud = FR.open; render(); },
  tab: v => { tab = v; FULL.clear(); close(); render(); scrollTo(0, 0); },
  u: v => { const [, k, x] = v.match(/^(\w+)\|(.*)$/); U[k] = x; if (k === 'sk' || k === 'sel' || k === 'sr') { U.sn = 1; U.sp = ''; } render(); if (k === 'sel' || k === 'fs') $('.two').scrollIntoView({ block: 'nearest' }); },
  go: v => { const [, mk, kind, x] = v.match(/^(\w+)\|(\w+)\|(.*)$/); tab = 'market'; U.mk = mk; if (mk === 'buy') { U.mb = kind; U.sr = x; } else { U.sk = kind; if (kind === 'mat') U.sr = x; else U.sel = x; U.sn = 1; U.sp = ''; } close(); render(); scrollTo(0, 0); },
  close: () => { close(); if ($('#op') && !$('#op').hidden) { stageJs().then(m => m.close()); toast('Đã vào Kho: ' + OP.map(c => `${player(c.pid).name} ${RANKS[c.r]}`).join(', ')); } render(); }, // tắt màn mở Pack giữa chừng thì thẻ vẫn đã có
  open: async v => { if (nowDate() !== st.date) await newDay(); const cs = await act('open', v, choice[v]); render(); showPack(v, cs); },
  cmp: () => { stageJs().then(m => m.close()); cmpModal(); },
  use2: async v => { await act('squad', [+v]); render(); cmpModal(); toast('Đã vào đội hình'); },
  odds: n => { const P = st.cfg.packs[n]; modal(`<div class="row end"><h2>Tỷ lệ ${n} Pack</h2></div><div class="oddm"><div class="pkbig">${pack3d(n)}</div><div><table><tr><th>Hạng<th class="n">Tỷ lệ mỗi thẻ<th class="n">OVR gốc</tr>${P.odds.map((o, i) => `<tr><td><span class="rd r${i}"></span><b>${RANKS[i]}</b><td class="n num">${pct(o)}<td class="n num dim">${Core.lo(i)}–${Core.lo(i) + 5}</tr>`).join('')}</table><p class="dim mt" style="margin-top:12px">3 thẻ, mỗi thẻ quay hạng độc lập. ${P.vip ? `Thẻ ra hạng ${RANKS[Core.VIP_R]} là ${P.vip === 2 ? `một trong 6 Legends: ${legNames}` : `${P.vipPct}% bản vô địch AIC 2026 của Tenacity, ${100 - P.vipPct}% thẻ thường AOG Đông 2026`} (mỗi người như nhau); hạng B, A là thẻ thường AOG Đông 2026.` : `${P.regions ? `Mỗi thẻ quay khu vực trước: AOG, ${st.cfg.seasons.join(', ')} chia đều.` : ''}`}${n === 'Position' ? '' : ' Coach ra như các vị trí khác.'} Giá ${P.price ? P.price.toLocaleString('vi-VN') + ' Coin' : 'không bán'}. Quick Sell kỳ vọng ${Core.packEV(st.cfg, n).toFixed(1)} Coin.</p></div></div>`); },
  slot: l => { const cur = curOf(l); swapModal({ title: LV[l], cur, cs: stock().filter(c => player(c.pid).lane === l), tag: c => Core.inSquad(st, c) ? 'Đang dùng' : '', team: c => Core.team(st, c ? { ...st.squad, [l]: c.id } : st.squad).ovr, go: c => A.use(c.id),
    none: l === 'COA' ? 'Chưa có thẻ Coach. Pack nào cũng có thể ra Coach, muốn chắc chắn thì mở Position Pack và chọn Huấn luyện viên.' : '' }); },
  swpick: v => { SW.pick = SW.cs.find(c => c.id === +v); $('#swp').innerHTML = swapTop(); $('#modal').querySelectorAll('.grid .card').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  swgo: () => SW.go(SW.pick),
  look: lookModal,
  use: async v => { await act('squad', [+v]); close(); render(); toast('Đã vào đội hình'); },
  stack: cardModal,
  best: async () => { const b = better(); await act('squad', Object.values(b.pick).map(c => c.id)); render(); toast(`Đội hình tăng ${f1(b.gain)} OVR`); },
  fopen: (_, b) => { U.fo = !U.fo; b.closest('.flt').classList.toggle('open', U.fo); b.setAttribute('aria-expanded', U.fo); },
  clear: () => { Object.assign(F, { q: '', ss: '', club: '', lane: '', r: '', miss: false }); render(); },
  forge: k => { tab = 'forge'; U.fg = 'up'; U.fs = k; close(); render(); scrollTo(0, 0); },
  up: async v => { const [id, n, g] = v.split('|').map(Number); await act('up', id, n, g || 0); const c = cardOf(id); U.fs = id; render(); toast(`Đã nâng lên ${rankTag(c)}, OVR ${Core.ovr(c)}`); },
  evo: v => { evoSel = [+v]; evoModal(); },
  evopick: v => { const id = +v, i = evoSel.indexOf(id); if (i > 0) evoSel.splice(i, 1); else if (i < 0 && evoSel.length < 3) evoSel.push(id); evoModal(); },
  evogo: async () => { const c = await act('evolve', evoSel); evoSel = []; U.fs = c.id; render(); reveal(c); },
  decpick: k => { const i = decSel.indexOf(+k); i < 0 ? decSel.push(+k) : decSel.splice(i, 1); render(); },
  decnone: () => { decSel = []; render(); },
  decgo: async () => { const cs = decCards(), n = await act('dec', cs.map(c => c.id)); decSel = []; render(); toast(`Phân rã ${cs.length} thẻ, +${n} nguyên liệu`); },
  craft: async v => { const [r, n] = v.split('|').map(Number); await act('craft', r, n); render(); toast(`Đã ghép ${n} nguyên liệu ${RANKS[r + 1]}`); },
  qs: async k => { const { n, g } = await act('qs', +k); close(); render(); toast(`+${n} Coin${g ? ' quà, chỉ dùng ở cửa hàng' : ''}`); },
  lock: async k => { await act('lock', +k); render(); cardModal(k); },
  shop: async v => { const [r, n] = v.split('|').map(Number); await act('shop', r, n); render(); toast(`+${n} nguyên liệu ${RANKS[r]}`); },
  buy: async v => { let c; try { c = await act('buy', +v); } catch (e) { close(); MK.at = 0; loadMarket(); throw e; } MK.list = MK.list.filter(m => m.lid !== +v); close(); render(); toast(c.mat ? `Đã mua ${c.n} nguyên liệu ${RANKS[c.r]}` : `Đã mua ${player(c.pid).name} ${rankTag(c)}`); },
  bidbox: v => { const a = MK.aucs.find(a => a.id === +v), min = Core.nextBid(st, a); modal(`<h2>Trả giá ${esc(player(a.pid).name)} ${rankTag(a)}</h2><form data-form="bid" data-id="${a.id}" class="sell"><div class="ssum"><div><span>${a.bids ? 'Giá dẫn đầu' : 'Giá khởi điểm'}</span><b class="num">${vnN(a.bid || a.start)} Coin</b></div><div><span>Coin của bạn</span><b class="num">${vnN(st.coin)}</b></div><div><span>Thời gian</span><b>${left(a.end, 1)}</b></div></div><label>Giá bạn trả, từ ${vnN(min)} Coin<input id="bid" type="number" inputmode="numeric" min="${min}" step="1" value="${min}" required></label><p class="dim">Coin bị giữ ngay khi trả giá và không rút lại được. Bị người khác vượt giá thì hoàn đủ.${st.gcoin ? ' Coin quà không dùng được ở đây.' : ''}</p><button class="pri" ${st.coin < min ? 'disabled' : ''}>${st.coin < min ? 'Không đủ Coin' : 'Trả giá'}</button></form>`); },
  unlist: async v => { await act('unlist', +v); MK.at = 1; render(); toast('Đã hủy lệnh, món hàng về kho'); },
  win: async v => { const [id, c] = v.split(/\|(?=[^|]+$)/), p = st.pred[id] || {}; await act('pred', id, c, p.win === c ? p.lose : null, p.heroes); render(); },
  lose: async v => { const [id, n] = v.split(/\|(?=[^|]+$)/), p = st.pred[id]; await act('pred', id, p.win, +n, p.heroes); render(); },
  heroes: heroModal,
  hero: (v, el) => {
    const [id, h] = v.split(/\|(?=[^|]+$)/), a = st.pred[id].heroes, i = a.indexOf(h);
    if (i >= 0) a.splice(i, 1); else if (a.length >= st.cfg.maxHeroes) return toast(`Tối đa ${st.cfg.maxHeroes} tướng`, 1); else a.push(h);
    el.classList.toggle('on'); $('#hc').textContent = `${a.length}/${st.cfg.maxHeroes} tướng`; const p = st.pred[id]; later('pred' + id, () => act('pred', id, p.win, p.lose, p.heroes), () => { st.pred[id] = p; });
  },
  claim: async k => { const n = await act('claim', k); render(); toast(`+${n} Coin từ nhiệm vụ`); },
  sendteam: async i => { const n = await act('send', +i); render(); toast(`Đội hình thắng, +${n} Coin`); },
  round: i => { sq = { i: +i, ids: Core.suggest(st, Core.daily(st).rounds[i]).map(c => c.id) }; roundModal(); },
  rndpick: v => { const i = sq.ids.indexOf(+v), n = Core.daily(st).rounds[sq.i].n; if (i >= 0) sq.ids.splice(i, 1); else if (sq.ids.length < n) sq.ids.push(+v); else return toast(`Vòng này chỉ cần ${n} người, bỏ bớt một người trước`, 1); const y = $('#modal').scrollTop; roundModal(); $('#modal').scrollTop = y; },
  rndgo: async () => { const n = await act('send', sq.i, sq.ids); close(); render(); toast(`Thắng vòng ${sq.i + 1}, +${n} Coin`); },
  arup: () => $('.atl').scrollIntoView({ block: 'start', behavior: 'smooth' }), // tới chỗ xếp ba đội
  arcopy: () => { Core.copyArena(st); render(); seat('def'); toast('Đội phòng thủ giống đội tấn công'); },
  armove: v => { const [s, n] = v.split('|'); Core.swapArena(st, s, +n, +n + 1); render(); seat(s); },
  arslot: v => { const [s, n, l] = v.split('|'), T = Core.arena(st)[s], at = c => T.findIndex(t => t[l] === c.id), now = Core.arenaCards(st, s, +n), j = Core.SIX.indexOf(l);
    swapModal({ title: `Đội ${+n + 1}, ${LV[l]}`, head: `<div id="swr">${l === 'COA' ? '<p class="dim">Coach cần có để đủ đội nhưng chưa tác động vào ván đấu ở bản thử này.</p>' : rolePick(s, +n, l)}</div>`, cur: now[j], cs: stock().filter(c => player(c.pid).lane === l), tag: c => at(c) >= 0 ? `Đội ${at(c) + 1}` : '', team: c => { const x = now.map((y, i) => i === j && c ? c : y); return x.every(Boolean) ? Core.teamOf(st, x).ovr : 0; },
      go: c => A.arset(`${s}|${n}|${c.id}`), out: `<button data-a="arout" data-v="${v}">Gỡ thẻ</button>`, none: `Chưa có thẻ ${LV[l]}. Mở Position Pack ở tab Pack và chọn vị trí này.` }); },
  arout: v => { const [s, n, l] = v.split('|'); delete Core.arena(st)[s][n][l]; close(); render(); seat(s); },
  arset: v => { const [s, n, id] = v.split('|'); Core.setArena(st, s, +n, +id); close(); render(); seat(s); },
  fight: async () => { // đấu đúng kèo đang hiện; kèo đã khác thì vẽ lại cho xem, chưa trừ lượt
    const at = +$('.ladder [aria-selected=true]').dataset.v, key = U.ak; if (nowDate() !== st.date) await newDay();
    try { await act('fight', at, key); } catch (e) { await loadArena(U.af); render(); throw e; }
    U.af = 0; loadArena(); render(); fightModal(Core.arena(st).log.length - 1, true);
  },
  arview: i => fightModal(+i),
  foe: at => { U.af = +at; const open = !$('#modal').hidden; close(); render(); if (open) scrollTo(0, 0); }, // từ màn đấu thì về đầu trang
  duel: v => { const [i, n] = v.split('|').map(Number); duelModal(i, n); },
  dspeed: v => { duSpeed = +v; document.querySelectorAll('.bc [data-a=dspeed]').forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); },
  dskip: () => { const { i, n, all } = DU; if (all && n < Core.arena(st).log[i].m.length - 1) duelModal(i, n + 1, true); else A.dend(); },
  dend: () => { const { i } = DU; DU = null; fightModal(i); },
  arrole: v => { const [s, n, l, a] = v.split('|'); Core.setRole(st, s, +n, l, a); $('#swr').innerHTML = rolePick(s, +n, l); render(); seat(s); },
  showpick: i => { const now = Core.showcase(st); swapModal({ title: `Ô trưng bày ${+i + 1}`, cur: now[i], cs: stock().sort((a, b) => Core.cardVal(st, b) - Core.cardVal(st, a)), tag: c => now.includes(c) ? 'Đang gắn' : '', go: c => A.showset(`${i}|${c.id}`), out: `<button data-a="showset" data-v="${i}|0">Gỡ thẻ</button>` }); },
  showset: async v => { const [i, id] = v.split('|').map(Number), t = Core.clone(st); Core.setShow(t, i, id); await act('show', t.show); close(); render(); },
  showtop: async () => { const who = new Set(); await act('show', [...st.cards].sort((a, b) => Core.cardVal(st, b) - Core.cardVal(st, a) || Core.ovr(b) - Core.ovr(a)).filter(c => !who.has(c.pid) && who.add(c.pid)).slice(0, Core.SHOW).map(c => c.id)); render(); },
  bgm: () => { const on = BGM.toggle(); render(); toast(on ? `Nhạc nền: ${BGM.name}` : 'Đã tắt nhạc nền'); },
  nextday: () => { st.date = new Date(Date.parse(st.date) - 864e5).toISOString().slice(0, 10); newDay(); },
  gift: () => { st.coin += 1000; st.flow['Admin cấp'] = (st.flow['Admin cấp'] || 0) + 1000; render(); },
  giftmat: () => { st.mat = st.mat.map(n => n + 50); render(); },
  cfg0: () => { st.cfg = Core.clone(Core.CFG0); render(); },
  savefile: () => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(st)], { type: 'application/json' })), download: `atg-esports-card-${st.date}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); toast('Đã xuất file tiến trình'); },
  loadfile: () => { const f = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' }); f.onchange = async () => {
    try { const raw = await f.files[0].text(), s = JSON.parse(raw); if (!Array.isArray(s.cards) || !s.squad || !(s.v >= 2)) throw 0; incoming = raw; modal(`<h2>Dùng file tiến trình này?</h2><p>File có ${s.cards.length} thẻ và ${(+s.coin || 0).toLocaleString('vi-VN')} Coin. Tiến trình đang có trên máy này (${st.cards.length} thẻ, ${st.coin.toLocaleString('vi-VN')} Coin) sẽ bị thay.</p><div class="row mt"><button class="pri" data-a="loadgo">Dùng file này</button><button data-a="close">Giữ nguyên</button></div>`); }
    catch { toast('File này không phải tiến trình của game', 1); } }; f.click(); },
  loadgo: () => { const old = st; try { st = load(incoming); if (!admin) st.cfg = Core.clone(Core.CFG0); tab = 'squad'; FULL.clear(); close(); render(); newDay(); toast('Đã nhập tiến trình'); } catch (e) { st = old; render(); toast('File bị lỗi, đã giữ tiến trình cũ'); } },
  reset: () => modal('<h2>Chơi lại từ đầu?</h2><p>Toàn bộ thẻ, Coin, nguyên liệu sẽ mất.</p><div class="row mt"><button class="pri" data-a="reset2">Chơi lại</button><button data-a="close">Giữ nguyên</button></div>'),
  reset2: () => { st = Core.newGame(); tab = 'squad'; close(); render(); },
};
const run = async f => { try { sync(); await f(); } catch (e) { if (e.quiet) return; if (!e.rule) console.error(e); toast(e.message, 1); } };
addEventListener('click', e => { if (e.target.id === 'modal') return A.close(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  if (b.dataset.sure && !b.classList.contains('arm')) { // hành động không lấy lại được: chạm lần đầu chỉ hỏi
    const h = b.innerHTML; b.classList.add('arm'); b.textContent = b.dataset.sure;
    return setTimeout(() => { if (b.isConnected) { b.classList.remove('arm'); b.innerHTML = h; } }, 3500);
  }
  run(() => A[b.dataset.a](b.dataset.v, b));
});
addEventListener('keydown', e => {
  if (e.key === 'Tab' && !$('#modal').hidden) { // giữ Tab trong hộp thoại
    const f = [...$('#modal').querySelectorAll('button:not(:disabled),input,select')].filter(x => x.offsetParent), i = f.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0)?.focus(); }
  }
  if (e.key === 'Escape' && !$('#modal').hidden) return A.close();
  const b = e.target.closest?.('[role=button][data-a]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); run(() => A[b.dataset.a](b.dataset.v, b)); }
});
addEventListener('storage', e => { if (e.key === KEY && sync()) { if (!$('#op')) close(); render(); } }); // tab khác vừa chơi: hiện theo
addEventListener('submit', e => {
  e.preventDefault(); const f = e.target.dataset.form;
  run(async () => {
    if (f === 'code') { const r = await act('redeem', $('#code').value); render(); toast('Nhận ' + r); return; }
    if (f === 'foe') { const at = +$('#foe').value; if (AR.foes.some(x => x.rank === at)) { U.af = at; render(); return; } document.activeElement.blur(); U.af = at; await loadArena(at); if (!AR.foes.some(x => x.rank === at)) { U.af = 0; Core.fail(`Hạng ${at} ngoài phạm vi`); } render(); return; }
    if (f === 'name') { await act('name', $('#name').value); render(); toast('Đã lưu tên'); return; }
    if (f === 'mbuy') { const r = +U.sr, n = +$('#b-n').value, q = quoteMat(r, n); try { const b = await act('buyMat', r, n, q.total || 1); U.bn = 1; toast(`Đã mua ${vnN(b.n)} nguyên liệu ${RANKS[r]}, hết ${vnN(b.total)} Coin`); } finally { document.activeElement?.blur(); MK.at = 1; render(); } return; }
    if (f === 'bid') { const id = +e.target.dataset.id, n = +$('#bid').value; try { await act('bid', id, n); toast(`Đang dẫn đầu với ${vnN(n)} Coin`); } finally { close(); MK.at = 1; render(); } return; }
    const auc = U.sk === 'card' && Core.aucOnly(st, cardOf(U.sel)); if (auc) { await act('auction', +U.sel, +$('#s-p').value); MK.at = 1; U.mk = 'auc'; U.sp = ''; render(); toast(`Đã mở phiên đấu giá ${st.cfg.auction.hours} giờ`); return; }
    const p = +$('#s-p').value, n = U.sk === 'mat' ? +$('#s-n').value : 1;
    if (U.sk === 'mat') await act('listMat', +U.sr, n, p); else await act('list', +U.sel, p);
    U.mk = 'mine'; U.sn = 1; U.sp = ''; render(); toast(`Đã đăng bán ${n} ${U.sk === 'mat' ? 'nguyên liệu' : 'thẻ'}`);
  });
});
addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f && $('#list')) { FULL.clear(); F[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value; $('.fbtn').textContent = fBtn(); $('#list').innerHTML = V[tab === 'forge' ? 'forgeList' : tab !== 'market' ? 'invList' : U.mk === 'sell' ? 'sellList' : U.mk === 'auc' ? 'aucList' : 'marketList'](); watch(); }
  if (t.dataset.ch) choice[t.dataset.ch] = t.value;
  if (t.id === 'hq') document.querySelectorAll('.pickh button').forEach(b => b.hidden = !b.dataset.n.includes(t.value.toLowerCase()));
  if (t.id === 's-n' || t.id === 's-p') { U[t.id === 's-n' ? 'sn' : 'sp'] = t.value; $('#s-sum').innerHTML = sellSum(+($('#s-n')?.value || 1), +$('#s-p').value, U.sk === 'card' && Core.aucOnly(st, cardOf(U.sel))); }
  if (t.id === 'b-n') { U.bn = t.value; $('#b-sum').innerHTML = buySum(+U.sr, +t.value); }
});
addEventListener('change', e => {
  const p = e.target.dataset.cfg; if (!p) return; sync();
  const v = +e.target.value, ks = p.split('.'), l = ks.pop();
  if (v >= 0) ks.reduce((o, k) => o[k], st.cfg)[l] = /^(quickSell|fair|matFair|reward|quest|shop|evo)|price$/.test(p) ? Math.round(v) : v;
  render();
});
function newDay() {
  if (CLOUD) return refresh();
  sync();
  const g = Core.catchUp(st);
  if (g) { Core.log(st, `Ngày mới ${vn(st.date)}: nhận 1 Basic Pack điểm danh`); toast('Ngày mới: nhận 1 Basic Pack điểm danh'); }
  render();
}
function loadLive() {
  LIVE_ERR.e = '';
  fetch(CLOUD ? '/api/esports' : SRC + 'data/esports.json', CLOUD ? {} : { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))).then(j => {
    Core.setLive(j); sync(); if (CLOUD) return AC.ready && render();
    const out = Core.settleAll(st), n = out.reduce((a, x) => a + x.o.total, 0);
    if (out.length) toast(`Có kết quả ${out.length} trận: nhận ${n} Coin từ dự đoán`);
    render();
  }).catch(e => { LIVE_ERR.e = e.message; render(); });
}
A.reload = loadLive;
// Tài khoản và máy chủ. Bản chính thức: trình duyệt chỉ gửi lệnh (act.js), máy chủ tính rồi trả tiến trình mới về để vẽ
const AC = { ready: false, user: null, view: '', seen: 0, skew: 0 }, nowDate = () => Core.vnDate(Date.now() + AC.skew);
const quiet = () => Object.assign(new Error('Đang xử lý'), { quiet: 1 });
async function ask(url, body) {
  let r, j; try { r = await fetch(url, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: true } : { cache: 'no-store' }); if (r.status === 429) throw 0; j = await r.json(); } catch { if (r?.status === 429) throw Object.assign(new Error('Hôm nay game đã hết lượt truy cập, mở lại lúc 7h sáng. Thẻ và Coin vẫn còn nguyên'), { rule: 1 }); throw new Error('Mất kết nối máy chủ, kiểm tra mạng rồi thử lại'); }
  if (r.status === 401 && AC.ready) { AC.ready = false; AC.user = null; close(); render(); }
  if (!r.ok) throw Object.assign(new Error(j.error || 'Máy chủ đang lỗi, thử lại sau ít phút'), { rule: 1 });
  return j;
}
function take(j) {
  AC.skew = j.now - Date.now(); AC.seen = Date.now(); st = { ...j.st, cfg: Core.clone(Core.CFG0) };
  if (j.day) toast('Ngày mới: nhận 1 Basic Pack điểm danh');
  for (const x of (j.news || []).slice(-3)) toast(x);
  if (j.won?.length) toast(`Có kết quả ${j.won.length} trận: nhận ${j.won.reduce((a, b) => a + b, 0)} Coin từ dự đoán`);
}
let flying = false, held = null; // held: thay đổi đã hiện trên màn, đợi ngừng bấm mới gửi một lần
async function act(a, ...v) {
  if (!CLOUD) return Acts[a](st, ...v, /^(mini|gacha)$/.test(a) ? { old: true } : null);
  if (held) await flush();
  if (flying) throw quiet(); // bấm dồn: chỉ nhận lệnh đầu
  flying = true; document.documentElement.classList.add('wait');
  try { const j = await ask('/api/play', { a, v }); take(j); held?.fix(); if (a === 'arteams' && !AR.rank) AR.at = 1; return j.res; } finally { flying = false; document.documentElement.classList.remove('wait'); }
}
// Chọn tướng, xếp đội đấu trường: đổi hình ngay, gửi một lần sau khi ngừng chạm. Lệnh khác, đổi trang hoặc rời tab thì gửi luôn
async function later(key, send, fix, ms = 700) { // fix: đặt lại thay đổi vừa bấm trong lúc máy chủ đang trả lời lệnh trước
  if (!CLOUD) return save(); if (held && held.key !== key) await flush();
  clearTimeout(held?.t); held = { key, send, fix, t: setTimeout(() => run(flush), ms) };
}
const seat = set => { const A = Core.arena(st), T = Core.clone(A[set]), R = Core.clone(A.role?.[set] || [{}, {}, {}]); run(() => later('ar' + set, () => act('arteams', set, T, R), () => { const A = Core.arena(st); A[set] = T; (A.role ||= {})[set] = R; }, 3000)); };
async function flush() {
  if (!held) return; const { key, send, fix, t } = held; clearTimeout(t); held = null;
  try { await send(); render(); } catch (e) { if (e.quiet) return later(key, send, fix); await refresh(); throw e; }
}
async function refresh() {
  if (flying) return; if (held) return run(flush); let j;
  try { j = await ask('/api/play'); } catch (e) { if (AC.ready) return; AC.view = ''; return gate(e.message); }
  if (flying) return; // vừa có lệnh gửi đi: lấy kết quả của lệnh đó
  AC.asked = 1; AC.user = j.user; AC.ready = !!j.st; const first = AC.view === 'login'; if (j.st) { AC.view = ''; take(j); } else { AC.view = AC.back ? '' : AC.view; } AC.back = 0; if (first && j.st) doorOpen(); else render(); if (j.st && !AC.told) { AC.told = 1; setTimeout(notice, first ? 900 : 0); }
}
// Màn trước khi vào game: chỉ có một cách, tài khoản ATG Tools
function gate(err) {
  document.documentElement.classList.add('out');
  const v = err ? 'err' : AC.asked || AC.back ? 'login' : 'load'; if (v === AC.view) return; AC.view = v;
  document.documentElement.classList.toggle('door', v !== 'load'); // ảnh nền chỉ tải khi thật sự phải đăng nhập
  $('#main').innerHTML = v === 'load' ? '<p class="gate">Đang tải...</p>' : v === 'err' ? `<div class="panel gate"><h2>Chưa vào được game</h2><p>${esc(err)}</p><button class="pri" data-a="retry">Thử lại</button></div>`
    : `<section class="u050"><div class="lxfan" aria-hidden="true">${LEGFAN.map(id => `<div>${vipCard(player(id))}</div>`).join('')}</div><div class="u050-card"><span class="u050-glare" aria-hidden="true"></span><div class="u050-body"><h2>Đăng nhập</h2><p>Dùng tài khoản ATG Tools để chơi. Chưa có thì tạo miễn phí bằng Google ở bước sau.</p><a class="u211-bt" href="/api/auth/atg"><span class="u211-in"><span class="u211-lb">Đăng nhập bằng ATG Tools</span><svg class="u211-ar" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4"/></svg><span class="u211-dots" aria-hidden="true"><i></i><i></i><i></i></span></span></a><p class="fine">Bấm nút là đồng ý cho game nhận tên, mã tài khoản ATG Tools và mã tài khoản Google đã liên kết. Game không nhận email hay mật khẩu. <a href="privacy.html">Quyền riêng tư</a></p></div></div></section>`;
  if (v === 'login') { doorFx($('.u050')); if (AC.back && !AC.asked) $('.u050').classList.add('is-load', 'still'); } // vừa từ ATG Tools về: giữ nguyên màn cũ trong lúc tải
}
// Thông báo bản cập nhật và xử phạt: hiện mỗi lần vào web, mở lại bằng thanh ở đầu trang chính. Bản mới thì sửa NEWS, hết cần thì bỏ NEWS, notice(), thanh .news trong V.squad() và chỗ gọi trong refresh()
const NEWS = {
  date: '02/01/2027',
  items: [
    ['Giftcode ATG2027', ['Đổi từ 2.027 Coin thành 15 Pack: 1 Legend, 1 Champion, 8 Elite, 3 Position, 1 Coach, 1 Basic.', 'Ai đã nhập mã mà còn từ 2.027 Coin thì 2.027 Coin đó được đổi thành 15 Pack trên.', 'Thẻ, Coin, nguyên liệu có từ quà dùng trong game bình thường nhưng không bán được cho người khác.', 'Xóa tài khoản rồi lập lại thì không nhận giftcode và vốn tân thủ lần nữa.']],
    ['Sàn đấu giá', ['Thẻ nhà vô địch, Legends, SS, SSS chỉ bán qua đấu giá, mỗi phiên 24 giờ, mở ngay khi lên sàn.', 'Lượt sau cao hơn giá dẫn đầu ít nhất 50 Coin. Coin trả giá được giữ lại, bị vượt giá thì hoàn đủ.', 'Người bán chịu thuế 10% trên giá trúng. Không ai trả giá thì thẻ về kho, không mất thuế.']],
    ['Chợ', ['Thẻ S, S+ có giá sàn 400 Coin. Tin thấp hơn bị hủy, thẻ trả về kho.', 'Mặc định xếp bậc cao trước, cùng bậc thì giá thấp trước.', 'Nguyên liệu mua theo số lượng: hệ thống tự lấy giá rẻ nhất trước và hiện tổng Coin trước khi bấm mua.']],
    ['Đấu trường', ['Không giới hạn số trận. 5 trận thắng đầu mỗi ngày được 10 Coin.', 'Được gặp lại cùng một đối thủ. Tỷ lệ thắng chỉ tính lần gặp đầu trong ngày.']],
    ['Xếp hạng', ['Thêm BXH Tài sản và BXH Đấu trường ở mục Thi đấu, Xếp hạng.']],
    ['Hoàn tác giao dịch', ['Giao dịch thẻ S trở lên, nhà vô địch, Legends từ 00:00 ngày 01/01 được hoàn tác: thẻ về người bán, Coin về người mua.', 'Thẻ đã nâng cấp sau khi mua thì về mốc cũ, nguyên liệu trả lại người mua.', 'Xem Nhật ký ở trang Đội hình để biết giao dịch nào của bạn được hoàn tác.']],
  ],
  // [tên, tổng giá đã bán cho tài khoản phụ]
  bans: [['PETER', 349234], ['Satyr', 64888], ['SleepyDX', 33919], ['Top1Cresht', 26517], ['IAmNotHius', 16315], ['biii', 7917]],
};
function notice() {
  if (!$('#modal').hidden || $('#op')) return;
  modal(`<h2>Fix lỗi Patch</h2><p class="dim">Cập nhật ${NEWS.date}</p>
<section class="ban"><h3>Thông báo xử phạt</h3><p>${NEWS.bans.length} tài khoản sau lập tài khoản phụ nhập giftcode nhiều lần để dồn Coin, rồi xóa tài khoản phụ:</p><table><tr><th>Người chơi<th class="n">Coin dồn qua chợ</tr>${NEWS.bans.map(([n, c]) => `<tr><td><b>${esc(n)}</b><td class="n num">${vnN(c)}</tr>`).join('')}</table><p>Hình thức: thu hồi toàn bộ thẻ, nguyên liệu và Coin có từ tài khoản phụ, đưa về đội hình tân thủ, xóa hạng đấu trường. Coin tự kiếm từ thi đấu được giữ lại.</p></section>
<h3>Chi tiết cập nhật</h3><div class="note">${NEWS.items.map(([t, xs]) => `<div><b>${t}</b><ul>${xs.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div><div class="stick"><button class="pri" data-a="close">Đã hiểu</button></div>`); $('#modal').scrollTop = 0;
}
// Mở cửa vào game: ảnh nền phóng tới rồi tan, ba thẻ bay ra, trang chính hiện ngay bên dưới
function doorOpen() {
  const s = $('.u050'); if (!s) return render();
  const q = s.getBoundingClientRect(), box = document.createElement('div'); box.className = 'enter'; box.inert = true;
  s.style.cssText = `position:absolute;margin:0;top:${q.top}px;left:${q.left}px;width:${q.width}px`; box.append(s); document.body.append(box); render();
  setTimeout(() => box.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1000);
}
// Lucian #050, #211: thẻ nghiêng theo chuột, nút báo đang chuyển trang
function doorFx(root) {
  const set = (k, v) => root.style.setProperty(k, v), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const q = root.getBoundingClientRect(), x = (e.clientX - q.left) / q.width, y = (e.clientY - q.top) / q.height;
    root.classList.add('is-live'); set('--mx', (x * 100).toFixed(1) + '%'); set('--my', (y * 100).toFixed(1) + '%'); if (still) return;
    set('--tx', (x - .5).toFixed(3)); set('--ty', (y - .5).toFixed(3)); set('--ry', ((x - .5) * 14).toFixed(2) + 'deg'); set('--rx', ((.5 - y) * 10).toFixed(2) + 'deg');
  });
  root.addEventListener('pointerleave', () => { root.classList.remove('is-live'); set('--rx', '0deg'); set('--ry', '0deg'); set('--tx', 0); set('--ty', 0); });
  root.querySelector('.u211-bt').addEventListener('click', e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) root.classList.add('is-load'); });
  addEventListener('pageshow', e => e.persisted && root.classList.remove('is-load')); // bấm Quay lại từ ATG Tools
}
const send = async (url, method) => { let r; try { r = await fetch(url, { method, headers: { 'content-type': 'application/json' }, body: '{}' }); } catch {} if (!r?.ok) throw Object.assign(new Error('Chưa làm được, kiểm tra mạng rồi thử lại'), { rule: 1 }); location.replace('./'); };
const accPanel = () => !CLOUD ? '' : `<div class="panel mt"><h3>Tài khoản: ${esc(AC.user.name)}</h3><p>Đăng nhập bằng ATG Tools.</p><div class="row mt"><button data-a="logout">Đăng xuất</button><button data-a="delacc">Xóa tài khoản game</button>${AC.user.fraud != null ? `<button class="${AC.user.fraud ? 'pri' : ''}" data-a="tab" data-v="fraud">Kiểm soát gian lận${AC.user.fraud ? ` (${AC.user.fraud})` : ''}</button>` : ''}</div><p class="dim mt"><a href="privacy.html">Quyền riêng tư</a></p></div>`;
Object.assign(A, {
  retry: () => { AC.view = ''; return refresh(); },
  delacc: () => modal('<h2>Xóa tài khoản game?</h2><p>Toàn bộ thẻ và Coin bị xóa hẳn, không lấy lại được. Lập lại tài khoản thì không nhận giftcode và vốn tân thủ lần nữa. Tài khoản ATG Tools vẫn còn.</p><div class="row mt"><button data-a="delgo" data-sure="Bấm lần nữa để xóa hẳn">Xóa vĩnh viễn</button><button class="pri" data-a="close">Giữ lại</button></div>'),
  delgo: () => send('/api/auth/account', 'DELETE'),
  logout: () => send('/api/auth/logout', 'POST'),
});
if (new URLSearchParams(location.search).has('fx')) globalThis.showPack = showPack; // ?fx: soi màn mở thẻ với thẻ tự chọn
$('#cog').innerHTML = IC.cog; $('#me').innerHTML = IC.me; $('#snd').innerHTML = IC.snd;
if (CLOUD) { const q = new URLSearchParams(location.search).get('login'); if (q) { history.replaceState(null, '', location.pathname); AC.back = q === 'ok'; if (!AC.back) toast('Đăng nhập chưa thành công, thử lại nhé', 1); } render(); }
newDay();
checkAdmin().catch(() => {});
loadLive();
document.addEventListener('visibilitychange', () => { if (CLOUD && AC.ready && !document.hidden && $('#modal').hidden && !$('#op') && Date.now() - AC.seen > 18e4) refresh(); if (document.hidden && held) run(flush); }); // vừa chơi ở máy khác
setInterval(() => { if (CLOUD && AC.ready && idle()) fresh(); }, 5e3); // chợ, đấu trường tự cập nhật khi đang xem
// Để mở qua nửa đêm vẫn sang ngày mới
setInterval(() => { if ((!CLOUD || AC.ready && !document.hidden) && nowDate() !== st.date) newDay(); }, 60e3);
}