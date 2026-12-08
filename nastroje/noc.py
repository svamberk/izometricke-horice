#!/usr/bin/env python3
"""Noční okna podle hodin: z vrstev lampy a okna (./render_chunk.sh <čtverec> lampy okna) složí hladiny pro prohlížeč.

n100_lights, n65_lights, n35_lights, n12_lights   lampy + okna domácností, hladiny jsou do sebe vnořené
sk18_lights, sk20_lights                          jen okna škol, školek a úřadů (do 18:00) a ZUŠ (do 20:00), jen kde takové budovy jsou

python nastroje/noc.py            všechny čtverce
python nastroje/noc.py 0,0 1,0    jen vybrané (ostatní v tiles.json zůstanou)
Po přerenderování jednoho čtverce: ./render_chunk.sh i,j lampy okna a python nastroje/noc.py i,j, jinak v něm zůstanou stará noční okna.
Otočené pohledy: IZO_POHLED=1..3 čte tiles_*_pN a píše do site/pN/ (města bez pohledů mají jen výchozí).

Třídy budov: assets/svetla.json [{"lat", "lon", "trida": "skola|ms|urad|zus|byt", "nazev"}], bez souboru i bez záznamu je budova domácnost; haly, stodoly, kůlny a drobné stavby bez adresy ('tma' v info_src.json z prep.py) nesvítí.
Prázdné dlaždice se neukládají: v tiles.json je v "plne" seznam existujících po úrovních, za ostatní prohlížeč načte společnou tiles/prazdna.webp.
"""
import json, math, os, shutil, sys, time
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, '.')
import numpy as np
from PIL import Image
import geo
from dzi import TS, FMT, quant_alpha, save

Image.MAX_IMAGE_PIXELS = None
SFX, SITE, PRE = getattr(geo, 'SFX', ''), getattr(geo, 'SITE', 'site'), getattr(geo, 'PRE', '')   # otočené pohledy má jen část měst
HLADINY = {L: math.ceil(143 * L / 100) for L in (100, 65, 35, 12)}   # okno svítí, když pořadí < mez; 143/256 = dnešní podíl rozsvícených oken
OBCANSKE = math.ceil(256 * 0.7)                                      # školy a úřady: 70 % oken
TRIDY = {'skola': 1, 'ms': 1, 'urad': 1, 'zus': 2, 'byt': 0}         # 0 = domácnost, 1 = vrstva sk18, 2 = vrstva sk20
VRSTVY = [f'n{L}_lights' for L in HLADINY] + ['sk18_lights', 'sk20_lights']
SEZNAM = 'assets/svetla.json'
BAREV = 64
TEPLE = [tuple(round(c * k * 255) for c in (1, .80, .46)) for k in (.88, .91, .94, .97, 1.0)]   # jas jako dnešní okna (.75 + .25 * hash nad .52)
TV, MODEL = (87, 104, 140), (140, 121, 84)                           # televize; sklo vlastního modelu (K.okna)
BARVA = np.array([TV if r % 7 == 6 else TEPLE[r % 5] for r in range(256)], np.uint8)     # 1 ze 7 oken je televize v každé hladině
BARVA_OBC = np.array([TEPLE[r % 5] for r in range(256)], np.uint8)


def v_polygonu(x, y, ring):
    c = False
    for (x0, y0), (x1, y1) in zip(ring, ring[1:] + ring[:1]):
        if (y0 > y) != (y1 > y) and x < x0 + (y - y0) * (x1 - x0) / (y1 - y0): c = not c
    return c


def nacti_tridy():
    """{čtverec: {id budovy: vrstva}}: třída platí pro všechny díly budovy se stejným oid, i v sousedních čtvercích,
    a pro záznamy navázané na budovu (nástavba, model nahrazující budovu: "dily" v info_src.json)"""
    info = {c: json.load(open(f'{geo.chunk_dir(c)}/info_src.json', encoding='utf-8')) for c in geo.CHUNKS if os.path.exists(f'{geo.chunk_dir(c)}/info_src.json')}
    oid = {}
    for e in (json.load(open(SEZNAM, encoding='utf-8')) if os.path.exists(SEZNAM) else []):
        if e['trida'] not in TRIDY: sys.exit(f'svetla.json: neznámá třída {e["trida"]} ({e["nazev"]})')
        x, y = geo.to_local(e['lon'], e['lat'])
        hit = {b['oid'] for c, I in info.items() for b in I['buildings']
               if v_polygonu(x - geo.chunk_center(c)[0], y - geo.chunk_center(c)[1], b['ring'])}
        if not hit and len(info) < len(geo.CHUNKS):                          # scény některých čtverců chybí: budova může být v nich
            print(f'svetla.json: {e["nazev"]} není v načtených čtvercích', flush=True); continue
        if len(hit) != 1: sys.exit(f'svetla.json: {e["nazev"]} ({e["lat"]}, {e["lon"]}) leží v {len(hit)} budovách, musí v jedné')
        oid[hit.pop()] = TRIDY[e['trida']]
    T = {c: {} for c in geo.CHUNKS}
    for c, I in info.items():
        po = {b['id']: b['oid'] for b in I['buildings']}
        T[c] = {i: oid[o] for i, o in po.items() if oid.get(o)}
        T[c].update({int(n): oid[po[r]] for n, r in I.get('dily', {}).items() if oid.get(po.get(r))})
        # haly, stodoly, kůlny a drobné stavby bez adresy ('tma' z prep.py) v noci nesvítí: třída 3 není v žádné vrstvě
        tma = {b['id'] for b in I['buildings'] if b.get('tma')}
        for i in tma:
            if po[i] not in oid: T[c].setdefault(i, 3)       # třída ze svetla.json (i 'byt' = 0) má přednost
        for n, r in I.get('dily', {}).items():
            if r in tma and po[r] not in oid: T[c].setdefault(int(n), 3)
    return T


def slozit(src):
    info = json.load(open(f'{src}/info.json'))
    img = Image.new('RGBA', (info['width'], info['height']), (0, 0, 0, 0))
    for j in range(info['rows']):
        for i in range(info['cols']):
            img.paste(Image.open(f'{src}/{i}_{j}.png').convert('RGBA'), (i * info['tile'], j * info['tile']))
    return img, info


def paleta(lampy):
    """jedna paleta na čtverec: černá, barvy oken a zbytek podle lamp, takže se lampy při přepnutí hladiny nezmění"""
    pevne = [(0, 0, 0), *TEPLE, TV, MODEL]
    sample = lampy.convert('RGB').resize((lampy.width // 3, lampy.height // 3), Image.Resampling.NEAREST)
    n = BAREV - 1 - len(pevne)
    q = sample.quantize(colors=n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    p = [v for c in pevne for v in c] + q.getpalette()[:3 * n]
    im = Image.new('P', (1, 1)); im.putpalette(p + [0] * (768 - len(p)))
    sviti = np.array([any(p[3 * i:3 * i + 3]) for i in range(BAREV - 1)] + [False] * (256 - BAREV + 1))   # index s nečernou barvou
    return im, sviti


def pyramida(img, name, v, info, pal, sviti):
    d0 = f'{SITE}/tiles/{name}/{v}' if name else f'{SITE}/tiles/{v}'
    shutil.rmtree(d0, ignore_errors=True)
    W, H = img.size
    maxl = math.ceil(math.log2(max(W, H)))
    n = bajtu = vse = 0; plne = {}
    im = img
    for lvl in range(maxl, -1, -1):
        if lvl < maxl: im = im.reduce(2)                                     # průměr 2×2 z předchozí úrovně, rychlejší než zmenšovat z plného rozlišení
        w, h = im.size
        for c in range(math.ceil(w / TS)):
            for r in range(math.ceil(h / TS)):
                q = quant_alpha(im.crop((c * TS, r * TS, min(w, (c + 1) * TS), min(h, (r + 1) * TS))), BAREV, pal)
                vse += 1
                if not sviti[np.asarray(q)].any(): continue
                plne.setdefault(str(lvl), []).append(f'{c}_{r}')
                os.makedirs(f'{d0}/{lvl}', exist_ok=True)
                save(q, f'{d0}/{lvl}/{c}_{r}.png')
                n += 1; bajtu += os.path.getsize(f'{d0}/{lvl}/{c}_{r}.{FMT}')
    print(name or 'c0_0', v, 'souborů', n, 'prázdných', vse - n, 'MB', round(bajtu / 1e6, 2), flush=True)
    url = f'{PRE}tiles/{name}/{v}/' if name else f'{PRE}tiles/{v}/'
    return {'Image': {'xmlns': 'http://schemas.microsoft.com/deepzoom/2008', 'Url': url, 'Format': FMT, 'Overlap': '0', 'TileSize': str(TS),
                      'Size': {'Width': str(W), 'Height': str(H)}}, 'x0': info['x0'], 'y1': info['y1'], 'plne': {k: ' '.join(v) for k, v in plne.items()}}


def ctverec(c, tridy):
    name = None if c == (0, 0) else f'c{c[0]}_{c[1]}'
    d = geo.chunk_dir(c)
    lampy, info = slozit(f'{d}/tiles_lampy{SFX}')
    okna, inf2 = slozit(f'{d}/tiles_okna{SFX}')
    if lampy.size != okna.size or (inf2['x0'], inf2['y1']) != (info['x0'], info['y1']): sys.exit(f'{d}: lampy a okna nesedí')
    pal, sviti = paleta(lampy)
    O = np.asarray(okna)
    ix = np.flatnonzero(((O[..., 0] | O[..., 1]) > 0) & (O[..., 3] > 0))     # pixely oken
    r, g, rank = (O[..., k].ravel()[ix] for k in range(3))
    del O, okna
    id16 = r.astype(np.uint16) | (g.astype(np.uint16) << 8)
    bid = (id16 & 0x7FFF).astype(np.int32) - 1
    model = (id16 & 0x8000) > 0
    tab = np.zeros(int(bid.max()) + 1 if len(bid) else 1, np.uint8)
    for k, t in tridy.items():
        if k < len(tab): tab[k] = t
    tr = tab[bid] if len(bid) else np.zeros(0, np.uint8)
    barva = BARVA[rank]; barva[model] = MODEL
    barva_obc = BARVA_OBC[rank]; barva_obc[model] = MODEL
    A = np.array(lampy); del lampy
    px = A.reshape(-1, 4)
    lamp = px[ix, :3].copy()
    W, H = A.shape[1], A.shape[0]
    out = {}
    for L, mez in HLADINY.items():
        sel = (tr == 0) & (rank < mez)
        px[ix[sel], :3] = barva[sel]
        out[f'n{L}_lights'] = pyramida(Image.frombuffer('RGBA', (W, H), A, 'raw', 'RGBA', 0, 1), name, f'n{L}_lights', info, pal, sviti)
        px[ix[sel], :3] = lamp[sel]
    A[..., :3] = 0                                                           # občanské vrstvy jsou jen okna, lampy jsou v n*
    for t, v in ((1, 'sk18_lights'), (2, 'sk20_lights')):
        sel = (tr == t) & (rank < OBCANSKE)
        d0 = f'{SITE}/tiles/{name}/{v}' if name else f'{SITE}/tiles/{v}'
        if not sel.any():
            shutil.rmtree(d0, ignore_errors=True); continue
        px[ix[sel], :3] = barva_obc[sel]
        out[v] = pyramida(Image.frombuffer('RGBA', (W, H), A, 'raw', 'RGBA', 0, 1), name, v, info, pal, sviti)
        px[ix[sel], :3] = 0
    return c, out


def main(argv):
    t0 = time.time()
    vyber = [tuple(int(v) for v in a.split(',')) for a in argv] or sorted(geo.CHUNKS)
    T = nacti_tridy()
    os.makedirs(f'{SITE}/tiles', exist_ok=True)
    Image.new('RGBA', (1, 1), (0, 0, 0, 0)).save(f'{SITE}/tiles/prazdna.webp', 'WEBP', lossless=True)
    with ProcessPoolExecutor(3) as ex: vysledky = list(ex.map(ctverec, vyber, [T[c] for c in vyber]))
    path = f'{SITE}/tiles.json'
    tiles = json.load(open(path))
    for c, out in vysledky:
        cil = tiles if c == (0, 0) else tiles['chunks'][f'c{c[0]}_{c[1]}']
        for v in VRSTVY: cil.pop(v, None)
        cil.update(out)
    tiles['ver_noc'] = time.strftime('%Y%m%d%H%M')                           # vlastní verze: denní dlaždice se znovu nestahují
    json.dump(tiles, open(path + '.tmp', 'w'))
    os.replace(path + '.tmp', path)
    print('hotovo za', round(time.time() - t0), 's')


if __name__ == '__main__':
    main(sys.argv[1:])
