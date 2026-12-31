// Hiệu ứng 3D ngoài màn mở Pack: thẻ và túi Pack nghiêng theo con trỏ, xem thẻ xoay 360°. Kiểu dáng ở tilt.css.
// Mỗi lúc chỉ thẻ đang rê hoặc chạm mới chạy, nên lưới nhiều thẻ vẫn nhẹ. Máy bật giảm chuyển động thì không nghiêng, không tự xoay.
{
const calm = matchMedia('(prefers-reduced-motion:reduce)'), clamp = (v, a) => Math.max(-a, Math.min(a, v));
const live = new Map(); // phần tử → { x, y, t: hiện tại, X, Y, T: đích, dx, dy, w, h }
let on = null, raf = 0, last = 0;

/* ---------- nghiêng theo con trỏ ---------- */
const pose = (e, x, y, t) => { const s = e.style; s.setProperty('--tx', x.toFixed(3)); s.setProperty('--ty', y.toFixed(3)); s.setProperty('--t', t.toFixed(3)); };
const wipe = e => { e.classList.remove('tilt'); e.querySelector(':scope>.gl')?.remove(); for (const k of ['--tx', '--ty', '--t']) e.style.removeProperty(k); };
const glare = e => e.insertAdjacentHTML('beforeend', '<span class="gl" aria-hidden="true"></span>');
function tick(now) {
  raf = 0; const k = 1 - .84 ** Math.min(4, (now - last) / 16.7); last = now; // bám theo thời gian thật, máy chậm vẫn kịp con trỏ
  for (const [e, s] of live) {
    s.x += (s.X - s.x) * k; s.y += (s.Y - s.y) * k; s.t += (s.T - s.t) * k;
    if (!e.isConnected || !s.T && s.t < .01) { live.delete(e); wipe(e); } else pose(e, s.x, s.y, s.t);
  }
  if (live.size) raf = requestAnimationFrame(tick);
}
function aim(e, ev) {
  let s = live.get(e); const p = e.parentElement.getBoundingClientRect();
  if (!s) { // đo lúc thẻ còn phẳng; so với phần tử cha để cuộn trang vẫn đúng
    const r = e.getBoundingClientRect(); s = { x: 0, y: 0, t: 0, dx: r.left - p.left, dy: r.top - p.top, w: r.width, h: r.height };
    live.set(e, s); e.classList.add('tilt'); if (e.matches('.card')) glare(e);
  }
  s.X = clamp((ev.clientX - p.left - s.dx) / s.w * 2 - 1, 1); s.Y = clamp((ev.clientY - p.top - s.dy) / s.h * 2 - 1, 1); s.T = 1;
  raf ||= requestAnimationFrame(tick);
}
function rest() { const s = live.get(on); if (s) { s.X = s.Y = s.T = 0; raf ||= requestAnimationFrame(tick); } on = null; }
function track(ev) {
  const e = calm.matches || ev.pointerType === 'touch' && ev.type === 'pointerover' ? null : ev.target.closest?.('.card,.pk3');
  const ok = e && !e.closest('#op,#view') && !e.disabled ? e : null;
  if (on && on !== ok) rest();
  if (ok) aim(on = ok, ev);
}
for (const t of ['pointerover', 'pointermove', 'pointerdown']) addEventListener(t, track, { passive: true });
addEventListener('pointerup', e => { if (e.pointerType === 'touch') rest(); }); addEventListener('pointercancel', rest); document.documentElement.addEventListener('pointerleave', rest);

/* ---------- túi Pack có bề dày ---------- */
globalThis.pack3d = type => `<span class="pk3" style="--m:url(img/packs/${type.toLowerCase()}.webp)"><span class="pkt">${[3, 2, 1].map(i => `<i style="--z:${-i}"></i>`).join('')}${packArt(type)}<span class="pkg"><b></b></span></span></span>`;
// Máy vẽ chậm (thường do tắt tăng tốc phần cứng) thì đánh dấu slow3d: túi và thẻ thôi tự đung đưa, bỏ dải cầu vồng, rê chuột vẫn nghiêng
let checked = false;
globalThis.packPace = () => {
  if (checked || calm.matches) return; checked = true; let n = 0, t0 = 0;
  const f = t => { if (document.hidden || !document.querySelector('.packs')) { checked = false; return; } if (!n++) t0 = t; if (n <= 45) requestAnimationFrame(f); else if ((t - t0) / 45 > 34) document.documentElement.classList.add('slow3d'); };
  setTimeout(() => requestAnimationFrame(f), 900);
};

/* ---------- xem thẻ 360° ---------- */
let V = null;
function frame(now) {
  if (!V) return; const v = V, ms = now - v.last, dt = Math.min(3, ms / 16.7 || 1); v.last = now;
  v.avg += (Math.min(ms, 200) - v.avg) * .06; if (v.avg > 45) document.documentElement.classList.add('slow3d'); // máy vẽ chậm: thôi tự đung đưa
  const still = calm.matches || document.documentElement.classList.contains('slow3d');
  if (!v.drag) {
    v.ry += v.vy * dt; v.rx += v.vx * dt; v.vy *= .95 ** dt; v.vx *= .9 ** dt;
    if (Math.abs(v.vy) < 1.2) { // hết đà: về mặt gần nhất rồi đung đưa nhẹ
      v.home ??= Math.round(v.ry / 180) * 180; const sway = still ? 0 : Math.sin((now - v.t0) / 1100) * 11;
      v.ry += (v.home + sway - v.ry) * (1 - .93 ** dt); v.rx += ((still ? 0 : Math.cos((now - v.t0) / 1500) * 4) - v.rx) * (1 - .93 ** dt);
    }
  }
  const a = v.ry * Math.PI / 180, b = v.rx * Math.PI / 180, side = Math.cos(a) < 0 ? -1 : 1;
  v.body.style.transform = `rotateX(${v.rx.toFixed(2)}deg) rotateY(${v.ry.toFixed(2)}deg)`;
  pose(v.body, clamp(Math.sin(a) * side * 2, 1), clamp(-Math.sin(b) * 2, 1), 1);
  requestAnimationFrame(frame);
}
function closeView() { if (!V) return; const f = V.from; V.el.remove(); V = null; document.documentElement.classList.remove('viewing'); if (f?.isConnected) f.focus({ preventScroll: true }); }
function flip(d = 1) { V.home = (V.home ?? Math.round(V.ry / 180) * 180) + 180 * d; V.vy = V.vx = 0; }
globalThis.viewCard = (front, back, name) => {
  closeView(); const from = document.activeElement, el = document.createElement('div'); el.id = 'view';
  el.innerHTML = `<div class="vst"><div class="v3 tilt">${[-3, -1, 1, 3].map(i => `<svg class="ve" style="--z:${i}" viewBox="0 0 1024 1536" aria-hidden="true"><use href="#cardedge"/></svg>`).join('')}<div class="vb">${back}</div><div class="vf">${front}</div></div></div><p>Kéo để xoay thẻ</p><div class="row"><button data-w="flip">Lật mặt</button><button class="pri" data-w="x">Đóng</button></div>`;
  for (const [k, x] of Object.entries({ role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Xem thẻ ' + name })) el.setAttribute(k, x);
  document.body.append(el); document.documentElement.classList.add('viewing'); el.querySelectorAll('.card').forEach(glare);
  const r = el.querySelector('.v3 .card').classList; el.querySelector('.v3').classList.add([...r].find(c => /^r\d$/.test(c)));
  const now = performance.now(), body = el.querySelector('.v3'), st = el.querySelector('.vst');
  V = { el, body, from, rx: 0, ry: calm.matches ? 0 : -200, vx: 0, vy: 0, home: 0, drag: null, avg: 16, last: now, t0: now };
  st.addEventListener('pointerdown', e => { st.setPointerCapture(e.pointerId); V.drag = { x: e.clientX, y: e.clientY, at: e.timeStamp }; V.vx = V.vy = 0; V.home = null; });
  st.addEventListener('pointermove', e => { const d = V?.drag; if (!d) return; const x = (e.clientX - d.x) * .55, y = (e.clientY - d.y) * -.35, k = 16.7 / Math.max(4, e.timeStamp - d.at); V.ry += x; V.rx = clamp(V.rx + y, 50); V.vy = clamp(x * k, 22); V.vx = clamp(y * k, 6); V.drag = { x: e.clientX, y: e.clientY, at: e.timeStamp }; });
  const up = e => { if (V?.drag) { if (e.timeStamp - V.drag.at > 90) V.vx = V.vy = 0; V.drag = null; } }; st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  el.addEventListener('click', e => { const w = e.target.closest('[data-w]')?.dataset.w; if (w === 'flip') flip(); else if (w === 'x' || e.target === el) closeView(); });
  el.querySelector('[data-w=flip]').focus({ preventScroll: true }); requestAnimationFrame(frame);
};
addEventListener('keydown', e => { // chạy trước ui.js để Esc chỉ đóng lớp này
  if (!V) return; const b = [...V.el.querySelectorAll('button')];
  if (e.key === 'Escape') closeView(); else if (e.key === 'ArrowLeft') flip(-1); else if (e.key === 'ArrowRight') flip(1);
  else if (e.key === 'Tab') b[(b.indexOf(document.activeElement) + 1) % b.length].focus(); else return;
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
}
