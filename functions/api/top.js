// Hai bảng xếp hạng: tổng tài sản và đấu trường, mỗi bảng 50 hạng đầu kèm hạng của mình. Danh sách giữ trong bộ nhớ một phút
import { get, json, now, who } from '../_lib/auth.js';
let at = 0, asset = [], arena = [], n = {};
export const onRequestGet = get(async ({ request, env }) => {
  const u = await who(request, env); if (!u) return json({ error: 'Phiên đăng nhập đã hết' }, 401);
  const db = env.DB, t = now();
  if (t - at > 60) {
    const [a, b, c] = (await db.batch([db.prepare('SELECT uid, name, asset AS v FROM games WHERE asset > 0 ORDER BY asset DESC, uid LIMIT 50'), db.prepare('SELECT uid, name, rank, win, play FROM ladder ORDER BY rank LIMIT 50'),
      db.prepare('SELECT (SELECT count(*) FROM games WHERE asset > 0) AS asset, (SELECT count(*) FROM ladder) AS arena')])).map(r => r.results);
    asset = a.map((x, i) => ({ ...x, rank: i + 1 })); arena = b; n = c[0]; at = t;
  }
  const show = xs => xs.map(({ uid, ...x }) => ({ ...x, me: uid === u.id })), out = { asset: show(asset), arena: show(arena), n, mine: {} };
  if (!out.asset.some(x => x.me)) out.mine.asset = await db.prepare('SELECT name, asset AS v, (SELECT count(*) + 1 FROM games b WHERE b.asset > games.asset) AS rank, 1 AS me FROM games WHERE uid = ? AND asset > 0').bind(u.id).first();
  if (!out.arena.some(x => x.me)) out.mine.arena = await db.prepare('SELECT name, rank, win, play, 1 AS me FROM ladder WHERE uid = ?').bind(u.id).first();
  return json(out);
});
