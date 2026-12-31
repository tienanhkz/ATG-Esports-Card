// Dựng sẵn hai thứ nặng cho trình duyệt: khung thẻ nhỏ (site/img/plate/*.webp, từ frame.js và card.css) và tiếng (site/audio/fx/*.mp3, từ synth.js, music.js).
//   npm i puppeteer-core, bật máy chủ tĩnh cho site/ ở cổng 8768, rồi: node tools/bake-ui.mjs [plate|sound]
// Sửa khung, màu hạng hay công thức tiếng thì chạy lại.
import fs from 'node:fs'; import os from 'node:os'; import { spawnSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { pathToFileURL, fileURLToPath } from 'node:url';
const pp = (await import(pathToFileURL(createRequire(pathToFileURL(process.cwd() + '/')).resolve('puppeteer-core')))).default, what = process.argv[2], dir = p => { const d = fileURLToPath(new URL('../site/' + p, import.meta.url)); fs.mkdirSync(d, { recursive: true }); return d; };
const br = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', protocolTimeout: 0 }), g = await br.newPage(); g.on('pageerror', e => console.log('LỖI', e.message));
await g.setRequestInterception(true); g.on('request', q => { const m = q.url().match(/\/tools\/(\w+\.js)/); m ? q.respond({ contentType: 'text/javascript', body: fs.readFileSync(new URL(m[1], import.meta.url)) }) : q.continue(); });
await g.goto('http://localhost:8768/'); await new Promise(r => setTimeout(r, 2000)); const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' }); if (r.status) throw Error('ffmpeg'); }, tmp = os.tmpdir() + '/bake-ui';
if (what !== 'sound') {
  const out = dir('img/plate/'), jobs = []; for (let r = 0; r < 8; r++) { for (const a of ['winter', 'summer', 'spring']) jobs.push([`r${r}`, `cardback ${a}`]); jobs.push([`r${r}`, 'cardfront']); if (r > 3) for (const v of ['vip', 'leg']) jobs.push([`r${r} ${v}`, `cardback ${v}back`], [`r${r} ${v}`, 'cardfront vipfront']); }
  for (const [cls, ids] of jobs) {
    const b64 = await g.evaluate(async (cls, ids) => {
      const e = document.createElement('i'), q = i => document.getElementById(i); e.className = cls; document.body.append(e); const cs = getComputedStyle(e);
      const defs = [...q('gGold').parentNode.children].filter(x => x.tagName !== 'symbol').map(x => x.outerHTML).join('') + q('aovh').outerHTML;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1536" width="1024" height="1536"><defs>${defs}</defs>${ids.split(' ').map(i => q(i).innerHTML).join('')}</svg>`.replace(/var\((--\w+)\)/g, (_, v) => cs.getPropertyValue(v).trim().replace(/"/g, ''));
      const im = new Image(); im.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await im.decode(); const c = document.createElement('canvas'); c.width = 1024; c.height = 1536; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/png').split(',')[1];
    }, cls, ids);
    fs.writeFileSync(tmp + '.png', Buffer.from(b64, 'base64')); ff(['-i', tmp + '.png', '-vf', 'scale=512:768:flags=lanczos', '-quality', '90', out + cls.replace(' ', '') + '-' + ids.replace(/ /g, '-') + '.webp']);
  }
  console.log(jobs.length, 'khung');
}
if (what !== 'plate') {
  const out = dir('audio/fx/'); for (const n of await g.evaluate(async () => (window.Y = await import('/tools/synth.js')).names.concat('wait', 'stage'))) {
    const { b64, sr } = await g.evaluate(async n => {
      const loop = ['hum', 'wait', 'stage'].includes(n), B = ['wait', 'stage'].includes(n) ? await Y.compose(n) : await Y.render(n), sr = B.sampleRate, L = B.length, p = loop ? Math.round(sr * .2) : 0, o = new Int16Array((L + 2 * p) * 2), d = [0, 1].map(c => B.getChannelData(Math.min(c, B.numberOfChannels - 1)));
      for (let i = 0; i < L + 2 * p; i++) for (const c of [0, 1]) o[i * 2 + c] = Math.max(-1, Math.min(1, d[c][(i - p + L) % L] * .5)) * 32767; // hạ nửa để không vỡ đỉnh, lúc phát sound.js nhân lại (HALF)
      let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { b64: btoa(s), sr };
    }, n);
    fs.writeFileSync(tmp + '.pcm', Buffer.from(b64, 'base64')); ff(['-f', 's16le', '-ar', '' + sr, '-ac', '2', '-i', tmp + '.pcm', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', ['wait', 'stage'].includes(n) ? '128k' : '96k', out + n + '.mp3']);
  }
  console.log('tiếng xong');
}
await br.close();
