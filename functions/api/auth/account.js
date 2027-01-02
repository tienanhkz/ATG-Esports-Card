// Xóa tài khoản game cùng toàn bộ dữ liệu. Tài khoản ATG Tools không bị ảnh hưởng.
// Dòng trong accounts giữ lại số thứ tự (không cấp lại cho người khác) và mã băm của tài khoản ATG Tools, để lập lại thì không nhận quà và vốn tân thủ lần nữa
import { Bad, json, me, post, setCookie, sha, SID } from '../../_lib/auth.js';
export const onRequestDelete = post(async (_, req, env) => {
  const u = await me(req, env); if (env.BAOTRI) throw new Bad('Game đang bảo trì, thử lại sau ít phút', 503);
  const q = (sql, ...v) => env.DB.prepare(sql).bind(...v, u.id), { atg } = await env.DB.prepare('SELECT atg FROM accounts WHERE id = ?').bind(u.id).first();
  await env.DB.batch([
    q('UPDATE offers SET status = 2 WHERE status IN (0, 1) AND uid = ?'), // tin đang bán rút khỏi chợ
    q('UPDATE bids SET state = 1 WHERE state = 0 AND aid IN (SELECT id FROM auctions WHERE status = 0 AND end > unixepoch() AND uid = ?)'), // phiên đang chạy thì hủy, trả Coin cho người dẫn đầu
    q('UPDATE auctions SET status = 2 WHERE status = 0 AND end > unixepoch() AND uid = ?'), q('UPDATE bids SET state = 4 WHERE state IN (0, 1) AND uid = ?'),
    q('UPDATE ladder SET rank = rank - 1 WHERE rank > (SELECT rank FROM ladder WHERE uid = ?)'), q('DELETE FROM ladder WHERE uid = ?'), // hạng bên dưới dồn lên
    q('DELETE FROM games WHERE uid = ?'), q('DELETE FROM backups WHERE uid = ?'), q('DELETE FROM logins WHERE uid = ?'),
    q('UPDATE accounts SET uname = NULL, pass = NULL, sub = NULL, atg = NULL, gone = ? WHERE id = ?', await sha('card:' + atg))]);
  return json({ ok: true }, 200, { 'set-cookie': setCookie(SID, '', 0) });
});
