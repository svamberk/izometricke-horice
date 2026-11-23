#!/bin/sh
# vyrenderuje jeden čtverec mapy: ./render_chunk.sh 0,-1 [varianty]
# okraje s řezem zeminou se berou ze scény (strany bez souseda), všechny čtverce s průhledným pozadím
set -e
C=$1; shift; V=${*:-"autumn winter spring summer lights"}
if [ "$C" = "0,0" ]; then D=build; else D=build/c$(echo $C | tr ',' '_'); fi
[ $# = 0 ] && grep -q '"mdl":"kasna"' $D/scene.json && V="$V kasna_spring kasna_summer kasna_autumn kasna_lights"   # kašna: voda a světlo jako vrstva (jen v letním čase)
G="gx0=-1646.34559672906 gy1=988.7958500237901"
# otočení mapy (geo.py POHLED): IZO_POHLED=1..3 renderuje pohled od SZ, SV, JV do tiles_<varianta>_p1..3
P=${IZO_POHLED:-0}; G="$G az=$((225 + 90 * P))"; S=""; [ "$P" = 0 ] || S="_p$P"
for s in $V; do
  if [ "$s" = xmas_winter ] || [ "$s" = xmas_autumn ]; then     # průhledná vrstva vánoční výzdoby (vanoce.sh)
    rm -rf $D/tiles_$s$S
    node render.mjs mpp=0.2 dir=$D out=$D/tiles_$s$S season=${s#xmas_} mode=xmas alpha=1 $G | grep -c dlaždice || true   # vrstva xmas může mít 0 dlaždic
  elif [ "${s#kasna_}" != "$s" ]; then    # průhledná vrstva vody a chrličů kašny (kasna_<období>) a jejího nasvícení (kasna_lights)
    rm -rf $D/tiles_$s$S; M=kasna; Z=${s#kasna_}; [ "$s" = kasna_lights ] && { M=kasna_lights; Z=summer; }
    node render.mjs mpp=0.2 dir=$D out=$D/tiles_$s$S season=$Z mode=$M alpha=1 $G | grep -c dlaždice || true
  elif [ "$s" = lights ] || [ "$s" = lampy ] || [ "$s" = okna ]; then   # lampy, okna = noční vrstvy podle hodin (jen na vyžádání, ve výchozích variantách nejsou)
    [ "$s" = lights ] || rm -rf $D/tiles_$s$S   # po výpadku rendereru nesmí zůstat dlaždice z minulého běhu
    node render.mjs mpp=0.2 dir=$D out=$D/tiles_$s$S season=autumn mode=$s alpha=1 $G | grep -c dlaždice
  else
    node render.mjs mpp=0.2 dir=$D out=$D/tiles_$s$S season=$s alpha=1 $G | grep -c dlaždice
  fi
done
echo HOTOVO $C
