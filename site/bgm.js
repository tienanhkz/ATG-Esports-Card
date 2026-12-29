// Nhạc nền toàn trang: phát ngẫu nhiên lần lượt, tự nghỉ khi mở Pack (màn mở có nhạc riêng) hoặc khi ẩn tab.
// Nhạc của Kevin MacLeod (incompetech.com), giấy phép CC BY 4.0: phải giữ dòng ghi tên ở trang cá nhân.
{
const KEY = 'atg-esports-card-bgm', LIST = ['Voltaic', 'Super Power Cool Dude', 'Cut and Run', 'Urban Gauntlet', 'Unity', 'Full On'].map((n, i) => [n, `audio/bg${i + 1}.mp3?v=dev`]).sort(() => Math.random() - .5);
const a = new Audio(); a.preload = 'none'; a.volume = .28;
let i = 0, on = localStorage.getItem(KEY) !== '0', ready = false;
const quiet = () => document.hidden || document.body.classList.contains('opening');
const sync = () => { if (!on || !ready || quiet()) return a.pause(); if (!a.src) a.src = LIST[i][1]; a.play().catch(() => {}); };
a.onended = () => { i = (i + 1) % LIST.length; a.src = LIST[i][1]; sync(); };
addEventListener('pointerdown', () => { ready = true; sync(); }, { once: true }); // trình duyệt chỉ cho phát sau lần chạm đầu
document.addEventListener('visibilitychange', sync);
new MutationObserver(sync).observe(document.body, { attributeFilter: ['class'] });
globalThis.BGM = { get on() { return on; }, get name() { return LIST[i][0]; }, toggle() { on = !on; localStorage.setItem(KEY, on ? '1' : '0'); ready = true; sync(); return on; } };
}
