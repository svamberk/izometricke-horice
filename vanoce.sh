#!/bin/sh
# Vánoční výzdoba (assets/vanoce.json: stromy, kluziště, stánky) jako samostatná průhledná vrstva.
# Přerenderuje jen čtverce, kde výzdoba je (scéna + vrstvy xmas_winter a xmas_autumn), a přestaví web.
# ./vanoce.sh          po každé změně výzdoby: výchozí pohled a otočené pohledy, které už jsou v site/p1..p3 (pár minut)
# ./vanoce.sh 0 2      jen vybrané pohledy (postav.sh volá ./vanoce.sh 0, postav_pohledy.sh ./vanoce.sh <pohled>)
# Prohlížeč vrstvu zapíná podle data (od/do ve vanoce.json), v menu jde vypnout. Bez vanoce.json se vrstvy z tiles.json odeberou.
set -e
cd "$(dirname "$0")"
if [ -f .venv/Scripts/activate ]; then . .venv/Scripts/activate; else . .venv/bin/activate; fi   # Windows / Mac a Linux
export PYTHONUTF8=1
dir() { if [ "$1" = "0,0" ]; then echo data; else echo data_c$(echo $1 | tr ',' '_'); fi; }
# čtverce s výzdobou
PLAN=$(python - <<'PY'
from geo import MESTO, HALF, to_local, CHUNKS, chunk_center
def chunks_of(lat, lon, r=0):
    x, y = to_local(lon, lat)
    return {c for c in CHUNKS if abs(x - chunk_center(c)[0]) <= HALF + r and abs(y - chunk_center(c)[1]) <= HALF + r}
plan = set()
st = MESTO.get('vanocni_strom') or []
if st and not isinstance(st[0], list): st = [st]
for la, lo in st: plan |= chunks_of(la, lo)
for k in (MESTO.get('kluziste') or []) + (MESTO.get('vanocni_stanky') or []): plan |= chunks_of(k['lat'], k['lon'], 20)
print(' '.join(f'{c[0]},{c[1]}' for c in sorted(plan)) if MESTO.get('vanoce') else '')
PY
)
echo "čtverce s výzdobou: ${PLAN:-žádné}"
POHLEDY=${*:-"0 $(for p in 1 2 3; do [ -d site/p$p ] && printf '%s ' $p; done; true)"}
for P in $POHLEDY; do
  export IZO_POHLED=$P
  SITE=site; S=""; [ "$P" = 0 ] || { SITE=site/p$P; S="_p$P"; }
  KEEP=""
  for c in $PLAN; do
    OUT=$(python prep.py $(dir $c) $c 2>&1) || { printf '%s\n' "$OUT" | tail -n 20 >&2; echo "CHYBA: scéna $c pohledu $P (prep.py), vánoční vrstva se nekreslí" >&2; exit 1; }   # chyba scény = konec, ne render ze staré scény
    echo "pohled $P scéna $c"
    ./render_chunk.sh $c xmas_winter xmas_autumn
    D=$( [ "$c" = "0,0" ] && echo build || echo build/c$(echo $c | tr ',' '_') )
    OK=""; for x in xmas_winter xmas_autumn; do ls $D/tiles_$x$S/*.png > /dev/null 2>&1 && OK="$OK $x"; done      # bez dlaždic (nic ve čtverci) = bez vrstvy
    [ -z "$OK" ] && continue
    for x in $OK; do python nastroje/xmas_noc.py $D/tiles_$x$S $D/tiles_${x}_noc$S; OK="$OK ${x}_noc"; done   # noční verze nad světla lamp
    if [ "$c" = "0,0" ]; then python dzi.py $OK; else python dzi.py --chunk $c $OK; fi
    KEEP="$KEEP $c"
  done
  # z tiles.json pohledu pryč vrstvy čtverců, kde už výzdoba není
  if [ -f $SITE/tiles.json ]; then python - $SITE/tiles.json $KEEP <<'PY'
import json, os, sys
path, keep = sys.argv[1], set(sys.argv[2:])
t = json.load(open(path))
def clean(d, key):
    for v in ('xmas_winter', 'xmas_autumn', 'xmas_winter_noc', 'xmas_autumn_noc'):
        if v in d and key not in keep: del d[v]; print('odstraněno', path, key, v)
clean(t, '0,0')
for ch in t.get('chunks', {}).values(): clean(ch, f"{ch['chunk'][0]},{ch['chunk'][1]}")
with open(path + '.tmp', 'w') as f: json.dump(t, f)
os.replace(path + '.tmp', path)   # atomicky: přerušení uprostřed zápisu nenechá rozbitý tiles.json (prázdný web)
PY
  fi
done
unset IZO_POHLED
# scény čtverců s výzdobou zpět na výchozí pohled (build/ pro další úpravy)
[ "$POHLEDY" = "0" ] || for c in $PLAN; do python prep.py $(dir $c) $c > /dev/null 2>&1; done
python build_html.py > /dev/null
echo "Hotovo."
