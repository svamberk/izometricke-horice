"""Přesná maska přestavěných domů pro dzi.py (IZO_ZIVE_MASKA): pixely, kde se letní render změní, když domy obarvíme
na zeleno. Obrysy z overlay (IZO_ZIVE_DOMY) zabírají i kusy sousedů, kteří pak dostali dva odstíny jedné plochy.

IZO_POHLED=P python nastroje/zive_maska.py SLOZKA        (jen čtverec 0,0; postav_ctverec.sh ho pouští sám, když je IZO_ZIVE_MASKA)
SLOZKA/seznam.json: {"jmena": [jména dominant (dn) přestavěných domů]}; výstup SLOZKA/p<P>/maska.png + maska.json.
Renderuje jen dlaždice, kam domy padnou, a porovná je s build/tiles_summer<SFX> téže scény (render je na jednom GPU
pixel po pixelu stejný, mimo domy tedy rozdíl 0; jinak skončí chybou)."""
import json, os, re, shutil, subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from geo import POHLED, SFX, Image2D

R = sys.argv[1]
O = f'{R}/p{POHLED}'
os.makedirs(O, exist_ok=True)
jm = set(json.load(open(f'{R}/seznam.json', encoding='utf-8'))['jmena'])
s = json.load(open('build/scene.json', encoding='utf-8'))
domy = [b for b in s['buildings'] if b.get('dn') in jm]
chybi = jm - {b['dn'] for b in domy}
if chybi: sys.exit(f've scéně chybí: {sorted(chybi)}')
ZEL = [0, 255, 0]


def zelena(o):
    """všechny barvy domu (zdi, střecha, věže, štíty, výlohy, balkony) na zeleno"""
    it = o.items() if isinstance(o, dict) else enumerate(o) if isinstance(o, list) else ()
    for k, v in list(it):
        if isinstance(v, list) and len(v) == 3 and all(isinstance(x, int) and 0 <= x <= 255 for x in v): o[k] = list(ZEL)
        else: zelena(v)


for b in domy:
    geom = {k: b.pop(k) for k in ('p', 'parts', 'ch') if k in b}      # souřadnice nejsou barvy
    zelena(b); b.update(geom)
json.dump(s, open(f'{O}/scene.json', 'w', encoding='utf-8'), separators=(',', ':'))
for f in ('ground_summer.png', 'lightmap.png'): shutil.copy(f'build/{f}', f'{O}/{f}')

# dlaždice, kam domy padnou: půdorys od terénu po vršek střechy + 30 m na věže, okraj 60 px
src = f'build/tiles_summer{SFX}'
info = json.load(open(f'{src}/info.json')); T = info['tile']; im = Image2D(info)
tiles = set()
for b in domy:
    pts = [im.px(x, y, z) for x, y in b['p'] for z in (b['g'], b['e'] + b.get('rh', 0) + 30)]
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    for i in range(max(0, int(min(xs) - 60) // T), min(info['cols'] - 1, int(max(xs) + 60) // T) + 1):
        for j in range(max(0, int(min(ys) - 60) // T), min(info['rows'] - 1, int(max(ys) + 60) // T) + 1): tiles.add(f'{i}_{j}')
g = re.search(r'G="(gx0=\S+ gy1=\S+)"', open('render_chunk.sh').read()).group(1).split()
shutil.rmtree(f'{O}/tiles', ignore_errors=True)
subprocess.run(['node', 'render.mjs', f'mpp={info["mpp"]}', f'dir={O}', f'out={O}/tiles', 'season=summer', 'alpha=1', *g,
                f'az={225 + 90 * POHLED}', 'tiles=' + ';'.join(sorted(tiles))], check=True, stdout=subprocess.DEVNULL)

M = Image.new('L', (info['width'], info['height'])); maly = 0
for t in sorted(tiles):
    i, j = map(int, t.split('_'))
    a = np.asarray(Image.open(f'{src}/{t}.png').convert('RGBA')).astype(np.int16)
    z = np.asarray(Image.open(f'{O}/tiles/{t}.png').convert('RGBA')).astype(np.int16)
    d = np.abs(a - z).max(axis=2)
    maly += int(((d > 0) & (d <= 30)).sum())
    M.paste(Image.fromarray(((d > 30) * 255).astype(np.uint8)), (i * T, j * T))
if maly > 200: sys.exit(f'render nesedí na build/tiles_summer{SFX} ({maly} px s malým rozdílem): jiná scéna nebo jiné GPU')
bb = M.getbbox(); bb = (max(0, bb[0] - 1), max(0, bb[1] - 1), bb[2] + 1, bb[3] + 1)
K = np.asarray(M.crop(bb)) > 0


def komponenty(X):
    """souvislé oblasti X (4-sousedství): číslo oblasti, -1 mimo X"""
    ys, xs = np.nonzero(X); n = len(ys); idx = np.full(X.shape, -1, np.int64); idx[ys, xs] = np.arange(n)
    ea, eb = [], []
    for dy, dx in ((0, 1), (1, 0)):
        jj = idx[np.minimum(ys + dy, X.shape[0] - 1), np.minimum(xs + dx, X.shape[1] - 1)]
        e = (jj >= 0) & (jj != np.arange(n)); ea.append(np.nonzero(e)[0]); eb.append(jj[e])
    ea, eb = np.concatenate(ea), np.concatenate(eb); lab = np.arange(n)
    while True:
        l = lab.copy(); np.minimum.at(l, ea, lab[eb]); np.minimum.at(l, eb, lab[ea]); l = l[l]; l = l[l]
        if np.array_equal(l, lab): break
        lab = l
    L = np.full(X.shape, -1, np.int64); L[ys, xs] = lab
    return L


# malé uzavřené díry (okna, dveře, písmena štítů nemají barvu domu) patří k domu
L = komponenty(~K)
okraj = np.unique(np.concatenate([L[0], L[-1], L[:, 0], L[:, -1]]))
sz = np.bincount(L[L >= 0])
diry = (L >= 0) & ~np.isin(L, okraj) & (sz[np.maximum(L, 0)] <= 2000)
Image.fromarray(((K | diry) * 255).astype(np.uint8)).save(f'{O}/maska.png')
json.dump({'ctverec': 'c0_0', 'x0': bb[0], 'y0': bb[1], 'pixelu': int(K.sum()), 'diry': int(diry.sum()), 'domu': len(domy)},
          open(f'{O}/maska.json', 'w'))
print('pohled', POHLED, 'domů', len(domy), 'dlaždic', len(tiles), 'maska', bb, 'px', int(K.sum()), 'díry', int(diry.sum()), 'šum', maly)
