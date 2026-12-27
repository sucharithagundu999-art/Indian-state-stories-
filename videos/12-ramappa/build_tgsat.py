# Satellite backdrop of Telangana in the video's own map projection, for the map scene of video 12.
# Imagery: Sentinel-2 cloudless 2020 by EOX (CC BY 4.0, contains modified Copernicus Sentinel data 2020).
# Usage: python3 build_tgsat.py <tile-cache-dir> <repo-root>
import math, os, ssl, sys, urllib.request
import numpy as np
from PIL import Image, ImageEnhance
CACHE, ROOT = sys.argv[1], sys.argv[2]
CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
Z = 9
def tile(x, y):
    p = f'{CACHE}/s2_{Z}_{x}_{y}.jpg'
    if not (os.path.exists(p) and os.path.getsize(p) > 0):
        for _ in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{Z}/{y}/{x}.jpg', headers={'User-Agent': 'map-video-builder'}), context=CTX, timeout=60) as r:
                    open(p, 'wb').write(r.read()); break
            except Exception as e: err = e
        else: raise err
    return np.asarray(Image.open(p).convert('RGB'))
# map units: x = (lon-77.1)*230+40, y = (19.95-lat)*230*1.04+480 ; canvas covers x -220..1300, y -40..2000 at 2 px/unit
X0, Y0, WU, HU, S = -220, -40, 1520, 2040, 2
w, h = WU * S, HU * S
xs = X0 + (np.arange(w) + 0.5) / S; ys = Y0 + (np.arange(h) + 0.5) / S
lon = (xs - 40) / 230 + 77.1; lat = 19.95 - (ys - 480) / (230 * 1.04)
n = 2 ** Z
px = ((lon + 180) / 360 * n * 256)
py = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n * 256)
tx0, tx1 = int(px.min() // 256), int(px.max() // 256); ty0, ty1 = int(py.min() // 256), int(py.max() // 256)
mosaic = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256, 3), np.uint8)
for ty in range(ty0, ty1 + 1):
    for tx in range(tx0, tx1 + 1):
        mosaic[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = tile(tx, ty)
ix = np.clip((px - tx0 * 256).astype(int), 0, mosaic.shape[1] - 1); iy = np.clip((py - ty0 * 256).astype(int), 0, mosaic.shape[0] - 1)
out = mosaic[iy[:, None], ix[None, :]]
img = ImageEnhance.Contrast(ImageEnhance.Color(Image.fromarray(out)).enhance(1.2)).enhance(1.1)
img.save(f'{ROOT}/public/ramappa/tg-sat.jpg', quality=85)
print('ok', img.size)
