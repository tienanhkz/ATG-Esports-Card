-- Chạy MỘT LẦN, sau đó chạy lại schema.sql. Chỉ thêm cột, không xóa gì
ALTER TABLE offers ADD COLUMN mat INTEGER;
ALTER TABLE offers ADD COLUMN unit INTEGER NOT NULL DEFAULT 0;
ALTER TABLE offers ADD COLUMN qty INTEGER NOT NULL DEFAULT 0;
ALTER TABLE accounts ADD COLUMN gone TEXT;
ALTER TABLE accounts ADD COLUMN again INTEGER NOT NULL DEFAULT 0;
ALTER TABLE games ADD COLUMN asset INTEGER NOT NULL DEFAULT 0;
ALTER TABLE games ADD COLUMN name TEXT;
UPDATE offers SET unit = price;
UPDATE offers SET mat = json_extract(item, '$.r'), unit = price / json_extract(item, '$.n'), qty = CASE WHEN status = 0 THEN json_extract(item, '$.n') ELSE 0 END WHERE json_extract(item, '$.mat') = 1;
UPDATE codes SET coin = 0, pack = '{"Legend":1,"Champion":1,"Elite":8,"Position":3,"Coach":1,"Basic":1}' WHERE code = 'ATG2027';
