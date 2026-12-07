"""Otočené pohledy po overlay.py bez přestavby scén: python nastroje/overlay_budovy.py ZALOHA SLOZKA [vynechat.json ...]

Scény v build/ jsou ve výchozím pohledu a stromy u lesních silnic se v každém pohledu snižují jinak, proto se v souborech
čtverců (SLOZKA = site/pN/overlay) ponechají dosavadní stromy a další data ze ZALOHA. Budovy se ale vezmou nové z overlay.py:
klíč "np" (cizí místo, které budova jen zakrývá) závisí na pohledu a na mista.json a se starými soubory by zastaral.
Soubory, kde se budovy nezměnily, se vrátí ze zálohy beze změny.
"""
import json, os, shutil, sys

zal, cil, vynech = sys.argv[1], sys.argv[2], set(sys.argv[3:])
for n in sorted(os.listdir(zal)):
    if not (n.startswith('c') and n.endswith('.json')) or n in vynech: continue
    if not os.path.exists(f'{cil}/{n}'): shutil.copy(f'{zal}/{n}', f'{cil}/{n}'); continue
    stary = json.load(open(f'{zal}/{n}', encoding='utf-8')); novy = json.load(open(f'{cil}/{n}', encoding='utf-8'))
    if stary['buildings'] == novy['buildings']: shutil.copy(f'{zal}/{n}', f'{cil}/{n}'); continue
    stary['buildings'] = novy['buildings']
    open(f'{cil}/{n}', 'w', encoding='utf-8').write(json.dumps(stary, separators=(',', ':'), ensure_ascii=False))
    print('nové budovy, dosavadní stromy:', f'{cil}/{n}')
