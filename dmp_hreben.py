# směr hřebene šikmých střech z mračna bodů DMP 1G (body třídy 6 budova): python dmp_hreben.py  (po dmp_fetch.py)
# Kolem každého bodu střechy se proloží rovina (sousedé do 1,8 m); převládající směr spádu rovin je kolmý na hřeben.
# assets/dmp_hreben.json: id -> [úhel hřebene v rad (lokální souřadnice geo, východ = 0, proti směru hodin), soudržnost 0..1, rovin]
# prep.py ho použije jen u jednoznačných měření (soudržnost a počet rovin, viz HREBEN a smer_hrebene v prep.py)
import glob, json, math
import numpy as np, laspy, shapely, pyarrow.parquet as pq
from pyproj import Transformer
import geo

T = Transformer.from_crs('EPSG:5514', 'EPSG:4326', always_xy=True)
xs, ys, zs = [], [], []
for f in sorted(glob.glob('build/dmp/*.laz')):
    l = laspy.read(f); m = np.asarray(l.classification) == 6
    lo, la = T.transform(np.asarray(l.x)[m], np.asarray(l.y)[m]); x, y = geo.to_local(np.asarray(lo), np.asarray(la))
    xs.append(np.asarray(x, np.float64)); ys.append(np.asarray(y, np.float64)); zs.append(np.asarray(l.z)[m].astype(np.float64))
LX, LY, LZ = np.concatenate(xs), np.concatenate(ys), np.concatenate(zs)
CS = 4.0                                                     # body seřazené po buňkách 4 m kvůli rychlému výběru
key = (np.floor(LX / CS).astype(np.int64) + 100000) * 1000000 + (np.floor(LY / CS).astype(np.int64) + 100000)
o = np.argsort(key); LX, LY, LZ, key = LX[o], LY[o], LZ[o], key[o]
print('bodů střech', len(LX), flush=True)


def body(poly):
    x0, y0, x1, y1 = poly.bounds; idx = []
    for gx in range(int(math.floor(x0 / CS)), int(math.floor(x1 / CS)) + 1):
        a = (gx + 100000) * 1000000 + int(math.floor(y0 / CS)) + 100000; b = (gx + 100000) * 1000000 + int(math.floor(y1 / CS)) + 100000
        i0, i1 = np.searchsorted(key, a), np.searchsorted(key, b, side='right')
        if i1 > i0: idx.append(np.arange(i0, i1))
    if not idx: return np.zeros(0, int)
    idx = np.concatenate(idx)
    return idx[shapely.contains_xy(poly, LX[idx], LY[idx])]


def spady(idx, r=1.8):
    """lokální roviny kolem bodů (sousedé do r): směr spádu a sklon platných rovin"""
    x, y, z = LX[idx], LY[idx], LZ[idx]
    W = ((x[:, None] - x[None]) ** 2 + (y[:, None] - y[None]) ** 2 <= r * r).astype(np.float64)
    k = W.sum(1)
    mx, my, mz = W @ x / k, W @ y / k, W @ z / k
    Sxx = W @ (x * x) / k - mx * mx; Syy = W @ (y * y) / k - my * my; Sxy = W @ (x * y) / k - mx * my
    Sxz = W @ (x * z) / k - mx * mz; Syz = W @ (y * z) / k - my * mz; Szz = W @ (z * z) / k - mz * mz
    det = Sxx * Syy - Sxy ** 2
    ok = (k >= 6) & (det > 1e-3)
    a = np.where(ok, (Syy * Sxz - Sxy * Syz) / np.where(ok, det, 1), 0); b = np.where(ok, (Sxx * Syz - Sxy * Sxz) / np.where(ok, det, 1), 0)
    s = np.hypot(a, b)
    ok &= (Szz - a * Sxz - b * Syz < 0.15) & (s > 0.25) & (s < 2.5)     # rovná plocha se sklonem 14–68°
    return np.arctan2(-b, -a)[ok], s[ok]


B = {}
for f in sorted(glob.glob('data*/building.parquet')):
    for r in pq.read_table(f, columns=['id', 'geometry', 'sources']).to_pylist():
        if r['id'] in B or not any(s['dataset'] == 'OpenStreetMap' for s in (r['sources'] or [])): continue
        B[r['id']] = r['geometry']
out = {}
for n_, (i, g) in enumerate(B.items()):
    g = shapely.from_wkb(g); g = shapely.transform(g, lambda c: np.column_stack(geo.to_local(c[:, 0], c[:, 1])))
    if g.area < 25: continue
    idx = body(g.buffer(-0.5))                               # bez bodů na okraji (zdi, okapy, sousední střecha)
    if len(idx) < 8 or len(idx) > 6000: continue
    phi, w = spady(idx)
    if len(phi) < 8: continue
    v = (w * np.exp(2j * phi)).sum() / w.sum()              # osa spádu bez orientace (dvojnásobný úhel)
    hreben = (np.angle(v) / 2 + math.pi / 2 + math.pi / 2) % math.pi - math.pi / 2
    out[i] = [round(float(hreben), 4), round(float(abs(v)), 3), int(len(phi))]
    if n_ % 1000 == 0: print(n_, len(B), flush=True)
json.dump(out, open('assets/dmp_hreben.json', 'w'), separators=(',', ':'))
print('budov', len(B), 'se směrem hřebene', len(out), 'jednoznačných (soudržnost ≥ 0,6, rovin ≥ 20)',
      sum(1 for v in out.values() if v[1] >= 0.6 and v[2] >= 20))
