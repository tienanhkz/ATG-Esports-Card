import { feed } from '../_lib/live.js';
export async function onRequestGet() {
  const r = await feed();
  return new Response(r.body, { status: r.status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': r.ok ? 'public, max-age=900' : 'no-store' } });
}
