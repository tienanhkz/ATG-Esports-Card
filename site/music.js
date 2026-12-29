// Nhạc nền màn mở thẻ: tự sáng tác theo không khí giải quốc tế, tổng hợp bằng Web Audio, không lấy giai điệu hay mẫu âm của bài nào.
// La thứ, một phách .425 giây: khớp bốn nhịp hé thông tin (.85 giây) và kèn 'win' ở sound.js.
const SR = 32000, B = .425, BAR = B * 4, TAIL = 3.6; // hợp ca dài 2 nhịp + vang 2 giây vẫn vừa trong 2 nhịp + TAIL
const hz = n => 440 * 2 ** ((n - 69) / 12);
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

function band(a, t0, t1) { // chỉ chơi những nốt bắt đầu trong [t0, t1)
  const mix = a.createGain(), room = a.createConvolver(), send = a.createGain(), L = Math.round(SR * 2), I = a.createBuffer(2, L, SR), N = a.createBuffer(1, SR * 2, SR), nd = N.getChannelData(0);
  for (let c = 0; c < 2; c++) { const d = I.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (rnd() * 2 - 1) * (1 - i / L) ** 3; } for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
  room.buffer = I; mix.connect(a.destination); send.connect(room).connect(a.destination);
  // Mỗi nốt chỉ sống đúng khoảng của nó để dựng nhanh trên điện thoại
  const has = t => t >= t0 - 1e-6 && t < t1 - 1e-6;
  const voice = (src, t, d, g, { at = .01, rel = .08, hold = 1, lp, hp, q = .7, pan = 0, wet = .2 } = {}) => {
    const v = a.createGain(), p = a.createStereoPanner(), e = t + d; let n = src; p.pan.value = pan;
    if (lp || hp) { const f = a.createBiquadFilter(), [f0, f1] = lp || hp; f.type = lp ? 'lowpass' : 'highpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, e); n = n.connect(f); }
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + at); v.gain.linearRampToValueAtTime(g * hold, Math.max(t + at, e - rel)); v.gain.linearRampToValueAtTime(0, e);
    n.connect(v).connect(p); p.connect(mix); if (wet) { const w = a.createGain(); w.gain.value = wet; p.connect(w).connect(send); } src.start(t); src.stop(e + .02);
  };
  const osc = (type, n, t, d, g, o = {}) => { if (!has(t)) return; t -= t0; const s = a.createOscillator(); s.type = type; s.frequency.setValueAtTime(hz(n), t); if (o.to) s.frequency.exponentialRampToValueAtTime(hz(o.to), t + (o.in || d)); s.detune.value = o.det || 0; if (o.vib) { const l = a.createOscillator(), m = a.createGain(); l.frequency.value = 5.4; m.gain.setValueAtTime(0, t); m.gain.linearRampToValueAtTime(o.vib, t + Math.min(d, .5)); l.connect(m).connect(s.detune); l.start(t); l.stop(t + d); } voice(s, t, d, g, o); };
  const nz = (t, d, g, o) => { if (!has(t)) return; t -= t0; const s = a.createBufferSource(); s.buffer = N; s.loop = true; voice(s, t, d, g, { hold: 0, at: .002, rel: .001, ...o }); };
  const saws = (n, t, d, g, o) => [-11, 0, 10].forEach((c, i) => osc('sawtooth', n, t, d, g, { ...o, det: c, pan: (o.pan || 0) + (i - 1) * .4 }));
  return {
    taiko: (t, g = 1) => { osc('sine', 50, t, .55, .75 * g, { to: 27, in: .22, hold: 0, at: .003, wet: .25 }); nz(t, .09, .3 * g, { lp: [2600, 300] }); },
    kick: t => { osc('sine', 62, t, .28, .8, { to: 28, in: .1, hold: 0, at: .002, wet: 0 }); nz(t, .02, .22, { hp: [1500, 1500], wet: 0 }); },
    snare: (t, g = 1) => { nz(t, .24, .34 * g, { hp: [900, 2200], wet: .4 }); osc('triangle', 57, t, .13, .3 * g, { to: 50, hold: 0, at: .002 }); },
    hat: (t, g, p) => nz(t, .05, g, { hp: [7000, 7000], pan: p, wet: .05 }),
    crash: (t, g = .22) => nz(t, 2.2, g, { hp: [3800, 6500], wet: .3 }),
    rise: (t, d, g) => { if (!has(t)) return; t -= t0; const s = a.createBufferSource(); s.buffer = N; s.loop = true; voice(s, t, d, g, { at: d * .95, rel: .02, hp: [500, 7000] }); },
    bass: (n, t, d, g = .2) => { osc('sawtooth', n, t, d, g, { lp: [900, 240], q: 2, rel: .04, hold: .7, wet: 0 }); osc('sine', n, t, d, g * 1.1, { rel: .04, wet: 0 }); },
    str: (n, t, g, p) => osc('sawtooth', n, t, .17, g, { lp: [3200, 900], hold: .2, rel: .05, pan: p, wet: .3 }), // dây gảy nhịp
    pad: (ch, t, d, g) => ch.forEach((n, i) => saws(n, t, d, g, { at: .14, rel: .3, lp: [1300, 2400], pan: (i / (ch.length - 1) - .5) * .5, wet: .35 })),
    choir: (ch, t, d, g) => ch.forEach((n, i) => { osc('triangle', n, t, d, g, { at: .25, rel: .4, vib: 14, pan: i % 2 ? .5 : -.5, wet: .7 }); osc('sawtooth', n, t, d, g * .35, { at: .25, rel: .4, vib: 14, lp: [850, 1100], q: 3, pan: i % 2 ? -.4 : .4, wet: .7 }); }),
    horn: (n, t, d, g) => { for (const c of [-7, 7]) osc('sawtooth', n, t, d, g, { det: c, at: .035, rel: .1, hold: .8, vib: d > .7 ? 12 : 0, lp: [3800, 1700], pan: c / 30, wet: .4 }); osc('square', n - 12, t, d, g * .5, { at: .04, rel: .1, hold: .8, lp: [1500, 900], wet: .3 }); },
  };
}

const CH = { Am: [57, 60, 64, 69], F: [53, 60, 65, 69], C: [55, 60, 64, 67], G: [55, 59, 62, 67], Dm: [57, 62, 65, 69], E: [56, 59, 64, 68] }, ROOT = { Am: 33, F: 29, C: 36, G: 31, Dm: 38, E: 28 };
const PIECES = {
  // Chờ xé Pack: trống trầm, dây gảy, hợp ca xa
  wait: [8, k => ['Am', 'Am', 'F', 'F', 'Dm', 'Dm', 'E', 'E'].forEach((c, b) => {
    const t = b * BAR, ch = CH[c];
    for (const [x, g] of [[0, .8], [1.5, .35], [2, .6], [3, .4], [3.5, .5]]) k.taiko(t + x * B, g);
    for (let i = 0; i < 8; i++) { k.str(ch[[0, 2, 1, 2, 3, 2, 1, 2][i]], t + i * B / 2, i % 4 ? .06 : .1, i % 2 ? .35 : -.35); k.bass(ROOT[c] + 12, t + i * B / 2, B / 2 * .8, .07); }
    if (b % 2 === 0) k.choir(ch.slice(1), t, BAR * 2, .035 + b * .004);
    if (b === 7) k.rise(t, BAR, .07);
  })],
  // Sân khấu: 8 nhịp chủ đề, 8 nhịp điệp khúc. Nốt kèn: [cao độ, số phách]
  stage: [16, k => {
    const prog = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E', 'F', 'G', 'Am', 'C', 'F', 'G', 'E', 'E'];
    const tune = [[69, 1.5], [72, .5], [76, 2], [74, 1], [72, 1], [69, 2], [67, 1.5], [72, .5], [76, 2], [74, 2], [71, 2],
      [76, 1.5], [74, .5], [72, 2], [69, 1], [72, 1], [77, 2], [76, 1], [74, 1], [77, 1], [81, 1], [80, 4],
      [81, 1.5], [79, .5], [77, 1], [72, 1], [71, 1], [74, 1], [79, 2], [76, 1.5], [72, .5], [69, 2], [79, 1], [76, 1], [72, 2],
      [77, 1], [76, 1], [74, 1], [72, 1], [74, 1.5], [76, .5], [79, 2], [83, 1], [80, 1], [76, 2], [76, 1], [80, 1], [83, 2]];
    let x = 0; for (const [n, d] of tune) { k.horn(n, x * B, d * B * .96, x >= 32 ? .085 : .07); if (x >= 32) k.horn(n - 12, x * B, d * B * .96, .035); x += d; }
    prog.forEach((c, b) => {
      const t = b * BAR, ch = CH[c], hi = b >= 8, fill = b % 8 === 7;
      k.pad(ch, t, BAR + .1, hi ? .021 : .016); if (hi) k.choir(ch.slice(1).map(n => n + 12), t, BAR + .1, .03);
      if (b % 8 === 0) k.crash(t); if (fill) k.rise(t, BAR, .1);
      for (const p of hi ? [0, 1, 2, 3] : [0, 1.5, 2]) k.kick(t + p * B); k.taiko(t, .5);
      if (fill) for (let i = 0; i < 12; i++) k.snare(t + (1 + i / 4) * B, .3 + i * .055); else { k.snare(t + B); k.snare(t + B * 3); }
      for (let i = 0; i < 8; i++) { k.hat(t + i * B / 2, i % 2 ? .1 : .05, i % 4 < 2 ? .3 : -.3); k.bass(ROOT[c] + (i % 4 === 3 ? 12 : 0) + (ROOT[c] < 31 ? 12 : 0), t + i * B / 2, B / 2 * .88); }
      for (let i = 0; i < 16; i++) k.str(ch[[0, 1, 2, 3, 2, 1, 2, 3][i % 8]] + 12, t + i * B / 4, i % 4 ? .022 : .038, i % 2 ? .6 : -.6);
    });
  }],
};
export const FROM = { chorus: 8 * BAR }; // điểm vào điệp khúc của 'stage'
// Dựng một đoạn thành vòng lặp liền. Chia khúc 2 nhịp rồi cộng lại: ít nốt cùng nằm trong một lượt dựng nên nhanh hơn nhiều;
// phần ngân dư của mỗi khúc cộng sang khúc sau, khúc cuối cộng ngược về đầu vòng
export async function compose(name) {
  const [bars, f] = PIECES[name], len = Math.round(bars * BAR * SR), out = new AudioBuffer({ length: len, numberOfChannels: 2, sampleRate: SR }), ds = [0, 1].map(c => out.getChannelData(c));
  for (let b = 0; b < bars; b += 2) {
    const a = new OfflineAudioContext(2, Math.round((BAR * 2 + TAIL) * SR), SR), at = Math.round(b * BAR * SR); f(band(a, b * BAR, (b + 2) * BAR)); const r = await a.startRendering();
    ds.forEach((d, c) => { const s = r.getChannelData(c); for (let i = 0; i < s.length; i++) d[(at + i) % len] += s[i]; });
  }
  // Ép đỉnh trống rồi đưa về cùng độ to, để nhạc đều mà không rè
  let e = 0; for (const d of ds) for (const v of d) e += v * v; const k = .17 / Math.sqrt(e / len / 2); for (const d of ds) for (let i = 0; i < len; i++) d[i] = Math.tanh(d[i] * k * 1.1) / 1.1;
  return out;
}
