// Tiếng cho màn mở thẻ. Công thức từng tiếng và nhạc nền nằm ở tools/synth.js, tools/music.js (tự tổng hợp, không lấy mẫu âm của ai);
// tools/bake-ui.mjs dựng sẵn ra site/audio/fx/*.mp3 để trình duyệt của người chơi không phải tính.
const KEY = 'atg-card-muted', BUF = {}, live = new Set();
let ctx, out, ready, muted = false, quiet = false;
try { muted = localStorage.getItem(KEY) === '1'; } catch {}

/* ---------- nạp và phát ---------- */
const NAMES = ['hum', 'tap', 'charge', 'boom', 'whoosh', 'thud', 'flip', 'card0', 'card1', 'card2', 'fire', 'dash', 'spin', 'win', 'crowd', 'sparks', 'beat0', 'beat1', 'beat2', 'beat3', 'wait', 'stage'];
const BAR = 1.7, LOOP = { hum: 4, wait: 8 * BAR, stage: 16 * BAR }, PAD = .2, HALF = 2, CHORUS = 8 * BAR; // file lặp có dư PAD giây hai đầu nên nối vòng không hở; file ghi nửa âm lượng cho khỏi vỡ đỉnh, phát thì nhân HALF
const load = u => fetch(u).then(r => r.ok ? r.arrayBuffer() : Promise.reject(Error(u))).then(b => new OfflineAudioContext(2, 1, 44100).decodeAudioData(b));
const looped = (s, n) => { s.loop = true; if (LOOP[n]) { s.loopStart = PAD; s.loopEnd = PAD + LOOP[n]; } };
export const prepare = () => muted ? Promise.resolve() : ready ||= Promise.all(NAMES.map(n => load(`audio/fx/${n}.mp3?v=dev`).then(b => { BUF[n] = b; if (want?.name === n && !bed) music(n); }))).catch(e => console.warn('Không tải được âm thanh', e));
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
  if (muted || quiet || !ctx || !BUF[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = BUF[n]; if (loop) looped(s, n); g.gain.value = (LEVEL[n] ?? BEAT) * gain * HALF; s.connect(g).connect(out); s.start(0, loop ? PAD : 0); const v = { s, g, n }; live.add(v); s.onended = () => live.delete(v);
}
export function stop(d = .12) { if (!ctx) return; for (const v of live) { v.g.gain.setTargetAtTime(0, ctx.currentTime, d / 3); v.s.stop(ctx.currentTime + d * 2); } live.clear(); }
// Nhạc nền chạy riêng, stop() của tiếng hiệu ứng không đụng tới. want nhớ đoạn cần phát để vào tiếp khi dựng xong hoặc bật tiếng lại
const BED = .5; let want = null, bed = null;
const lift = (d = .3) => { if (!bed) return; const { s, g } = bed, t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, d / 3); s.stop(t + d * 2); bed = null; };
// Mỗi loại Pack một bài riêng (audio/pack/<loại>.mp3), chỉ phát khi lật ra thẻ hạng A trở lên. Tải lúc mở Pack, chưa xong thì dùng 'stage'
export function song(type) {
  const n = 'pack-' + type.toLowerCase();
  if (!BUF[n]) load(`audio/pack/${type.toLowerCase()}.mp3?v=dev`).then(b => { BUF[n] = b; }).catch(e => console.warn('Không tải được nhạc của Pack', e));
  return n;
}
export function music(name, { delay = 0, chorus = false, fade = .3 } = {}) {
  want = name && { name }; lift(fade); if (name?.startsWith('pack-') && !BUF[name]) name = 'stage';
  if (!name || muted || !ctx || !BUF[name]) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + delay; s.buffer = BUF[name]; looped(s, name); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(BED * (LOOP[name] ? HALF : 1), t + (delay || name === 'wait' ? .25 : .02)); s.connect(g).connect(out); s.start(t, LOOP[name] ? PAD + (chorus && name === 'stage' ? CHORUS : 0) : 0); bed = { s, g };
}
export const hush = f => { quiet = true; try { f(); } finally { quiet = false; } }; // tua phim: không để mọi tiếng nổ cùng lúc
export const isMuted = () => muted;
export function setMuted(v) { muted = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch {} if (v) { stop(); lift(.12); } else { wake(); prepare(); if (want) music(want.name); } }
