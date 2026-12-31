// Lịch và kết quả từ ATG TOOLS. Bên đó chỉ mở CORS cho GitHub Pages nên bản Cloudflare lấy qua đây, giữ đệm 5 phút.
export async function onRequestGet() {
  const r = await fetch('https://atg-tools.pages.dev/data/esports.json', { cf: { cacheTtl: 300, cacheEverything: true } });
  return new Response(r.body, { status: r.status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': r.ok ? 'public, max-age=300' : 'no-store' } });
}
