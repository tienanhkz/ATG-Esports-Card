// App Windows: cửa sổ riêng mở thẳng web game, nên web cập nhật là app có bản mới ngay, không phải cài lại.
// Luôn dùng card đồ họa, không phụ thuộc cài đặt Chrome của người chơi. Trang web không được đụng tới Node hay file trong máy.
const { app, BrowserWindow, Menu, shell, session } = require('electron'), path = require('node:path');
const HOME = process.env.ATG_URL || 'https://tienanhkz.github.io/ATG-Esports-Card/', inside = u => u.startsWith(HOME) || u.startsWith('file:');
app.commandLine.appendSwitch('ignore-gpu-blocklist'); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();
let win;
function open() {
  win = new BrowserWindow({ width: 1360, height: 860, minWidth: 380, minHeight: 600, show: false, backgroundColor: '#0e0b1a', title: 'ATG Esports Card', icon: path.join(__dirname, 'icon.ico'), webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  const w = win.webContents; win.once('ready-to-show', () => win.show()); win.loadURL(HOME);
  w.on('did-fail-load', (_, code, __, url, main) => { if (main && code !== -3) win.loadFile('offline.html', { query: { home: HOME } }).then(() => win.show()); }); // mất mạng: trang báo có nút thử lại
  const out = u => { if (/^https:\/\//.test(u)) shell.openExternal(u); };
  w.setWindowOpenHandler(({ url }) => { out(url); return { action: 'deny' }; }); w.on('will-navigate', (e, url) => { if (!inside(url)) { e.preventDefault(); out(url); } });
  w.on('before-input-event', (e, k) => { if (k.type !== 'keyDown') return; if (k.key === 'F11') win.setFullScreen(!win.isFullScreen()); else if (k.key === 'F5') w.reload(); else return; e.preventDefault(); });
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => { Menu.setApplicationMenu(null); session.defaultSession.setPermissionRequestHandler((_, p, ok) => ok(p === 'fullscreen')); open(); });
