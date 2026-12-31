import { TA, checkName, cookie } from '../../_lib/auth.js';
import { backTo, enter } from '../../_lib/enter.js';
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url), back = backTo(url, TA), [state, verifier, link] = cookie(request, TA).split('.'), code = url.searchParams.get('code');
  if (!verifier || url.searchParams.get('state') !== state) return back('failatg');
  if (url.searchParams.get('error')) return back('denied');
  try {
    const r = await fetch(env.ATG_URL + '/api/auth/link-token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ app: 'card', code, verifier }) });
    if (!r.ok) throw Error('atg ' + r.status);
    const p = await r.json(); if (typeof p.id !== 'string' || !p.id) throw Error('atg id');
    let name = null; try { name = checkName(p.username); } catch {} // tên không hợp luật bên này thì để người chơi tự đặt
    return await enter(env, request, back, 'atg', p.id, link, name);
  } catch (e) { console.log('atg', e.message); return back('failatg'); }
}
