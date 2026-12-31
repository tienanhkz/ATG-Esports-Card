// Khung thẻ vẽ theo mẫu thẻ NUNU (toạ độ pixel của ảnh mẫu 1024×1536).
// Màu lấy từ biến CSS của từng Rank (--p0 --p1 --p2 --ln --trim), xem card.css.
// Lớp VIP phủ thêm lên khung thường: tia sáng, vòng nguyệt quế, vương miện, viền vàng đôi
function VIP() {
  const P = (r, a) => [512 + r * Math.cos(a), 600 + r * Math.sin(a)].map(n => n.toFixed(0)).join(' ');
  const rays = Array.from({ length: 28 }, (_, i) => { const a = i * Math.PI / 14, w = i % 2 ? .035 : .06; return `<path d="M${P(60, a)}L${P(1100, a - w)}L${P(1100, a + w)}Z"/>`; }).join('');
  const leaf = Array.from({ length: 11 }, (_, i) => { const a = 2.02 + i * .2, x = 512 + 385 * Math.cos(a), y = 560 + 385 * Math.sin(a), d = a * 180 / Math.PI + 90; return [-32, 32].map(k => `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(d + k).toFixed(0)})" d="M0 0C26 -14 62 -14 92 0C62 14 26 14 0 0Z"/>`).join(''); }).join('');
  const bits = Array.from({ length: 34 }, (_, i) => { const x = 90 + (i * 263) % 850, y = 150 + (i * 397) % 760; return `<rect x="${x}" y="${y}" width="${7 + i % 3 * 4}" height="${14 + i % 4 * 3}" transform="rotate(${i * 47 % 180} ${x} ${y})" opacity="${(.35 + i % 4 * .15).toFixed(2)}"/>`; }).join('');
  return `<radialGradient id="gRay" gradientUnits="userSpaceOnUse" cx="512" cy="600" r="760"><stop offset="0" stop-color="#fff0b8" stop-opacity=".75"/><stop offset=".55" stop-color="#e8b94a" stop-opacity=".3"/><stop offset="1" stop-color="#e8b94a" stop-opacity="0"/></radialGradient>
<clipPath id="cVip"><path d="M144 58H420L442 76H635L658 58H888L970 140V788L954 804V1128H51V1024L67 1008V136Z"/></clipPath>
<symbol id="vipback" viewBox="0 0 1024 1536"><g clip-path="url(#cVip)"><g fill="url(#gRay)">${rays}</g><g fill="url(#gGold)" opacity=".62">${leaf}<g transform="matrix(-1 0 0 1 1024 0)">${leaf}</g></g><g fill="#f7d06a">${bits}</g></g></symbol>
<symbol id="vipfront" viewBox="0 0 1024 1536">
<path fill="none" stroke="url(#gGold)" stroke-width="9" stroke-linejoin="round" d="M128 27H430L452 45H625L648 27H900L1000 127V800L984 816V1392L880 1510H593L576 1493H128L23 1388V1012L39 996V118Z"/>
<path style="fill:var(--p0)" stroke="url(#gGold)" stroke-width="5" d="M392 20H632L604 122L512 160L420 122Z"/>
<path fill="url(#gGold)" d="M448 104L436 44L474 72L512 26L550 72L588 44L576 104ZM450 112H574V124H450Z"/><circle cx="512" cy="84" r="9" fill="#17a07c"/>
<path style="fill:var(--p0)" stroke="url(#gGold)" stroke-width="4" d="M75 462H292L318 488V562L292 588H75Z"/>
<path fill="url(#gGold)" d="M954 830L880 900V914L954 846ZM954 866L904 912V926L954 882ZM67 700L118 752V738L67 684Z"/>
</symbol>`;
}
// Hoa văn theo mùa: xuân là cánh hoa, hè là mặt trời, đông là bông tuyết. Thẻ Legends: biểu tượng Liên Quân lớn giữa quầng sáng và tàn lửa
function THEME() {
  const spot = i => [110 + (i * 331) % 800, 170 + (i * 197) % 700], deg = i => (i * 67) % 360;
  const petal = Array.from({ length: 16 }, (_, i) => { const [x, y] = spot(i); return `<path transform="translate(${x} ${y}) rotate(${deg(i)}) scale(${(1.1 + i % 4 * .45).toFixed(2)})" d="M0 0C16 -22 44 -20 52 -4L44 2L52 8C42 22 14 20 0 0Z" opacity="${(.3 + i % 3 * .18).toFixed(2)}"/>`; }).join('');
  const arm = [0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a})" d="M0 0V-46M0 -20L-13 -33M0 -20L13 -33M0 -34L-8 -42M0 -34L8 -42"/>`).join('');
  const flake = Array.from({ length: 13 }, (_, i) => { const [x, y] = spot(i); return `<g transform="translate(${x} ${y}) rotate(${deg(i)}) scale(${(.55 + i % 4 * .3).toFixed(2)})" opacity="${(.3 + i % 3 * .2).toFixed(2)}">${arm}</g>`; }).join('');
  const sun = Array.from({ length: 12 }, (_, i) => { const [x, y] = spot(i); return `<g transform="translate(${x} ${y}) rotate(${deg(i)}) scale(${(.6 + i % 4 * .3).toFixed(2)})" opacity="${(.3 + i % 3 * .2).toFixed(2)}"><circle r="14" fill="#ffe7a0" stroke="none"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path transform="rotate(${a})" d="M0 -24V-${a % 90 ? 34 : 42}"/>`).join('')}</g>`; }).join('');
  const P = (r, a) => [512 + r * Math.cos(a), 560 + r * Math.sin(a)].map(n => n.toFixed(0)).join(' '), ray = Array.from({ length: 48 }, (_, i) => { const a = i * Math.PI / 24, w = [.012, .03, .018][i % 3]; return `<path d="M${P(330, a)}L${P(1100, a - w)}L${P(1100, a + w)}Z"/>`; }).join('');
  const ember = Array.from({ length: 40 }, (_, i) => { const [x, y] = spot(i * 3 + 1), r = 2 + i % 4 * 2; return `<path d="M${x} ${y - r * 2}l${r} ${r * 2}-${r} ${r * 2}-${r}-${r * 2}z" opacity="${(.35 + i % 5 * .13).toFixed(2)}"/>`; }).join('');
  return `<symbol id="spring" viewBox="0 0 1024 1536"><g fill="#ffb3d4">${petal}</g></symbol><symbol id="summer" viewBox="0 0 1024 1536"><g fill="none" stroke="#ffe7a0" stroke-width="6" stroke-linecap="round">${sun}</g></symbol><symbol id="winter" viewBox="0 0 1024 1536"><g fill="none" stroke="#d9f1ff" stroke-width="5" stroke-linecap="round">${flake}</g></symbol>
<radialGradient id="gLeg" gradientUnits="userSpaceOnUse" cx="512" cy="560" r="720"><stop offset="0" stop-color="#ffe9a6" stop-opacity=".95"/><stop offset=".42" stop-color="#c98a1c" stop-opacity=".55"/><stop offset="1" stop-color="#5a1206" stop-opacity=".1"/></radialGradient>
<symbol id="legback" viewBox="0 0 1024 1536"><g clip-path="url(#cVip)"><circle cx="512" cy="560" r="700" fill="url(#gLeg)" opacity=".5"/><g fill="url(#gLeg)">${ray}</g><g transform="translate(512 560) scale(.68)" opacity=".5"><use href="#aovh"/><use href="#aovh" transform="rotate(180)"/></g><g fill="none" stroke="url(#gGold)"><circle cx="512" cy="560" r="330" stroke-width="5" opacity=".8"/><circle cx="512" cy="560" r="352" stroke-width="2" opacity=".6" stroke-dasharray="4 14"/></g><g fill="#ffd977">${ember}</g></g></symbol>`;
}
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3cf"/><stop offset=".28" stop-color="#d9b77a"/><stop offset=".5" stop-color="#f7e2b0"/><stop offset=".74" stop-color="#b8915a"/><stop offset="1" stop-color="#f5ddb0"/></linearGradient>
<linearGradient id="gSilver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".28" stop-color="#a9b0ba"/><stop offset=".5" stop-color="#eef1f5"/><stop offset=".74" stop-color="#8a929c"/><stop offset="1" stop-color="#e6e9ee"/></linearGradient>
<linearGradient id="gBronze" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd8b0"/><stop offset=".28" stop-color="#a86a3c"/><stop offset=".5" stop-color="#f0b888"/><stop offset=".74" stop-color="#7d4a24"/><stop offset="1" stop-color="#e8a878"/></linearGradient>
<linearGradient id="gHolo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9fff0"/><stop offset=".3" stop-color="#c6c9ff"/><stop offset=".55" stop-color="#ffc4ea"/><stop offset=".8" stop-color="#fff0a8"/><stop offset="1" stop-color="#b9fff0"/></linearGradient>
<linearGradient id="gShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<linearGradient id="gBand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
<pattern id="hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="3" height="16" fill="#fff" opacity=".16"/></pattern>
<symbol id="cardback" viewBox="0 0 1024 1536">
<path style="fill:var(--trim)" d="M128 27H430L452 45H625L648 27H900L1000 127V800L984 816V1392L880 1510H593L576 1493H128L23 1388V1012L39 996V118Z"/>
<path style="fill:var(--p0)" d="M134 41H426L448 59H629L652 41H894L986 133V794L970 810V1386L874 1496H599L582 1479H134L37 1382V1018L53 1002V124Z"/>
<path style="fill:var(--p1);stroke:var(--ln)" stroke-width="2" d="M144 58H420L442 76H635L658 58H888L970 140V788L954 804V1378L866 1480H606L589 1463H140L51 1374V1024L67 1008V136Z"/>
<path fill="url(#gShade)" d="M144 58H420L442 76H635L658 58H888L970 140V788L954 804V1378L866 1480H606L589 1463H140L51 1374V1024L67 1008V136Z"/>
<path fill="#fff" opacity=".05" d="M540 140H954V640Z"/><path fill="#fff" opacity=".035" d="M300 140H560L380 420Z"/>
<path fill="url(#hatch)" d="M860 250L954 190V700L790 820Z"/>
<path fill="url(#hatch)" d="M23 1012L51 1024V1374L23 1388Z"/>
<path fill="url(#hatch)" d="M150 66H415L430 80H150Z"/>
<path fill="none" style="stroke:var(--ln)" stroke-width="1.5" opacity=".55" d="M150 84H415L437 102H640L662 84H880"/>
</symbol>
<symbol id="cardrear" viewBox="0 0 1024 1536">
<path style="fill:var(--trim)" d="M128 27H430L452 45H625L648 27H900L1000 127V800L984 816V1392L880 1510H593L576 1493H128L23 1388V1012L39 996V118Z"/>
<path style="fill:var(--p0)" d="M134 41H426L448 59H629L652 41H894L986 133V794L970 810V1386L874 1496H599L582 1479H134L37 1382V1018L53 1002V124Z"/>
<path fill="#111114" stroke="#ffd23f" stroke-width="2" d="M144 58H420L442 76H635L658 58H888L970 140V788L954 804V1378L866 1480H606L589 1463H140L51 1374V1024L67 1008V136Z"/>
<g transform="translate(512 768)"><path fill="none" stroke="#ffd23f" stroke-width="2" opacity=".3" d="M0-664L388 0 0 664-388 0Z"/><path fill="none" stroke="#ffd23f" stroke-width="2" opacity=".14" d="M0-610L356 0 0 610-356 0Z"/>
<g transform="scale(.76)"><path id="aovh" fill="url(#gGold)" d="M0-642L203-205C250-104 313-27 388 0C313 27 250 104 203 205L96 428L33 294L149 42Q156 32 234 0Q156-32 149-42L-63-508Z"/><use href="#aovh" transform="rotate(180)"/><path fill="url(#gGold)" d="M0-161L75 0 0 161-75 0Z"/></g></g>
<path fill="url(#gShade)" d="M144 58H420L442 76H635L658 58H888L970 140V788L954 804V1378L866 1480H606L589 1463H140L51 1374V1024L67 1008V136Z"/>
</symbol>
<symbol id="cardedge" viewBox="0 0 1024 1536"><path style="fill:var(--ln)" d="M128 27H430L452 45H625L648 27H900L1000 127V800L984 816V1392L880 1510H593L576 1493H128L23 1388V1012L39 996V118Z"/></symbol>
<symbol id="cardwhite" viewBox="0 0 1024 1536"><path fill="#fff" d="M128 27H430L452 45H625L648 27H900L1000 127V800L984 816V1392L880 1510H593L576 1493H128L23 1388V1012L39 996V118Z"/></symbol>
<symbol id="cardfront" viewBox="0 0 1024 1536">
<path style="fill:var(--p0)" opacity=".93" d="M92 88H300L345 133V275L302 318H92Z"/>
<path fill="url(#hatch)" d="M76 136L92 124V304L76 316Z"/>
<path fill="none" style="stroke:var(--trim)" stroke-width="2.5" d="M125 158H236L246 149H312"/>
<path style="fill:var(--ln)" d="M110 333H187L222 360V411L187 438H110L75 411V360Z"/>
<path style="fill:var(--p0)" d="M114 342H183L212 365V406L183 429H114L85 406V365Z"/>
<path fill="none" style="stroke:var(--ln)" stroke-width="1.5" opacity=".7" d="M119 350H178L203 369V402L178 421H119L94 402V369Z"/>
<path style="fill:var(--p0);stroke:var(--ln)" stroke-width="1.5" opacity=".95" d="M750 68H936L952 84V170H722V96Z"/>
<path style="fill:var(--p0);stroke:var(--ln)" stroke-width="1.5" opacity=".95" d="M718 170H952V248H694V194Z"/>
<path fill="none" style="stroke:var(--ln)" stroke-width="1.5" d="M715 234H936"/>
<path style="fill:var(--p0)" opacity=".96" d="M51 1128H954V1378L866 1480H606L589 1463H140L51 1374Z"/>
<path fill="none" style="stroke:var(--ln)" stroke-width="1.5" opacity=".4" d="M64 1146H940V1370L860 1466H612L596 1450H146L64 1368Z"/>
<path style="fill:var(--p2)" d="M68 992H954V1040L862 1128H100L68 1098Z"/>
<path fill="url(#gBand)" d="M68 992H954V1040L862 1128H100L68 1098Z"/>
<path fill="url(#hatch)" d="M68 992H250L140 1128H100L68 1098Z"/><path fill="url(#hatch)" d="M780 1128H862L954 1040V992H900Z"/>
<path fill="none" style="stroke:var(--ln)" stroke-width="2.5" d="M100 1128H862L954 1040"/>
<path fill="none" style="stroke:var(--ln)" stroke-width="1.5" opacity=".5" d="M112 1140H858"/>
<path style="fill:var(--trim)" d="M60 978H255L298 950H726L769 978H964V994H763L720 966H304L261 994H60Z"/>
<path style="fill:var(--p0);stroke:var(--ln)" stroke-width="2" d="M324 948H700L722 970L700 992H324L302 970Z"/>
<rect x="100" y="1442" width="58" height="9" style="fill:var(--ln)"/><rect x="885" y="1442" width="45" height="9" style="fill:var(--ln)"/>
<path fill="none" style="stroke:var(--ln)" stroke-width="1.5" opacity=".6" d="M96 1428H362L380 1440H905"/>
<path fill="none" style="stroke:var(--ln)" stroke-width="3" opacity=".8" d="M160 1484H290"/>
</symbol>
${VIP()}${THEME()}</defs></svg>`);
