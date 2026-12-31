// Sao lưu và khôi phục dữ liệu người chơi (cần wrangler login). Chạy ở máy, không có đường nào gọi từ web
//   node tools/db.mjs save                       tải cả database về E:/Claude/ATG-Esports-Card-saoluu, giữ 30 bản mới nhất
//   node tools/db.mjs list <tên>                 các bản sao từng ngày của một người
//   node tools/db.mjs restore <tên> <ngày>       trả người đó về bản của ngày 2027-01-05; bản đang có được giữ lại dưới tên ngày "truoc-khoi-phuc"
//   node tools/db.mjs stat                       số tài khoản, dung lượng, số người chơi hôm nay
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const DB = 'atg-esports-card', OUT = 'E:/Claude/ATG-Esports-Card-saoluu', W = 'E:/Claude/Extension/wrangler/node_modules/wrangler/bin/wrangler.js';
const env = { ...process.env, CLOUDFLARE_ACCOUNT_ID: 'ea0657ea8fcaf2b059c2834f6176bbc9', WRANGLER_HIDE_BANNER: 'true' };
const wr = (...a) => execFileSync(process.execPath, [W, 'd1', ...a], { env, encoding: 'utf8', maxBuffer: 1e9 });
const q = sql => JSON.parse(wr('execute', DB, '--remote', '--yes', '--json', '--command', sql))[0].results;
const [cmd, name, day] = process.argv.slice(2);
if (name && !/^[a-zA-Z0-9_.]{3,20}$/.test(name) || day && !/^[\d-]{10}$|^truoc-khoi-phuc$/.test(day)) throw Error('Tên hoặc ngày không đúng dạng');
const uid = () => q(`SELECT id FROM accounts WHERE uname = '${name}'`)[0]?.id ?? (() => { throw Error('Không có tài khoản ' + name); })();
if (cmd === 'save') {
  fs.mkdirSync(OUT, { recursive: true }); const t = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 16).replace(/[T:]/g, '-'), f = `${OUT}/${t}.sql`;
  wr('export', DB, '--remote', '--output', f); const s = fs.readFileSync(f, 'utf8'); if (!s.includes('CREATE TABLE') || !/accounts/.test(s)) throw Error('File sao lưu không đủ bảng');
  const all = fs.readdirSync(OUT).filter(x => /^\d{4}-.*\.sql$/.test(x)).sort(); for (const x of all.slice(0, -30)) fs.unlinkSync(`${OUT}/${x}`);
  console.log(f, (s.length / 1024).toFixed(0) + ' KB');
} else if (cmd === 'list') console.table(q(`SELECT day, length(data) AS byte, json_extract(data, '$.coin') AS coin, json_array_length(data, '$.cards') AS the FROM backups WHERE uid = ${uid()} ORDER BY day`));
else if (cmd === 'restore') {
  const u = uid(); if (!q(`SELECT 1 x FROM backups WHERE uid = ${u} AND day = '${day}'`).length) throw Error('Không có bản của ngày này');
  q(`INSERT OR REPLACE INTO backups SELECT uid, 'truoc-khoi-phuc', data FROM games WHERE uid = ${u} AND '${day}' <> 'truoc-khoi-phuc'`);
  q(`UPDATE games SET data = (SELECT data FROM backups WHERE uid = ${u} AND day = '${day}'), ver = ver + 1 WHERE uid = ${u}`); console.log('Đã trả', name, 'về bản', day);
} else if (cmd === 'stat') console.table(q(`SELECT (SELECT count(*) FROM accounts) AS tai_khoan, (SELECT count(*) FROM games WHERE at > unixepoch() - 86400) AS choi_24h, (SELECT round(avg(length(data)) / 1024.0, 1) FROM games) AS kb_moi_nguoi, (SELECT round(max(length(data)) / 1024.0, 1) FROM games) AS kb_lon_nhat`));
else console.log('save | list <tên> | restore <tên> <ngày> | stat');
