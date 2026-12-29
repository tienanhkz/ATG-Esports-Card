// Hình nguyên liệu tám bậc, vẽ bằng SVG: đá thô → quặng → tinh thể → cụm tinh thể → ngọc có khung → ngọc lửa → ngọc vương miện → sao lăng kính.
{
const COL = ['#8d95a3', '#c98a55', '#6fb6cc', '#4a86f5', '#a566f2', '#e4485f', '#e8bd35', '#ff9ad8'];
// Pha màu: t > 0 về trắng, t < 0 về đen
const tint = (h, t) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t)).toString(16).padStart(2, '0'); }).join('');
const poly = (ps, c, x = '') => `<path d="M${ps.map(p => p.map(v => +v.toFixed(1)).join(' ')).join('L')}z" fill="${c}" ${x}/>`;
const at = (cx, cy, r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)], T = Math.PI * 2;
const glow = (c, o) => `<radialGradient id="mg${c.slice(1)}"><stop offset=".25" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="50" cy="50" r="50" fill="url(#mg${c.slice(1)})"/>`;
// Viên ngọc giác cắt nhìn từ trên: mặt hướng sáng (trên trái) sáng hơn
const gem = (cx, cy, r, n, col, turn = 0) => Array.from({ length: n }, (_, i) => {
  const a = turn + i * T / n, b = a + T / n, l = Math.cos((a + b) / 2 + .8), c = typeof col === 'function' ? col(i) : col;
  return poly([at(cx, cy, r, a), at(cx, cy, r, b), at(cx, cy, r * .58, b), at(cx, cy, r * .58, a)], tint(c, l * .5 - .08)) + poly([at(cx, cy, r * .58, a), at(cx, cy, r * .58, b), [cx, cy]], tint(c, .28 + l * .3));
}).join('') + poly([at(cx, cy, r * .5, -1.2), at(cx, cy, r * .5, -.2), at(cx, cy, r * .22, -.7)], '#fff', 'opacity=".75"');
// Tinh thể đứng: ba mặt dọc và hai mặt chóp, gốc ở (x, y), nghiêng deg độ
const shard = (x, y, w, h, deg, c) => `<g transform="translate(${x} ${y}) rotate(${deg})">${poly([[-w, -h * .72], [-w * .25, -h * .66], [-w * .25, 0], [-w * .7, -h * .06]], tint(c, .3))}${poly([[-w * .25, -h * .66], [w * .5, -h * .7], [w * .45, 0], [-w * .25, 0]], c)}${poly([[w * .5, -h * .7], [w, -h * .74], [w * .75, -h * .08], [w * .45, 0]], tint(c, -.4))}${poly([[-w, -h * .72], [w * .05, -h], [-w * .25, -h * .66]], tint(c, .7))}${poly([[w * .05, -h], [w * .5, -h * .7], [-w * .25, -h * .66]], tint(c, .42))}${poly([[w * .05, -h], [w, -h * .74], [w * .5, -h * .7]], tint(c, -.15))}</g>`;
// Vòng gai kim loại quanh ngọc: mỗi gai hai nửa sáng tối
const spikes = (n, r1, r2, half, c, turn = 0) => Array.from({ length: n }, (_, i) => { const a = turn + i * T / n, tip = at(50, 50, typeof r2 === 'function' ? r2(i) : r2, a), base = at(50, 50, r1, a); return poly([tip, base, at(50, 50, r1, a - half)], tint(c, .45)) + poly([tip, base, at(50, 50, r1, a + half)], tint(c, -.35)); }).join('');
const rock = (c, k = 0) => poly([[20, 62], [30, 34], [52, 24], [74, 36], [82, 62], [66, 78], [34, 79]], tint(c, -.35 - k)) + poly([[20, 62], [30, 34], [45, 46], [40, 66]], tint(c, .1 - k)) + poly([[30, 34], [52, 24], [58, 42], [45, 46]], tint(c, .38 - k)) + poly([[52, 24], [74, 36], [70, 54], [58, 42]], tint(c, .05 - k)) + poly([[45, 46], [58, 42], [70, 54], [60, 68], [40, 66]], tint(c, -.12 - k));
const GOLD = '#d9a93a', [D, C, B, A, S, SP, SS, X] = COL, RAIN = ['#ff9ad8', '#c59bff', '#8fb8ff', '#8ff0e0', '#fff0a0', '#ffc08a'];
const ART = [
  rock(D) + poly([[74, 76], [84, 70], [90, 78], [82, 84]], tint(D, -.1)) + poly([[12, 78], [20, 72], [25, 80], [17, 84]], tint(D, -.25)),
  rock('#6d5a4c', .1) + gem(43, 47, 13, 6, C, .2) + gem(65, 58, 9, 6, C) + gem(48, 69, 6.5, 6, C, .4),
  glow(B, .35) + shard(35, 80, 8, 38, -22, tint(B, -.15)) + shard(66, 80, 7, 32, 24, tint(B, -.15)) + shard(50, 84, 13, 68, 0, B),
  glow(A, .45) + shard(28, 78, 8, 44, -34, tint(A, -.2)) + shard(73, 78, 8, 42, 35, tint(A, -.2)) + shard(37, 82, 10, 60, -14, A) + shard(64, 82, 10, 56, 15, A) + shard(50, 88, 13, 80, 1, tint(A, .12)),
  glow(S, .6) + spikes(4, 26, 45, .42, '#c9c3da') + spikes(4, 25, 34, .34, '#8f86ad', T / 8) + gem(50, 50, 27, 8, S, T / 16),
  glow(SP, .7) + spikes(12, 25, i => i % 3 ? 37 : 48, .27, '#ff8a3c') + spikes(6, 25, 38, .3, SP, T / 12) + gem(50, 50, 27, 8, SP, T / 16),
  glow(SS, .7) + spikes(16, 27, i => i % 2 ? 35 : 44, .19, GOLD) + `<circle cx="50" cy="50" r="31" fill="${tint(GOLD, -.45)}"/><circle cx="50" cy="50" r="31" fill="none" stroke="${tint(GOLD, .5)}" stroke-width="2"/>` + gem(50, 52, 25, 10, SS) + poly([[31, 25], [28, 6], [40, 15], [50, 2], [60, 15], [72, 6], [69, 25]], GOLD, `stroke="${tint(GOLD, -.55)}" stroke-width="1.5" stroke-linejoin="round"`) + poly([[31, 25], [28, 6], [40, 15], [50, 2], [50, 25]], tint(GOLD, .5)) + gem(50, 18, 5, 6, SP),
  glow(X, .85) + spikes(6, 20, 49, .5, '#c59bff', T / 12) + spikes(6, 22, 49, .42, '#fff3c4') + `<circle cx="50" cy="50" r="29" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/>` + gem(50, 50, 26, 12, i => RAIN[i % 6]) + [[16, 22, 5], [86, 26, 4], [82, 82, 5], [15, 78, 4]].map(([x, y, r]) => poly([[x, y - r * 1.6], [x + r * .4, y - r * .4], [x + r * 1.6, y], [x + r * .4, y + r * .4], [x, y + r * 1.6], [x - r * .4, y + r * .4], [x - r * 1.6, y], [x - r * .4, y - r * .4]], '#fff')).join(''),
];
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${ART.map((h, i) => `<symbol id="mat${i}" viewBox="0 0 100 100">${h}</symbol>`).join('')}</svg>`);
globalThis.matArt = r => `<svg class="mat" viewBox="0 0 100 100" aria-hidden="true"><use href="#mat${r}"/></svg>`;
}
