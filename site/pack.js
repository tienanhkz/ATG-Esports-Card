// Bao bì Pack theo mẫu: túi foil đen bóng, mép ép răng cưa có gờ, viền sáng nếp gập, dải màu chéo.
// Toạ độ theo ảnh mẫu 620×790. Mọi loại chung dáng, khác màu nhấn và biểu tượng.
{
const C = { // màu nền thân, màu nhấn sáng, màu nhấn tối, biểu tượng
  Basic:    ['#060607', '#f7bd1f', '#d1920b', ''],
  Premium:  ['#060b18', '#5fb2ff', '#2a74d6', 'star'],
  Position: ['#0f0905', '#f0a868', '#c06c2c', 'aim'],
  Club:     ['#12040a', '#ff5468', '#c41f36', 'shield'],
  Coach:    ['#031110', '#45e6cb', '#12a58c', 'headset'],
  Event:    ['#0d0a02', '#ffe15a', '#e0a800', 'flag'],
  Elite:    ['#0b0518', '#c89cff', '#8045e0', 'crown'],
};
const ICON = {
  star: '<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z"/>',
  aim: '<path d="M12 2a10 10 0 110 20 10 10 0 010-20zm0 3a7 7 0 100 14 7 7 0 000-14zm-1 3h2v3h3v2h-3v3h-2v-3H8v-2h3z"/>',
  shield: '<path d="M12 2l9 3.5v6c0 5.2-3.7 9.4-9 10.5-5.3-1.1-9-5.3-9-10.5v-6zm0 4.5L7 8.4v3.3c0 2.9 2 5.4 5 6.3 3-.9 5-3.4 5-6.3V8.4z"/>',
  headset: '<path d="M12 3a8 8 0 00-8 8v6a2 2 0 002 2h2v-7H6v-1a6 6 0 0112 0v1h-2v7h1.5c-.6 1-1.8 1.5-3.5 1.5h-2v1.5h2c3 0 5-1.4 5.7-3.4.2-.3.3-.6.3-1.1V11a8 8 0 00-8-8z"/>',
  flag: '<path d="M5 2h2v20H5zM8 3h12l-3 5 3 5H8z"/>',
  crown: '<path d="M2 7l5 4 5-7 5 7 5-4-2 12H4zm2 13h16v2H4z"/>',
};
// Răng cưa mép ngoài cùng
let top = 'M40 31', bot = '';
for (let x = 40; x < 580; x += 9) top += ` L${x + 4.5} 24 L${x + 9} 31`;
for (let x = 580; x > 40; x -= 9) bot += ` L${x - 4.5} 766 L${x - 9} 759`;
// Túi: mép ép rộng hơn thân một chút, thân hơi phồng hai bên
const BAG = `${top} L580 31 L580 92 Q575 96 574 104 Q579 400 574 690 Q575 698 580 702 L580 759${bot} L40 759 L40 702 Q45 698 46 690 Q41 400 46 104 Q45 96 40 92Z`;
const BODY = 'M46 92 H574 Q579 400 574 702 H46 Q41 400 46 92Z';
const crimp = y => `<rect x="40" y="${y}" width="540" height="62" fill="url(#pkV)"/>${[14, 30, 46].map(d => `<path d="M40 ${y + d}H580" stroke="#fff" stroke-opacity=".38" stroke-width="2"/><path d="M40 ${y + d + 3}H580" stroke="#000" stroke-opacity=".6" stroke-width="2"/>`).join('')}`;
let defs = false;
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<pattern id="pkV" width="7" height="62" patternUnits="userSpaceOnUse"><rect width="7" height="62" fill="#1c1c20"/><rect width="2.4" height="62" fill="#f4f4f8" opacity=".8"/><rect x="2.4" width="1.2" height="62" fill="#8a8a92" opacity=".6"/></pattern>
<linearGradient id="pkSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".012" stop-color="#fff" stop-opacity=".15"/><stop offset=".03" stop-color="#fff" stop-opacity=".55"/><stop offset=".045" stop-color="#fff" stop-opacity="0"/><stop offset=".955" stop-color="#fff" stop-opacity="0"/><stop offset=".97" stop-color="#fff" stop-opacity=".5"/><stop offset=".988" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></linearGradient>
<linearGradient id="pkTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".02" stop-color="#fff" stop-opacity=".1"/><stop offset=".045" stop-color="#fff" stop-opacity=".3"/><stop offset=".07" stop-color="#fff" stop-opacity="0"/><stop offset=".94" stop-color="#fff" stop-opacity="0"/><stop offset=".965" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient>
<linearGradient id="pkGl" x1="0" y1="0" x2="1" y2="1"><stop offset=".15" stop-color="#fff" stop-opacity="0"/><stop offset=".32" stop-color="#fff" stop-opacity=".1"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".07"/><stop offset=".78" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="pkW" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".009 .013" numOctaves="4" seed="7" result="n"/><feSpecularLighting in="n" surfaceScale="7" specularConstant="1" specularExponent="34" lighting-color="#fff" result="s"><feDistantLight azimuth="230" elevation="38"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in"/></filter>
<filter id="pkB" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="1.6"/></filter>
<clipPath id="pkC"><path d="${BAG}"/></clipPath></defs></svg>`;
globalThis.packArt = (t, cls = '') => {
  if (!defs) { document.body.insertAdjacentHTML('afterbegin', DEFS); defs = true; }
  const [base, a1, a2, ic] = C[t] || C.Basic, id = 'pk' + t, T = t.toUpperCase(), long = T.length > 5;
  return `<svg class="pack ${cls}" viewBox="30 14 560 762" aria-hidden="true"><defs>
<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a1}"/><stop offset=".45" stop-color="${a2}"/><stop offset=".6" stop-color="${a1}"/><stop offset="1" stop-color="${a2}"/></linearGradient>
<radialGradient id="${id}b" cx=".45" cy=".42" r=".75"><stop offset="0" stop-color="${base}"/><stop offset=".8" stop-color="${base}"/><stop offset="1" stop-color="#26262c"/></radialGradient></defs>
<g clip-path="url(#pkC)">
<path d="${BAG}" fill="url(#${id}b)"/>
<path d="M300 92 L574 92 L574 250 L170 702 L40 702Z" fill="#fff" opacity=".035"/>
<path d="M574 245 L574 415 L335 702 L170 702Z" fill="url(#${id}s)"/>
<path d="M574 245 L574 300 L215 702 L170 702Z" fill="#fff" opacity=".12"/>
<clipPath id="${id}k"><path d="M574 245 L574 415 L335 702 L170 702Z"/></clipPath><rect clip-path="url(#${id}k)" x="40" y="92" width="540" height="610" fill="#000" filter="url(#pkW)" opacity=".55" style="mix-blend-mode:screen"/><path clip-path="url(#${id}k)" d="M574 300 L260 702 M574 360 L300 702" stroke="#000" stroke-opacity=".18" stroke-width="14" filter="url(#pkB)"/>
<rect class="sheen" x="40" y="92" width="540" height="610" fill="url(#pkGl)"/>
<rect x="40" y="92" width="540" height="610" fill="#000" filter="url(#pkW)" opacity=".2" style="mix-blend-mode:screen"/>
<path d="${BODY}" fill="url(#pkSide)"/><path d="${BODY}" fill="url(#pkTop)"/>
<path d="M58 120 Q50 400 60 680 M560 118 Q570 380 558 682" stroke="#fff" stroke-width="3" opacity=".6" fill="none" filter="url(#pkB)"/>
<path d="M70 110 Q300 100 548 112 M74 686 Q300 694 546 684" stroke="#fff" stroke-width="3" opacity=".45" fill="none" filter="url(#pkB)"/>
<path d="M60 140 L92 104 M548 104 L566 150 M58 650 L96 690 M560 640 L530 690 M300 104 Q330 140 310 170 M180 690 Q210 660 250 694" stroke="#fff" stroke-width="2.4" opacity=".35" fill="none" filter="url(#pkB)"/>
${crimp(28)}${crimp(700)}
</g>
<path d="${BAG}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
<text x="112" y="212" font-family="Barlow,sans-serif" font-style="italic" font-weight="800" font-size="96" fill="${a1}">ATG</text>
<text x="118" y="250" font-family="Barlow,sans-serif" font-weight="700" font-size="25" letter-spacing="1" fill="#f2f2f2">ESPORTS CARD</text>
<text x="108" y="402" font-family="Barlow,sans-serif" font-style="italic" font-weight="800" font-size="96" fill="#ececec" ${long ? 'textLength="400" lengthAdjust="spacingAndGlyphs"' : ''}>${T}</text>
<text x="108" y="484" font-family="Barlow,sans-serif" font-style="italic" font-weight="800" font-size="96" fill="#ececec">PACK</text>
<g fill="${a1}">${[0, 1, 2].map(i => `<path d="M${120 + i * 30} 612 L${142 + i * 30} 562 L${158 + i * 30} 562 L${136 + i * 30} 612Z"/>`).join('')}</g>
${ic ? `<circle cx="252" cy="587" r="30" fill="none" stroke="${a1}" stroke-width="4"/><g transform="translate(232 567) scale(1.67)" fill="${a1}">${ICON[ic]}</g>` : ''}
</svg>`;
};
}
