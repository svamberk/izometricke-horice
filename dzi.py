"""Složí dlaždice z rendereru, sjednotí paletu a vytvoří Deep Zoom pyramidu pro každou variantu.

python dzi.py [varianty...]            čtverec (0, 0) -> site/tiles/<varianta>/...
python dzi.py --chunk 0,-1 [varianty]  další čtverec (průhledné pozadí) -> site/tiles/c0_-1/<varianta>/...
"""
import json, math, os, shutil, sys
from PIL import Image
from geo import PRE, SFX, SITE

Image.MAX_IMAGE_PIXELS = None
TS = 2048           # velké dlaždice = málo souborů (artefakt má limit počtu souborů)
FMT = 'webp'        # bezztrátové WebP (o ~14 % menší než paletové PNG); 'png' pro starý formát


def save(im, path):
    if FMT == 'webp': im.convert('RGBA' if im.mode in ('P', 'RGBA', 'LA') else 'RGB').save(path[:-4] + '.webp', 'WEBP', lossless=True, quality=90, method=4, exact=False)
    else: im.save(path, optimize=True)
OUT = f'{SITE}/tiles'


PALETY = None       # schválené barvy vrstev (nastroje/zamkni_paletu.py)


def zamcena_paleta(d0, pal):
    """Výpočet palety je nestabilní: pár jiných oken dokáže přebarvit celé střechy, proto hotová mapa drží schválené barvy."""
    global PALETY
    if PALETY is None: PALETY = json.load(open('assets/palety.json')) if os.path.exists('assets/palety.json') else {}
    z = PALETY.get(d0.removeprefix('site/'))
    if not z: return pal
    im = Image.new('P', (1, 1)); im.putpalette(bytes.fromhex(z[0]).ljust(z[1], b'\0'))
    return im


# IZO_ZIVE=<záloha zveřejněného webu> (palety.json + site/...): po přestavbě části čtverce s doplněnou paletou zůstanou
# nezměněná místa pixel po pixelu jako na zveřejněné mapě. Přidané barvy by si jinak bral i surový render domů jinde ve městě
# (hnědé střechy zmalinověly). Nová barva jen ve změněných místech (uzavřených o ZIVE_ZAVRENI px, +2 px), a to jen když je
# surovému renderu blíž o ZIVE_TAU ΔE a nejde o kus nezměněné plochy (_cast_nezmenene).
ZIVE = os.environ.get('IZO_ZIVE')
ZIVE_TAU = float(os.environ.get('IZO_ZIVE_TAU', '2.5'))
ZIVE_ZAVRENI = int(os.environ.get('IZO_ZIVE_ZAVRENI', '10'))
# IZO_ZIVE_DOMY=<json {"ctverec": "c0_0", "domy": [id budovy ve scéně čtverce]}> (bez "ctverec" platí pro c0_0): obrysy přestavěných domů (overlay) se berou jako změna celé,
# i když stará paleta převede jejich nový render na stejnou barvu jako dřív (malinový plech na starou červenou střechu)
ZIVE_DOMY = os.environ.get('IZO_ZIVE_DOMY')
# IZO_ZIVE_MASKA=<složka s p<pohled>/maska.png a maska.json {"ctverec", "x0", "y0"}>: přesné pixely přestavěných domů
# (nastroje/zive_maska.py: render s domy obarvenými na zeleno proti běžnému). Nahrazuje obrysy IZO_ZIVE_DOMY: novou barvu
# dostanou jen pixely masky, ostatní změny (stín, odkrytá střecha souseda) zůstanou ve staré paletě jako na webu.
# Pixely masky berou nejbližší barvu (Lab, bez prahu ZIVE_TAU) ze zamčené palety rozšířené o IZO_ZIVE_BAREV barev domů
# (median cut z renderu domů); dlaždice jsou bezztrátové WebP, plná paleta čtverce (255) tak pruhy krytiny neslévá.
ZIVE_MASKA = os.environ.get('IZO_ZIVE_MASKA')
ZIVE_BAREV = int(os.environ.get('IZO_ZIVE_BAREV', '255'))
_ZIVE_PAL = None


def zive_paleta(d0):
    global _ZIVE_PAL
    if not ZIVE: return None
    if _ZIVE_PAL is None: _ZIVE_PAL = json.load(open(f'{ZIVE}/palety.json'))
    z = _ZIVE_PAL.get(d0.removeprefix('site/'))
    if not z: return None
    im = Image.new('P', (1, 1)); im.putpalette(bytes.fromhex(z[0]).ljust(z[1], b'\0'))
    return im


def _lab(rgb):
    import numpy as np
    c = np.asarray(rgb, np.float32) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]], np.float32).T / np.array([0.95047, 1.0, 1.08883], np.float32)
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def drz_zive(t, q, pal0, f, dom=None, ep=None):
    """t zdroj dlaždice (RGBA), q kvantizace novou paletou; vrací dlaždici, kde se mění jen to, co se v renderu změnilo"""
    if pal0 is None or not os.path.exists(f): return q
    import numpy as np
    L = np.asarray(Image.open(f).convert('RGBA'))
    if L.shape[:2] != (t.height, t.width): return q
    a = np.asarray(t.getchannel('A')) > 127
    rgb = t.convert('RGB')
    Q0 = np.asarray(rgb.quantize(palette=pal0, dither=Image.Dither.NONE).convert('RGB'))   # stará paleta jako na zveřejněné mapě
    Q1 = np.asarray(q.convert('RGBA'))[..., :3]
    C = (a != (L[..., 3] > 127)) | (a & (Q0 != L[..., :3]).any(axis=2))
    if dom is not None: C |= dom & a
    def roz(X, k):
        for _ in range(k):
            n = X.copy(); n[1:] |= X[:-1]; n[:-1] |= X[1:]; n[:, 1:] |= X[:, :-1]; n[:, :-1] |= X[:, 1:]; X = n
        return X
    # uzavření: díry a zálivy do 2×ZAVRENI px uvnitř změněného domu (podloubí, okna, která zůstala) patří ke změně,
    # aby přestavěný dům neměl kousky ve staré paletě; navazující nezměněnou plochu drží _cast_nezmenene
    M = roz(~roz(~roz(C, ZIVE_ZAVRENI), ZIVE_ZAVRENI), 2) if ZIVE_ZAVRENI else roz(C, 2)
    out = L.copy()
    m = M & a
    if m.any():
        raw = np.asarray(rgb).astype(np.int32); kod = (raw[..., 0] << 16) | (raw[..., 1] << 8) | raw[..., 2]
        R = _lab(raw[m]); e0 = np.sqrt(((R - _lab(Q0[m])) ** 2).sum(axis=1))
        if ep is None:
            stejna = _cast_nezmenene(kod, m, a & ~M)[m]; q1 = Q1[m]
        else:                                        # přesná maska: domy nejbližší barvou rozšířené palety, mimo ně stará paleta
            stejna = ~dom[m]; q1 = Q0[m].copy(); d = ~stejna
            if d.any():
                EL, Rd, b = _lab(ep), R[d], []
                for i in range(0, len(Rd), 8192): b.append((((Rd[i:i + 8192, None] - EL[None]) ** 2).sum(-1)).argmin(1))
                q1[d] = ep[np.concatenate(b)]
        e1 = np.sqrt(((R - _lab(q1)) ** 2).sum(axis=1))
        out[m, :3] = np.where(((e1 + (ZIVE_TAU if ep is None else 0) < e0) & ~stejna)[:, None], q1, Q0[m]); out[m, 3] = 255
    out[M & ~a] = 0
    return Image.fromarray(out, 'RGBA')


def _cast_nezmenene(kod, m, U, r=2):
    """Pixely změny m, které patří k nezměněné ploše U: souvislá oblast stejné surové barvy (4-sousedství) se dotýká U,
    nebo je tatáž barva v U do r px. Takové místo drží starou paletu (zčásti změněná plocha nedostane dva odstíny).
    Graf jen nad pixely změny: cesta stejnou barvou do U vede přes pixel změny, který s U sousedí stejnou barvou."""
    import numpy as np
    h, w = m.shape
    ys, xs = np.nonzero(m)
    n = len(ys)
    idx = np.full(m.shape, -1, np.int64); idx[ys, xs] = np.arange(n)
    km = kod[ys, xs]
    def soused(dy, dx):
        y2, x2 = ys + dy, xs + dx
        ok = (y2 >= 0) & (y2 < h) & (x2 >= 0) & (x2 < w)
        y2, x2 = np.clip(y2, 0, h - 1), np.clip(x2, 0, w - 1)
        return ok & (kod[y2, x2] == km), y2, x2
    seme = np.zeros(n, bool); ea, eb = [], []
    for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        st, y2, x2 = soused(dy, dx)
        seme |= st & U[y2, x2]
        if dy + dx > 0:
            jj = idx[y2, x2]; e = st & (jj >= 0)
            ea.append(np.nonzero(e)[0]); eb.append(jj[e])
    ea, eb = np.concatenate(ea), np.concatenate(eb)
    lab = np.arange(n)
    while len(ea):                                   # nejmenší index v oblasti: přenos po hranách + přeskakování ukazatelů
        l = lab.copy(); np.minimum.at(l, ea, lab[eb]); np.minimum.at(l, eb, lab[ea])
        l = l[l]; l = l[l]
        if np.array_equal(l, lab): break
        lab = l
    ma = np.zeros(n, bool); ma[lab[seme]] = True
    s = ma[lab]
    for dy in range(-r, r + 1):                      # tatáž barva nezměněné plochy do r px (šum renderu, okénka)
        for dx in range(-r, r + 1):
            if dy or dx:
                st, y2, x2 = soused(dy, dx); s |= st & U[y2, x2]
    out = np.zeros(m.shape, bool); out[ys, xs] = s
    return out


def build(variant, chunk=None):
    src = f'build/tiles_{variant}{SFX}' if not chunk else f'build/c{chunk[0]}_{chunk[1]}/tiles_{variant}{SFX}'
    info = json.load(open(f'{src}/info.json'))
    T = info['tile']
    alpha = True        # všechny čtverce jsou průhledné vrstvy (skládají se podle hloubky, žádný není podklad)
    img = Image.new('RGBA' if alpha else 'RGB', (info['width'], info['height']), (0, 0, 0, 0) if alpha else (0, 0, 0))
    for j in range(info['rows']):
        for i in range(info['cols']):
            f = f'{src}/{i}_{j}.png'
            if not os.path.exists(f) and variant.startswith(('xmas', 'kasna')): continue     # vrstvy xmas a kasna: prázdné dlaždice se nerenderují
            t = Image.open(f)
            img.paste(t.convert('RGBA' if alpha else 'RGB'), (i * T, j * T))
    if alpha: return build_alpha(variant, chunk, img, info)
    # jednotná paleta pro celou mapu; paleta se hledá na zmenšenině, pak se aplikuje na celek
    colors = 64 if variant == 'lights' else 160
    sample = img.resize((img.width // 3, img.height // 3), Image.Resampling.NEAREST)
    pal = sample.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    full = img.quantize(palette=pal, dither=Image.Dither.NONE)
    img = full.convert('RGB')
    d0 = f'{OUT}/{variant}'
    shutil.rmtree(d0, ignore_errors=True)
    W, H = img.size
    maxl = math.ceil(math.log2(max(W, H)))
    n = 0
    for lvl in range(maxl, -1, -1):
        s = 2 ** (maxl - lvl)
        w, h = max(1, math.ceil(W / s)), max(1, math.ceil(H / s))
        im = img if s == 1 else img.resize((w, h), Image.Resampling.BOX)
        d = f'{d0}/{lvl}'
        os.makedirs(d, exist_ok=True)
        for c in range(math.ceil(w / TS)):
            for r in range(math.ceil(h / TS)):
                t = im.crop((c * TS, r * TS, min(w, (c + 1) * TS), min(h, (r + 1) * TS)))
                if s == 1 and FMT != 'webp': t = t.quantize(palette=pal, dither=Image.Dither.NONE)
                save(t, f'{d}/{c}_{r}.png')
                n += 1
    size = sum(os.path.getsize(os.path.join(a, f)) for a, _, fs in os.walk(d0) for f in fs)
    print(variant, W, 'x', H, 'souborů', n, 'MB', round(size / 1e6, 1))
    return {'Image': {'xmlns': 'http://schemas.microsoft.com/deepzoom/2008', 'Url': f'tiles/{variant}/', 'Format': FMT,
                      'Overlap': '0', 'TileSize': str(TS), 'Size': {'Width': str(W), 'Height': str(H)}}}


# barvy vody (podzim/jaro/léto/zima, světlo a stín) – vždy v paletě, aby se malé vodní plochy neměnily na šedou
WATER = [(64, 124, 190), (92, 196, 230), (72, 132, 196), (186, 210, 228), (150, 168, 184), (58, 96, 136), (236, 240, 240)]


def palette_with_water(sample, colors):
    q = sample.quantize(colors=colors - 1 - 3 * len(WATER), method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    p = q.getpalette()[:3 * (colors - 1 - 3 * len(WATER))]
    for r, g, b in WATER:
        for k in (1.0, 0.8, 0.66):         # stupně osvětlení terénu ve stínu
            p += [int(r * k), int(g * k), int(b * k)]
    im = Image.new('P', (1, 1)); im.putpalette(p + [0] * (768 - len(p)))
    return im


def quant_alpha(rgba, colors, pal=None):
    """paletový PNG s jedním průhledným indexem (pixel art má jen plnou nebo žádnou průhlednost)"""
    a = rgba.getchannel('A').point(lambda v: 255 if v > 127 else 0)
    rgb = rgba.convert('RGB')
    q = rgb.quantize(palette=pal, dither=Image.Dither.NONE) if pal else \
        rgb.quantize(colors=colors - 1, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    p = q.getpalette()[:3 * (colors - 1)] + [0, 0, 0]
    q.putpalette(p + [0] * (768 - len(p)))
    q.paste(colors - 1, mask=a.point(lambda v: 255 - v))
    q.info['transparency'] = colors - 1
    return q


def build_alpha(variant, chunk, img, info):
    colors = 64 if variant.endswith('lights') else 160
    sample = img.convert('RGB').resize((img.width // 3, img.height // 3), Image.Resampling.NEAREST)
    pal = palette_with_water(sample, colors) if not variant.endswith('lights') else sample.quantize(colors=colors - 1, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    name = f'c{chunk[0]}_{chunk[1]}' if chunk else None
    d0 = f'{OUT}/{name}/{variant}' if name else f'{OUT}/{variant}'
    pal = zamcena_paleta(d0, pal)
    pal0 = zive_paleta(d0)                       # IZO_ZIVE: stará paleta zveřejněné mapy (nezměněná místa beze změny)
    n = len(pal.getpalette()) // 3
    if n < 256: colors = max(colors, n + 1)      # zamčená paleta s barvami nových domů navíc (přesný počet barev, bez doplnění černou)
    shutil.rmtree(d0, ignore_errors=True)
    W, H = img.size
    maxl = math.ceil(math.log2(max(W, H)))
    domy = []
    if pal0 is not None and ZIVE_DOMY:
        from PIL import ImageDraw
        k = name or 'c0_0'
        dd = json.load(open(ZIVE_DOMY))
        if dd.get('ctverec', 'c0_0') == k:          # id budov platí jen ve scéně svého čtverce
            ids = {f'{k}:{i}' for i in dd['domy']}
            domy = [b['hull'] for b in json.load(open(f'{SITE}/overlay/{k}.json', encoding='utf-8'))['buildings'] if b['id'] in ids]
    maska = None
    if pal0 is not None and ZIVE_MASKA:
        mj = f'{ZIVE_MASKA}/p{int(os.environ.get("IZO_POHLED", "0")) % 4}/maska.json'
        mm = json.load(open(mj)) if os.path.exists(mj) else {}
        if mm.get('ctverec') == (name or 'c0_0'):
            mi = Image.open(mj[:-4] + 'png').convert('L'); maska = Image.new('L', (W, H)); maska.paste(mi, (mm['x0'], mm['y0']))
            domy = []
            import numpy as np
            bb = (mm['x0'], mm['y0'], mm['x0'] + mi.width, mm['y0'] + mi.height)
            px = np.asarray(img.crop(bb))[np.asarray(mi) > 0]; px = px[px[:, 3] > 127, :3]
            ep = np.array(pal.getpalette()[:3 * min(n, colors - 1)], np.uint8).reshape(-1, 3)
            if len(px):
                dq = Image.fromarray(px[None]).quantize(colors=ZIVE_BAREV, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
                ep = np.concatenate([ep, np.array(dq.getpalette()[:3 * ZIVE_BAREV], np.uint8).reshape(-1, 3)])
    n = 0
    for lvl in range(maxl, -1, -1):
        s = 2 ** (maxl - lvl)
        w, h = max(1, math.ceil(W / s)), max(1, math.ceil(H / s))
        im = img if s == 1 else img.resize((w, h), Image.Resampling.BOX)
        D = None
        if maska is not None: D = maska if s == 1 else maska.resize((w, h), Image.Resampling.BOX)
        if domy:
            D = Image.new('L', (w, h)); dr = ImageDraw.Draw(D)
            for hl in domy: dr.polygon([(x / s, y / s) for x, y in hl], fill=255, outline=255)
        d = f'{d0}/{lvl}'
        os.makedirs(d, exist_ok=True)
        for c in range(math.ceil(w / TS)):
            for r in range(math.ceil(h / TS)):
                t = im.crop((c * TS, r * TS, min(w, (c + 1) * TS), min(h, (r + 1) * TS)))
                # zmenšené úrovně bez vlastní palety: kvantizace zmenšeniny měnila vzácné barvy (bazény, voda) na šedou
                # bez palety i v plném rozlišení: vzácné barvy (malé vodní plochy) se v paletě čtverce měnily na šedou
                dm = None if D is None else __import__('numpy').asarray(D.crop((c * TS, r * TS, min(w, (c + 1) * TS), min(h, (r + 1) * TS)))) > 0
                save(drz_zive(t, quant_alpha(t, colors, pal), pal0, f'{ZIVE}/{d}/{c}_{r}.webp', dm, ep if maska is not None else None), f'{d}/{c}_{r}.png')      # stejná paleta (s vodou) pro všechny úrovně
                n += 1
    size = sum(os.path.getsize(os.path.join(a, f)) for a, _, fs in os.walk(d0) for f in fs)
    print(name or 'c0_0', variant, W, 'x', H, 'souborů', n, 'MB', round(size / 1e6, 1))
    return {'Image': {'xmlns': 'http://schemas.microsoft.com/deepzoom/2008', 'Url': f'{PRE}tiles/{name}/{variant}/' if name else f'{PRE}tiles/{variant}/', 'Format': FMT,
                      'Overlap': '0', 'TileSize': str(TS), 'Size': {'Width': str(W), 'Height': str(H)}},
            'x0': info['x0'], 'y1': info['y1']}


if __name__ == '__main__':
    from geo import CHUNKS
    os.makedirs(SITE, exist_ok=True)
    path = f'{SITE}/tiles.json'
    out = json.load(open(path)) if os.path.exists(path) else {}
    args = sys.argv[1:]
    chunk = None
    if args[:1] == ['--chunk']:
        chunk = tuple(int(v) for v in args[1].split(',')); args = args[2:]
    variants = args or ['autumn', 'winter', 'spring', 'summer', 'lights']
    if not args:                                    # vrstvy kašny, když je render_chunk.sh vyrobil (scéna s modelem kasna)
        variants += [v for v in ('kasna_spring', 'kasna_summer', 'kasna_autumn', 'kasna_lights')
                     if os.path.exists(f'build/tiles_{v}{SFX}' if not chunk else f'build/c{chunk[0]}_{chunk[1]}/tiles_{v}{SFX}')]
    if chunk:
        name = f'c{chunk[0]}_{chunk[1]}'
        ch = out.setdefault('chunks', {}).setdefault(name, {'chunk': list(chunk), 'status': CHUNKS[chunk]})
        ch['status'] = CHUNKS[chunk]
        for v in variants: ch[v] = build(v, chunk)
    else:
        info = json.load(open(f'build/tiles_autumn{SFX}/info.json'))
        out['base'] = {'x0': info['x0'], 'y1': info['y1'], 'mpp': info['mpp'], 'status': CHUNKS[(0, 0)]}
        for v in variants: out[v] = build(v)
    with open(path + '.tmp', 'w') as f: json.dump(out, f)
    os.replace(path + '.tmp', path)   # atomicky: přerušení uprostřed zápisu nenechá rozbitý tiles.json (prázdný web)
