// Tài khoản khách ghi lùi 2 ngày để thử được minigame (luật đủ 24 giờ).
// Chỉ dùng cho bản demo (tools/demo-cf.sh chép đè lên functions/api/auth/atg.js): bấm đăng nhập là có ngay tài khoản khách với đủ thứ để thử
import { login, now, rnd } from '../../_lib/auth.js';
import '../../_lib/game.js';
export async function onRequestGet({ request, env }) {
  if (env.DEMO !== '1') return new Response('Not found', { status: 404 });
  const st = Core.newGame(), id = rnd(), add = (pid, r, b, u = 0) => st.cards.push({ id: st.seq++, pid, r, b, u, k: crypto.getRandomValues(new Uint32Array(1))[0] % 1e9 });
  st.coin = 5000; st.mat = [60, 40, 30, 20, 20, 15, 0, 0];
  for (let i = 0; i < 4; i++) for (const l of Core.SIX) { const P = DATA.players.filter(p => p.lane === l); add(P[i].id, 2 + i % 2, (2 + i % 2) * 10 + 53); }
  for (const c of st.cards.slice(-24, -6)) Core.setArena(st, 'atk', Math.floor((st.cards.indexOf(c) - st.cards.length + 24) / 6), c.id); // xếp sẵn ba đội đấu trường
  add('LEG-bang', 4, 95); add('LEG-maris', 4, 90); add(DATA.vips[1].id, 4, 91); add('SGP-MID', 4, 93); add('SGP-JGL', 5, 103); add('FPT-MID', 6, 113); add('SGP-DSL', 7, 123); for (let i = 0; i < 3; i++) add('SGP-ADL', 2, 72, 5);
  const { cfg, ...data } = st, u = await env.DB.prepare('INSERT INTO accounts (uname, atg, created) VALUES (?, ?, ?) RETURNING id').bind('khach_' + id.replace(/[^a-z0-9]/gi, '').slice(0, 6).toLowerCase(), 'demo-' + id, now() - 2 * 86400).first();
  await env.DB.prepare('INSERT INTO games (uid, ver, data, at) VALUES (?, 1, ?, ?)').bind(u.id, JSON.stringify(data), now()).run();
  return new Response(null, { status: 302, headers: { location: new URL(request.url).origin + '/?login=ok', 'set-cookie': await login(env, u.id), 'cache-control': 'no-store' } });
}
