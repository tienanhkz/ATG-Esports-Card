# ATG Esports Card (bản chơi thử)
- `site/`: web tĩnh. `core.js` là luật, `ui.js` là giao diện (`style.css`; khung thẻ ở `card.css`, màn mở Pack ở `open.css`), `data.js` do máy sinh ra, đừng sửa tay.
- `python tools/build.py`: dựng lại dữ liệu từ E:/Gemini/ATG-Repository (chỉ đọc). Đội hình khai báo ở `ROSTER`.
- `python tools/add_photo.py <tên hoặc mã tuyển thủ> <ảnh>`: thêm ảnh thẻ (tự làm nét ảnh nhỏ, tách nền, cắt tới ngang ngực). Thêm `--phu` cho ảnh xám phía sau, `--xoa` để bỏ ảnh. Ảnh nằm ở `site/img/players/`, chưa có ảnh thì thẻ hiện hình áo đấu.
- `node tools/check.mjs`: kiểm luật và mô phỏng kinh tế.
- Web: GitHub Pages, workflow `.github/workflows/pages.yml` tự đăng thư mục `site/` mỗi lần push lên main.
- Giữ nguyên `?v=dev` ở `index.html` và các file JS: lúc đăng web, workflow tự thay bằng mã commit để người chơi nhận bản mới ngay.
- Ô tick "Chưa có" ở Kho: hiện người chưa có thẻ nào (chọn thêm hạng thì là người chưa có thẻ hạng đó), dùng chung bộ lọc.
- Kho nhiều thẻ: `cells()` trong `ui.js` chỉ dựng thẻ gần khung nhìn; thẻ nhỏ (`lite`) dùng khung vẽ sẵn `img/plate/` (sửa `frame.js` hoặc màu hạng thì chạy `tools/bake-ui.mjs`) và ảnh 320 px ở `img/players/s/` do `build.py` tạo. Lưới thẻ mới thì dùng `cells()`, đừng `map(card)`.
- Màu hạng dùng chung là biến `--k` của `.r0`–`.r7` trong `style.css` (thanh tỷ lệ Pack, Album, bảng nguyên liệu).
- Xem trên máy: launch "atg-esports-card", cổng 8768. Tiến trình lưu trong localStorage; mở nhiều tab thì `sync()` trong `ui.js` lấy bản lưu mới nhất trước mỗi thao tác, để tab cũ không ghi đè làm Coin quay lại.

## Màn mở thẻ (`site/open.js`)
- Nhịp phim theo FC Online: hầm neon chứa Pack → chớp sáng → sân khấu, lật từng thẻ. Thẻ hạng A trở lên và thẻ VIP đi qua hầm tối hé dần khu vực, vị trí, CLB rồi mới hiện (ngưỡng `HIGH`). Không dùng hình hay âm thanh của FC Online.
- Cảnh vẽ bằng Three.js (MIT), nhịp bằng GSAP (giấy phép miễn phí), gói chung trong `site/lib/fx.js`; dựng lại theo lệnh ở đầu `tools/fx-lib.js`.
- Tự đo tốc độ và hạ chất lượng theo 4 bậc. Máy tính (màn ngang), trình duyệt tắt tăng tốc phần cứng, và máy từng phải hạ bậc thì cảnh nền là phim dựng sẵn (`site/film.js`, `site/img/film/`): quay từ chính cảnh 3D ở mức cao nhất, thẻ và chữ vẫn vẽ trực tiếp. Không bao giờ bắt chờ: vào trang Pack là tải ngầm (`ahead()`), phim nào chưa kịp thì dùng ảnh tĩnh hoặc lật thẻ thường. Máy bật giảm chuyển động thì lật thẻ đơn giản.
- Sửa cảnh, màu, nhịp trong `open.js` thì phải quay lại phim: `tools/bake.mjs`, rồi tăng `VER` trong `film.js`. Muốn xem bản WebGL trên máy tính: mở trang với `?gl`.
- Lưng thẻ là `#cardrear` trong `site/frame.js`, dùng đúng hai đường viền ngoài và màu viền của mặt trước. Biểu tượng Liên Quân vẽ bằng nét vector ngay trong đó (theo ảnh Tiến Anh gửi 29/12/2026), bản quyền của Garena/Tencent.
- Tiếng ở `site/sound.js`, phát file dựng sẵn trong `site/audio/fx/`. Công thức tự tổng hợp nằm ở `tools/synth.js` và `tools/music.js`, sửa xong chạy `tools/bake-ui.mjs`. Độ to từng tiếng ở `LEVEL`; gắn vào phim bằng `cue()` trong `open.js`. Nút loa nhớ lựa chọn trong localStorage.
- Soi khi chỉnh: mở trang với `?fx`, có `showPack(loại, thẻ)` và `FX` trong console.

- Hầm hé thông tin: cổng đá khắc `crest`, vách ô thoi và xoáy sáng vẽ bằng shader, màu theo hạng thẻ đặt ở `dye()`; bảng thông tin vẽ ở `teaser()`.
- Chỉ số đếm tăng rồi nảy: `count()`, `tally()` (trên thẻ) và `drawLed()` (màn LED); chỉnh độ dài ở `RUN`, thứ tự ở `pace`.
- Nhạc nền màn mở thẻ ở `tools/music.js`: tự sáng tác theo không khí AIC. `wait` phát khi chờ xé Pack, `stage` trên sân khấu, thẻ lớn thì ngắt cho kèn chiến thắng rồi vào điệp khúc. Độ to ở `BED` trong `sound.js`.

- Nút chính luôn ở giữa hàng trên, nút phụ ở hàng dưới; lúc đang diễn thì đúng chỗ nút chính là Bỏ qua. Phím: Space, Enter hoặc → là nút chính, A lật nhanh, S so đội hình, Esc đóng. Lật xong thì nút chính mở tiếp Pack cùng loại, chờ 0,7 giây mới nhận bấm để không mua nhầm.

## 3D ngoài màn mở thẻ (`site/tilt.js`, `site/tilt.css`)
- Chỉ thẻ nhà vô địch, Legends và túi Pack nghiêng theo chuột hoặc chỗ chạm, thẻ thường nằm yên (Tùng, 01/01/2027); ảnh, nền, chữ trượt lệch nhau để ảnh nổi khỏi thẻ. Chỉ thẻ đang rê mới chạy.
- `pack3d()` là túi Pack có bề dày, dùng bóng chung `img/packs/_edge.webp`.
- Chỉ dùng CSS, không cần WebGL. Máy vẽ chậm tự thêm class `slow3d` (thôi đung đưa, bỏ cầu vồng); máy bật giảm chuyển động thì không nghiêng.

## Thẻ theo mùa và Legends
- Mùa hiện tại (Đông 2026, mã `W26`) là `DATA.players`; các mùa cũ là `DATA.past`, mã thẻ thêm đuôi mùa: `BOX-DSL-W25`. Trường `who` nối cùng một người qua các mùa và CLB.
- Dữ liệu mùa cũ: `python tools/seasons.py` tra Liquipedia (kết quả, tướng từng ván, giải cá nhân) ra `tools/seasons.json`, rồi `python tools/build.py`. Thêm mùa: khai báo ở `SEASONS` trong `seasons.py`, thêm ảnh `site/img/players/<mã>.webp` và nguồn ở `credits.json`. Liquipedia có đủ từ 2017.
- Đội hình lấy 5 người đá chính theo bảng LINE UP trên live Garena, đối chiếu mục Participants. Chỉ số tính từ tướng và tỷ lệ thắng của chính mùa đó, so với các đội cùng mùa.
- Hiện mở AOG Đông 2026, RPL và GCS. Muốn mở lại mùa cũ thì điền mã mùa vào `CFG0.seasons` trong `site/core.js`, thêm `'S26'`; Region Pack, chợ, album, bộ lọc tự bật theo.
- Khi mở, mùa cũ được chia đều cùng AOG, RPL, GCS ở các Pack có `regions`, chọn được ở Region Pack và có trên chợ. Thưởng đủ bộ CLB, đủ bộ vị trí tính riêng từng mùa.
- Legends (`LEG`, `LEG_TTL` trong `build.py`): 6 người (Bâng, XB, ADC, Maris, Erez, Difoxn), mở cả cùng lúc trong Legend Pack, mỗi người tỷ lệ như nhau. Mở ra ở hạng S, OVR gốc 90 + nửa số cúp (tối đa 95), người có danh hiệu riêng luôn 95; lên S+ trở đi phải tiến hóa.

## Bản Cloudflare Pages
`tools/deploy-cf.sh` đẩy `site/` và `functions/` lên dự án `atg-esports-card` (tài khoản Cloudflare riêng, tách khỏi ATG Tools), cần `wrangler login` một lần. `functions/api/esports.js` lấy lịch đấu thay cho gọi thẳng ATG Tools. Thử trên máy: `wrangler pages dev --port 8788` (file `.dev.vars` đặt ATG_URL trỏ về bản ATG Tools chạy ở máy, không commit).

Bản chính thức chạy luật ở máy chủ: trình duyệt gửi tên lệnh và tham số tới `functions/api/play.js`, máy chủ kiểm theo danh sách `site/act.js`, chạy `core.js`, lưu D1 rồi trả tiến trình về. Thêm thao tác mới đổi Coin hay thẻ thì phải thêm lệnh trong `act.js` và bài thử tham số bậy trong `tools/check.mjs`. `CLOUD` trong `ui.js` cho biết đang chạy bản nào; máy phát triển (cổng 8768) chơi thử bằng localStorage. Tài khoản: `functions/api/auth/`, bảng ở `db/schema.sql`, chỉ đăng nhập bằng tài khoản ATG Tools (tài khoản bên đó luôn có liên kết Google): `functions/api/auth/atg.js` sang `/link` của ATG Tools, về `atg-callback.js` đổi mã một lần (PKCE, không có mã bí mật chung). Giftcode chỉ nằm trong bảng `codes`: `wrangler d1 execute atg-esports-card --remote --command "INSERT INTO codes (code, coin, pack) VALUES ('MA', 500, NULL)"`; ngừng nhận thì đặt `off = 1`.

Sao lưu, khôi phục: `node tools/db.mjs` (save, list, restore, stat). Mỗi người giữ bản sao 3 ngày chơi gần nhất trong bảng `backups`; cả database quay lại được bất kỳ phút nào trong 7 ngày bằng `wrangler d1 time-travel restore atg-esports-card --timestamp=...` (ghi đè toàn bộ mọi người). Trước khi đổi cấu trúc database hay luật lớn: chạy `save` trước.

## Nguồn ảnh tuyển thủ
Ảnh các bộ đang mở và Legends (31/12/2026) đã canh theo đội: khung 640×596, cùng đội thì mặt cùng cỡ và đỉnh đầu ngang nhau, mép ảnh cụt nằm ngoài khung thẻ. Thêm ảnh mới thì giữ khung này và canh cỡ mặt theo đồng đội.

Ảnh HLV lấy từ cảnh quay có hiện tên trong live. 120 chân dung ba mùa cũ cắt từ bảng LINE UP trong live ĐTDV của Garena. Ảnh Legends từ Liquipedia Commons và live Garena.

Nền màn đăng nhập `site/img/login.webp`, `login-m.webp`: ảnh Garena, chung kết APL 2023. Túi Pack `site/img/packs/` dựng lại từ ảnh poster VCS 2027 Mùa Xuân (đã bỏ logo, chữ, đổi màu).

Ảnh BOOM, BOX, FPL, Fish (SGP) và Tenacity lấy từ bộ "ATG - Ảnh tuyển thủ AIC 2026" trên Google Drive của ATG (ảnh gốc của Garena RoV Thailand, FPT Play; cần xin phép khi phát hành chính thức). PNG đã tách nền sẵn thì `add_photo.py` dùng nguyên khung.

Ưu tiên ảnh nửa thân từ poster welcome, sinh nhật, gameday trên Facebook các đội (74 ảnh cả AOG, RPL, GCS, nguồn ghi "Facebook <tên trang>", POTM AIC 2026, Valor Awards); chỉ dùng poster có ghi tên hoặc đối chiếu được với poster đội hình có tên.

26 ảnh chân dung (nguồn ghi "ĐTDV Mùa Đông 2026") cắt từ hàng cấm chọn có tên tuyển thủ trong live Garena, thẻ tự làm mờ mép vai.

Ảnh còn lại trong `site/img/players/` lấy từ Liquipedia Commons (ảnh chụp tại APL 2026, SEA Games 33), trang file không ghi giấy phép. Nguồn từng ảnh ghi ở `site/img/players/credits.json` và hiện trong hộp chi tiết thẻ. Chủ ảnh yêu cầu thì gỡ bằng `--xoa`.

## Luật Thẻ 2 (nâng cấp, tiến hóa, nguyên liệu, Coach)
- OVR gốc quay trong khoảng của hạng: D 50–55, C 60–65, B 70–75, A 80–85, S 90–95 (S+, SS, SSS nối tiếp +10). Tuyển thủ nào cũng có đủ hạng từ D, không có hạng sàn.
- Giá và tỷ lệ Pack ở `CFG0.packs` trong `site/core.js`. Đổi bất kỳ số nào trong `CFG0` thì tăng `packV` để save cũ nhận bộ số mới. Basic, Premium, Elite, Position, Event (`regions`): mỗi thẻ quay khu vực trước, AOG, RPL, GCS chia đều, rồi mới quay hạng và người; thẻ thường của Champion và Legend chỉ ra AOG, Region Pack ra đúng khu vực đã chọn (AOG, RPL, GCS), kể cả HLV. Hạng S: Basic 0,1%, Premium/Region/Position/Coach 0,5%, Event 2%, Elite 4% (bảng Tiến Anh chốt 30/12/2026). Không Pack nào ra cao hơn S. Champion 500 Coin (B 45%, A 35%, S 20%), Legend 1000 Coin (B 40%, A 35%, S 25%): thẻ S của Champion 50% là bản VIP, 50% là S thường (`vipPct`), thẻ S của Legend luôn là Legends; B, A là thẻ AOG thường.
- Nâng cấp +0 → +5 giữ nguyên hạng, mỗi mốc +1 OVR, tốn số nguyên liệu cùng hạng bằng mốc đích (tổng 15).
- Tiến hóa: 3 thẻ cùng hạng đều +5 → thẻ hạng trên +0, OVR gốc = trung bình OVR gốc làm tròn xuống + 10. Khác người thì quay đều trong số họ. Coach chỉ ghép với Coach. Thẻ đang trong đội hình ghép được: thẻ mới vào thay, ra người khác vị trí thì thẻ mạnh nhất còn lại vào thay, không còn ai thì không cho ghép.
- Ghép nguyên liệu (`CFG0.craft`): 5 D thành 1 C, 10 C thành 1 B, dừng ở B, không tốn Coin, không đổi ngược. Chợ chỉ có tin của người chơi.
- Tab Nâng cấp gom nâng cấp, tiến hóa và phân rã (chọn nhiều thẻ một lượt). Đội hình nhận lúc đầu là thẻ thường, bán và phân rã được khi không còn trong đội hình.
- Phân rã thẻ +N trả 1+N nguyên liệu cùng hạng. Chợ có tab Nguyên liệu; cửa hàng hệ thống bán D, C có hạn mức ngày.
- Chợ giữa người chơi (`functions/api/market.js`, bảng `offers`): tin treo `CFG0.market.days` ngày. Không có giá trần; thẻ thường hạng S, S+ có giá sàn `floor`, đăng xong 1 giờ mới mua được, đăng từ 0h đến 4h thì 7h sáng. Tin dưới sàn tự hủy, trả về kho. Nguyên liệu gộp theo bậc và đơn giá, máy chủ khớp rẻ trước, cùng giá thì lệnh đăng trước (`matchMat`), bán được từng phần (`offers.qty`).
- Sàn đấu giá (`CFG0.auction`, bảng `auctions`, `bids`): thẻ nhà vô địch, Legends và thẻ SS, SSS chỉ bán ở đây. Coin người dẫn đầu bị giữ (`st.hold`), bị vượt giá thì hoàn ở lần tải kế tiếp; có người trả giá thì không hủy phiên được.
- Hàng quà: mọi thứ từ giftcode khóa giao dịch. `st.gpacks`, `st.gcoin`, `st.gmat`, thẻ có `g: 1`; thứ làm ra hoặc mua bằng hàng quà cũng khóa. `codes.pack` là JSON số Pack.
- Không ai ghi vào tiến trình của người khác: Coin bán hàng, Coin hoàn, thẻ trúng đấu giá nằm trong bảng, chủ của nó tự nhận. Mọi thao tác qua `turn()` trong `functions/_lib/game.js`, một giao dịch. Sửa phần này thì chạy `tools/check-server.mjs`.
- Kiểm soát gian lận: nút ở Trang cá nhân của tài khoản có mã trong `ADMINS` (`wrangler.toml`). `functions/_lib/fraud.js` chấm điểm từng cặp tài khoản theo giá lệch giá thường (`REF`, `LIMIT`), `watch.js` lấy dữ liệu, `api/fraud.js` chặn người không phải quản trị. Chỉ báo, không tự phạt.
- Xóa tài khoản: dòng trong `accounts` giữ số thứ tự và mã băm ATG Tools, lập lại thì vốn tân thủ bị khóa, không nhận giftcode (`again`).
- Bản vá 02/01/2027: `tools/deploy-cf.sh --bao-tri` (khóa chơi) → `tools/db.mjs save` → `db/patch-2027-01-02.sql`, `db/schema.sql` → `tools/db.mjs save`, `tools/hoan-tac.mjs <bản sao> <thư mục>` → chạy `ke-hoach.sql` → `tools/deploy-cf.sh`.
- Thẻ HLV có 6 chỉ số như tuyển thủ; 10% mỗi chỉ số cộng thẳng vào chỉ số đội, OVR đội hình cũng tăng 10% OVR HLV. HLV không có số trận riêng nên lối chơi lấy theo trung bình 5 tuyển thủ của đội mùa đó. Tên HLV ở `COACH` trong `tools/build.py`.
- Gắn kết: 5 tuyển thủ cùng CLB +5%, có thêm Coach cùng CLB đó +3%, cùng mùa giải +2% (`CFG0.bond`), nhân cho OVR, chỉ số và phần của Coach. VIP tính là mùa AIC 2026, Legends không thuộc mùa nào.
- Mỗi thẻ có hạt giống `k` tạo sáu độ lệch riêng (tối đa `CFG0.spread`%), làm tròn sao cho trung bình sáu chỉ số đúng bằng OVR.
- Hình nguyên liệu tám bậc là phôi thẻ kim loại (`site/img/mat/`), dựng 3D bằng `tools/mat.html`, gọi `matArt(bậc)` trong `site/mat.js`.
- Điểm tài liệu còn chờ chốt, đang tạm chọn và sửa được ở Admin: phạm vi quay khi ghép khác người (quay đều), trần tiến hóa (SSS), giá và hạn mức nguyên liệu.

## Nhạc
- Mỗi loại Pack một bài (`site/audio/pack/<loại>.mp3`), phát khi lật ra thẻ hạng A trở lên. Champion: E.P.I.C Lives On (AIC 2026, từ giây 132); Legend: Vinh Quang Đang Chờ Ta (từ giây 86): nhạc Garena Liên Quân Mobile, chủ dự án đã xin phép Garena. Còn lại của Kevin MacLeod: Basic Voltaic, Premium Super Power Cool Dude, Region Urban Gauntlet, Position Cut and Run, Event Heroic Age, Elite Undaunted.
- Nhạc nền còn lại (`site/bgm.js`, `bg1–6`): Voltaic, Super Power Cool Dude, Cut and Run, Urban Gauntlet, Unity, Full On của Kevin MacLeod, incompetech.com, CC BY 4.0. Phải giữ dòng ghi tên ở trang cá nhân.

## App Windows (`app/`)
- Electron, mở thẳng web đang chạy nên web cập nhật là app có bản mới, không phải cài lại. Chỉ phát hành lại khi sửa thư mục `app/`: tăng `version` trong `app/package.json`, rồi đẩy tag `app-v<version>`; workflow `app.yml` tự đóng gói và đăng lên Releases.
- Thử trên máy: `cd app && npm ci && npm start`; đặt `ATG_URL` để mở địa chỉ khác. File chưa ký số nên Windows SmartScreen hiện cảnh báo lần đầu.
- App lưu tiến trình riêng với trình duyệt; chuyển bằng nút Xuất, Nhập file tiến trình ở trang cá nhân.

## Admin
- Nút Admin chỉ hiện trên máy đã mở link `#admin=<khóa>` một lần; mã nguồn chỉ giữ mã băm (`AHASH` trong `site/ui.js`). Khóa không nằm trong repo. Máy thường luôn chạy `CFG0`. Xem ở localhost thì Admin luôn bật.

## Nhiệm vụ ngày, Thi đấu, Trang cá nhân
- Nhiệm vụ ngày: mua 1 thẻ, đăng bán 1 thẻ trên chợ, mỗi việc 5 Coin (`CFG0.quest`). Đăng bán là tính, không đợi có người mua. Quick Sell và nguyên liệu không tính.
- Cử người đi thi đấu: 4 vòng mỗi ngày, làm mới lúc 0 giờ giờ VN. Mỗi vòng cần 1–5 tuyển thủ (một vòng dành cho đội hình chính) có OVR từ mức yêu cầu; vòng đội hình xét OVR đội hình gồm cả Coach. Thưởng = OVR yêu cầu × số người × 3/10, vòng đội hình tính 5 người (`CFG0.pve`). Mỗi thẻ ra sân một vòng mỗi ngày.
- Tổng tài sản = Coin + thẻ + nguyên liệu theo giá chuẩn (`fair`, `matFair`); thẻ VIP, Legends tính theo giá Champion, Legend Pack.
- Trang cá nhân: tên hiển thị và 5 ô khoe thẻ, lưu trên máy người chơi (chưa có máy chủ nên người khác chưa xem được).

## Dự đoán theo ngày thật
- Lịch và kết quả lấy lúc chạy từ `data/esports.json` của web ATG TOOLS (https://atg-tools.pages.dev; file `_headers` bên đó chỉ cho phép https://tienanhkz.github.io, nên xem trên máy sẽ không tải được lịch). Workflow `sync-esports.yml` bên đó gọi Liquipedia mỗi đêm 23:30 giờ VN, dự phòng 09:00; mục `upcoming` là trận đã có 2 đội nhưng chưa đấu.
- Dự đoán khóa khi tới giờ trận hoặc trận đã có ván. Thưởng cộng khi dữ liệu có kết quả trận đấu xong (đủ số ván thắng của BO); trận dời ngày vẫn khớp theo cặp đội.
- Sang ngày mới theo giờ VN: nhận 1 Basic Pack. Admin có nút "Sang ngày mới (thử)".

## Thẻ VIP nhà vô địch
- Khai báo ở `VIP` trong `tools/build.py` (đội, 5 tên theo thứ tự vị trí, FMVP, tên giải), ra `DATA.vips`. Bộ này tách khỏi thẻ AOG: không vào Pack thường, chợ hay thành tựu CLB.
- Chỉ có trong Champion Pack (một nửa số thẻ hạng S của Pack này). Nâng cấp, phân rã, đấu giá được, không Quick Sell. Tiến hóa cùng 2 thẻ thường cùng hạng thì giữ nguyên người, Legends cũng vậy.
- Chỉ số Tenacity tính từ số trong trận AIC 2026 (tới 20/12) của `data/players.json` repo ATG, so với người cùng vị trí. Ảnh từ bộ ảnh AIC 2026 của ATG.
- Khung vẽ ở `VIP()` trong `site/frame.js`, màu ở class `.vip` trong `site/card.css`.

## Đấu trường
- Tab Thi đấu, mục Đấu trường: ba đội, mỗi đội 5 tuyển thủ + 1 Coach. Đội n gặp đội n, OVR cao hơn thắng kèo; thắng ít nhất 2 kèo được `CFG0.arena.win` Coin, đối thủ đứng trên thì đổi hạng, đứng dưới thì giữ hạng. Hòa hoặc thua không mất gì.
- Đối thủ là đội phòng thủ của người chơi khác (bảng `ladder`), không còn đội máy. Xếp đủ ba đội tấn công là vào bảng ở cuối; chưa xếp phòng thủ thì dùng đội tấn công. Bản chụp đội cập nhật mỗi lần người đó có thao tác.
- Người mới đứng cuối bảng. Không giới hạn số trận, `prizes` trận thắng đầu mỗi ngày có thưởng (`st.arena.day`). Thách đấu trong phạm vi `reach`% hạng hiện tại, tối thiểu 5 hạng, trên hoặc dưới. Tỷ lệ thắng chỉ tính lần đầu một cặp gặp nhau trong ngày, để không cày một người mãi.
- Bảng xếp hạng: `functions/api/top.js`, tài sản lấy cột `games.asset` ghi mỗi lần có thao tác.
- `st.arena`: `atk`, `def` lưu riêng; `rank` do máy chủ báo; `log` 30 trận gần nhất, đủ đội hình hai bên để xem lại.
- `quote()` tính kèo và mã kèo (ngày, hạng, đối thủ, 18 thẻ của mình). `fight()` phải nhận đúng mã đang xem, sai thì báo "Kèo đã thay đổi", chưa trừ lượt.
- Giao diện (`V.arena`, `fightModal` trong `ui.js`): chọn hạng ở trên, kèo đấu ở giữa (đổi chỗ đội được; OVR và đội hình đối thủ giấu tới khi đấu xong, máy chủ cũng không gửi xuống), ba đội ở dưới. Màn đấu lộ từng kèo theo `BEAT` giây, có nút Bỏ qua; máy bật giảm chuyển động thì hiện kết quả ngay.

Coach là một vị trí như năm vị trí tuyển thủ (từ 31/12, bỏ Coach Pack): Pack nào cũng ra Coach, Position Pack chọn được Huấn luyện viên. Coach Pack còn trong túi tự đổi sang Premium.
