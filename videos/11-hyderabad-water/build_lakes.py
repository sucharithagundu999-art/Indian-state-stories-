# Satellite close-ups of Osman Sagar and Himayat Sagar for video 11.
# Imagery: Sentinel-2 cloudless 2020 by EOX (CC BY 4.0, contains modified Copernicus Sentinel data 2020).
# Usage: python3 build_lakes.py <tile-cache-dir> <repo-root>
import math, os, ssl, sys, urllib.request
from PIL import Image, ImageEnhance
CACHE, ROOT = sys.argv[1], sys.argv[2]
CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
def fetch(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0: return
    for _ in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'map-video-builder'}), context=CTX, timeout=60) as r:
                open(path, 'wb').write(r.read()); return
        except Exception as e: err = e
    raise err
def tile_xy(lon, lat, z):
    n = 2 ** z; return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
LAKES = {'osman': (78.290, 17.375), 'himayat': (78.378, 17.322)}
Z, N = 13, 6
os.makedirs(f'{ROOT}/public/hydwater', exist_ok=True)
for name, (lon, lat) in LAKES.items():
    fx, fy = tile_xy(lon, lat, Z); x0, y0 = int(fx) - N // 2, int(fy) - N // 2
    img = Image.new('RGB', (N * 256, N * 256))
    for j in range(N):
        for i in range(N):
            p = f'{CACHE}/s2_{Z}_{x0+i}_{y0+j}.jpg'
            fetch(f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{Z}/{y0+j}/{x0+i}.jpg', p)
            img.paste(Image.open(p).convert('RGB'), (i * 256, j * 256))
    cx, cy = (fx - x0) * 256, (fy - y0) * 256
    crop = img.crop((int(cx - 240), int(cy - 240), int(cx + 240), int(cy + 240))).resize((1000, 1000), Image.LANCZOS)
    crop = ImageEnhance.Contrast(ImageEnhance.Color(crop).enhance(1.25)).enhance(1.12)
    crop.save(f'{ROOT}/public/hydwater/{name}.jpg', quality=88)
    print(name, 'ok')
