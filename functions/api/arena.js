// Bảng xếp hạng đấu trường: hạng của mình, đối thủ gợi ý, mười hạng đầu. Không gửi đội hình và OVR của đối thủ. ?at=<hạng> xem thêm một đối thủ
import { json, me, Bad } from '../_lib/auth.js';
import { turn } from '../_lib/game.js';
export async function onRequestGet({ request, env }) {
  try {
    const u = await me(request, env), db = env.DB, { st } = await turn(env, u), ask = +new URL(request.url).searchParams.get('at') || 0;
    const rank = (await db.prepare('SELECT rank FROM ladder WHERE uid = ?').bind(u.id).first())?.rank ?? null, S = { ...st, cfg: Core.CFG0 };
    const near = rank ? (await db.prepare('SELECT uid AS n, rank FROM ladder WHERE rank BETWEEN ? AND ? AND rank <> ? ORDER BY rank').bind(...Core.arenaSpan(S, rank), rank).all()).results : [];
    const pick = Core.pickFoes(S, near, rank), extra = near.find(x => x.rank === ask); if (extra && !pick.includes(extra)) pick.push(extra);
    const [top, n, ...foes] = (await db.batch([db.prepare('SELECT rank, name, win, play, uid = ? AS me FROM ladder ORDER BY rank LIMIT 10').bind(u.id), db.prepare('SELECT count(*) AS n FROM ladder'),
      ...pick.map(x => db.prepare('SELECT uid AS n, rank, name, win, play FROM ladder WHERE uid = ?').bind(x.n))])).map(r => r.results);
    return json({ rank, total: n[0].n, top, foes: foes.map(f => f[0]).filter(Boolean).sort((a, b) => a.rank - b.rank) });
  } catch (e) { if (e instanceof Bad) return json({ error: e.message }, e.code); console.log('arena', e.stack); return json({ error: 'Máy chủ đang lỗi, thử lại sau ít phút' }, 500); }
}
