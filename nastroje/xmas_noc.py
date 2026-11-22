#!/usr/bin/env python3
"""Noční verze vrstvy výzdoby: stejné dlaždice ztmavené jako mapa v noci (darkItem v app.html).
Prohlížeč ji kreslí nad světla lamp, aby záře ze země neprosvítala přes strom.
python nastroje/xmas_noc.py build/tiles_xmas_winter build/tiles_xmas_winter_noc"""
import pathlib, shutil, sys
import numpy as np
from PIL import Image

src, dst = map(pathlib.Path, sys.argv[1:3])
shutil.rmtree(dst, ignore_errors=True)
dst.mkdir(parents=True)
shutil.copy(src / 'info.json', dst / 'info.json')
for p in src.glob('*.png'):
    a = np.array(Image.open(p).convert('RGBA'), dtype=np.float32)
    a[..., :3] = a[..., :3] * 0.22 + np.array([14, 20, 52], dtype=np.float32) * 0.78
    Image.fromarray(a.round().astype(np.uint8), 'RGBA').save(dst / p.name)
