# Build real-terrain tiles for the Godavari 3D video.
# Imagery: Sentinel-2 cloudless 2020 by EOX (CC BY 4.0, "Sentinel-2 cloudless - https://s2maps.eu by EOX IT Services GmbH
#          (Contains modified Copernicus Sentinel data 2020)").
# Elevation: AWS Terrain Tiles (terrarium; SRTM and others).
# Usage: python3 build_3d.py <datameet-dl-dir> <repo-root>
import io, json, math, os, ssl, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

DL, ROOT = sys.argv[1], sys.argv[2]
PUB = f'{ROOT}/public/gv3d'; os.makedirs(PUB, exist_ok=True)
CACHE = f'{DL}/tiles'; os.makedirs(CACHE, exist_ok=True)
CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')

def fetch(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0: return path
    for k in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'map-video-builder'}), context=CTX, timeout=60) as r:
                open(path, 'wb').write(r.read()); return path
        except Exception as e:
            err = e
    raise err

def tile_xy(lon, lat, z):
    n = 2 ** z
    x = (lon + 180) / 360 * n
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return x, y

def tile_lonlat(x, y, z):
    n = 2 ** z
    return x / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))

# name: (lon, lat, zoom, nx, ny, grid, exaggeration)
REGIONS = {
    'source':  (73.53, 19.93, 12, 6, 6, 300, 2.2),
    'basin':   (79.0, 17.2, 7, 9, 9, 420, 5),
    'tg':      (79.4, 18.3, 9, 8, 8, 360, 6),
    'tgw':     (79.3, 18.3, 8, 6, 6, 360, 8),
    'basara':  (77.957, 18.878, 12, 5, 5, 260, 3),
    'dharma':  (79.095, 18.948, 12, 5, 5, 260, 3),
    'kal':     (79.906, 18.812, 11, 6, 6, 300, 3),
    'bhadra':  (80.893, 17.668, 11, 6, 6, 300, 3),
    'farms':   (78.93, 18.87, 13, 5, 5, 260, 3),
}

meta = {}
for name, (lon, lat, z, nx, ny, grid, ex) in REGIONS.items():
    cx, cy = tile_xy(lon, lat, z)
    x0, y0 = int(cx - nx / 2 + 0.5), int(cy - ny / 2 + 0.5)
    jobs = []
    for ty in range(y0, y0 + ny):
        for tx in range(x0, x0 + nx):
            jobs.append((f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{ty}/{tx}.jpg', f'{CACHE}/s2_{z}_{tx}_{ty}.jpg'))
            jobs.append((f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{tx}/{ty}.png', f'{CACHE}/tr_{z}_{tx}_{ty}.png'))
    with ThreadPoolExecutor(12) as ex_:
        list(ex_.map(lambda j: fetch(*j), jobs))
    col = Image.new('RGB', (nx * 256, ny * 256)); hgt = np.zeros((ny * 256, nx * 256), np.float32)
    for j, ty in enumerate(range(y0, y0 + ny)):
        for i, tx in enumerate(range(x0, x0 + nx)):
            col.paste(Image.open(f'{CACHE}/s2_{z}_{tx}_{ty}.jpg').convert('RGB'), (i * 256, j * 256))
            a = np.asarray(Image.open(f'{CACHE}/tr_{z}_{tx}_{ty}.png').convert('RGB')).astype(np.float32)
            hgt[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    hgt = np.maximum(hgt, 0)  # sea at 0
    side = max(nx, ny) * 256
    if side > 2048: col = col.resize((col.width * 2048 // side, col.height * 2048 // side), Image.LANCZOS)
    col.save(f'{PUB}/{name}.jpg', quality=88)
    gw, gh = grid + 1, round(grid * ny / nx) + 1
    small = np.asarray(Image.fromarray(hgt).resize((gw, gh), Image.BILINEAR), np.float32)
    small.astype(np.uint16).tofile(f'{PUB}/{name}.bin')
    w_lon, n_lat = tile_lonlat(x0, y0, z); e_lon, s_lat = tile_lonlat(x0 + nx, y0 + ny, z)
    meta[name] = {'w': w_lon, 'e': e_lon, 'n': n_lat, 's': s_lat, 'gw': gw, 'gh': gh, 'ex': ex, 'max': float(small.max())}
    print(name, meta[name], file=sys.stderr)

# lines in lon/lat (simplified)
def simp(pts, tol):
    if len(pts) < 3: return pts
    a, b = np.array(pts[0]), np.array(pts[-1]); d = b - a; L = np.hypot(*d) or 1
    dist = [abs(d[0] * (a[1] - p[1]) - d[1] * (a[0] - p[0])) / L for p in pts]
    i = int(np.argmax(dist))
    if dist[i] < tol: return [pts[0], pts[-1]]
    return simp(pts[:i + 1], tol)[:-1] + simp(pts[i:], tol)

rv = json.load(open(f'{DL}/rivers.geojson'))
def lines(nm):
    out = []
    for f in rv['features']:
        if f['properties'].get('name') == nm and f['geometry']:
            g = f['geometry']; out += g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
    return out
def merge(ls):
    ls = [list(l) for l in ls if l]; cur = ls.pop(0)
    while ls:
        best = None
        for i, l in enumerate(ls):
            for rev in (False, True):
                ll = l[::-1] if rev else l
                for at_end in (True, False):
                    a = cur[-1] if at_end else cur[0]; b = ll[0] if at_end else ll[-1]
                    dd = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
                    if best is None or dd < best[0]: best = (dd, i, ll, at_end)
        _, i, ll, at_end = best; ls.pop(i); cur = cur + ll if at_end else ll + cur
    return [p[:2] for p in cur]
god = merge(lines('Godävari'))
if god[0][0] > god[-1][0]: god = god[::-1]
wain = merge(lines('Wainganga'))
if wain[0][1] < wain[-1][1]: wain = wain[::-1]
near = lambda pt: min(god, key=lambda c: (c[0] - pt[0]) ** 2 + (c[1] - pt[1]) ** 2)
kand, narm, kal = near((77.86, 18.83)), near((79.814, 18.704)), near((79.906, 18.812))
manjira = [(75.48, 18.80), (75.9, 18.62), (76.4, 18.40), (76.9, 18.12), (77.35, 17.90), (77.75, 17.70), (78.05, 17.78), (78.0, 18.0), (77.93, 18.20), (77.84, 18.45), (77.82, 18.65), tuple(kand)]
maneru = [(78.55, 18.25), (78.72, 18.33), (78.84, 18.40), (78.97, 18.48), (79.15, 18.43), (79.35, 18.52), (79.58, 18.62), tuple(narm)]
pran = wain + [list(kal)]
# keep the lower Pranahita only (from the Wardha confluence, ~19.6N)
pran = [p for p in pran if p[1] < 19.65]
r = lambda pts: [[round(x, 4), round(y, 4)] for x, y in pts]
LINES = {'godavari': r(simp(god, 0.004)), 'pranahita': r(simp(pran, 0.004)), 'manjira': r(manjira), 'maneru': r(maneru)}
st = json.load(open(f'{DL}/states.json'))
STATES = {}
for f in st['features']:
    nm = f['properties']['ST_NM']
    if nm not in ('Maharashtra', 'Telangana', 'Andhra Pradesh', 'Chhattisgarh', 'Karnataka', 'Odisha', 'Madhya Pradesh'): continue
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    def ring(pts):
        h = len(pts) // 2
        return simp(pts[:h + 1], 0.01)[:-1] + simp(pts[h:], 0.01)
    rings = [r(ring([tuple(c[:2]) for c in p[0]])) for p in polys if len(p[0]) > 30]
    STATES[nm] = rings
with open(f'{ROOT}/brand-kit/src/godavari3d/data.ts', 'w') as fo:
    fo.write('// Generated by videos/06-godavari/build_3d.py (lon/lat). Imagery: Sentinel-2 cloudless 2020 by EOX; elevation: AWS Terrain Tiles.\n')
    fo.write('export type Region = {w: number; e: number; n: number; s: number; gw: number; gh: number; ex: number; max: number};\n')
    fo.write(f'export const REGIONS: Record<string, Region> = {json.dumps(meta)};\n')
    fo.write(f'export const LINES: Record<string, [number, number][]> = {json.dumps(LINES)};\n')
    fo.write(f'export const STATES: Record<string, [number, number][][]> = {json.dumps(STATES)};\n')
print('ok', {k: len(v) for k, v in LINES.items()}, file=sys.stderr)
