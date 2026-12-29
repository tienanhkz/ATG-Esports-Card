// Tiếng cho màn mở thẻ. Tự tổng hợp bằng Web Audio, không có file âm thanh nào: dựng sẵn từng tiếng lúc rảnh rồi phát lại. Nhạc nền ở music.js.
import { compose, FROM } from './music.js?v=dev';
const SR = 44100, KEY = 'atg-card-muted', BUF = {}, live = new Set();
let ctx, out, ready, muted = false, quiet = false;
try { muted = localStorage.getItem(KEY) === '1'; } catch {}

/* ---------- đồ nghề ---------- */
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; // cố định để lần nào cũng ra đúng tiếng đó
function kit(a, wet) {
  const bus = a.createGain(), N = a.createBuffer(1, SR * 3, SR), nd = N.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1; bus.connect(a.destination);
  if (wet) { const L = SR * 2.2, I = a.createBuffer(2, L, SR); for (let c = 0; c < 2; c++) { const d = I.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (rnd() * 2 - 1) * (1 - i / L) ** 3.2; } const v = a.createConvolver(), g = a.createGain(); v.buffer = I; g.gain.value = wet; bus.connect(v).connect(g).connect(a.destination); }
  // env: [[giây, mức], ...] nối thẳng; curve cho tần số thì nối theo cấp số nhân
  const env = (p, pts, exp) => { p.setValueAtTime(pts[0][1], pts[0][0]); for (const [t, v] of pts.slice(1)) exp ? p.exponentialRampToValueAtTime(v, t) : p.linearRampToValueAtTime(v, t); };
  const chain = (src, amp, { pan, type, f, q = 1 } = {}) => { let n = src; if (type) { const b = a.createBiquadFilter(); b.type = type; b.Q.value = q; env(b.frequency, f, true); n = n.connect(b); } const g = a.createGain(); env(g.gain, amp); n = n.connect(g); if (pan != null) { const s = a.createStereoPanner(); Array.isArray(pan) ? env(s.pan, pan) : s.pan.value = pan; n = n.connect(s); } n.connect(bus); src.start(amp[0][0]); src.stop(amp.at(-1)[0] + .02); return g; };
  const tone = (type, f, amp, o) => { const s = a.createOscillator(); s.type = type; typeof f === 'number' ? s.frequency.value = f : env(s.frequency, f, true); if (o?.det) s.detune.value = o.det; return chain(s, amp, o); };
  const noise = (amp, o) => { const s = a.createBufferSource(); s.buffer = N; s.loop = true; s.loopStart = 0; s.loopEnd = 3; return chain(s, amp, o); };
  const hit = (t, g = 1, lo = 38) => { tone('sine', [[t, 150], [t + .09, 62], [t + .7, lo]], [[t, 0], [t + .004, g], [t + .16, g * .7], [t + .9, 0]]); noise([[t, 0], [t + .003, g * .5], [t + .06, g * .16], [t + .3, 0]], { type: 'lowpass', f: [[t, 5200], [t + .3, 240]] }); };
  return { a, tone, noise, hit };
}
const hz = n => 440 * 2 ** ((n - 69) / 12); // số nốt MIDI
const bell = (k, t, n, g = .2, d = 1.1) => { k.tone('sine', hz(n), [[t, 0], [t + .004, g], [t + .12, g * .5], [t + d, 0]]); k.tone('sine', hz(n) * 2.76, [[t, 0], [t + .003, g * .3], [t + d * .3, 0]]); k.tone('triangle', hz(n + 12), [[t, 0], [t + .004, g * .25], [t + d * .5, 0]]); };
const brass = (k, t, notes, g, d) => notes.forEach((n, i) => [-9, 8].forEach((c, j) => k.tone('sawtooth', hz(n), [[t, 0], [t + .035, g], [t + d * .6, g * .75], [t + d, 0]], { det: c, pan: (i / Math.max(1, notes.length - 1) - .5) * .9 + (j - .5) * .2, type: 'lowpass', f: [[t, 500], [t + .09, 3400], [t + d, 700]], q: .8 })));

/* ---------- từng tiếng: [độ dài, độ vang, công thức] ---------- */
const R = {
  hum: [4, 0, k => { for (const [f, g] of [[55, .3], [82.5, .13], [110, .1], [165, .035]]) { const s = k.tone('sine', f, [[0, g], [4, g]]), l = k.a.createOscillator(), m = k.a.createGain(); l.frequency.value = .25; m.gain.value = g * .45; l.connect(m).connect(s.gain); l.start(); } }],
  tap: [.2, 0, k => { k.tone('triangle', [[0, 880], [.05, 520]], [[0, 0], [.002, .3], [.09, 0]]); }],
  charge: [2.4, .3, k => { k.noise([[0, 0], [.3, .05], [2.05, .42], [2.2, 0]], { type: 'bandpass', f: [[0, 220], [2.1, 6500]], q: 1.6 }); for (const d of [-14, 0, 13]) k.tone('sawtooth', [[0, 55], [1.2, 110], [2.15, 440]], [[0, 0], [.4, .05], [2.05, .13], [2.18, 0]], { det: d, type: 'lowpass', f: [[0, 250], [2.1, 5200]] }); for (let i = 0; i < 3; i++) k.noise([[.5 + i * .42, 0], [.65 + i * .42, .16], [.9 + i * .42, 0]], { type: 'bandpass', f: [[.5 + i * .42, 1800], [.9 + i * .42, 7500]], q: 3, pan: [[.5 + i * .42, -.8], [.9 + i * .42, .8]] }); }],
  boom: [3, .55, k => { k.hit(0, .95, 30); k.tone('sine', [[0, 70], [1.6, 28]], [[0, 0], [.02, .5], [1.8, 0]]); k.noise([[0, 0], [.01, .32], [.5, .1], [1.8, 0]], { type: 'lowpass', f: [[0, 9000], [1.6, 300]] }); }],
  whoosh: [.9, .2, k => { k.noise([[0, 0], [.3, .42], [.75, 0]], { type: 'bandpass', f: [[0, 350], [.32, 2600], [.75, 500]], q: 1.2, pan: [[0, -.5], [.7, .5]] }); }],
  thud: [1, .25, k => { k.tone('sine', [[0, 170], [.1, 60]], [[0, 0], [.003, .7], [.28, 0]]); k.noise([[0, 0], [.002, .3], [.05, 0]], { type: 'lowpass', f: [[0, 3000], [.05, 500]] }); k.tone('sine', [[.24, 130], [.3, 60]], [[.24, 0], [.243, .22], [.36, 0]]); }],
  flip: [.5, .12, k => { k.noise([[0, 0], [.09, .34], [.2, 0]], { type: 'bandpass', f: [[0, 1400], [.18, 6200]], q: 1.3, pan: [[0, .5], [.2, -.5]] }); k.noise([[.2, 0], [.202, .5], [.23, 0]], { type: 'highpass', f: [[.2, 2400], [.23, 2400]] }); k.tone('sine', [[.2, 240], [.26, 110]], [[.2, 0], [.203, .3], [.32, 0]]); }],
  card0: [1.4, .3, k => { bell(k, 0, 72, .2); bell(k, .09, 76, .17); }],
  card1: [1.5, .3, k => { bell(k, 0, 72, .2); bell(k, .08, 76, .18); bell(k, .16, 79, .18); }],
  card2: [1.8, .35, k => { [72, 76, 79, 84].forEach((n, i) => bell(k, i * .075, n, .2, 1.3)); }],
  fire: [1.9, .25, k => { for (const t of [0, .45]) { k.noise([[t, 0], [t + .05, .6], [t + .35, .3], [t + 1.1, 0]], { type: 'lowpass', f: [[t, 1800], [t + .1, 900], [t + 1.1, 180]], pan: t ? .35 : -.35 }); k.tone('sine', [[t, 95], [t + .5, 36]], [[t, 0], [t + .01, .45], [t + .6, 0]]); } for (let i = 0; i < 34; i++) { const t = .06 + rnd() * 1.2; k.noise([[t, 0], [t + .001, .12 + rnd() * .16], [t + .012, 0]], { type: 'highpass', f: [[t, 2200], [t + .012, 2200]], pan: rnd() * 1.6 - .8 }); } }],
  dash: [1.1, .3, k => { k.noise([[0, 0], [.72, .5], [.85, 0]], { type: 'bandpass', f: [[0, 400], [.8, 7000]], q: 1.4 }); for (const d of [-12, 12]) k.tone('sawtooth', [[0, 110], [.8, 660]], [[0, 0], [.74, .12], [.84, 0]], { det: d, type: 'lowpass', f: [[0, 500], [.8, 6000]] }); }],
  spin: [2.4, .45, k => { for (let i = 0; i < 3; i++) k.noise([[i * .42, 0], [i * .42 + .16, .2 - i * .05], [i * .42 + .4, 0]], { type: 'bandpass', f: [[i * .42, 900], [i * .42 + .2, 4200], [i * .42 + .4, 1200]], q: 1.5, pan: [[i * .42, i % 2 ? .7 : -.7], [i * .42 + .4, i % 2 ? -.7 : .7]] }); [69, 72, 76, 79, 81, 84, 88, 91, 93, 96].forEach((n, i) => bell(k, .1 + i * .15, n, .045 + i * .008, .7)); k.noise([[0, 0], [1.5, .13], [1.62, 0]], { type: 'highpass', f: [[0, 3000], [1.6, 9000]] }); }],
  win: [5, .5, k => { k.hit(0, .9, 32); k.noise([[0, 0], [.004, .3], [.4, .1], [2.4, 0]], { type: 'highpass', f: [[0, 4500], [2.4, 7500]] }); brass(k, 0, [48, 55, 60, 64, 67], .09, .5); brass(k, .425, [50, 57, 62, 66, 69], .085, .22); brass(k, .64, [52, 59, 64, 68, 71], .09, .22); brass(k, .85, [45, 57, 61, 64, 69, 73, 76], .085, 2.6); k.hit(.85, .75, 34); [81, 85, 88, 93].forEach((n, i) => bell(k, .9 + i * .09, n, .09, 1.5)); }],
  crowd: [5.5, .3, k => { for (const [f, q, g, p] of [[520, 1.1, .3, -.5], [950, 1.4, .26, .45], [1700, 1.6, .16, 0], [2900, 1.2, .07, -.2]]) { const s = k.noise([[0, 0], [.45, g], [1.6, g * .85], [3.4, g * .4], [5.3, 0]], { type: 'bandpass', f: [[0, f * .8], [.6, f * 1.12], [5, f * .9]], q, pan: p }); for (const r of [3.1, 5.3]) { const l = k.a.createOscillator(), m = k.a.createGain(); l.frequency.value = r + p; m.gain.value = g * .16; l.connect(m).connect(s.gain); l.start(); l.stop(3.4); } } for (let i = 0; i < 90; i++) { const t = .5 + rnd() * 3.6; k.noise([[t, 0], [t + .002, .09 * (1.1 - t / 5)], [t + .02, 0]], { type: 'bandpass', f: [[t, 1100 + rnd() * 1400], [t + .02, 1000]], q: 1.1, pan: rnd() * 1.8 - .9 }); } }],
  sparks: [3.6, .4, k => { for (let j = 0; j < 7; j++) { const t = j * .4 + rnd() * .12, p = rnd() * 1.6 - .8; k.tone('sine', [[t, 110], [t + .2, 45]], [[t, 0], [t + .004, .24], [t + .26, 0]], { pan: p }); k.noise([[t, 0], [t + .003, .2], [t + .25, 0]], { type: 'lowpass', f: [[t, 4200], [t + .25, 500]], pan: p }); for (let i = 0; i < 16; i++) { const q = t + .08 + rnd() * .55; k.noise([[q, 0], [q + .001, .07 + rnd() * .07], [q + .009, 0]], { type: 'highpass', f: [[q, 3800], [q + .009, 3800]], pan: p }); } } }],
};
// Bốn nhịp hé thông tin, mỗi nhịp .85 giây (đúng ST ở open.js), hợp âm leo dần
[[45, [57, 60, 64]], [41, [57, 60, 65]], [43, [59, 62, 67]], [44, [59, 64, 68]]].forEach(([b, ch], i) => {
  R['beat' + i] = [1.6, .35, k => { k.hit(0, .85); k.hit(.425, .42); brass(k, 0, ch, .08 + i * .012, .34); for (const t of [0, .2125, .425, .6375]) k.tone('sawtooth', hz(b), [[t, 0], [t + .01, .2], [t + .17, 0]], { type: 'lowpass', f: [[t, 1100], [t + .17, 220]], q: 3 }); for (let j = 0; j < 8; j++) { const t = j * .10625; k.noise([[t, 0], [t + .002, j % 2 ? .05 : .09], [t + .035, 0]], { type: 'highpass', f: [[t, 7000], [t + .035, 7000]], pan: j % 2 ? .3 : -.3 }); } bell(k, 0, ch[2] + 12, .1, .8); }];
});

/* ---------- dựng và phát ---------- */
export const render = async n => { const [d, wet, f] = R[n], a = new OfflineAudioContext(2, Math.ceil(d * SR), SR); f(kit(a, wet)); const B = await a.startRendering(), m = SR * .06;
  if (n !== 'hum') for (const c of [0, 1]) { const x = B.getChannelData(c); for (let i = 0; i < m; i++) x[x.length - 1 - i] *= i / m; } // vuốt đuôi cho khỏi lụp bụp
  return B; };
export const names = Object.keys(R);
export const prepare = () => ready ||= (async () => { for (const n of names) BUF[n] = await render(n); for (const n of ['wait', 'stage']) { BUF[n] = await compose(n); if (want?.name === n && !bed) music(n); } })().catch(e => console.warn('Không dựng được âm thanh', e));
const LEVEL = { hum: .14, tap: .5, charge: .85, boom: .52, whoosh: 1.7, thud: .7, flip: .8, card0: .8, card1: .8, card2: .85, fire: .8, dash: .95, spin: 1.5, win: .8, crowd: 2.1, sparks: 1.1 }, BEAT = .62;
// Đầu ra: nén rồi bo đỉnh, nhiều tiếng chồng nhau cũng không rè
export function master(c) {
  const g = c.createGain(), k = c.createDynamicsCompressor(), w = c.createWaveShaper(); g.gain.value = .62; k.threshold.value = -12; k.ratio.value = 6; k.attack.value = .003; k.release.value = .2;
  w.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, a = Math.abs(x); return Math.sign(x) * (a < .6 ? a : .6 + .32 * Math.tanh((a - .6) / .32)); }); g.connect(k).connect(w).connect(c.destination); return g;
}
// Gọi trong lúc người dùng vừa bấm: trình duyệt chỉ cho phát tiếng sau một lần bấm
export function wake() {
  if (muted) return;
  try {
    if (!ctx) { ctx = new (globalThis.AudioContext || webkitAudioContext)(); out = master(ctx); document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : !muted && ctx.resume()); }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch (e) { ctx = null; }
}
export function sfx(n, { gain = 1, loop = false } = {}) {
  if (muted || quiet || !ctx || !BUF[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = BUF[n]; s.loop = loop; g.gain.value = (LEVEL[n] ?? BEAT) * gain; s.connect(g).connect(out); s.start(); const v = { s, g, n }; live.add(v); s.onended = () => live.delete(v);
}
export function stop(d = .12) { if (!ctx) return; for (const v of live) { v.g.gain.setTargetAtTime(0, ctx.currentTime, d / 3); v.s.stop(ctx.currentTime + d * 2); } live.clear(); }
// Nhạc nền chạy riêng, stop() của tiếng hiệu ứng không đụng tới. want nhớ đoạn cần phát để vào tiếp khi dựng xong hoặc bật tiếng lại
const BED = .5; let want = null, bed = null;
const lift = (d = .3) => { if (!bed) return; const { s, g } = bed, t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, d / 3); s.stop(t + d * 2); bed = null; };
// Pack có bài riêng (audio/champion.mp3, audio/legend.mp3): tải lúc mở Pack, chưa tải xong thì dùng 'stage'
const SONG = { Champion: 'champion', Legend: 'legend' };
export function song(type) {
  const n = SONG[type]; if (!n) return 'stage';
  if (!BUF[n]) fetch(`audio/${n}.mp3?v=dev`).then(r => r.arrayBuffer()).then(b => new OfflineAudioContext(2, 1, 44100).decodeAudioData(b)).then(b => { BUF[n] = b; }).catch(e => console.warn('Không tải được nhạc của Pack', e));
  return n;
}
export function music(name, { delay = 0, chorus = false, fade = .3 } = {}) {
  want = name && { name }; lift(fade); if (name && !BUF[name] && Object.values(SONG).includes(name)) name = 'stage';
  if (!name || muted || !ctx || !BUF[name]) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + delay; s.buffer = BUF[name]; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(BED, t + (delay || name === 'wait' ? .25 : .02)); s.connect(g).connect(out); s.start(t, chorus && name === 'stage' ? FROM.chorus : 0); bed = { s, g };
}
export const hush = f => { quiet = true; try { f(); } finally { quiet = false; } }; // tua phim: không để mọi tiếng nổ cùng lúc
export const isMuted = () => muted;
export function setMuted(v) { muted = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch {} if (v) { stop(); lift(.12); } else { wake(); if (want) music(want.name); } }
