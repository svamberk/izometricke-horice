#!/usr/bin/env python3
"""Uloží palety hotové mapy do assets/palety.json, aby je další render nepřebarvil (čte je dzi.py).
Počítá je stejně jako dzi.py ze surových dlaždic v build/, které odpovídají zveřejněné mapě. Spouští se z kořene města.
python nastroje/zamkni_paletu.py [výstupní soubor]"""
import json, os, pathlib, re, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
sys.path.insert(0, os.getcwd())


def paleta(a):
    import dzi
    klic, src = a
    variant = klic.rsplit('/', 1)[1]
    info = json.load(open(f'{src}/info.json'))
    img = Image.new('RGBA', (info['width'], info['height']), (0, 0, 0, 0))
    for j in range(info['rows']):
        for i in range(info['cols']):
            f = f'{src}/{i}_{j}.png'
            if not os.path.exists(f) and variant.startswith(('xmas', 'kasna')): continue
            img.paste(Image.open(f).convert('RGBA'), (i * info['tile'], j * info['tile']))
    svetla = variant.endswith('lights')
    colors = 64 if svetla else 160
    sample = img.convert('RGB').resize((img.width // 3, img.height // 3), Image.Resampling.NEAREST)
    pal = dzi.palette_with_water(sample, colors) if not svetla else sample.quantize(colors=colors - 1, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    b = bytes(pal.getpalette())
    return klic, [b.rstrip(b'\0').hex(), len(b)]


def main():
    cil = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'assets/palety.json')
    ulohy = []
    for d in sorted(pathlib.Path('build').glob('tiles_*')) + sorted(pathlib.Path('build').glob('c*/tiles_*')):
        m = re.fullmatch(r'tiles_(.+?)(?:_p([123]))?', d.name)
        if not m or m[1].endswith('_noc') or not (d / 'info.json').exists(): continue
        klic = (f'p{m[2]}/' if m[2] else '') + 'tiles/' + (d.parent.name + '/' if d.parent.name != 'build' else '') + m[1]
        if (pathlib.Path('site') / klic).is_dir(): ulohy.append((klic, d.as_posix()))
    with ProcessPoolExecutor(4) as ex: vystup = dict(ex.map(paleta, ulohy))
    cil.parent.mkdir(parents=True, exist_ok=True)
    json.dump(vystup, open(cil, 'w'), indent=0, sort_keys=True)
    print('vrstev', len(vystup))


if __name__ == '__main__':
    main()
