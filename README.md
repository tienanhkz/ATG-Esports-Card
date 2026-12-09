# ATG Esports Card (bản chơi thử)
- `site/`: web tĩnh. `core.js` là luật, `ui.js` là giao diện, `data.js` do máy sinh ra, đừng sửa tay.
- `python tools/build.py`: dựng lại dữ liệu từ E:/Gemini/ATG-Repository (chỉ đọc). Đội hình khai báo ở `ROSTER`.
- `python tools/add_photo.py <tên hoặc mã tuyển thủ> <ảnh>`: thêm ảnh thẻ (tự làm nét ảnh nhỏ, tách nền, cắt tới ngang ngực). Thêm `--phu` cho ảnh xám phía sau, `--xoa` để bỏ ảnh. Ảnh nằm ở `site/img/players/`, chưa có ảnh thì thẻ hiện hình áo đấu.
- `node tools/check.mjs`: kiểm luật và mô phỏng kinh tế.
- Web: GitHub Pages, workflow `.github/workflows/pages.yml` tự đăng thư mục `site/` mỗi lần push lên main.
- Xem trên máy: launch "atg-esports-card", cổng 8768. Tiến trình lưu trong localStorage.

## Nguồn ảnh tuyển thủ
Ảnh trong `site/img/players/` lấy từ Liquipedia Commons (ảnh chụp tại APL 2026, SEA Games 33), trang file không ghi giấy phép. Nguồn từng ảnh ghi ở `site/img/players/credits.json` và hiện trong hộp chi tiết thẻ. Chủ ảnh yêu cầu thì gỡ bằng `--xoa`.

## Luật Thẻ 2 (nâng cấp, tiến hóa, nguyên liệu, Coach)
- OVR gốc quay trong khoảng của hạng: D 50–55, C 60–65, B 70–75, A 80–85, S 90–95 (S+, SS, SSS nối tiếp +10). Hạng sàn từng tuyển thủ sửa ở Admin; mặc định 5 tuyển thủ đội thắng nhiều nhất bắt đầu từ B.
- Nâng cấp +0 → +5 giữ nguyên hạng, mỗi mốc +1 OVR, tốn số nguyên liệu cùng hạng bằng mốc đích (tổng 15).
- Tiến hóa: 3 thẻ cùng hạng đều +5 → thẻ hạng trên +0, OVR gốc = trung bình OVR gốc làm tròn xuống + 10. Khác người thì quay đều trong số họ. Coach chỉ ghép với Coach.
- Phân rã thẻ +N trả 1+N nguyên liệu cùng hạng. Chợ có tab Nguyên liệu; cửa hàng hệ thống bán D, C có hạn mức ngày.
- OVR đội hình = trung bình 5 tuyển thủ + 10% OVR Coach. Tên HLV chỉ có BOOM (Davi, theo VSGG); đội khác điền vào `COACH` trong `tools/build.py`.
- Điểm tài liệu còn chờ chốt, đang tạm chọn và sửa được ở Admin: phạm vi quay khi ghép khác người (quay đều), trần tiến hóa (SSS), giá và hạn mức nguyên liệu.
