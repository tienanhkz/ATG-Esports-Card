# Thêm ảnh tuyển thủ cho thẻ.
#   python tools/add_photo.py <tuyển thủ> <ảnh>          ảnh chính: tách nền rồi cắt tới ngang ngực; PNG đã tách nền thì dùng nguyên khung
#   python tools/add_photo.py <tuyển thủ> <ảnh> --phu    ảnh phụ: ô xám nghiêng phía sau
#   python tools/add_photo.py <tuyển thủ> --xoa          bỏ cả hai ảnh
#   thêm --nguon "Liquipedia, APL 2026" để ghi nguồn ảnh (hiện ở hộp chi tiết thẻ)
# <tuyển thủ> là tên (Nolan) hoặc mã (SGP-DSL). Chạy xong tự dựng lại data.js.
import os, sys, json, subprocess, tempfile
sys.stdout.reconfigure(encoding="utf-8")
from PIL import Image, ImageOps

EXT = 'E:/Claude/Extension'
sys.path.insert(0, EXT + '/python-libs')
os.environ.setdefault('U2NET_HOME', EXT + '/u2net')
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'site', 'img', 'players')

def find(q):
    src = open(os.path.join(ROOT, 'site', 'data.js'), encoding='utf8').read()
    d = json.loads(src[src.index('{'):src.rindex('}') + 1]); ps = d['players'] + d['past'] + d['vips'] + d['legends']
    hit = [p for p in ps if q.lower() in (p['id'].lower(), p['name'].lower())]
    if len(hit) != 1: sys.exit(f'Không tìm thấy đúng 1 tuyển thủ "{q}"')
    return hit[0]

def upscale(im):  # ảnh nhỏ thì làm nét x4 bằng GPU trước khi tách nền
    if max(im.size) >= 1000: return im
    d = tempfile.mkdtemp(); a, b = d + '/a.png', d + '/b.png'
    im.convert('RGB').save(a)
    subprocess.run([EXT + '/realesrgan/realesrgan-ncnn-vulkan.exe', '-i', a, '-o', b, '-n', 'realesrgan-x4plus'], check=True, capture_output=True)
    return Image.open(b)

def main():
    a = sys.argv[1:]
    if len(a) < 2: sys.exit('Cách dùng: python tools/add_photo.py <tuyển thủ> <ảnh> [--phu]  hoặc  <tuyển thủ> --xoa')
    p = find(a[0]); os.makedirs(OUT, exist_ok=True)
    main_f, alt_f = f"{OUT}/{p['id']}.webp", f"{OUT}/{p['id']}-2.webp"
    cf = f'{OUT}/credits.json'
    cred = json.load(open(cf, encoding='utf8')) if os.path.exists(cf) else {}
    if '--nguon' in a: cred[p['id']] = a[a.index('--nguon') + 1]
    if a[1] == '--xoa':
        for f in (main_f, alt_f):
            if os.path.exists(f): os.remove(f)
        cred.pop(p['id'], None)
    else:
        im = ImageOps.exif_transpose(Image.open(a[1]))
        if '--phu' in a:  # ảnh phụ: xám, cắt 4:3 giữa ảnh
            im = ImageOps.fit(ImageOps.grayscale(im).convert('RGB'), (480, 360), centering=(.5, .35))
            im.save(alt_f, quality=78)
        else:
            if im.mode != 'RGBA' or im.getchannel('A').getextrema()[0] > 0:  # ảnh đã tách nền thì giữ nguyên khung
                from rembg import remove, new_session
                im = remove(upscale(im).convert('RGB'), session=new_session('birefnet-portrait'))
                l, t, r, b = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
                w = r - l; h = min(b - t, round(w * 1.05))  # đầu tới ngang ngực, như mẫu thẻ NUNU
                im = im.crop((l, t, r, t + h))
            im.thumbnail((640, 640), Image.LANCZOS)
            im.save(main_f, quality=82)
    json.dump(dict(sorted(cred.items())), open(cf, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build.py')], check=True, capture_output=True)
    print(p['name'], p['id'], '| ảnh chính:', os.path.exists(main_f), '| ảnh phụ:', os.path.exists(alt_f), '| nguồn:', cred.get(p['id'], ''))

main()
