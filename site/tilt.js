// Hiệu ứng 3D ngoài màn mở Pack: thẻ nhà vô địch, Legends và túi Pack nghiêng theo con trỏ, thẻ thường nằm yên. Kiểu dáng ở tilt.css.
// Mỗi lúc chỉ thẻ đang rê hoặc chạm mới chạy, nên lưới nhiều thẻ vẫn nhẹ. Máy bật giảm chuyển động thì không nghiêng.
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
  const e = calm.matches || ev.pointerType === 'touch' && ev.type === 'pointerover' ? null : ev.target.closest?.('.card:is(.vip,.leg),.pk3');
  const ok = e && !e.closest('#op') && !e.disabled ? e : null;
  if (on && on !== ok) rest();
  if (ok) aim(on = ok, ev);
}
for (const t of ['pointerover', 'pointermove', 'pointerdown']) addEventListener(t, track, { passive: true });
addEventListener('pointerup', e => { if (e.pointerType === 'touch') rest(); }); addEventListener('pointercancel', rest); document.documentElement.addEventListener('pointerleave', rest);

/* ---------- túi Pack có bề dày ---------- */
globalThis.pack3d = type => `<span class="pk3" style="--m:url(img/packs/${type.toLowerCase()}.webp)"><span class="pkt">${[3, 2, 1].map(i => `<i style="--z:${-i}"></i>`).join('')}${packArt(type)}<span class="pkg"><b></b></span></span></span>`;
// Máy vẽ chậm (thường do tắt tăng tốc phần cứng) thì đánh dấu slow3d: túi thôi tự đung đưa, bỏ dải cầu vồng, rê chuột vẫn nghiêng
let checked = false;
globalThis.packPace = () => {
  if (checked || calm.matches) return; checked = true; let n = 0, t0 = 0;
  const f = t => { if (document.hidden || !document.querySelector('.packs')) { checked = false; return; } if (!n++) t0 = t; if (n <= 45) requestAnimationFrame(f); else if ((t - t0) / 45 > 34) document.documentElement.classList.add('slow3d'); };
  setTimeout(() => requestAnimationFrame(f), 900);
};
}
