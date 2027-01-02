// Giữ kết quả đọc database dùng chung cho mọi người trong vài giây: trong bộ nhớ của máy chủ, rồi tới bộ đệm Cloudflare của cả vùng.
// Gói miễn phí chỉ cho đọc 5 triệu dòng mỗi ngày (chạm trần lúc chiều 02/01/2027), nên câu nào quét nhiều dòng phải đi qua đây
const mem = new Map();
export async function keep(key, sec, make) {
  const t = Date.now(), m = mem.get(key); if (m && t - m.at < sec * 1e3) return m.v;
  const c = globalThis.caches?.default, url = 'https://dem.atg-esports-card.pages.dev/' + key, hit = await c?.match(url).catch(() => null);
  if (hit) { const { at, v } = await hit.json(); if (t - at < sec * 1e3) { mem.set(key, { at, v }); return v; } }
  const v = await make(); mem.set(key, { at: t, v });
  await c?.put(url, new Response(JSON.stringify({ at: t, v }), { headers: { 'content-type': 'application/json', 'cache-control': `max-age=${sec}` } })).catch(() => {}); return v;
}
