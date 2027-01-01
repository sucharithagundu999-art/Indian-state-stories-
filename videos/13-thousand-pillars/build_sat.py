# Satellite views around the Thousand Pillar Temple (Hanamkonda) for video 13.
# Imagery: Sentinel-2 cloudless 2020 by EOX (CC BY 4.0, contains modified Copernicus Sentinel data 2020).
# Usage: python3 build_sat.py <tile-cache-dir> <repo-root>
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
def txy(lon, lat, z):
    n = 2 ** z; return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
LON, LAT = 79.5747, 18.0037
for z, N, half, name in [(11, 5, 520, 'sat-z11'), (14, 5, 520, 'sat-z14')]:
    fx, fy = txy(LON, LAT, z); x0, y0 = int(fx) - N // 2, int(fy) - N // 2
    img = Image.new('RGB', (N * 256, N * 256))
    for j in range(N):
        for i in range(N):
            p = f'{CACHE}/s2_{z}_{x0+i}_{y0+j}.jpg'
            fetch(f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y0+j}/{x0+i}.jpg', p)
            img.paste(Image.open(p).convert('RGB'), (i * 256, j * 256))
    cx, cy = (fx - x0) * 256, (fy - y0) * 256
    crop = img.crop((int(cx - half * 0.5625), int(cy - half), int(cx + half * 0.5625), int(cy + half))).resize((1080, 1920), Image.LANCZOS)
    crop = ImageEnhance.Contrast(ImageEnhance.Color(crop).enhance(1.25)).enhance(1.1)
    crop.save(f'{ROOT}/public/thousand/{name}.jpg', quality=88)
    print(name, 'ok')
