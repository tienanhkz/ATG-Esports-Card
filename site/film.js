// Phim dựng sẵn cho máy tính và máy không có tăng tốc phần cứng, khỏi dựng cảnh WebGL nặng: cảnh 3D của open.js quay trước ở chất lượng cao nhất (tools/bake.mjs), ở đây chỉ phát lại.
// Thẻ, túi Pack, chữ và số vẫn là HTML chạy đúng theo máy quay của phim, nên luôn nét. Trả về một "thế giới" cùng hình dạng với world() để kịch bản dùng chung.
import * as T from './lib/fx.js?v=dev';
const { gsap } = T, DIR = 'img/film/', VER = '1'; // quay lại phim thì tăng VER
const soft = () => { try { const g = document.createElement('canvas').getContext('webgl'), d = g?.getExtension('WEBGL_debug_renderer_info'), n = d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : ''; g?.getExtension('WEBGL_lose_context')?.loseContext(); return !g || /basic render|swiftshader|llvmpipe|software/i.test(n); } catch { return true; } };
export const SLOW = 'atg-film'; // open.js ghi lại khi đo thấy máy vẽ không kịp
export const wanted = () => !!document.createElement('video').canPlayType('video/mp4; codecs="av01.0.08M.08"') && !/[?&]gl\b/.test(location.search) && (innerWidth > innerHeight || !!localStorage.getItem(SLOW) || soft());

const mat = () => ({ color: new T.Color(), opacity: 1, userData: {} }), any = make => new Proxy({}, { get: (o, k) => o[k] ??= make() });
const spark = () => ({ userData: { fx: { uT: { value: -1 }, uC: { value: new T.Color() } } } });

export function filmWorld(box) {
  const clips = {}, load = n => clips[n] ??= (() => {
    const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', loop: n.startsWith('idle'), disableRemotePlayback: true }); v.style.opacity = 0; box.append(v);
    // tải trọn file rồi mới phát: không giật vì mạng, tua lúc nào cũng được
    const ready = fetch(`${DIR}${n}.mp4?${VER}`).then(r => r.ok ? r.blob() : Promise.reject(Error(n + ' ' + r.status))).then(b => new Promise((ok, no) => { v.oncanplaythrough = ok; v.onerror = no; v.src = URL.createObjectURL(b); }));
    const c = { n, v, ready, ok: false }; ready.then(() => { c.ok = true; }, () => { delete clips[n]; v.remove(); }); return c;
  })();
  const still = Object.assign(new Image(), { alt: '', fetchPriority: 'high' }); box.append(still);
  let now = null, turn = 0, z = 1;
  const F = {
    room(type) { F.stop(); F.pic('room-' + type.toLowerCase()); },
    pic(n) { still.src = `${DIR}${n}.webp?${VER}`; still.style.transform = ''; still.style.opacity = 1; still.style.zIndex = ++z; },
    push(k, x, y) { still.style.transformOrigin = `${x}px ${y}px`; still.style.transform = `scale(${k.toFixed(4)})`; },
    need: async list => { F.list = list; await still.decode().catch(() => {}); const [a, ...rest] = new Set(list); await load(a).ready.catch(() => {}); if (F.list === list) rest.forEach(load); }, list: null, has: n => !!clips[n]?.ok, get live() { return !!now; },
    // Đoạn mới chỉ hiện khi đã có hình đầu tiên, đoạn cũ nằm dưới tới lúc đó nên không chớp đen
    show(n, { at = 0, fade = 0 } = {}) {
      if (now?.n === n && now.v.loop) return; const c = load(n), old = now, my = ++turn;
      if (!c.ok) { // chưa tải xong thì không bắt người chơi chờ: sân khấu dùng ảnh tĩnh, có phim mới thay vào; đoạn xé Pack thì phóng to ảnh căn hầm
        now = null; if (c.v.loop) F.pic(n); const t0 = performance.now();
        c.ready.then(() => { const s = (performance.now() - t0) / 1000; if (my === turn && (c.v.loop || s < 1.2)) F.show(n, c.v.loop ? { fade: .4 } : { at: s }); }, () => {}); return;
      }
      now = c; c.v.currentTime = c.v.loop && old?.v.loop ? old.v.currentTime : at; c.v.playbackRate = 1;
      c.v.onended = null; c.v.play().catch(() => {});
      const swap = () => { if (my !== turn) return; c.v.style.zIndex = ++z; gsap.killTweensOf(c.v); gsap.fromTo(c.v, { opacity: fade ? 0 : 1 }, { opacity: 1, duration: fade, onComplete: () => { if (my !== turn) return; still.style.opacity = 0; for (const o of Object.values(clips)) if (o !== c) { o.v.pause(); o.v.style.opacity = 0; } } }); };
      c.v.requestVideoFrameCallback ? c.v.requestVideoFrameCallback(swap) : setTimeout(swap, 40);
    },
    then(n, o) { const c = now; if (!c) return; c.v.onended = () => { if (now === c) F.show(n, o); }; },
    rate(r) { if (now) now.v.playbackRate = r; },
    jump(t) { if (now && !now.v.loop && now.v.currentTime < t) now.v.currentTime = t; },
    stop() { turn++; now = null; for (const o of Object.values(clips)) { o.v.pause(); o.v.style.opacity = 0; } },
    trim(keep) { for (const [n, o] of Object.entries(clips)) if (!keep.includes(n)) { o.v.pause(); URL.revokeObjectURL(o.v.src); o.v.remove(); delete clips[n]; } }, // chỉ giữ phim của Pack đang mở
  };
  const led = document.createElement('canvas'); led.width = 2048; led.height = 900;
  return { film: F, q: 1, cam: new T.PerspectiveCamera(42, 1, .1, 200), M: any(mat), nova: { scale: new T.Vector3(1, 1, 1) }, doors: [{ position: { x: 0 } }, { position: { x: 0 } }], led: { image: led }, bloom: {}, room: {}, tun: {}, arena: {},
    dyes: { uC: { value: new T.Color() }, uB: { value: new T.Color() } }, fx: [], ...Object.fromEntries(['warp', 'fire', 'smoke', 'jets', 'fan', 'conf', 'haze'].map(k => [k, spark()])) };
}
// Tải ngầm lần lượt vào bộ nhớ đệm của trình duyệt, để lúc mở Pack đã có sẵn
let warmed = false;
export async function warm(list) { if (warmed) return; warmed = true; for (const n of list) await fetch(`${DIR}${n}?${VER}`, { priority: 'low' }).then(r => r.blob()).catch(() => {}); }
// Ma trận CSS đưa hình chữ nhật w×h vào bốn góc bất kỳ trên màn hình [trái-trên, phải-trên, phải-dưới, trái-dưới]
export function warpTo(w, h, [a, b, c, d]) {
  const x = a[0] - b[0] + c[0] - d[0], y = a[1] - b[1] + c[1] - d[1], p = b[0] - c[0], q = d[0] - c[0], r = b[1] - c[1], s = d[1] - c[1], k = p * s - q * r, g = (x * s - q * y) / k, i = (p * y - x * r) / k;
  return `matrix3d(${[(b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + i * d[0]) / h, (d[1] - a[1] + i * d[1]) / h, 0, i / h, 0, 0, 1, 0, a[0], a[1], 0, 1].map(v => +v.toFixed(7)).join()})`;
}
