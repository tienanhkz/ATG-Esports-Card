-- Chạy lại được: wrangler d1 execute atg-esports-card --remote --file db/schema.sql
-- atg: mã tài khoản ATG Tools, cách đăng nhập duy nhất. pass, sub: của cách đăng nhập cũ đêm 31/12/2026, sub còn dùng để gộp tài khoản cũ
CREATE TABLE IF NOT EXISTS accounts (id INTEGER PRIMARY KEY, uname TEXT UNIQUE COLLATE NOCASE, pass TEXT, sub TEXT UNIQUE, atg TEXT, created INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS accounts_atg ON accounts (atg);
CREATE TABLE IF NOT EXISTS logins (hash TEXT PRIMARY KEY, uid INTEGER NOT NULL, exp INTEGER NOT NULL, g INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS logins_uid ON logins (uid);
CREATE TABLE IF NOT EXISTS games (uid INTEGER PRIMARY KEY, ver INTEGER NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL);
-- Bản sao từng người: chụp ngay trước khi sang ngày mới, giữ 3 ngày chơi gần nhất. Khôi phục bằng tools/db.mjs
CREATE TABLE IF NOT EXISTS backups (uid INTEGER NOT NULL, day TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (uid, day)) WITHOUT ROWID;
-- Giftcode chỉ nằm ở đây, không nằm trong mã nguồn. off = 1 là ngừng nhận
CREATE TABLE IF NOT EXISTS codes (code TEXT PRIMARY KEY, coin INTEGER NOT NULL DEFAULT 0, pack TEXT, off INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID;
-- Tin bán trên chợ. status: 0 đang bán, 1 đã có người mua (người bán chưa nhận Coin), 2 đã hủy hoặc hết hạn, 3 đã trả Coin cho người bán. lid: mã tin trong tiến trình người bán
CREATE TABLE IF NOT EXISTS offers (id INTEGER PRIMARY KEY, uid INTEGER NOT NULL, lid INTEGER NOT NULL, name TEXT NOT NULL, item TEXT NOT NULL, price INTEGER NOT NULL, status INTEGER NOT NULL DEFAULT 0, end INTEGER NOT NULL, buyer INTEGER, at INTEGER, opens INTEGER NOT NULL DEFAULT 0); -- opens: từ lúc này mới mua được (thẻ S trở lên). Database lập trước 01/01/2027 01:00 thì thêm cột: ALTER TABLE offers ADD COLUMN opens INTEGER NOT NULL DEFAULT 0
CREATE INDEX IF NOT EXISTS offers_uid ON offers (uid, status);
CREATE INDEX IF NOT EXISTS offers_open ON offers (status, end);
-- Bảng xếp hạng đấu trường: def là bản chụp ba đội phòng thủ
CREATE TABLE IF NOT EXISTS ladder (uid INTEGER PRIMARY KEY, rank INTEGER NOT NULL, name TEXT NOT NULL, ovr REAL NOT NULL, def TEXT NOT NULL, win INTEGER NOT NULL DEFAULT 0, play INTEGER NOT NULL DEFAULT 0); -- win, play: số trận thắng, số trận đã đấu, tính cả lúc bị thách đấu. Database cũ: ALTER TABLE ladder ADD COLUMN win ..., ADD COLUMN play ...
CREATE INDEX IF NOT EXISTS ladder_rank ON ladder (rank);
