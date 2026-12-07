# Změny oproti původní izomapě

Fork vychází z [adamklatovsky/izomapa](https://github.com/adamklatovsky/izomapa) (commit `b9df8e4`, 4. 11. 2026).
Obecně užitečné opravy (bezpečnost, Windows, dálnice) stojí za to nabídnout i do původního repozitáře.

## Bezpečnost

- **`render.mjs`: dočasný server pro renderer poslouchal na všech síťových rozhraních a šlo z něj číst libovolný
  soubor z disku** (cesta s `..%2f` prošla). Teď poslouchá jen na `127.0.0.1` a vydává jen soubory ze složky projektu.
- `render.mjs`: cesta k linuxovému Chromiu `/opt/pw-browsers/...` se na Windows vyhodnotila jako `C:\opt\...`,
  kam může zapisovat každý uživatel. Teď se použije jen na Linuxu.

## Windows

- `render.mjs`: na Windows renderuje grafickou kartou přes Direct3D 11 (`--use-angle=d3d11`). Původně padal na
  softwarový SwiftShader, řádově pomaleji.
- `postav.sh`: Python prostředí `.venv/Scripts` (Windows) i `.venv/bin`, `PYTHONUTF8=1` (jinak výpisy a soubory
  s češtinou padají na kódování cp1250).

## Generování mapy (`prep.py`, `render.html`)

- `prep.py` nepadá na čtverci bez obytných ulic (jen les nebo pole) a nástavby dominanty (`blocks`) kreslí jen
  na dílu s bodem dominanty, jako věže. Obojí je i v PR u autora (adamklatovsky/izomapa#104).
- **Dálnice (`motorway`)** se dřív nekreslily vůbec (D35 chyběla, kreslily se jen „visící“ zábradlí jejích mostů).
  Teď: šířka podle počtu pásů, sjezdy jednopruhové, čára mezi pruhy, auta, bez lamp a chodníků. Úseky
  `is_under_construction` se nekreslí.
- **Příhradová ocelová věž** (`"top": "lattice"` u věže dominanty) – rozhledny a vysílače: zužující se nohy, vzpěry,
  plošina se zábradlím a červenobílý stožár.
- Samostatné objekty dominant (`"only": 1`) berou barvu zdí ze spec `"wc"` a umí hodiny.
- **Pole**: plodina, směr řádků a dělení se počítají z celého pole, ne z kusu ve čtverci – na švech čtverců pole
  navazují. Lány nad 30 ha se dělí na hony po 320 m s vlastní plodinou.
- **Lampy** jen v zástavbě (do 40 m od budovy), ne podél silnic v polích a lesích.
- **Silnice v lese**: stromy jihozápadně od silnice se sníží nebo vynechají, aby koruny při pohledu kamery
  nezakrývaly vozovku.
- **Zemědělské budovy** (stodoly, kravíny) jako haly s nízkou sedlovou střechou, ne jako paneláky nebo kanceláře
  s klimatizacemi. **Kruhové půdorysy** (sila, nádrže, jímky) jako betonové válce s plochou střechou.
- Výška šikmé střechy z laseru: když měření ukazuje nízkou střechu (p90 − medián), střecha se sníží (dřív měly
  široké haly 7m střechy nad 2m zdmi).
- **Sochy** (OSM `artwork`) i mimo hřbitovy – Hořice jsou město soch. Body uvnitř budov (reliéfy) se vynechají.
- Areály škol jako trávník se stromy místo holé dlažby.
- Vodní plochy, které jsou podle ortofota zarostlé, jde v `mesto.json` (`"voda_mokrad": [id z Overture]`)
  vykreslit jako mokřad (kaliště cukrovaru u Dobré Vody).
- Mostovky silnic jsou v zimě odklizené jako silnice na terénu.
- `render.mjs` předává okraje s řezem zeminou jen na vyžádání, jinak platí scéna (strany bez souseda),
  jak uvádí `render_chunk.sh`.

- **Okna podle podlaží**: domy, činžáky a paneláky mají výšku pásu oken podle počtu podlaží (z dat nebo z laseru),
  ne pevných 2,8–3,2 m. **Obchody v přízemí** (výlohy, v noci rozsvícené) u budov, kde je podle Overture Places
  obchod nebo služba (bez čerpacích stanic, skladů, výroby).
- `URBAN = True`: sevřená městská zástavba i v centrálním čtverci (Hořice).
- Adresy ve vesnicích bez pojmenovaných ulic jako „Chlum 56“ (dřív jen číslo). Typy budov česky
  (hospodářská budova, chata, trafostanice…), neznámý typ jako „budova“.

## Náměstí Jiřího z Poděbrad

- Podle fotek z Wikimedia Commons ([ZDROJE-FOTEK.md](ZDROJE-FOTEK.md), oddíl namesti): **radnice** s novogotickými hrotitými
  okny, lizénami s fiálami, balkonem a věží s ochozem a čtyřmi fiálami; **spořitelna** s bosovaným přízemím, šambránami,
  volskými oky, pilastry s vázami a dvěma balkony; **Mariánský sloup** jako model (stupně, podstavec, tři světci, sloup,
  Panna Marie se svatozáří); nová **kašna** (šestiboká nádrž s vodou a sousoším, půdorys z OSM/Overture); **pranýř** před
  radnicí; **nárožní dům čp. 156** s věžičkou a modrou cibulovou bání.
- **Potraviny a pekárna Švamberk (čp. 153–154)** podle fotek výloh od majitele: štít ESO market (červený pás s bílými
  písmeny a logy, modrý pruh; písmena v noci svítí), výlohy s oranžovými rámy a polepy, lodžie nad obchodem.
  Fotky z Google Street View ani Mapy.cz se nepoužívají (podmínky to zakazují).
- Nové prvky specifikace dominant (`prep.py`, `render.html`): styly oken 16 a 17, věž `gotic`, `lisenes`, `balconies`
  (i plné zábradlí lodžií), `signs` (vývěsní štít s nápisem a výlohy), `nastavba` (ustoupené horní patro), `shop` a `fh`,
  `model` pro samostatné objekty, odsazení a barva věže; upřesnění `shop` v `assets/upresneni.json`.
- `postav_ctverec.sh i,j`: přestaví jeden čtverec ve všech čtyřech pohledech.

## Úpravy podle fotek z webu (13. 11. 2026)

Předloha: sedm fotek z webu od správce mapy ([ZDROJE-FOTEK.md](ZDROJE-FOTEK.md), oddíl uzivatel_2026-11-13; licence neznámá, do PR
pro původní izomapu nepatří). Rozbor a návrhy dělali agenti, každý návrh nezávisle zkontroloval druhý agent (laser, ortofoto, měření
barev nástrojem `fasada_barva.py`, výpočty ve scéně).
- **Vstupní portál nového hřbitova**: nový model `brana` (vítězný oblouk, 2 páry sloupů, kladí, atika s andělem, skupiny s erby,
  boční křídla s balustrádou a sochami; rozměry z fotky, výška z laseru 14 m). Zeď Nového hřbitova je z lomového kamene 1,9 m
  (`upresneni.json` `zdi_kamenne`), v portálu se nekreslí (`orez`), před ním pískové prostranství a alej (`pisek`), stromy aleje
  z ortofota (`assets/oblasti.json`).
- **Radnice**: „věžička“ na střeše nebyla (na fotce z Commons je to lucerna věže kostela), smazána. Věž ustoupená za rizalit (dřív
  pilíř od země), fiály jen nad římsou na skutečných místech, okrové pískovcové přízemí a rizalit, krémová patra, 7 okenních os,
  hodiny pod zvonovými okny, kamenná balustráda balkonu.
- **Spořitelna**: šedohnědý pískovec bosáže a šambrán, pilastry s vázami jen na jižním průčelí (jinde visely ve vzduchu), severní
  průčelí bez zubu v půdorysu (`simp`), balkony v osách 2 a 6.
- **Kostel Narození Panny Marie**: bílá věž (dřív okrová jako loď) s cibulovou bání, tmavou lucernou a cibulkou (`top: onion`, profil
  z laseru), hodiny ve štítcích nad římsou, tmavý sanktusník, světlejší loď a střecha podle ortofota.
- **Domy čp. 343, 344, 345** na jihozápadě náměstí: lososově růžový, světle šedý s atikou se sloupky, narůžovělé nároží (valby
  k náměstí místo štítů); čp. 155 šedozelený.
- **Náměstí**: parkovací ulička a dlážděné průjezdy jako plocha parkoviště (bez obrubníků a chodníků, `upresneni.json` `namesti`),
  stání s čarami i na malých parkovištích (od 60 m², čáry jen kde se vejde kolmé stání), stromy v parku a na chodnících z ortofota.
- **Kašna**: šestiboký podstavec se šesti chrliči (Památkový katalog), 4 postavy, mísa, obruba, světlejší voda, v noci tyrkysově
  nasvícená (`aw.w` v materiálu), v zimě vypuštěná bez trysek.
- **Pivovar**: budova s letopočtem 1895 jako nová dominanta (pískovec, okapem do ulice, 3 osy oken, styl oken 18, zóny se šikmými
  střechami podle laseru), varna okapem do ulice s nižšími halami vzadu, styl 17, světlý cihlový komín.
- **Masarykova věž samostatnosti**: čtyři nárožní pylony, buben s pásem oken kolonády (`bands`), užší válec s terasou, kupole bez
  zlaté špice, světlejší pískovec, schodiště místo 6 m kvádru, pilíře na nárožích křídel, okno v západním čele.
- Nové klíče: dominanta `replace` + `hz` (vlastní model místo budovy z dat, karta zůstane), `orez`, `simp`; věž `win`, `nr`, `spike`,
  `bands`, `top: onion`; zóna `r`, `rh`, `osa` (šikmá střecha zóny); styly oken 18 (sýpka, lednice) a 19 (pás oken věže);
  `upresneni.json` `zdi_kamenne`, `pisek`, `namesti`. Změřené stromy z `assets/oblasti.json` se kontrolují jen proti budovám.

## Barvy střech a fasád

- **Střechy** (`nastroje/strechy.py`): barva každé budovy změřená z ortofota ČÚZK (0,25 m/px; osvětlená část
  střechy bez zeleně a stínu) a převedená do palety mapy. Výsledek v `assets/satelit.json` (`rc`).
- **Fasády** (`nastroje/fasady_fotky.py`, `nastroje/fasada_barva.py`, `nastroje/fasady_slouc.py`): barva zdí
  asi 280 domů změřená z volně licencovaných fotek ulic na Wikimedia Commons. Každou fotku prošel agent (směr
  pohledu, přiřazení domů k půdorysům, výběr čisté zdi bez oken a stínu) a druhý agent měření zkontroloval;
  zamítnuté (špatný dům, zeď ve stínu) se nepoužily. Výsledek v `assets/upresneni.json` (`wc`), zdroje fotek
  v [ZDROJE-FASAD.md](ZDROJE-FASAD.md). Street View, Mapy.cz ani jiné panoramy se nepoužívají (podmínky to zakazují).

## Otáčení mapy

- Čtyři pohledy po 90°: `IZO_POHLED` = 0 od jihozápadu (výchozí, jako originál), 1 od SZ, 2 od SV, 3 od JV
  (`geo.py` `POHLED`, `render.html` parametr `az`). **Slunce se otáčí s kamerou**, takže je osvětlení (světlá pravá
  stěna, stíny) ve všech pohledech stejné.
- Na směru kamery závisí i pořadí skládání čtverců (`geo.depth_of`, `compose.py`, prohlížeč), snížení stromů u lesních
  silnic (`prep.py`), prosklená strana shedových střech a viditelné stěny jedoucích aut.
- `./postav_pohledy.sh` postaví pohledy 1–3: dlaždice do `build/.../tiles_<varianta>_pN`, web do `site/pN/`
  (dlaždice, overlay, náhled, hledání; `index.html` a `mhd.json` jsou společné). `set_status.py` zapíše do `tiles.json`
  seznam hotových pohledů.
- Prohlížeč: tlačítka ⟲ ⟳ a střelka severu (klepnutí = zpět na výchozí pohled). Otočení načte stránku znovu se stejným
  středem a přiblížením, pohled je v odkazu (`#leto-sv@50.368,15.632,1`). Bez všech čtyř pohledů se tlačítka neukážou.

## Prohlížeč (`overlay.py`)

- Kaple s názvem v datech si ho nechá (Hlohová kaplička), „Hřbitovní kaple“ je jen náhradní název kaple bez názvu.
- **Převzato z upstreamu (12. 11. 2026, jen prohlížeč, bez přerenderování):** mapa jako aplikace (manifest, ikony,
  „Přidat na plochu“, celý `build_html.py` z upstreamu; vyrobí i náhled og.jpg), sousední mapy (`mesto.json` `sousedi`,
  Hořice ↔ Lázně Bělohrad a Hradec Králové; odkaz nenese období ani noc, když jede skutečný čas), drobnosti pro mobil
  (minimapa na šířku, lehčí vrstva efektů, 44px ovládání, iOS bez přibližování pole hledání, SRI pro OpenSeadragon,
  Esc zavře kartu). Přesun tlačítek na mobilu z upstreamu vynechán: koliduje s tlačítky otáčení. Nápověda k otáčení se
  ukáže jen u map s otočenými pohledy.

- **Příběhy míst** (`mista.json`, 49 míst ve městě, na Chlumu a v okolních obcích): výzkum a nezávislé ověření agenty
  (2026-11-10), zdroje v [mista-zdroje.md](mista-zdroje.md).

- **Denní doba a roční období podle počítače** (výchozí, volba „Podle skutečného času a data“): noc, soumrak a den
  podle výšky slunce nad městem (souřadnice z mapy, dřív napevno Liberec), období podle data (jaro 3–5, léto 6–8,
  podzim 9–11, zima 12–2, v zimě sníh). Ruční volba období, posuvník nebo odkaz s obdobím či nocí ji přebijí.
  Otočení mapy, sdílení, odkaz na sousední mapu i adresa stránky nesou denní dobu (`den`, `soumrak`, `noc`) a období
  jen tehdy, když je někdo zvolil ručně (dřív otočení za tmy skutečný čas vypnulo a odkaz se dnem se večer otevřel
  v noci). Adresa stránky drží aktuální stav, ne značky z odkazu, kterým se přišlo.
- **Rychlost aut podle zástavby**: v obci nejvýš 50 km/h, mimo obec 90, dálnice 130, obytná zóna 20 (obec = aspoň
  4 budovy do 50 m od silnice, po 20m úsecích); auta plynule zrychlují a brzdí. Motorky na okruhu jezdí po svém.

- **Závodní motorky**: `assets/okruh.json` (trasa okruhu z OSM, `nastroje/okruh.py`) -> `overlay.json` `moto`. V prohlížeči
  jezdí 8 motorek dokola ve směru závodu, rychlost podle poloměru zatáček (brzdění a zrychlení), každá jinou stopou.
  Patří k vrstvě Doprava, v zimě nejezdí. Hořice: 300 zatáček Gustava Havla, po směru hodinových ručiček.

- **Názvy obcí a částí** nad mapou (podle adres; místo s nejhustší zástavbou části), Hořice větším písmem.
  Úvodní pohled tak ukazuje „Hořice“, ne název náměstí.

## Vlastní modely památek (převzato z upstreamu, 17. 11. 2026)

- Z původní izomapy (commit `be14389`, 16. 11. 2026) je ručně převzatá jen funkce **vlastních modelů památek**:
  složka `pamatky/` (stavebnice `_kit.js`, kandidáti, podklady, náhledy, snímky Před / po), dashboard
  `nastroje/pamatky_server.mjs` + `nastroje/pamatky.html` (`npm run pamatky`, http://127.0.0.1:8792) a napojení
  v `render.html` (blok „vlastní modely památek“, ořez `uClip`, `window.renderView`), `prep.py` (vršek modelu pro
  obrys, `pam`) a `overlay.py` (věž kostela se k modelu nepřičítá). Návod: `pamatky/README.md`.
- Celé `upstream/main` se nesloučilo (jiný `prep.py`, rozdělený prohlížeč, volba rozlišení), proto chybí
  `nastroje/otisk.py` a rozlišení „detailní“; `pamatky/render_mapa.sh` z upstreamu u nás nepoužívat.
- **Bez schváleného modelu kreslí renderer pixel po pixelu stejně jako dřív** (ověřeno na dlaždicích čtverce 0,0
  ve výchozím i otočeném pohledu). Do dlaždic jdou jen modely schválené v dashboardu (`pamatky/schvalene.json`).
- Rozdíly proti upstreamu: mapa má 4 pohledy, model proto musí sedět ze všech stran; do mapy ho dostane
  `pamatky/schvalit.py`, `node pamatky/pred_po.mjs` (vršky pro obrys) a `./postav_ctverec.sh i,j` (všechny pohledy).
  Stavbu nahrazenou modelem kreslí model i s věžemi, takže její záznam v `assets/dominanty.json` může zůstat.
  Modely `pamatky/<slug>.js|json` jsou dílo tohoto forku a patří do repozitáře; podklady (`podklady-soukrome/`,
  fotky z Commons) ne.

## Vlastní modely památek – noc 18. 11. 2026

- První 4 modely (kostel, spořitelna, radnice, zemědělská akademie) schválil uživatel. Dalších 19 (6 staveb, 13 soch)
  **schválil Claude v noci na pokyn uživatele** po kontrole snímků Před / po, uživatel je 18. 11. potvrdil
  (`podklady-soukrome/pamatky/rozhodnuti.json`). Čtverec 0,0 je přestavěný ve všech 4 pohledech. Navíc kostel
  sv. Máří Magdaleny v Jeřicích se zvonicí (čtverec 1,−1, všechny pohledy, záloha dlaždic také v `build/zaloha_pred_pamatkami_20261118/c1_-1/`).
- `render.html`: obecná socha z OSM (`artwork`) se nekreslí do 6 m od bodu drobné památky s vlastním modelem.
- Záloha dlaždic čtverce 0,0 před modely: `build/zaloha_pred_pamatkami_20261118/`.
- Schválené (24): `kostel-narozeni-panny-marie`, `sporitelna`, `radnice`, `zemedelska-akademie-a-gymnazium`, `synagoga`, `zamek-horice-s-tvrzi`, `goldschmidtova-vila`, `mestske-muzeum`, `ohradni-zed-horicke-socharske-sk`, `kostel-svateho-gotharda`, `sousosi-mistra-jana-husa`, `socha-jana-zizky`, `socha-svateho-vaclava`, `socha-svateho-gottharda`, `socha-karla-havlicka-borovskeho`, `matka-s-ditetem`, `muz-prace`, `probuzeni`, `sousosi-abela`, `kristus-v-zahrade-getsemanske`, `socha-panny-marie-s-jeziskem`, `socha-svateho-jana-nepomuckeho-u`, `bozi-muka-na-hankove-namesti`, `kostel-svate-mari-magdaleny`.

## Vánoční výzdoba jako samostatná vrstva (převzato z upstreamu, 20. 11. 2026)

- Z upstreamu `bd89a48` a `103be48` (cherry-pick na větvi `vanoce`, konflikty ručně): `assets/vanoce.json` (od/do, stromy,
  kluziště, stánky), `geo.py` ho načte, `prep.py` dá do scény `xmas`, `rinks`, `stalls`, `render.html` `mode=xmas` kreslí
  výzdobu do průhledné vrstvy (ostatní jen do hloubky, jen dlaždice s výzdobou), `render.mjs` `info.need`, `dzi.py` přeskočí
  prázdné dlaždice, `build_html.py` a `web/app.html` (přepínač ve Vrstvách, zapnutí podle data jen na podzim a v zimě,
  blikající světýlka, bruslaři, večer osvětlené stánky). Bez `assets/vanoce.json` se nic nemění.
- Úpravy pro tento fork: `render_chunk.sh` s příponou pohledu, `vanoce.sh` renderuje vrstvu ve všech pohledech (výchozí +
  postavené `site/p1..p3`, nebo vybrané `./vanoce.sh 0 2`), `postav.sh` a `postav_pohledy.sh` ho volají; světýlka stromu
  v prohlížeči jsou na straně ke kameře i v otočených pohledech (`225 − 90 · VIEW`). Plochý strom z `vanocni_strom` se kreslí
  jen bez `vanoce.json`. Stáda a hřiště z upstreamu převzaté nejsou (u nás nejsou).
- `overlay.py`: `vanocni_strom` může být i seznam stromů (z `vanoce.json`), bod plochého stromu se vezme z prvního
  (dřív pád `IndexError`).
- Ověřeno: základní dlaždice nový renderer kreslí pixelově stejně jako dřív (léto i zima), scéna se liší jen novými klíči.
- Hořice: strom na horní části náměstí pod kašnou směrem k prodejně Švamberk (poloha podle uživatele, webkamery na radnici
  a ortofota), termín 28. 11.–6. 1. Kluziště a stánky ne.
- Noc (22. 11. 2026): `nastroje/xmas_noc.py` dělá z vrstvy ztmavenou noční verzi (`xmas_winter_noc`, `xmas_autumn_noc`), prohlížeč ji
  kreslí nad světla lamp, aby záře ze země neprosvítala přes strom. Blikající světýlka se kreslí jen tam, kde je strom vidět
  (`hideCoveredLights` podle průhlednosti vrstvy), takže nejdou přes budovy před ním.

## Prodejna Švamberk a sousední dům podle fotky majitele (20. 11. 2026)

- `assets/dominanty.json`: čp. 153 a 154 jako jeden funkcionalistický blok – výška hlavní hmoty 11 m, průběžné betonové balkony
  (2. a 3. patro) a zábradlí terasy, cihlově červené horní patro (`nastavba` s odsazením 0, aby bylo souvislé přes oba domy,
  vršek 14 m podle laseru), šedobéžová omítka, k štítu ESO u čp. 153 bílý štít drogerie a černý štít módy.
- Nový záznam `Dům čp. 155 (podloubí)`: zelený přední dům (zóna) se sedlovou břidlicovou střechou souběžnou s náměstím
  (okap 9,8 m, hřeben ~15,2 m), podloubí jako tmavé otvory pod krémovou římsou (štít s `panels`), zadní křídlo podle dat.
- Záloha dlaždic čtverce 0,0 (všechny pohledy) před změnou: `build/zaloha_pred_prodejnou_20261120/`.

## Kašna s vodou a nasvícením jen v letním čase (21. 11. 2026)

- Pravidlo od majitele: když na náměstí stojí vánoční strom, kašna je vypuštěná (aby nezamrzla) a v noci nesvítí.
  Voda a nasvícení jsou jen v letním čase (od poslední neděle v březnu do poslední neděle v říjnu).
- `render.html`: model `kasna` je v základních dlaždicích vždy vypuštěný (dno, v zimě se sněhem) a bez nasvícení. Voda
  s chrliči je průhledná vrstva `mode=kasna` (varianty `kasna_spring`, `kasna_summer`, `kasna_autumn`), nasvícená voda,
  podstavec a sousoší vrstva `mode=kasna_lights`. Obě fungují jako vrstva xmas: ostatní scéna jen do hloubky a renderují se
  jen dlaždice s kašnou.
- `render_chunk.sh` přidá vrstvy kašny samo, když má scéna čtverce model `kasna`, a `dzi.py` je bez zadaných variant
  zabalí, když existují. Proto je obsluhují `postav.sh`, `postav_pohledy.sh` i `postav_ctverec.sh` bez dalšího skriptu.
- `web/app.html`: `kasnaOn()` zapne vodu i nasvícení v letním čase, ručně zvolené léto ji má vždy a zima nikdy. Kašna se
  nikdy neukáže s vánočním stromem. Noční vrstva `kasna_lights` se skládá stejně jako `lights`.
- Ověřeno: vrstva s vodou přes vypuštěnou kašnu dává pixelově stejný obraz jako dřívější dlaždice. Mimo kašnu se základní
  dlaždice nezměnily.

## Zamčené palety vrstev (23. 11. 2026)

- `assets/palety.json`: palety zveřejněné mapy po vrstvách. `dzi.py` je použije místo nového výpočtu, protože pár jiných
  oken dokázalo přebarvit celé střechy.
- Zámek se sám neobnovuje, nové barvy se převedou na nejbližší barvy staré palety. Po změně barev je potřeba smazat klíče
  přestavěného čtverce (`tiles/c0_1/summer`, `p1/tiles/summer`), `dzi.py` jim pak spočítá novou paletu.
- `nastroje/zamkni_paletu.py` přepisuje celý soubor, proto se spouští jen s kompletním `build/`, který odpovídá zveřejněné mapě.

## Noční okna podle hodin (23. 11. 2026)

- Okna domácností: plná hladina (143 z 256, tedy asi 56 % oken) svítí do 22:20, pak 65 % z ní, od 23:20 35 %, od 0:45 12 %.
  Ráno v 5:00 35 %, v 5:50 65 %, od 15:00 zase plná. Když je další den sobota, neděle nebo svátek: 23:00, 0:00, 1:30, ráno
  6:30 a 7:30. V noci ze Štědrého dne 0:30, 1:30, 2:30, ze Silvestra 1:30, 2:30, 3:30.
- Školy, školky a úřady svítí v pracovní dny 6–18 h, ZUŠ 6–20 h, o víkendech a svátcích ne. Svítí 70 % oken na zdech,
  u vlastních modelů úměrně jejich `sv`. Seznam budov je `assets/svetla.json` (`lat`, `lon`, `trida` skola/ms/urad/zus/byt,
  `nazev`), třída platí pro všechny díly budovy.
- `render.html`: nové průchody `lampy` (lampy, štíty, hodiny) a `okna` (číslo budovy a pořadí okna). Spouští je
  `./render_chunk.sh <čtverec> lampy okna`, ve výchozích variantách nejsou.
- `nastroje/noc.py` z nich bez grafické karty složí vnořené hladiny `n100/n65/n35/n12_lights` a vrstvy `sk18_lights`,
  `sk20_lights`. Prázdné dlaždice se neukládají (`plne` v `tiles.json`, společná `tiles/prazdna.webp`), `ver_noc` je
  vlastní verze, takže se kvůli nočním vrstvám znovu nestahují denní dlaždice.
- `web/app.html` přepíná hladinu podle času v Česku a starou vrstvu nechá, dokud se nová nenačte. Zkušební značka v adrese:
  `#cas=YYYYMMDD-HHMM`. Mapa bez nočních hladin dál používá vrstvu `lights`.
- Výpočetní stanice spouští vlastní postup a noční vrstvy z tohoto stavu sama nevyrobí. Než se z něj zabalí nový balíček,
  musí umět průchody `lampy`, `okna` a `nastroje/noc.py`, jinak výsledek noční hladiny ztratí.

## Pojistky stavby a modelů památek (30. 11. 2026)

Převzaté opravy z upstreamu (`f18f586`, `3f057b2`, `c419e3b`, `abc981c`, část `5e2482f`) a vlastní úpravy. Vzhled mapy se
nemění (dlaždice ověřené bajtově proti stavu před úpravou).

- Dashboard památek (`nastroje/pamatky_server.mjs`) nepřepíše nečitelný `rozhodnuti.json` jediným záznamem (dřív by zmizela
  všechna schválení), zapisuje přes `.tmp` a čeština v komentáři se nerozbije. `pamatky/pred_po.mjs` přeskočí slug bez `.json`.
- Podklady památek se po výpadku sítě nerozbijí (`podklady_laser.py` stahuje přes `.part` a rozbaluje vedle, `podklady_fotky.py`
  maže staré fotky až po stažení nových, `podklady_orto.py` stáhne ortofoto znovu, když se po změně `oids` změní výřez; dřív
  kreslil obrysy na starý snímek posunuté a zvětšené). User-Agent pro Wikimedii je `izomapa-pamatky/1.0 (web mapy)`, `novy_mesto.py` má
  `izomapa-novy-mesto/1.0`: dotazy jdou za uživatele, ne za autora šablony (pravidlo v `CLAUDE.md`). Testy bez sítě:
  `tests/test-pamatky-server.mjs`, `tests/test_podklady_pamatek.py`.
- Chyby stavby se nespolknou: `render_chunk.sh` posílá výpis `render.mjs` do `build/…/render_<varianta>.log` a pád rendereru
  zastaví stavbu i u vrstev, které smějí mít 0 dlaždic (vánoční vrstva, kašna). Selhaný `prep.py` zastaví stavební skripty
  i `vanoce.sh`. Dřív se kreslilo ze staré scény a `vanoce.sh` mohl tiše smazat vánoční vrstvu z `tiles.json`.
- `render.html`: chyba v kódu schváleného modelu památky shodí běžný render dlaždic (`PAM_PRISNE`), aby model v mapě tiše
  nechyběl. Náhledy a dashboard (`pam=vse`, `pamatka`, `pamextra`) chyby dál jen zapisují.
- `site/tiles.json` a `overlay.json` se zapisují atomicky (`dzi.py`, `set_status.py`, `vanoce.sh`). Výpočetní stanice
  (`dzi_par.py`) zatím ne, pracuje jen ve své pracovní kopii.
- Vstup „Udělej modely památek“: skill `.claude/skills/pamatky/SKILL.md` a agenti `modelar` a `reserser` upravení pro tento
  fork (bez `pamatky/render_mapa.sh`, noční okna podle hodin, záloha `pamatky/vrsky.json`), poznámky v `pamatky/README.md`
  a `pamatky/ZADANI_MODELARE.md`.
- `pamatky/render_mapa.sh` se odmítne spustit: přestavěl by jen výchozí pohled bez nočních a vánočních vrstev.
- **Jméno na kartě (1. 12. 2026):** budova schváleného modelu, která jinak nemá název (data, místa, obchod, areál), má na kartě název
  modelu (`overlay.py`, `"karta"`, jinak `"nazev"` v `pamatky/<slug>.json`): křídlo a hospodářská budova zámku, přední trakt muzea
  a zvonice v Jeřicích. Když má mít karta jiný název než model (aby seděla s hlavní budovou a příběhem z `mista.json`), je v klíči
  `"karta"`. Do vyhledávání se název modelu nepřidává.
- **Cizí karta (4. 12. 2026, z izomapa-Hradec):** budova vpředu, která na obrázku jen zakrývá špendlík sousedního místa (obrys pro
  klikání je i s výškou), už nenese jeho kartu. Místo patří budově, v jejímž půdorysu (do 1 m) špendlík leží, a dílům téže stavby
  (stejné oid, schválený model, stejný název nebo oid v nepovinném `"budovy"` místa v `mista.json`). Ostatní dostanou v `overlay.py`
  klíč `"np"` (v každém pohledu zvlášť) a `placeOf` v `app.html` je přeskočí. Opraveno: Čsl. armády 490 a Karlova 493 (karta
  Synagogy), Husova 34 a 35 a Jungmannova 605 (Kostel Narození Panny Marie), náměstí Jiřího z Poděbrad 159, 163 a 627 (Městské
  muzeum a galerie), náměstí Jiřího z Poděbrad 343 (Pranýř, v pohledu 1 Radnice) a dům v Libonicích v pohledu 2 (Libonice).
  Křídlo zámku (oid `bf994574`) má kartu Zámku dál (`"budovy"`). Místa, jejichž špendlík neleží na žádné budově,
  beze změny; `overlay.py` vypíše varování, když oid z `"budovy"` nemá žádná budova.
  Klik na popisek místa (popisky dál propouštějí tah mapou) otevře kartu budovy, která místo nese (`"vl"` u místa
  v `overlay.json`: špendlík v jejím půdorysu nebo díl téže stavby), ne budovy pod popiskem (`app.html`); bez ní samotnou kartu
  místa, např. u pranýře před radnicí nebo u vesnic. Špendlík Evangelického kostela ležel 3 m vedle kostela (Husova 649),
  je posunutý do něj, aby kartu kostela v pohledu 3 nenesl dům Husova 650.
  `np` je v souborech čtverců každého pohledu, proto `postav_ctverec.sh` v otočených pohledech u ostatních čtverců nechává
  dosavadní stromy, ale budovy bere nové (`nastroje/overlay_budovy.py`); dřív vracel celé staré soubory.
- **Špendlík mimo budovy (7. 12. 2026):** místo, jehož špendlík neleží na žádné budově (vesnice, park, kašna), si už nevezme
  budova, která špendlík na obrázku jen zakrývá: dostane `"np"` stejně jako u míst s vlastní budovou (`overlay.py`). Kartu takového
  místa nese jen budova se stejným názvem nebo z `"budovy"`, jinak se ukáže samotná karta místa (popisek, klik vedle budov).
  V otočených pohledech tak domy přestaly nést kartu vesnice (v pohledech 1–3 dohromady 17 případů: Bašnice, Chlum, Chvalina,
  Chloumek, Lukavec, Rašín, Vinice, Třebnouševes, Červená Třemešná, Dobrá Voda, Bílsko) a dům u rozhledny kartu rozhledny.
  Špendlík Kaple Panny Marie Hlohové ležel 11,5 m od kapličky, je posunutý do ní (50.37813, 15.63563, v půdorysu stavby
  RÚIAN 45921237 na st. p. č. 1876), takže klik na kapličku ukáže její příběh.

## Nástroje

- `nastroje/dom_info.py` – podklady k dominantě (půdorys, laser, ortofoto, výřez renderu).
- `nastroje/qa_tools.py` – mozaiky čtverců pro kontrolu, převod pixelu dlaždice na souřadnice, výřezy.
- `nastroje/ftp_nahraj.py` – nahrání webu na FTP(S) hosting s vsftpd (znovupoužití TLS relace).
- `nastroje/strechy.py`, `nastroje/strechy_lab.py` – barvy střech z ortofota (Lab, převod do palety).
- `nastroje/fasady_fotky.py` (stažení fotek z Commons přes API, mapky kandidátů), `nastroje/fasada_barva.py`
  (barva zdi z vyznačené části fotky), `nastroje/fasady_slouc.py` (sloučení měření do `assets/upresneni.json`).
