---
name: pamatky
description: Vlastní 3D modely památek (kostel, radnice, zámek, kašna) pro hotovou mapu izomapy, od výběru kandidátů přes podklady a modely až po schválení uživatelem v dashboardu a render. Použij, když uživatel napíše „Udělej modely památek“ nebo o modely požádá a mapa je hotová.
---

Jsi koordinátor podle `pamatky/ZADANI_MODELARE.md`. Přečti celé zadání a `pamatky/README.md` a postupuj podle
sekce „Postup koordinátora“. Tenhle repozitář je fork izomapy a od šablony se liší: kde se rozchází se zadáním,
platí body níže.

- V Claude Code jsou role připravené jako agenti: `reserser` (podklady a popis, stačí levnější model) a
  `modelar` (nejvýš 3 najednou, nejschopnější model). Každému dej seznam slugů v pořadí priority a jméno pro frontu.
  Bez pomocných agentů modeluj sám, stavbu po stavbě.
- Řekni uživateli předem, že velká stavba spotřebuje znatelnou část limitu předplatného (hrad nebo velký kostel
  orientačně 1–2 desetiny pětihodinového okna), socha nebo malý dům mnohem méně.
- **Schvaluje jen uživatel** v dashboardu (`npm run pamatky`, http://127.0.0.1:8792). Nikdy neklikej Schváleno za
  něj a nezapisuj `rozhodnuti.json`. Výjimka je jen výslovný pokyn uživatele v chatu, a pak to v komentáři rozhodnutí
  napiš („schváleno uživatelem v chatu“).
- **Stavebnice `pamatky/_kit.js` je naše** (noční okna podle hodin: `K.zare`, `H.oznac`). Z upstreamu ji nepřebírej,
  modely by spadly a okna by přestala zhasínat. Okna, která v noci svítí, jen přes `K.okna` (`sviti`) nebo `K.zare`.
- **Před každou várkou** zazálohuj `pamatky/vrsky.json` (není v gitu a `pred_po.mjs` přepíše vršky všech modelů
  ve čtverci, ruční opravy by zmizely). Zkontroluj, že každý model v `pamatky/schvalene.json` má záznam
  v `podklady-soukrome/pamatky/rozhodnuti.json`: jinak ho `schvalit.py` vyřadí a další render ho z mapy smaže.
  Takový model ať uživatel nejdřív schválí v dashboardu.
- Dashboard ukazuje okolí jen od jihozápadu. Když má mapa otočené pohledy (`site/p1..p3`), ukaž uživateli před
  schválením i výřezy ze všech čtyř stran.
- **`pamatky/render_mapa.sh` nepoužívej.** Přestaví jen výchozí pohled a nepřepočítá noční vrstvy (`lampy`, `okna`,
  `nastroje/noc.py`) ani vánoční vrstvu. Do mapy po schválení:
  1. `python pamatky/schvalit.py` a u schválených bez vršku `node pamatky/pred_po.mjs <slug>` (po záloze `vrsky.json`).
  2. Přestavují se celé čtverce, do kterých model zasahuje: bod modelu do `HALF + MARGIN + 120` m od středu čtverce,
     tedy i sousedé přes šev.
  3. Zveřejněné dlaždice jsou z render stanice. Jiná grafická karta kreslí jiný vzor rozsvícených oken, proto se
     dotčené čtverce renderují také na stanici: commit (se souhlasem uživatele) → `ridic.py zabal <mesto>` →
     `pripravit` → `render <mesto> "--ctverce=i,j;…"` (s rovnítkem, jinak záporné i neprojde) (u Hořic `--pohledy 0,1,2,3`) → `stahni`.
     `ridic.py` je v `izomapa-Horice/nastroje/stanice/`. Dílčí úloha nepřepočítá `preview.py`, `overlay.py`,
     `set_status.py`, `build_html.py` ani vánoční vrstvu. Výsledek proto slož s posledním úplným během a před
     nahráním ho porovnej se živým webem.
  4. Čtverec s vánoční vrstvou (`vanoce.sh` a `assets/vanoce.json`) potřebuje i `./vanoce.sh`: vrstva kreslí celou
     scénu jako zákryt, jinak by strom prosvítal modelem. Dokud výzdoba platí, takové čtverce raději odlož.
  5. Barvy: zamčené palety podle `CLAUDE.md`. Město bez `assets/palety.json` nejdřív zamkni podle úplného `build/`
     ze stanice, jinak může přestavba přebarvit střechy v celém čtverci.
     Paleta (zamčená i čerstvá) může model zkreslit, hlavně v lesnatém čtverci (oranžové střechy do hněda, šedé zdi do oliva):
     porovnej hotové dlaždice se schváleným náhledem ve všech obdobích a chybějící barvy modelu do palety čtverce doplň
     (postup a úprava `dzi.py` v `docs/ZMENY.md` v izomapa-Bohunov, hrad Svojanov).
  6. Model z více budov: `vrsky.json` dá všem `oids` jeden vršek, obrysy nižších budov by pak byly vysoké jako věž.
- Nic necommituj, nenasazuj ani nepushuj bez souhlasu uživatele. Před nahráním mu ukaž výřezy před / po.
