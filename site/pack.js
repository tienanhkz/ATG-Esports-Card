// Bao bì Pack 2D giả 3D: mép ép răng cưa, nếp foil, phản sáng. Mọi loại chung dáng, khác màu và biểu tượng.
{
const C = { // nền, nền tối, màu nhấn, biểu tượng
  Basic:    ['#26262b', '#0c0c0e', '#ffd23f', 'atg'],
  Premium:  ['#1d4fa8', '#0a1a3d', '#7cc4ff', 'star'],
  Position: ['#6b3d1c', '#24130a', '#f0b27a', 'aim'],
  Club:     ['#8a1626', '#2a050b', '#ff6b7b', 'shield'],
  Coach:    ['#126a66', '#06201f', '#5ff0d8', 'headset'],
  Event:    ['#7a5a00', '#241a00', '#ffe15a', 'flag'],
  Elite:    ['#4b2490', '#140829', '#cfa8ff', 'crown'],
};
const ICON = {
  atg: '<path d="M4 20L10 4h3L7 20zM10 20L16 4h3l-6 16zM16 20l3-8h3l-3 8z"/>',
  star: '<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z"/>',
  aim: '<path d="M12 2a10 10 0 110 20 10 10 0 010-20zm0 3a7 7 0 100 14 7 7 0 000-14zm-1 3h2v3h3v2h-3v3h-2v-3H8v-2h3z"/>',
  shield: '<path d="M12 2l9 3.5v6c0 5.2-3.7 9.4-9 10.5-5.3-1.1-9-5.3-9-10.5v-6zm0 4.5L7 8.4v3.3c0 2.9 2 5.4 5 6.3 3-.9 5-3.4 5-6.3V8.4z"/>',
  headset: '<path d="M12 3a8 8 0 00-8 8v6a2 2 0 002 2h2v-7H6v-1a6 6 0 0112 0v1h-2v7h1.5c-.6 1-1.8 1.5-3.5 1.5h-2v1.5h2c3 0 5-1.4 5.7-3.4.2-.3.3-.6.3-1.1V11a8 8 0 00-8-8z"/>',
  flag: '<path d="M5 2h2v20H5zM8 3h12l-3 5 3 5H8z"/>',
  crown: '<path d="M2 7l5 4 5-7 5 7 5-4-2 12H4zm2 13h16v2H4z"/>',
};
// Thân gói: mép trên, dưới răng cưa; hai cạnh hơi phồng
let top = 'M0 12', bot = '';
for (let x = 0; x < 200; x += 10) top += ` L${x + 5} 5 L${x + 10} 12`;
for (let x = 200; x > 0; x -= 10) bot += ` L${x - 5} 275 L${x - 10} 268`;
const BODY = `${top} Q206 140 200 268${bot} Q-6 140 0 12Z`;
globalThis.packArt = (t, cls = '') => {
  const [a, b, ac, ic] = C[t] || C.Basic, id = 'pk' + t;
  return `<svg class="pack ${cls}" viewBox="-8 0 216 280" aria-hidden="true"><defs>
<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2=".35"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".46" stop-color="#fff" stop-opacity=".32"/><stop offset=".52" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".12" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
<pattern id="${id}p" width="4" height="8" patternUnits="userSpaceOnUse"><rect width="1.6" height="8" fill="#000" opacity=".35"/><rect x="2" width=".8" height="8" fill="#fff" opacity=".12"/></pattern>
<clipPath id="${id}c"><path d="${BODY}"/></clipPath></defs>
<path d="${BODY}" fill="url(#${id}b)"/>
<g clip-path="url(#${id}c)">
<path d="M150 0H216V70L64 280H0V250Z" fill="${ac}"/><path d="M172 0H216V40L94 280H70Z" fill="#fff" opacity=".18"/>
<path d="M36 0h10l-6 280H28z" fill="#fff" opacity=".07"/><path d="M118 0h7l22 280h-9z" fill="#000" opacity=".2"/><path d="M90 0h3l3 280h-4z" fill="#fff" opacity=".06"/>
<rect x="-8" width="216" height="280" fill="url(#${id}e)"/>
<rect class="sheen" x="-8" width="216" height="280" fill="url(#${id}s)"/>
<rect x="-8" y="0" width="216" height="26" fill="url(#${id}p)"/><rect x="-8" y="0" width="216" height="26" fill="#000" opacity=".18"/>
<rect x="-8" y="252" width="216" height="28" fill="url(#${id}p)"/><rect x="-8" y="252" width="216" height="28" fill="#000" opacity=".18"/>
<path d="M-8 26H216M-8 252H216" stroke="#fff" stroke-opacity=".25" stroke-width="1"/>
</g>
<path d="${BODY}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/>
<text x="22" y="74" font-family="Barlow,sans-serif" font-style="italic" font-weight="800" font-size="38" fill="${t === 'Basic' ? '#ffd23f' : '#fff'}">ATG</text>
<text x="24" y="88" font-family="Barlow,sans-serif" font-weight="700" font-size="9" letter-spacing="1.5" fill="#fff" opacity=".75">ESPORTS CARD</text>
<text x="20" y="178" font-family="Barlow,sans-serif" font-style="italic" font-weight="800" font-size="${t.length > 6 ? 30 : 36}" fill="#fff">${t.toUpperCase()}</text>
<text x="20" y="210" font-family="Barlow,sans-serif" font-style="italic" font-weight="800" font-size="36" fill="#fff">PACK</text>
<circle cx="158" cy="216" r="21" fill="#000" fill-opacity=".45" stroke="${ac}" stroke-width="2"/>
<g transform="translate(146 204)" fill="${ac}">${ICON[ic]}</g>
</svg>`;
};
}
