// Lịch và kết quả từ ATG TOOLS, dùng cho cả trình duyệt (/api/esports) lẫn máy chủ khi khóa và trả thưởng dự đoán
export const feed = () => fetch('https://atg-tools.pages.dev/data/esports.json', { cf: { cacheTtl: 300, cacheEverything: true } });
let at = 0;
export async function live() { // giữ trong bộ nhớ 5 phút
  if (Date.now() - at < 3e5) return true;
  try { const r = await feed(); if (!r.ok) throw Error('HTTP ' + r.status); Core.setLive(await r.json()); at = Date.now(); } catch (e) { console.log('live', e.message); }
  return Core.live().ok;
}
