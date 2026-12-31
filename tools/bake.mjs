// Quay phim dựng sẵn cho site/film.js từ chính cảnh 3D trong site/open.js, trên máy có card đồ họa:
//   npm i puppeteer-core && python -m http.server 8768 --directory site, rồi: node tools/bake.mjs <thư mục tạm> [tên phim…]
// Đổi cảnh, màu hay nhịp trong open.js thì quay lại và tăng VER trong site/film.js.
import fs from 'node:fs'; import http from 'node:http'; import { spawnSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const [dir, ...only] = process.argv.slice(2), need = createRequire(pathToFileURL(process.cwd() + '/')), pp = (await import(pathToFileURL(need.resolve('puppeteer-core')))).default;
const OUT = new URL('../site/img/film/', import.meta.url), W = 1600, H = 840, SS = 1.5; fs.mkdirSync(OUT, { recursive: true });
const CARDS = { r0: ['BRU-MID', 0], r1: ['BRU-MID', 1], r2: ['BRU-MID', 2], r3: ['BRU-MID', 3], r4: ['BRU-MID', 4], vip: ['TEN-DSL-V', 4], leg: ['LEG-adc', 4] }, PACKS = ['Champion', 'Region', 'Legend', 'Basic', 'Premium', 'Elite', 'Position', 'Event'];
const jobs = [...PACKS.map(p => ['burst-' + p.toLowerCase(), p]), ['idle-n'], ...Object.keys(CARDS).flatMap(k => ['idle-', 'tunnel-', 'land-'].map(n => [n + k, k]))].filter(([n]) => !only.length || only.some(o => n.startsWith(o)));
// Bản riêng để quay: không chữ trên LED, không bảng thông tin (hai thứ này là HTML), máy quay không đung đưa, đèn quét và sương lặp khít 8 giây
let src = fs.readFileSync(new URL('../site/open.js', import.meta.url), 'utf8'); const R = (a, b) => { if (src.split(a).length !== 2) throw Error('Không khớp: ' + a); src = src.replace(a, () => b); };
R('if (i && a > 0) {', 'if (false) {'); R('function teaser(kind, i) {', 'function teaser(kind, i) { return;'); R('w.scr.visible = sign.o > .01;', 'w.scr.visible = false;'); R('sway = w.q === 3 ? 0 : 1;', 'sway = 0;');
R('Math.sin(t * .55 + i * 1.7)', 'Math.sin(t * Math.PI / 4 + i * 1.7)'); R('l: R(3, 5), d: R(-5, 0)', 'l: R(3, 4), d: R(-4, 0)'); R('{ period: 5 }', '{ period: 4 }'); R("L = f.title ?", 'L = true ?'); R('wanted()', 'false');
let sink; const srv = http.createServer((q, r) => { const b = []; q.on('data', d => b.push(d)).on('end', () => { fs.writeFileSync(sink + q.url.slice(1) + '.jpg', Buffer.concat(b)); r.setHeader('Access-Control-Allow-Origin', '*'); r.end(); }); }).listen(8779);
const br = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', protocolTimeout: 0, args: ['--force_high_performance_gpu', '--ignore-gpu-blocklist'], defaultViewport: { width: W, height: H, deviceScaleFactor: SS } }), g = await br.newPage();
g.on('pageerror', e => console.log('LỖI', e.message)); await g.setRequestInterception(true); g.on('request', q => /\/open\.js/.test(q.url()) ? q.respond({ contentType: 'text/javascript', body: src }) : q.continue());
const start = (type, k) => g.evaluate(async (type, card) => { showPack(type, [0, 1, 2].map(i => ({ id: i + 1, pid: card[0], r: card[1], b: 90, u: 0, k: 1 }))); await new Promise(r => setTimeout(r, 1500)); FX.gsap.globalTimeline.getChildren(false).forEach(t => t.kill()); window.requestAnimationFrame = () => 0; FX.Q.off = true; Object.assign(FX.view, { x: 0, y: 3, ty: 2.95, z: 7.5 }); }, type, CARDS[k] || CARDS.r2);
for (const [name, arg] of jobs) {
  const t0 = Date.now(); sink = `${dir}/${name}/`; fs.rmSync(sink, { recursive: true, force: true }); fs.mkdirSync(sink, { recursive: true });
  const kind = name.split('-')[0], fps = kind === 'idle' ? 30 : 60;
  await g.goto('http://localhost:8768/?gl&fx'); await new Promise(r => setTimeout(r, 4000));
  await g.evaluate((W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { alpha: false }); x.imageSmoothingQuality = 'high'; window.now = 1e6;
    window.shot = async (n, step) => { now += step * 1000; FX.frame(now); x.drawImage(FX.w.r.domElement, 0, 0, W, H); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .97)); await fetch('http://localhost:8779/' + n, { method: 'POST', body: new Blob([b]) }); }; }, W, H);
  await start(kind === 'burst' ? arg : 'Basic', arg);
  const n = await g.evaluate(async (kind, k, fps) => {
    const pad = i => String(i).padStart(4, '0'), d = 1 / fps, press = () => document.querySelector('#op .opb .pri').click(), wait = ms => new Promise(r => setTimeout(r, ms)), drive = t => FX.tl.totalTime(t), step = async (a, b) => { let i = 0; for (let t = a; t < b; t += d) { drive(t); await shot(pad(i++), d); } return i; };
    now += 50; FX.frame(now); press(); await wait(50); FX.tl.pause(); FX.gsap.ticker.sleep?.();
    if (kind === 'burst') return step(0, 2.375);
    FX.tl.progress(1); await wait(50); if (k) { press(); await wait(50); FX.tl.pause(); }
    const A = 2.25 + 4 * .85 + .85;
    if (kind === 'tunnel') { for (let t = 0; t < .62; t += .05) drive(t); return step(.625, A - .005); }
    if (kind === 'land') { for (let t = 0; t < A; t += .05) drive(t); const i = await step(A + .002, A + 1.8); let j = i; const T = FX.tl; for (; j < fps * 7; j++) { T.totalTime(Math.min(T.duration(), A + 1.8 + (j - i) * d)); await shot(pad(j), d); } return j; }
    if (FX.tl) FX.tl.progress(1); for (const f of ['fan', 'conf', 'jets']) FX.w[f].userData.fx.uT.value = -1; FX.w.haze.userData.fx.uT.value = 8; now = 8e5; FX.frame(now - 1); for (let i = 0; i < fps * 8; i++) await shot(pad(i), d); return fps * 8;
  }, kind, arg, fps);
  const out = new URL(name + '.mp4', OUT).pathname.slice(1), ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' }); if (r.status) throw Error('ffmpeg'); };
  ff(['-framerate', '' + fps, '-i', sink + '%04d.jpg', '-pix_fmt', 'yuv420p', '-c:v', 'libsvtav1', '-preset', '4', '-crf', { burst: '32', tunnel: '46', land: '50', idle: '39' }[kind], '-g', '' + fps, '-svtav1-params', 'tune=0:fast-decode=1', '-movflags', '+faststart', out]);
  if (kind === 'burst' || kind === 'idle') ff(['-i', sink + '0000.jpg', '-quality', '86', new URL(name.replace('burst', 'room') + '.webp', OUT).pathname.slice(1)]);
  console.log(name, n, 'khung', (fs.statSync(out).size / 1024).toFixed(0) + ' KB', ((Date.now() - t0) / 1000).toFixed(0) + ' giây');
}
await br.close(); srv.close();
