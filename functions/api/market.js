// Tin đang bán của mọi người và giao dịch gần đây để tham khảo giá. Giữ trong bộ nhớ vài giây để đỡ đọc database
import { json, now, who } from '../_lib/auth.js';
import { offerOf } from '../_lib/game.js';
let at = 0, open = [], hist = [];
export async function onRequestGet({ request, env }) {
  const u = await who(request, env); if (!u) return json({ error: 'Phiên đăng nhập đã hết' }, 401);
  const t = now();
  if (t - at > 3) {
    const [a, b] = await env.DB.batch([
      env.DB.prepare('SELECT id, uid, name, item, price, opens FROM offers WHERE status = 0 AND end > ? ORDER BY id DESC LIMIT 600').bind(t),
      env.DB.prepare('SELECT item, price FROM offers WHERE id > (SELECT coalesce(max(id), 0) - 1500 FROM offers) AND status IN (1, 3) ORDER BY id DESC LIMIT 300'),
    ]);
    open = a.results; hist = b.results.map(o => { const { pid, mat, r, u, n } = JSON.parse(o.item); return { pid, mat, r, u, n, price: o.price }; }); at = t;
  }
  return json({ list: open.filter(o => o.uid !== u.id).map(offerOf).filter(o => o.mat || Core.player(o.pid)), hist });
}
