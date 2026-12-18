# Data for the Krishna video (09). Reuses the Godavari terrain tiles (basin, tgw) and adds a Mahabaleshwar close-up.
# Imagery: Sentinel-2 cloudless 2020 by EOX (CC BY 4.0). Elevation: AWS Terrain Tiles. Rivers: Natural Earth (public domain).
# Musi, Paleru and Munneru are not in Natural Earth: they are hand-traced approximations (illustrative).
# Usage: python3 build_3d.py <dl-dir with rivers.geojson, states.json, tiles/> <repo-root>
import json, math, os, ssl, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

DL, ROOT = sys.argv[1], sys.argv[2]
PUB = f'{ROOT}/public/gv3d'; CACHE = f'{DL}/tiles'; os.makedirs(CACHE, exist_ok=True)
CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')

def fetch(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0: return
    err = None
    for _ in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'map-video-builder'}), context=CTX, timeout=60) as r:
                open(path, 'wb').write(r.read()); return
        except Exception as e: err = e
    raise err
def tile_xy(lon, lat, z):
    n = 2 ** z; return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
def tile_lonlat(x, y, z):
    n = 2 ** z; return x / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))

NEW = {'kr_mahab': (73.66, 17.95, 11, 6, 6, 300, 2.2), 'kr_tgs': (78.6, 16.0, 8, 8, 8, 380, 6)}
meta = {}
for name, (lon, lat, z, nx, ny, grid, ex) in NEW.items():
    cx, cy = tile_xy(lon, lat, z); x0, y0 = int(cx - nx / 2 + 0.5), int(cy - ny / 2 + 0.5)
    jobs = []
    for ty in range(y0, y0 + ny):
        for tx in range(x0, x0 + nx):
            jobs.append((f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{ty}/{tx}.jpg', f'{CACHE}/s2_{z}_{tx}_{ty}.jpg'))
            jobs.append((f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{tx}/{ty}.png', f'{CACHE}/tr_{z}_{tx}_{ty}.png'))
    with ThreadPoolExecutor(12) as ex_: list(ex_.map(lambda j: fetch(*j), jobs))
    col = Image.new('RGB', (nx * 256, ny * 256)); hgt = np.zeros((ny * 256, nx * 256), np.float32)
    for j, ty in enumerate(range(y0, y0 + ny)):
        for i, tx in enumerate(range(x0, x0 + nx)):
            col.paste(Image.open(f'{CACHE}/s2_{z}_{tx}_{ty}.jpg').convert('RGB'), (i * 256, j * 256))
            a = np.asarray(Image.open(f'{CACHE}/tr_{z}_{tx}_{ty}.png').convert('RGB')).astype(np.float32)
            hgt[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    hgt = np.maximum(hgt, 0)
    side = max(nx, ny) * 256
    if side > 2048: col = col.resize((col.width * 2048 // side, col.height * 2048 // side), Image.LANCZOS)
    col.save(f'{PUB}/{name}.jpg', quality=88)
    gw, gh = grid + 1, round(grid * ny / nx) + 1
    np.asarray(Image.fromarray(hgt).resize((gw, gh), Image.BILINEAR), np.float32).astype(np.uint16).tofile(f'{PUB}/{name}.bin')
    w_lon, n_lat = tile_lonlat(x0, y0, z); e_lon, s_lat = tile_lonlat(x0 + nx, y0 + ny, z)
    meta[name] = {'w': w_lon, 'e': e_lon, 'n': n_lat, 's': s_lat, 'gw': gw, 'gh': gh, 'ex': ex, 'max': float(hgt.max())}

def simp(pts, tol):
    if len(pts) < 3: return pts
    a, b = np.array(pts[0]), np.array(pts[-1]); d = b - a; L = np.hypot(*d) or 1
    dist = [abs(d[0] * (a[1] - p[1]) - d[1] * (a[0] - p[0])) / L for p in pts]
    i = int(np.argmax(dist))
    if dist[i] < tol: return [pts[0], pts[-1]]
    return simp(pts[:i + 1], tol)[:-1] + simp(pts[i:], tol)
rv = json.load(open(f'{DL}/rivers.geojson'))
def parts(nm):
    out = []
    for f in rv['features']:
        if f['properties'].get('name') == nm and f['geometry']:
            g = f['geometry']; out += g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
    return out
def chain(ls, start):
    # join parts end-to-start beginning at the part nearest `start`
    ls = [[tuple(p[:2]) for p in l] for l in ls]
    cur = min(ls, key=lambda l: min((l[0][0] - start[0]) ** 2 + (l[0][1] - start[1]) ** 2, (l[-1][0] - start[0]) ** 2 + (l[-1][1] - start[1]) ** 2))
    ls.remove(cur)
    if (cur[-1][0] - start[0]) ** 2 + (cur[-1][1] - start[1]) ** 2 < (cur[0][0] - start[0]) ** 2 + (cur[0][1] - start[1]) ** 2: cur = cur[::-1]
    while ls:
        best = min(((min((l[0][0] - cur[-1][0]) ** 2 + (l[0][1] - cur[-1][1]) ** 2, (l[-1][0] - cur[-1][0]) ** 2 + (l[-1][1] - cur[-1][1]) ** 2), l) for l in ls), key=lambda x: x[0])
        d, l = best
        if d > 0.01: break
        ls.remove(l)
        if (l[-1][0] - cur[-1][0]) ** 2 + (l[-1][1] - cur[-1][1]) ** 2 < (l[0][0] - cur[-1][0]) ** 2 + (l[0][1] - cur[-1][1]) ** 2: l = l[::-1]
        cur = cur + l[1:]
    return cur
kr = chain(parts('Krishna'), (73.79, 17.99))
SRC = (73.70, 17.995)  # near Jor village, north of Mahabaleshwar (approximate)
kr = [SRC] + kr
bh = chain(parts('Bhima'), (73.69, 19.0))
tb = chain(parts('Tungabhadra'), (75.32, 13.23))
near = lambda pt: min(kr, key=lambda c: (c[0] - pt[0]) ** 2 + (c[1] - pt[1]) ** 2)
bh = bh + [near(bh[-1])]; tb = tb + [near(tb[-1])]
musi = [(77.86, 17.33), (78.1, 17.40), (78.30, 17.38), (78.48, 17.37), (78.62, 17.33), (78.80, 17.24), (79.0, 17.12), (79.22, 16.98), (79.45, 16.86), (79.65, 16.76), near((79.82, 16.68))]
paleru = [(79.42, 17.66), (79.62, 17.52), (79.80, 17.36), (79.95, 17.20), (80.04, 17.02), (80.08, 16.88), near((80.10, 16.80))]
munneru = [(79.98, 17.82), (80.10, 17.55), (80.16, 17.28), (80.25, 17.05), (80.33, 16.85), near((80.42, 16.66))]
r = lambda pts: [[round(x, 4), round(y, 4)] for x, y in pts]
LINES = {'krishna': r(simp(kr, 0.004)), 'bhima': r(simp(bh, 0.005)), 'tungabhadra': r(simp(tb, 0.005)), 'musi': r(musi), 'paleru': r(paleru), 'munneru': r(munneru)}

# where the Krishna enters Telangana (Tangidi, Narayanpet district), from the DataMeet state outline
st = json.load(open(f'{DL}/states.json'))
tg = [f for f in st['features'] if f['properties']['ST_NM'] == 'Telangana'][0]['geometry']
polys = tg['coordinates'] if tg['type'] == 'MultiPolygon' else [tg['coordinates']]
def inside(x, y):
    c = False
    for p in polys:
        ring = p[0]
        for i in range(len(ring)):
            x1, y1 = ring[i][:2]; x2, y2 = ring[i - 1][:2]
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
dense = []
for a, b in zip(kr, kr[1:]):
    for k in range(10): dense.append((a[0] + (b[0] - a[0]) * k / 10, a[1] + (b[1] - a[1]) * k / 10))
entry = next(p for p in dense if inside(*p))
# length of the Krishna drawn inside (or along) Telangana, for reference only
km = lambda a, b: 6371 * math.hypot(math.radians(b[0] - a[0]) * math.cos(math.radians((a[1] + b[1]) / 2)), math.radians(b[1] - a[1]))
total = sum(km(a, b) for a, b in zip(dense, dense[1:]))
# latitude below which ~43% of Telangana's area lies (illustrative fill)
xs = np.linspace(77.2, 81.4, 420); ys = np.linspace(15.8, 19.95, 420)
cells = [(x, y) for y in ys for x in xs if inside(x, y)]
cells.sort(key=lambda c: c[1])
fill43 = cells[int(len(cells) * 0.43)][1]
PTS = {'entry': [round(entry[0], 4), round(entry[1], 4)], 'fill43': round(float(fill43), 3)}
print('entry', entry, 'krishna km (Natural Earth line)', round(total), 'fill43 lat', fill43, file=sys.stderr)
with open(f'{ROOT}/brand-kit/src/krishna/data.ts', 'w') as fo:
    fo.write('// Generated by videos/09-krishna/build_3d.py. Rivers: Natural Earth (Musi, Paleru, Munneru hand-traced, approximate).\n')
    fo.write("import {REGIONS, Region} from '../godavari3d/data';\n")
    fo.write(f'export const KR_REGIONS: Record<string, Region> = {json.dumps(meta)};\n')
    fo.write('Object.assign(REGIONS, KR_REGIONS);\n')
    fo.write(f'export const KL: Record<string, [number, number][]> = {json.dumps(LINES)};\n')
    fo.write(f'export const KP = {json.dumps(PTS)};\n')
print('ok', {k: len(v) for k, v in LINES.items()}, meta, file=sys.stderr)
