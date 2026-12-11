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

## Domy na náměstí podle snímků Mapillary (7. 12. 2026)

- Předloha: snímky z ulice v [Mapillary](https://www.mapillary.com/) (CC BY-SA 4.0, jízdy 13. 6. 2015, 20. 5. 2024 a 24. 7. 2025),
  ortofoto a laser ČÚZK. Seznam použitých snímků s autory je v `docs/ZDROJE-FOTEK.md` (oddíl `namesti_mapillary`). Street View ani
  panoramata Mapy.cz se nepoužila (podmínky to zakazují).
- `assets/dominanty.json`: 28 domů s `"zdroj": "mapillary_2025"` (čp. 146–150, 157–159, 163–167, 200, 226–238, 392, 627, 646).
  Hlavní oprava: mapa kreslila hluboké parcely s hřebenem kolmo k náměstí a štítem do náměstí, skutečnost je skoro všude okap
  souběžně s náměstím a přední trakt 12–20 m (zóna `zones` s `osa` podle tvaru dílu). Dál barvy fasád a střech, výška okapu, patra
  (`fh`), výlohy (`shop`), u čp. 158 a 392 nízká mansarda, u 147, 159 a 164 mělký svah do náměstí, u 237 plochá zadní část.
  Ručně dělané domy: čp. 153–154 neutrální šedobéžová, zapuštěné lodžie ve 2 patrech, krajní pilíře, okap a pásy navazují přes
  skok terénu; čp. 155 jedno patro nad podloubím, 3 oblouky, světlá pole mezi okny; čp. 156 od roku 2025 světle modrý, výlohy,
  nižší hranatá věžička s modrou cibulí. Muzeum (čp. 160, schválený model) beze změny.
- Východní řada: snímky z roku 2024 mají polohu kamery posunutou asi o 10 m po směru jízdy, takže promítnuté obrysy padaly o dům
  vedle. Domy čp. 229–238 jsou proto přiřazené podle pořadí fasád, šířek proti půdorysům, laseru a ortofota (vikýř čp. 229),
  ne podle obrysů.
- Nový klíč spec `"jedna": 1`: díly dominanty rozdělené zónami jsou v klikací vrstvě jedna budova (jeden obrys, karta s adresou;
  `prep.py` značí díly `dz`, `overlay.py` je sloučí podle oid). Bez klíče se nic nemění (Masarykova věž, muzeum, pivovar).
- Nástroje: `nastroje/mapillary_snimky.py` (metadata a náhledy snímků z Graph API; token si uživatel vytvoří sám,
  soubor `~/.mapillary-token`, User-Agent `izomapa-snimky/1.0`), `nastroje/mapillary_promitni.py` (promítnutí obrysů domů
  do snímků, výběr snímků k domu, výřezy průčelí). Výstupy jsou ve `fotky/namesti_mapillary/` (mimo git).
- Patička nápovědy (`web/app.html`) uvádí Mapillary (CC BY-SA 4.0) mezi zdroji.
- **Paleta čtverce 0,0:** nově spočítaná paleta (median cut 160 barev) zkreslila barvy celého čtverce (antracitová střecha čp. 228
  zezelenala, růžové fasády zhnědly), a stará zamčená paleta neměla tmavé neutrální šedé. `assets/palety.json` proto pro pět
  základních vrstev čtverce 0,0 ve všech čtyřech pohledech drží starou paletu zveřejněné mapy (první, ve stejném pořadí) a za ní
  barvy vybrané z rozdílu nového renderu proti zveřejněným dlaždicím (celkem 255; noční vrstva 66 barev). Staré barvy, které
  ve vrstvě skoro nikdo nepoužívá (pod 30 px), se uvolní. Výběr (skript `build/qa/namesti_mapillary/skripty/paleta_doplnit3.py`,
  mimo git) měří chybu změněných pixelů v Lab (ΔE²) s vahou podle sytosti (1 + C*/20), takže drží odstín (olivová 232, lososová
  234, malinová střecha 148, červený a modrý štít ESO). Kandidáty jsou median cut změněných pixelů a v druhém průchodu přesné
  barvy pixelů, které po prvním výběru zůstaly nejvíc mimo (median cut sytou červenou štítu zprůměroval). Barvy se přidávají
  hladově, pak se každá zkusí vyměnit za lepší. Podíl pixelů změněných domů s chybou nad ΔE 10 klesl na 0,26 % (průměr 16 vrstev
  ročních období; první verze 1–1,8 %).
- **`dzi.py`, proměnná `IZO_ZIVE`** (složka zálohy zveřejněného webu s `palety.json` a `site/`): nezměněná místa zůstanou
  pixel po pixelu jako na zveřejněné mapě. Doplněné barvy si totiž Pillow bral i pro domy jinde ve městě, které se neměnily
  (hnědé střechy zmalinověly, béžová fasáda zezelenala), což kontrola náměstí nezachytila. Pixel, který stará paleta převede
  stejně jako zveřejněná dlaždice, je nezměněný. Změněná místa se uzavřou (díry do 10 px, `IZO_ZIVE_ZAVRENI`) a rozšíří o 2 px,
  aby uvnitř přestavěného domu nezůstaly ostrůvky staré palety. `IZO_ZIVE_DOMY` (JSON `{"domy": [id budovy ve scéně]}`) přidá
  celé obrysy přestavěných domů z `overlay/c0_0.json`: tam stará paleta často převede nový render na stejnou barvu jako dřív
  (podloubí 155, zadní křídlo 148), takže by se změna jinak nepoznala. Seznam pro náměstí je
  `build/qa/namesti_mapillary/zive_domy.json` (domy z `dominanty.json` změněné proti záloze). Ve změněných místech se nová
  barva použije, jen když je surovému renderu blíž aspoň o ΔE 2,5 (`IZO_ZIVE_TAU`) a když stejně barevná souvislá plocha
  (sousední pixely se stejnou surovou barvou) nesahá do nezměněného místa, ani tam táž barva není do 2 px. Jedna plocha tak
  nedostane dva odstíny (dlouhá střecha souseda, která do změny jen zasahuje). Platí na všech úrovních pyramidy. Přebalení:
  `IZO_ZIVE=build/zaloha_pred_mapillary_20261207 IZO_ZIVE_DOMY=build/qa/namesti_mapillary/zive_domy.json IZO_POHLED=P
  python dzi.py autumn winter spring summer lights` pro P 0–3, pak `preview.py` v každém pohledu, `set_status.py hotovo`
  a `build_html.py`. Bez proměnných se `dzi.py` chová jako dřív. Mimo náměstí se pak od zveřejněné mapy liší jen šum nového
  vykreslení (jednotlivá okénka hal a paneláků podle grafické karty, zrnka sněhu, rastr světelných kuželů lamp v noci), ne
  barvy ploch. Noční vrstva (`lights`, paleta z první verze, 66 barev) se přebaluje také s `IZO_ZIVE` (bez něj nové barvy
  změnily barvu nejjasnějšího středu pouličních lamp v celém městě). `dzi.py` dál přijme zamčenou paletu s přesným počtem
  barev až do 255 (jako v Bohuňově). Vrstvy kašny jsou beze změny, vánoční vrstva se přerenderovala kvůli změněným střechám.
- `prep.py`: zóna se šikmou střechou (`zones` s `r` gabled nebo hipped) dostane hřeben z vlastního půdorysu i tehdy, když hlavní
  spec má `r` flat. Dřív zůstala plochá (čp. 147, 158, 392, 159, 237). Díly zón se navíc zbaví tenkých zbytků podél okrajů zóny
  (užších než 0,5 m, funkce `bez_zbytku`). U čp. 237 se takový zbytek po zaokrouhlení křížil a střechy se prolínaly, u 227 a 237
  kvůli zbytkům svítila noční okna v pruzích.
- Nepokryté: čp. 239–243 a 437 na východní straně (žádné snímky z blízka), zadní trakty domů (podle dat).

## Kontrola celé mapy a pravidla budov a ploch (8. 12. 2026)

Kontrola všech 9 čtverců proti ortofotu a laseru ČÚZK (196 nálezů, část ověřená nezávislými kontrolory, kteří navrhli užší
pravidla). Opravy jsou obecná pravidla v `prep.py` s několika ručními výjimkami v `assets/upresneni.json`. Celá mapa je
přestavěná ve všech čtyřech pohledech.

- **Směr hřebene podle laseru** (`dmp_hreben.py` → `assets/dmp_hreben.json`): v bodech DMP 1G třídy 6 (budova) v půdorysu
  se proloží malé roviny (do 1,8 m) a z jejich spádnic se sečte převládající osa (zdvojené úhly). Hřeben je kolmo na spád.
  Platí jen jisté případy (soudržnost ≥ 0,6 a aspoň 20 rovin; 3110 budov), u jiného tvaru než obdélník jen silné měření
  (soudržnost ≥ 0,9). Bez laseru rozhoduje u domu uprostřed řady (společné zdi z obou stran, `spolecne_zdi`) směr zdí:
  hřeben kolmo na ně, souběžně s ulicí (laser souhlasí u 384 z 385 takových domů). Se zdí jen z jedné strany (konec řady,
  přístavek, křídlo) souhlasí laser jen u 29 z 60, takové domy mají hřeben podle delší strany jako dřív. Laser i zdi
  vybírají jen podél/napříč, úhel je vždy osa obdélníku půdorysu: šum měření (u 288 z 1900 obdélníků přes 2°) nebo šikmá
  štítová zeď by střechu pootočily proti zdem a zmenšily (nezávislá kontrola). Přistavěný dům z dat bez tvaru střechy
  dostane místo valby sedlo (valba mezi sousedy dělala zářezy). V 8 čtvercích mimo střed: nesouhlas hřebene se silným
  laserem 0 (dřív 158 budov), natočení dílů proti osám půdorysu a přesahy střech za zdi zůstaly jako dřív (1 díl, 65 budov
  nad 2 m); švy mezi čtverci bez rozdílu v dílech střech. Skript: `build/qa/opravy/metriky_strech.py`.
- **Přední trakt** (`trakty`): městský dům v řadě (tenement) hlubší než 15 m má u ulice trakt hloubky 11 m s hřebenem souběžně
  s ulicí, za ním dvorní křídla (úzký zbytek křídla pod 3 m nebo do 20 m² zůstane plochý ve výšce okapu; náhrada jednou
  střechou přes celý půdorys dávala hlubokým domům nízký štít přes 15–30 m, nezávislá kontrola). Ostatní domy (samostatné, statky
  s přístavky, haly) mají přes obdélník (půdorys vyplní aspoň 90 % obdélníku) jednu střechu (ortofoto: statek u koupaliště
  v jižní vsi).
- **Ruční osa hřebene** `"osa": "napric"` v `upresneni.json` `b`: otočí díly střechy o 90° (dva domy v -1,-1 bez laseru).
- **Velké budovy se šikmou střechou**: budova nad 400 m² mimo ploché třídy, u které laser měří hřeben aspoň 1,15 m nad
  mediánem, už není plochá (sedlo, u skoro čtvercové valba). Budova 473 v -1,-1 má ruční `"r": "flat"` (západní křídlo ploché).
- **Dlouhé valby**: valba, která není z dat, se u domu delšího než 1,8 × šířka mění na sedlo. Stejně valba, které laser,
  zdi nebo ruční osa otočí hřeben přes kratší stranu (díl je napříč o víc než 15 % širší než podél hřebene, jinak by z valby byl jehlan); valba
  z dat nebo ruční zůstane podél delší strany. Na přistavěném domě je sedlem i náhodná valba činžáku s plochou střechou v datech.
- **Areály** (land use `industrial` a `farmyard`): budova v areálu není panelák ani činžák. Budova bez adresy, bez třídy nebo
  s obecnou třídou (`yes`, `house`, `residential`), je v průmyslovém areálu nad 300 m² průmyslová hala (styl 3), v zemědělském
  dvoře už od 150 m² zemědělská hala jako stodoly a kravíny z dat (styl 15, nízké sedlo, v noci tmavá). Ruční třída `"c"` v `upresneni.json`
  `b` (hala 48 v Dobré Vodě je v OSM `house`, ve skutečnosti průmyslová hala; lepší je opravit OSM).
- **Vsi bez městských činžáků**: dům dál než 1750 m od radnice není činžák (styl 11 s výlohami a 4 patry), ale běžný dům.
  Městské činžáky leží do 1,55 km od náměstí, nejbližší vesnický 1,85 km. Opravuje i 12m dům v Chlumu z `KONTROLA.md`
  (ten má navíc ruční výšku `"h": 7.5` podle laseru). Haly skladu u Dachovy silnice mají ruční `"r": "gabled"`
  (ortofoto: červenohnědé sedlo; v datech `warehouse` bez tvaru, laser měří hřeben jen 0,6–0,7 m nad mediánem).
- **Styl paneláku** se ruší, když ho dům dostal jen podle výchozí výšky a laser ho změřil nízký (do 11 m, bez 4+ podlaží).
- **Řadové domy nejsou paneláky**: navazující domy stejné hloubky (`panel_like`) a třída `apartments` se dřív vždy
  stavěly jako panelák s plochou střechou. Když mají v datech šikmou střechu a laser ji nevyvrací (hřeben aspoň 1 m nad
  mediánem, nebo bez měření), zůstanou šikmé (`sikma_dat`; řadovky u silnice na Jičín a u hřbitova, asi 25 domů).
- **Malé řadové domy s plochou střechou**: pravidlo „laser měří vršek skoro stejně jako medián → plochá střecha“ platí
  i pro domy 30–80 m², když plochou střechu mají i data (52 řadových domů ve východní a jižní části města dřív dostalo
  náhodnou šikmou střechu činžáku s komíny).
- **Přístavky 12–25 m²** bez třídy dostanou šikmou střechu, když laser měří hřeben aspoň 0,8 m (dřív je zastřešil jen
  vesnický činžák, ke kterému patřily).
- **Kůlny a chatky bez laseru a podlaží**: 30–80 m² mají zeď 3 m (dřív 6 m, úzké „věžičky“ se dvěma patry oken).
- **Noc**: haly, stodoly, kůlny, garáže a stavby do 40 m² bez adresy mají v `info_src.json` `"tma": 1` a `nastroje/noc.py`
  jim nerozsvítí okna (třída 3). Lampy podél silnic jen tam, kde do 60 m stojí aspoň 3 budovy nad 40 m² (ne u samot a na
  křižovatkách v polích). Účelové cesty (service) dostanou lampy, když jsou delší než 100 m a do 25 m od nich stojí aspoň
  5 budov a 3 na každých 100 m (vsi bez lamp mezi domy).
- **Cesty a hřiště**: polní cesta a pěšina s povrchem `paved` nebo `paving_stones` (Overture `road_surface`) je asfaltová
  (polní cesta barvou silnice, pěšina barvou chodníku), ne hliněná. Tenisový kurt bez povrchu a kurt `surface=clay` jsou
  antukové (barva `track`). Kurt u koupaliště v jižní vsi nemá v datech sport ani povrch: ručně v `assets/satelit.json` `lu`.
- **Barvy střech z ortofota** (`nastroje/strechy.py`, `to_map`): zesílení sytosti roste od šedé (sytost 0, beze
  změny) do sytosti 8 plynule, šedá zůstane šedá. Studený nádech (b* < 0) se zesiluje jen mírně a u málo sytých střech
  (sytost pod 26) se tlumí až na 45 % (modrý nádech oblohy na šedém a antracitovém plechu), teplé tóny mají odstín aspoň
  25° (vínová taška, ne purpur). Medián, který je ve skutečnosti listí (většina půdorysu pod
  korunami a zelený medián pod L* 55, nebo tmavá zelená pod L* 45), se zahodí a dům dostane barvu z palety. Přepočet bez
  nového měření: `python nastroje/strechy.py --premapuj`. Změna o víc než 6 úrovní u 1476 střech, 453 zelených zahozeno
  (ve scénách 9 čtverců 1322 a 111). Purpurových střech (odstín 270–340°, sytost nad 0,15) bylo 123, teď 0; modrých 227, teď 32.
- **Pole na švech**: plodina pole se ve čtvercích mimo 0,0 počítala z dvakrát přičteného středu čtverce (`wkey`), takže
  pole přes šev měla na každé straně jinou plodinu. Oprava je z původní izomapy (listopad), do tohoto forku přišla
  a zveřejněná je až touto přestavbou; pole mimo střed proto mají jiné plodiny než dřív.
- **Čtverec 0,0 proti zveřejněné mapě** (`dzi.py`, `IZO_ZIVE_MASKA`): místo obrysů domů (`IZO_ZIVE_DOMY`) přesná maska
  pixelů domů z Mapillary. `nastroje/zive_maska.py` vykreslí scénu s těmito domy obarvenými na zeleno a porovná ji
  s běžným renderem (render je na stejné kartě deterministický); rozdíl jsou přesně pixely domů, malé uzavřené díry do 2000 px
  se přidají. Pixely masky berou nejbližší barvu (Lab, bez prahu) ze zamčené palety rozšířené o 255 barev domů (median cut);
  dlaždice jsou bezztrátové WebP, takže pruhy krytiny se nesloučí. Ostatní změny (stín, odkrytá střecha souseda, nová
  pravidla) zůstanou ve staré paletě. `postav_ctverec.sh` masku udělá sám, když je nastavená proměnná:
  `IZO_ZIVE=build/zaloha_web_20261208 IZO_ZIVE_MASKA=build/zive_maska ./postav_ctverec.sh 0,0` (složka se `seznam.json`
  jmen přestavěných dominant). Chyba v masce domů: průměr ΔE 0,6, nad ΔE 10 pod 0,03 % pixelů.
- Do OpenStreetMap patří (pravidlem se neopravují): chybějící domy, které mají jen obrysy ML (Bašnice, Chlum, Lukavec),
  dvojité obrysy (Bašnice 67, Dobrá Voda 91) a zbořené budovy.

## Hřeben podél úzkých křídel, z Kořenic (11. 12. 2026)

- **Pravidlo z Kořenic (10. 12. 2026):** díl šikmé střechy s rozponem přes 16 m a 2,5× delší než hřeben dostane hřeben podél,
  i když laser měří hřeben napříč (u členitého domu laser často měří hřeben sousedního křídla a úzké křídlo by mělo obří
  volný štít). Jako ostatní pravidla hřebene neplatí pro dominanty a modely.
- **Spolu s ním i pravidlo z ostatních map (9. 12. 2026):** díl s rozponem přes 25 m o polovinu delším než hřeben se otočí
  podél, jen ne proti laseru (jeden díl). V Hořicích se týká jediné budovy, té se týká i nové pravidlo.
- **Kontrola na ortofotu ČÚZK** u všech budov, kterým by pravidlo otočilo hřeben, ve čtyřech mapách (Blatno žádnou takovou
  nemá): u každé dva nezávislé posudky (pohled na střechu a měření směru hřebene), při neshodě třetí.

| Mapa | budov | lépe | hůř | smíšené | plochá střecha | nejasné |
|---|---|---|---|---|---|---|
| Hradec | 48 | 9 | 28 | 6 | 4 | 1 |
| Bohuňov | 11 | 5 | 2 | 1 | 1 | 2 |
| Hořice | 10 | 5 | 3 | 1 | 1 | 0 |
| Lázně Bělohrad | 7 | 2 | 3 | 2 | 0 | 0 |

  Na vsi pravidlo spíš pomáhá; ve městě je typická chyba uliční dům a dvorní křídlo v jednom půdorysu Overture: laser měří
  hřeben správně a pravidlo by ho pokazilo.
- **Výjimky:** budova s ruční osou v `assets/upresneni.json` (`b` → `"osa"`) pravidlo s 16 m přeskočí; nová hodnota
  `"osa": "data"` = hřeben, jak ho dají laser a půdorys. Dostalo ji všech 5 budov, u kterých kontrola pravidlo
  nepotvrdila (hůř, smíšené, plochá střecha, nejasné), takže se mění jen 5 ověřených budov. Budovy, které přibudou
  v datech, pravidlo dostanou bez kontroly.
- **Ověření scén:** čtverce s kandidáty postavené s předchozím a s novým `prep.py` se liší jen v těch 5 budovách
  (čtverce -1,-1; 0,0; 1,-1), nic jiného se nezměnilo.

## Řez zeminou v otočených pohledech (11. 12. 2026)

Řez zeminou po obvodu mapy (`render.html`) tmavil stěny podle osy světa: západní a východní stěnu o 18 %, severní a jižní ne.
Ve výchozím pohledu od JZ to odpovídá slunci (jižní stěna vpravo je na slunci, západní vlevo ve stínu), v pohledu od SV také,
ale v pohledech od SZ a od JV bylo světlo prohozené proti stěnám domů. Nově se tmaví stěna odvrácená od slunce
(`dot(vN, uSun) < 0`), slunce se otáčí s kamerou. Zkouška na čtverci -1,0: výchozí pohled 180 ze 180 dlaždic beze změny,
od SV 3 osamocené pixely (zadní řez prosvítající škvírou terénu), od SZ a JV prohozené stěny řezu.

Přestavěné jsou jen denní varianty okrajových čtverců p1 (severní a západní okraj: -1,-1, -1,0, -1,1, 0,1, 1,1) a p3 (jižní
a východní: -1,-1, 0,-1, 1,-1, 1,0, 1,1). Noční vrstvy kreslí řez černě, vánoční vrstva ho nekreslí. Zamčené palety těch
čtverců neměly světlé nebo tmavé odstíny řezu (nejbližší barva by se lišila až o 25 v RGB), proto `build/qa_nastroje/rez_paleta.py`
přidal do 40 klíčů `assets/palety.json` 6–16 barev řezu a `dzi.py` běžel s `IZO_ZIVE` (dosavadní dlaždice těch čtverců
v `build/zive_rez`): mimo řez zůstaly dlaždice pixel po pixelu jako dřív. Postup `build/qa/opravy/prestavba_rez.sh`.

## Tmavá čára řezu na švech čtverců (11. 12. 2026, verze dlaždic `202612112005`)

Na každém švu dvou okrajových čtverců běžela řezem zeminou tenká tmavá svislá čára (ve složené mapě 2 px). Příčina: obrys
v post shaderu `render.html` (barva × 0,5 u pixelu, za kterým je pozadí). Terén souseda v pásu u švu se kreslí jen do hloubky,
řez ne, takže poslední sloupec řezu každého čtverce dostal obrys. Oprava v `render.html`: řez souseda v pásu u švu se kreslí také
jen do hloubky, a to jen tam, kde soused je (rohy mapy obrys mají dál). Zkouška: mění se jen sloupec švu, průhlednost ne.

Hotové dlaždice opravil bez nového renderu `build/qa_nastroje/sev_oprava.py` (hledání `sev_pruzkum.py`, použití
`sev_pouzij.py`, rozdíl dvou zkoušek `sev_rozdil.py`):
- najde viditelné konce řezu na švech (4 švy, tedy 8 sloupců na pohled); šev nalezený v kterémkoli období opraví ve všech,
  rohy mapy a sloupce zakryté bližším čtvercem nechá;
- plná úroveň: pixel švu dostane barvu, která pokračuje texturou tří vnitřních sloupců po jejich místním sklonu (vodorovné
  vrstvy rovně, šikmé šrafy o řádek dál). Barva obrysu se k volbě nepoužívá, zamčená paleta ji slila do pár barev. Spodní obrys
  vnitřního sloupce se bere jen na spodní řádek švu;
- nižší úrovně: stopa změněných pixelů stejným pokračováním z vnitřních sloupců téže úrovně (její paleta), když je do 24 RGB
  od BOX zmenšeniny opravené plné úrovně (geometrie `dzi.py`), jinak ta zmenšenina. Průhlednost beze změny.

Kontrola: tři kola nezávislé revize s ověřováním. První verze nechávala na L14 tečkovaný sloupec, na šikmých šrafách zuby
a v p2 c0_1 v létě 24 tmavých px, druhá (volba řádku podle obrysu) dělala na vodorovných vrstvách svislé čárky, třetí prošla.
Správnost pokračování ověřena i proti čerstvému renderu s opraveným `render.html` v Kořenicích (stejný `render.html`). Zbývá pár
jednotlivých pixelů na šikmých hranicích vrstev a na horní hraně terénu (neviditelné). 1057 dlaždic denních období ve všech
4 pohledech; `assets/palety.json` beze změny. Záloha webu před opravou:
`E:/Users/jaros/Claude-project/izomapa-Horice-zaloha/pred_sev_20261211`.

## Nástroje

- `nastroje/dom_info.py` – podklady k dominantě (půdorys, laser, ortofoto, výřez renderu).
- `nastroje/qa_tools.py` – mozaiky čtverců pro kontrolu, převod pixelu dlaždice na souřadnice, výřezy.
- `nastroje/ftp_nahraj.py` – nahrání webu na FTP(S) hosting s vsftpd (znovupoužití TLS relace). `tiles.json`,
  `overlay.json` a `search.json` (i v `p1`–`p3`) jdou až po dlaždicích a `index.html` úplně nakonec (od 8. 12. 2026;
  dřív šel `tiles.json` s novou verzí `?v=` před dlaždicemi a prohlížeč si mohl pod novou verzí uložit staré dlaždice).
- `nastroje/strechy.py`, `nastroje/strechy_lab.py` – barvy střech z ortofota (Lab, převod do palety).
- `nastroje/fasady_fotky.py` (stažení fotek z Commons přes API, mapky kandidátů), `nastroje/fasada_barva.py`
  (barva zdi z vyznačené části fotky), `nastroje/fasady_slouc.py` (sloučení měření do `assets/upresneni.json`).
