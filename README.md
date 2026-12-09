# ATG Esports Card (bản chơi thử)
- `site/`: web tĩnh. `core.js` là luật, `ui.js` là giao diện, `data.js` do máy sinh ra, đừng sửa tay.
- `python tools/build.py`: dựng lại dữ liệu từ E:/Gemini/ATG-Repository (chỉ đọc). Đội hình khai báo ở `ROSTER`.
- `python tools/add_photo.py <tên hoặc mã tuyển thủ> <ảnh>`: thêm ảnh thẻ (tự làm nét ảnh nhỏ, tách nền, cắt tới ngang ngực). Thêm `--phu` cho ảnh xám phía sau, `--xoa` để bỏ ảnh. Ảnh nằm ở `site/img/players/`, chưa có ảnh thì thẻ hiện hình áo đấu.
- `node tools/check.mjs`: kiểm luật và mô phỏng kinh tế.
- Web: GitHub Pages, workflow `.github/workflows/pages.yml` tự đăng thư mục `site/` mỗi lần push lên main.
- Xem trên máy: launch "atg-esports-card", cổng 8768. Tiến trình lưu trong localStorage.

## Nguồn ảnh tuyển thủ
Ảnh trong `site/img/players/` lấy từ Liquipedia Commons (ảnh chụp tại APL 2026, SEA Games 33), trang file không ghi giấy phép. Nguồn từng ảnh ghi ở `site/img/players/credits.json` và hiện trong hộp chi tiết thẻ. Chủ ảnh yêu cầu thì gỡ bằng `--xoa`.
