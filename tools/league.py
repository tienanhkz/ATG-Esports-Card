# Đội hình RPL Đông 2026, GCS Hè 2026 và người dự bị AOG Đông 2026, để build.py dựng thẻ.
# Nguồn: mục Participants trên Liquipedia, chỉ lấy người có ra sân. Thứ tự DSL JGL MID ADL SUP | HLV; dấu _ là khoảng trắng.
LEAGUE = {
 'RPL': {'tid': 2, 'name': 'RPL Đông 2026', 'champ': 'BRU', 'roster': {
  'BRU': 'Littleboyz AlmondP NuNu Ligky Deawwy|TaoX', 'FS': 'AshEarth Overone Agetsive Sharkz NOARje|Lycan', 'KOG': 'BASKUNG Cinderella PuPu Nightza JDust|Hiwko',
  'SLX': 'FarookLP Myra Psocute 1S1K Pichu|Skye', 'TEN': 'SRY Erez Fakeplayz MOOP Difoxn|Goru', 'BAC': 'MarkKy Bonus Kimsensei Opar Alawin|ThisKen',
  'eA': 'JKP NBank JDai Negan PJ|TNK', 'HD': 'RNK Happybibi Beamnp Prathan Acapae|TNP', 'GJC': 'NTNz Faye TNTX Larminq Artie|Bankyoi'},
  'sub': {'FS': 'Givemeakiss:MID', 'SLX': 'Joelong:SUP', 'TEN': 'PogPog:JGL', 'HD': 'Possu:DSL Commiw:JGL Barely:MID', 'GJC': 'Lisnyp:JGL Rika:MID'}, # bỏ Wonderwall (HD): bị cấm thi đấu
  'aw': {'NuNu': 'MVP RPL', 'AshEarth': 'Đội hình tiêu biểu', 'NBank': 'Đội hình tiêu biểu', 'Agetsive': 'Đội hình tiêu biểu', 'Sharkz': 'Đội hình tiêu biểu', 'Deawwy': 'Đội hình tiêu biểu', 'Difoxn': 'Tuyển thủ của thập kỷ'}},
 'GCS': {'tid': 3, 'name': 'GCS Hè 2026', 'champ': 'ANK', 'roster': {
  'ANK': 'WeiT LiTing Long GuoGuy Tao|Alan', 'DCG': 'Weiyu Xcen XinChen YouLun Yaooo|Hanzo', 'FW': 'NaiLiu Zhan Zhenzhe YuXiang WeiZ|Linkou', 'HKA': 'Takeshi Dwei Metaverse Weinnn Yanpu|XianYo',
  'BMG': 'XCaiii Yanyan Leduo Kai Junnn|Vincent', 'ONE': 'Inu XH Weilun Fong Pika|nT', 'LIT': 'Dong Baduck Kajaa Fongliu Yummy|WJ'},
  'sub': {'FW': 'Kawhi:DSL', 'BMG': 'Neil:MID Baini:SUP', 'ONE': 'Luky:MID Wuliu:ADL Hong:SUP', 'LIT': 'XnnX:DSL Fongli:DSL WeiZzhe:JGL Leng:JGL Zui:MID Zirui:ADL Shao:SUP'},
  'aw': {'LiTing': 'MVP Chung kết', 'NaiLiu': 'Đường Tà Thần hay nhất năm', 'Long': 'Đường Giữa hay nhất năm', 'YouLun': 'Xạ Thủ hay nhất năm', 'Tao': 'Trợ Thủ hay nhất năm', 'Hanzo': 'HLV của năm'}},
}
# AOG Đông 2026: dự bị, người rời đội giữa mùa và người đá chính ở AIC 2026
AOG_SUB = {'FPT': 'JangOne:JGL HieuDuc:ADL', 'SGP': '23xJuly:JGL', '1S': 'NamMilk:DSL Csr:SUP', 'BOX': 'Chip:MID Entidi:MID', 'FPL': 'TH:ADL', 'GAM': 'Adonis:DSL Owen:JGL',
 'TS': 'Ducky:JGL TrPhuoc:SUP', 'RRQ': 'Yang:JGL LittleQ:JGL Tack4:MID Sinwon:ADL', 'BOOM': 'VinhHoang:DSL'}
