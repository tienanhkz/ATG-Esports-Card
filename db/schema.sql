-- Chạy lại được: wrangler d1 execute atg-esports-card --remote --file db/schema.sql
-- atg: mã tài khoản ATG Tools, cách đăng nhập duy nhất. pass, sub: của cách đăng nhập cũ đêm 31/12/2026, sub còn dùng để gộp tài khoản cũ
CREATE TABLE IF NOT EXISTS accounts (id INTEGER PRIMARY KEY, uname TEXT UNIQUE COLLATE NOCASE, pass TEXT, sub TEXT UNIQUE, atg TEXT, created INTEGER NOT NULL, gone TEXT, again INTEGER NOT NULL DEFAULT 0);
-- gone: mã băm tài khoản ATG Tools của dòng đã xóa. again = 1: lập lại sau khi xóa, không có quà và vốn tân thủ
CREATE INDEX IF NOT EXISTS accounts_gone ON accounts (gone);
CREATE UNIQUE INDEX IF NOT EXISTS accounts_atg ON accounts (atg);
CREATE TABLE IF NOT EXISTS logins (hash TEXT PRIMARY KEY, uid INTEGER NOT NULL, exp INTEGER NOT NULL, g INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS logins_uid ON logins (uid);
CREATE TABLE IF NOT EXISTS games (uid INTEGER PRIMARY KEY, ver INTEGER NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL, asset INTEGER NOT NULL DEFAULT 0, name TEXT); -- asset: tổng tài sản, name: tên hiển thị, cho bảng xếp hạng
CREATE INDEX IF NOT EXISTS games_asset ON games (asset);
-- Bản sao từng người: chụp ngay trước khi sang ngày mới, giữ 3 ngày chơi gần nhất. Khôi phục bằng tools/db.mjs
CREATE TABLE IF NOT EXISTS backups (uid INTEGER NOT NULL, day TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (uid, day)) WITHOUT ROWID;
-- Giftcode chỉ nằm ở đây, không nằm trong mã nguồn. off = 1 là ngừng nhận. pack: JSON số Pack, ví dụ {"Elite":8}. Mọi thứ nhận từ mã đều khóa giao dịch
CREATE TABLE IF NOT EXISTS codes (code TEXT PRIMARY KEY, coin INTEGER NOT NULL DEFAULT 0, pack TEXT, off INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID;
-- Tin bán trên chợ. status: 0 đang bán, 1 đã có người mua (người bán chưa nhận Coin), 2 đã hủy hoặc hết hạn, 3 đã trả Coin cho người bán. lid: mã tin trong tiến trình người bán
CREATE TABLE IF NOT EXISTS offers (id INTEGER PRIMARY KEY, uid INTEGER NOT NULL, lid INTEGER NOT NULL, name TEXT NOT NULL, item TEXT NOT NULL, price INTEGER NOT NULL, status INTEGER NOT NULL DEFAULT 0, end INTEGER NOT NULL, buyer INTEGER, at INTEGER, opens INTEGER NOT NULL DEFAULT 0, mat INTEGER, unit INTEGER NOT NULL DEFAULT 0, qty INTEGER NOT NULL DEFAULT 0);
-- opens: từ lúc này mới mua được. mat: bậc nguyên liệu, thẻ thì NULL. unit: đơn giá. qty: nguyên liệu còn lại của lệnh. status 4: đã hoàn tác theo bản vá 02/01/2027
CREATE INDEX IF NOT EXISTS offers_mat ON offers (mat, status, unit, id);
CREATE INDEX IF NOT EXISTS offers_uid ON offers (uid, status);
CREATE INDEX IF NOT EXISTS offers_open ON offers (status, end);
-- Bảng xếp hạng đấu trường: def là bản chụp ba đội phòng thủ
CREATE TABLE IF NOT EXISTS ladder (uid INTEGER PRIMARY KEY, rank INTEGER NOT NULL, name TEXT NOT NULL, ovr REAL NOT NULL, def TEXT NOT NULL, win INTEGER NOT NULL DEFAULT 0, play INTEGER NOT NULL DEFAULT 0); -- win, play: số trận thắng, số trận đã đấu, tính cả lúc bị thách đấu. Database cũ: ALTER TABLE ladder ADD COLUMN win ..., ADD COLUMN play ...
CREATE INDEX IF NOT EXISTS ladder_rank ON ladder (rank);
-- Đấu giá thẻ nhà vô địch, Legends. status: 0 đang chạy hoặc chờ người bán nhận Coin, 1 đã trả Coin cho người bán, 2 hủy hoặc không ai trả giá
CREATE TABLE IF NOT EXISTS auctions (id INTEGER PRIMARY KEY, uid INTEGER NOT NULL, lid INTEGER NOT NULL, name TEXT NOT NULL, item TEXT NOT NULL, start INTEGER NOT NULL, bid INTEGER NOT NULL DEFAULT 0, bidder INTEGER, bname TEXT, bids INTEGER NOT NULL DEFAULT 0, end INTEGER NOT NULL, status INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS auctions_uid ON auctions (uid, status);
CREATE INDEX IF NOT EXISTS auctions_open ON auctions (status, end);
-- Lượt trả giá, Coin bị giữ. state: 0 đang dẫn đầu, 1 bị vượt giá chờ hoàn, 2 đã hoàn, 3 đã nhận thẻ, 4 người trả giá đã xóa tài khoản
CREATE TABLE IF NOT EXISTS bids (id INTEGER PRIMARY KEY, aid INTEGER NOT NULL, uid INTEGER NOT NULL, amount INTEGER NOT NULL, state INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS bids_uid ON bids (uid, state);
CREATE INDEX IF NOT EXISTS bids_aid ON bids (aid, state);
-- Từng lần khớp lệnh nguyên liệu (một lệnh bán được nhiều lần cho nhiều người), để dò gian lận
CREATE TABLE IF NOT EXISTS fills (id INTEGER PRIMARY KEY, oid INTEGER NOT NULL, uid INTEGER NOT NULL, buyer INTEGER NOT NULL, mat INTEGER NOT NULL, n INTEGER NOT NULL, unit INTEGER NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS fills_at ON fills (at);
-- Cặp đáng ngờ quản trị viên đã xem: key là 'người đưa>người nhận', sum là mức chênh lúc xem, vượt mức đó thì hiện lại
CREATE TABLE IF NOT EXISTS reviews (key TEXT PRIMARY KEY, sum INTEGER NOT NULL, by INTEGER NOT NULL, at INTEGER NOT NULL) WITHOUT ROWID;
