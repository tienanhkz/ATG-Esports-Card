-- Chạy lại được: wrangler d1 execute atg-esports-card --remote --file db/schema.sql
-- uname trống: tài khoản vừa tạo bằng Google, chưa đặt tên đăng nhập. sub, atg: mã tài khoản Google, ATG Tools đã liên kết
CREATE TABLE IF NOT EXISTS accounts (id INTEGER PRIMARY KEY, uname TEXT UNIQUE COLLATE NOCASE, pass TEXT, sub TEXT UNIQUE, atg TEXT, created INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS accounts_atg ON accounts (atg);
-- g = 1: phiên mở bằng Google, được đặt mật khẩu mới không cần mật khẩu cũ
CREATE TABLE IF NOT EXISTS logins (hash TEXT PRIMARY KEY, uid INTEGER NOT NULL, exp INTEGER NOT NULL, g INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS logins_uid ON logins (uid);
CREATE TABLE IF NOT EXISTS games (uid INTEGER PRIMARY KEY, ver INTEGER NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL);
-- Bản sao từng người: chụp ngay trước khi sang ngày mới, giữ 3 ngày chơi gần nhất. Khôi phục bằng tools/db.mjs
CREATE TABLE IF NOT EXISTS backups (uid INTEGER NOT NULL, day TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (uid, day)) WITHOUT ROWID;
-- Giftcode chỉ nằm ở đây, không nằm trong mã nguồn. off = 1 là ngừng nhận
CREATE TABLE IF NOT EXISTS codes (code TEXT PRIMARY KEY, coin INTEGER NOT NULL DEFAULT 0, pack TEXT, off INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID;
-- Đếm số lần thử đăng nhập, đăng ký để chặn dò mật khẩu
CREATE TABLE IF NOT EXISTS tries (k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL) WITHOUT ROWID;
