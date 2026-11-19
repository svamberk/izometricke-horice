// Radnice v Hořicích (nám. Jiřího z Poděbrad čp. 3): novogotická radnice (1872, F. Poličanský).
// Podle fotek z Commons (fotky/radnice 01, 02; fotky/namesti 02, 05, 06), ortofota a laseru ČÚZK.
// Poznámky modeláře: podklady-soukrome/pamatky/radnice/model.md
export default function (M, K) {
  // ---------- barvy (tlumené, podle fotek) ----------
  const OMITKA = '#dccfa8', BOK = '#d2c5a1', OKR = '#c49c64', RIZ = '#c6a67a', SOKL = '#867c6f';
  const RIMSA = '#d3bb90', VLYS = '#b89e76', LIZ = '#e4d2a8', SAMB = '#cfae76', SAMB0 = '#dcc189', PANEL = '#cdb07f';
  const VEZ = '#776e63', VEZ2 = '#665e55', VEZ3 = '#8a8174', FIALA = '#8a8277', BALK = '#bba27c';
  const BRIDLICE = '#4a4d54', CIHLA = '#98593f', DVUR = '#cdbf9d', KOMIN = '#8b5a46';
  const SKLO = '#3a4757', KRUZBA = '#6c7783', RAMY = '#e6e0d2', DVERE = '#3d2e24', ZLATO = '#c9a64a', ZVON = '#25262a', ERB = '#a5372d';

  // ---------- rámec průčelí: počátek uprostřed severní fasády, s na východ podél průčelí, t na sever (ven do náměstí) ----------
  const D = M.data, OX = D.ram.x - M.ram.x, OY = D.ram.y - M.ram.y;
  const ring = D.budovy[0].ring.map(([x, y]) => [x - OX, y - OY]);
  const A0 = ring[14], B0 = ring[9];                                   // severozápadní a severovýchodní roh průčelí
  const G = K.ramec((A0[0] + B0[0]) / 2, (A0[1] + B0[1]) / 2, M.g, Math.atan2(B0[1] - A0[1], B0[0] - A0[0]));
  const PG = ring.map(([x, y]) => G.st(x, y));                         // půdorys z dat v rámci G (proti směru hodin)
  const H0 = K.vyskaF(G, 0, 1.5);                                      // dlažba náměstí před průčelím (terén klesá k jihu)
  const z = (h) => H0 + h;                                             // výšky z fotek se měří od dlažby před radnicí

  // ---------- pomocné funkce ----------
  // stěna A -> B (vnějšek vpravo): P(u, h, k) = bod u metrů od A, výška h, k metrů před lícem
  const stena = (A, B) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [d[1], -d[0]];
    return { A, B, L, F: G.sub(A[0], A[1], Math.atan2(d[1], d[0])), P: (u, h, k = 0) => [A[0] + d[0] * u + n[0] * k, A[1] + d[1] * u + n[1] * k, h] };
  };
  // konvexní obrys [[u, h]…] (proti směru hodin při pohledu zvenku) jako plocha k metrů před lícem
  const plocha = (S, ob, k, col, aw) => { for (let i = 1; i + 1 < ob.length; i++) K.tri('X', G, S.P(...ob[0], k), S.P(...ob[i], k), S.P(...ob[i + 1], k), col, aw); };
  // pás na stěně (lizéna, kordon, parapet): u0..u1, h0..h1, vystupuje o k
  const pas = (S, u0, u1, h0, h1, k, col, o) => K.box(S.F, Math.min(u0, u1), Math.max(u0, u1), -k, 0.02, h0, h1, col, o);
  // hrotitý (lomený) oblouk: body od pravé patky přes vrchol k levé patce
  const oblouk = (u, w, hs, ht) => {
    const a = w / 2, r = ht - hs, sn = Math.sin(Math.PI / 3), pts = [];
    for (const g of [0, 20, 40]) { const q = g * Math.PI / 180; pts.push([u - a + 2 * a * Math.cos(q), hs + r * Math.sin(q) / sn]); }
    pts.push([u, ht]);
    for (const g of [40, 20, 0]) { const q = g * Math.PI / 180; pts.push([u + a - 2 * a * Math.cos(q), hs + r * Math.sin(q) / sn]); }
    return pts;
  };
  const lom = (u, w, h0, hs, ht) => [[u - w / 2, h0], [u + w / 2, h0], ...oblouk(u, w, hs, ht)];
  // novogotické okno / dveře: pískovcová šambrána, sklo, kružba v záklenku, parapet
  const okno = (S, u, w, h0, hs, ht, o = {}) => {
    const r = o.ram ?? 0.15, k = o.k ?? 0;
    if (o.samb !== null) plocha(S, lom(u, w + 2 * r, h0 - (o.parapet === false ? 0 : 0.1), hs, ht + r * 1.3), k + 0.03, o.samb || SAMB);
    const glow = !o.dvere && K.hash(G.x + S.A[0] * 1.7 + u * 3.1, G.y + S.A[1] + h0) < 0.4 ? 0.55 : 0;
    plocha(S, lom(u, w, h0, hs, ht), k + 0.06, o.dvere ? DVERE : SKLO, [glow, 1, 0, 0]);
    plocha(S, oblouk(u, w * 0.84, hs + 0.04, ht - 0.1), k + 0.07, o.hlava || KRUZBA, [glow, 1, 0, 0]);
    if (!o.dvere) {                                                    // bílý okenní kříž: sloupek a příčník v patce oblouku
      plocha(S, [[u - 0.05, h0], [u + 0.05, h0], [u + 0.05, hs + 0.05], [u - 0.05, hs + 0.05]], k + 0.08, RAMY);
      plocha(S, [[u - w / 2, hs - 0.05], [u + w / 2, hs - 0.05], [u + w / 2, hs + 0.05], [u - w / 2, hs + 0.05]], k + 0.08, RAMY);
    }
    if (o.parapet !== false) pas(S, u - w / 2 - 0.16, u + w / 2 + 0.16, h0 - 0.17, h0 - 0.03, k + 0.12, o.samb || SAMB);
  };
  const SW = (A, B, h0, h1, col) => K.zed(G, A, B, h0, h1, col, 5);
  const awR = (h0, h1) => [1, G.P(0, 0, h1)[1], G.P(0, 0, h0)[1], 0];  // řady krytiny jako u K.sedlo

  // ---------- body půdorysu (rámec G) ----------
  const FE = PG[9], FW = PG[14], BE = PG[8], BW = PG[15];             // hlavní křídlo do náměstí
  const R1 = PG[10], R2 = PG[11], R3 = PG[12], R4 = PG[13];           // střední rizalit (vystupuje 0,77 m)
  const RIS = [R1, R2, R3, R4];
  const EAVE = z(14.2), HR = 17.8;                                     // hlavní římsa (od dlažby) a hřeben (nad terénem, laser)

  // ---------- hlavní křídlo: zdi ----------
  const pasma = (A, B, horni) => { SW(A, B, K.dno, z(0.6), SOKL); SW(A, B, z(0.6), z(4.65), OKR); SW(A, B, z(4.65), EAVE, horni); };
  pasma(FE, R1, OMITKA); pasma(R4, FW, OMITKA);                         // průčelí do náměstí
  pasma(R1, R2, RIZ); pasma(R2, R3, RIZ); pasma(R3, R4, RIZ);           // rizalit
  SW(FW, BW, K.dno, EAVE - 0.15, BOK);                                  // západní zeď bez oken (soused ec714562 je nižší)
  SW(BE, FE, K.dno, EAVE - 0.15, BOK);                                  // východní zeď ke spořitelně (bez oken)
  SW(BW, PG[16], K.dno, EAVE - 0.15, DVUR); SW(PG[7], BE, K.dno, EAVE - 0.15, DVUR);   // dvorní fasády
  const dvorOkna = (A, B, pocet) => {
    if (pocet) K.okna(G, A, B, { rady: [[z(1.3), z(2.9)], [z(5.9), z(7.9)], [z(10.4), z(12.4)]], pocet, sirka: 1.0, okraj: 1.0, ram: '#e4dac2', ramS: 0.1, sklo: SKLO });
  };
  dvorOkna(BW, PG[16], 2); dvorOkna(PG[7], BE, 2);

  // ---------- průčelí: členění v 7 osách ----------
  const SF = stena(FE, FW), us = (s) => FE[0] - s;                      // líc průčelí (u od východního rohu)
  const SR = stena(R2, R3), ur = (s) => R2[0] - s;                      // líc rizalitu
  const OSY = [-6.8, -4.5, -2.4, (R1[0] + R4[0]) / 2, 2.4, 4.5, 6.8];
  const C0 = OSY[3];
  // kordonové římsy, vlys a hlavní římsa (na průčelí i kolem rizalitu)
  const rimsy = [[z(4.5), z(4.8), 0.16, RIMSA], [z(9.18), z(9.42), 0.1, RIMSA], [z(13.35), z(13.75), 0.06, VLYS], [z(13.75), EAVE, 0.42, RIMSA]];
  for (const [h0, h1, k, col] of rimsy) { pas(SF, 0, SF.L, h0, h1, k, col); K.rimsa(G, RIS, h0, h1 - h0, k, col); }
  // lizény mezi osami a na nárožích (od kordonu nad přízemím pod vlys)
  const LIZS = [-7.88, -5.6, -3.4, 3.4, 5.6, 7.88];
  for (const s of LIZS) pas(SF, us(s) - 0.23, us(s) + 0.23, z(4.8), z(13.35), 0.15, LIZ);
  // přízemí: okna a dveře střídavě (O D O [hlavní vstup] O D O), okrový pískovec se světlejšími šambránami
  OSY.forEach((s, i) => {
    if (i === 3) return;
    if (i === 1 || i === 5) okno(SF, us(s), 1.3, z(0.05), z(2.95), z(3.95), { dvere: 1, samb: SAMB0, parapet: false, hlava: '#4b5562' });
    else okno(SF, us(s), 1.05, z(1.0), z(2.85), z(3.75), { samb: SAMB0 });
  });
  okno(SR, ur(C0), 1.45, z(0.05), z(3.0), z(4.05), { dvere: 1, samb: SAMB0, parapet: false, hlava: '#4b5562' });
  // 1. a 2. patro: hrotitá okna s kružbou, pod nimi pískovcové parapetní desky
  OSY.forEach((s, i) => {
    const S = i === 3 ? SR : SF, u = i === 3 ? ur(s) : us(s);
    if (i !== 3) { okno(S, u, 1.1, z(5.75), z(7.65), z(8.6)); plocha(S, [[u - 0.62, z(5.0)], [u + 0.62, z(5.0)], [u + 0.62, z(5.55)], [u - 0.62, z(5.55)]], 0.02, PANEL); }
    else okno(S, u, 1.22, z(5.3), z(7.75), z(8.75), { parapet: false });
    okno(S, u, 1.05, z(10.35), z(12.0), z(12.85));
    plocha(S, [[u - 0.6, z(9.62)], [u + 0.6, z(9.62)], [u + 0.6, z(10.15)], [u - 0.6, z(10.15)]], 0.02, PANEL);
  });
  // znaky (červené štíty) na lizénách v 1. patře
  for (const s of [-5.6, 5.6]) { const u = us(s); plocha(SF, [[u, z(5.85)], [u + 0.27, z(6.15)], [u + 0.27, z(6.6)], [u - 0.27, z(6.6)], [u - 0.27, z(6.15)]], 0.18, ERB); }
  // balkon nad hlavním vstupem: kamenná deska na krakorcích, plné kružbové zábradlí
  const bt0 = R2[1] - 0.02, bt1 = bt0 + 0.75;
  K.box(G, C0 - 1.35, C0 + 1.35, bt0, bt1, z(4.88), z(5.18), BALK);
  K.box(G, C0 - 1.35, C0 + 1.35, bt1 - 0.14, bt1, z(5.18), z(6.05), BALK);
  for (const sg of [-1, 1]) {
    K.box(G, C0 + sg * 1.35 - 0.14, C0 + sg * 1.35 + 0.14, bt0, bt1, z(5.18), z(6.05), BALK);
    K.box(G, C0 + sg * 1.1 - 0.16, C0 + sg * 1.1 + 0.16, bt0, bt1 - 0.15, z(4.15), z(4.88), BALK);
  }
  plocha(stena([C0 + 1.2, bt1], [C0 - 1.2, bt1]), [[0.1, z(5.32)], [2.3, z(5.32)], [2.3, z(5.9)], [0.1, z(5.9)]], 0.01, K.sv(BALK, 0.8));

  // ---------- atika a fiály nad římsou ----------
  // kružbová atika jen nad krajními dvěma osami (mezi nárožní a malou fiálou), mezi rizalitem a malou fiálou je vidět střecha
  for (const sg of [-1, 1]) {
    const a = sg > 0 ? 3.62 : -7.66, b = sg > 0 ? 7.66 : -3.62;
    K.box(G, a, b, -0.05, 0.2, EAVE, z(14.85), FIALA);
    const S = stena([b, 0.2], [a, 0.2]);
    for (let u = 0.25; u < S.L - 0.15; u += 0.36) plocha(S, [[u - 0.09, z(14.33)], [u + 0.09, z(14.33)], [u + 0.09, z(14.66)], [u - 0.09, z(14.66)]], 0.01, '#3f3d3a');
  }
  // fiály na lizénách: velké mezi 1. a 2. osou, malé u rizalitu a na nárožích
  for (const s of LIZS) {
    const velka = Math.abs(Math.abs(s) - 5.6) < 0.1, nar = Math.abs(s) > 7.5, w = velka ? 0.32 : 0.22;
    const sc = nar ? s - Math.sign(s) * 0.02 : s, tc = 0.08;
    K.box(G, sc - w, sc + w, tc - w, tc + w, EAVE, z(velka ? 15.9 : 15.15), FIALA);
    K.jehlan(G, sc, tc, w * 1.38, 0, z(velka ? 15.9 : 15.15), z(velka ? 17.9 : 16.45), 4, K.sv(FIALA, 0.88));
    if (velka) for (const [ds, dt] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.jehlan(G, sc + ds * w * 0.8, tc + dt * w * 0.8, 0.12, 0, z(15.9), z(16.5), 4, FIALA);
  }

  // ---------- hlavní střecha: břidlicová, dlouhý hřeben se strmými valbami na koncích (fotka 06 z SV: u spořitelny
  // i na západě je vidět plocha valby, ne štít). Laser: 18,4 m jsou vršky tří komínů, hřeben ~17,8 m nad terénem. ----------
  const sW = (t) => FW[0] + (BW[0] - FW[0]) * (t - FW[1]) / (BW[1] - FW[1]);   // líc západní zdi v hloubce t
  const sE = (t) => FE[0] + (BE[0] - FE[0]) * (t - FE[1]) / (BE[1] - FE[1]);
  const TR = -7.2, KV = 3.0;                                           // hřeben uprostřed hloubky, délka valeb
  const OK = EAVE - 0.15;                                              // okap (bok zdi je o kousek níž než římsa)
  const fE = [sE(0.3), 0.3, OK], fW = [sW(0.3), 0.3, OK];
  const rE = [sE(TR) - KV, TR, HR], rW = [sW(TR) + KV, TR, HR];
  const bW = [sW(BW[1] - 0.3), BW[1] - 0.3, OK], bE = [sE(BE[1] - 0.3), BE[1] - 0.3, OK];
  const aw = awR(OK, HR);
  K.quad('R', G, fE, fW, rW, rE, BRIDLICE, aw);
  K.quad('R', G, bW, bE, rE, rW, BRIDLICE, aw);
  K.tri('R', G, fW, bW, rW, BRIDLICE, aw); K.tri('R', G, bE, fE, rE, BRIDLICE, aw);      // valby (bez přesahu přes sousedy)
  K.deska(G, [FE, R1, R4, FW, BW, BE], OK - 0.03, BRIDLICE, { buf: 'R' });
  // komíny (laser: vršky 18,4 m): dva cimbuřové na hřebeni, dva hladké na valbách
  const komin = (s, t, w, d, h0, h1, cimb) => {
    K.box(G, s - w / 2, s + w / 2, t - d / 2, t + d / 2, h0, h1, KOMIN);
    if (cimb) for (const [ds, dt] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1]]) K.box(G, s + ds * (w / 2 - 0.15) - 0.15, s + ds * (w / 2 - 0.15) + 0.15, t + dt * (d / 2 - 0.13) - 0.13, t + dt * (d / 2 - 0.13) + 0.13, h1, h1 + 0.4, KOMIN);
    else K.box(G, s - w / 2 - 0.06, s + w / 2 + 0.06, t - d / 2 - 0.06, t + d / 2 + 0.06, h1 - 0.25, h1, K.sv(KOMIN, 0.85));
  };
  komin(-4.6, -7.1, 1.5, 0.9, HR - 0.6, 18.0, true); komin(4.2, -7.0, 1.5, 0.9, HR - 0.6, 18.0, true);
  komin(-6.85, -7.4, 0.6, 0.75, EAVE, 18.4, false); komin(6.85, -7.2, 0.6, 0.75, EAVE, 18.4, false);

  // ---------- věž ze středního rizalitu: tmavý pískovec, hodiny, zvonová okna, ochoz s kružbovým zábradlím a 4 fiálami ----------
  const T0 = R4[0] + 0.05, T1 = R1[0] - 0.04, TT1 = (R2[1] + R3[1]) / 2, TT0 = TT1 - (T1 - T0);
  const TC = (T0 + T1) / 2, TM = (TT0 + TT1) / 2, VH = z(20.35);
  const VP = [[T1, TT0], [T1, TT1], [T0, TT1], [T0, TT0]];
  for (let i = 0; i < 4; i++) { SW(VP[i], VP[(i + 1) % 4], EAVE - 0.3, VH, VEZ); K.pasy(G, VP[i], VP[(i + 1) % 4], EAVE + 0.3, z(19.9), 0.62, K.sv(VEZ, 0.86), { od: 0.02 }); }
  K.box(G, T0 - 0.08, T1 + 0.08, TT0 - 0.08, TT1 + 0.08, z(19.95), VH, VEZ2);              // obloučkový vlys
  K.box(G, T0 - 0.22, T1 + 0.22, TT0 - 0.22, TT1 + 0.22, VH, z(20.7), VEZ, { top: VEZ2 });  // římsa = podlaha ochozu
  const strany = [[VP[1], VP[2]], [VP[0], VP[1]], [VP[3], VP[0]], [VP[2], VP[3]]];          // S, V, J, Z (vnějšek vpravo)
  strany.forEach(([A, B], i) => {
    const S = stena(A, B), c = S.L / 2;
    // dvojice zvonových oken pod římsou
    plocha(S, lom(c, 1.2, z(18.3), z(19.4), z(20.0)), 0.02, VEZ3);
    for (const du of [-0.31, 0.31]) plocha(S, lom(c + du, 0.36, z(18.45), z(19.35), z(19.8)), 0.04, ZVON);
    // hodiny: tmavý ciferník se zlatým kruhem a ručičkami
    const hc = z(17.55), r = 0.6, N = 14, P = (x, h, k) => S.P(c + x, hc + h, k);
    for (let j = 0; j < N; j++) {
      const a0 = j / N * Math.PI * 2, a1 = (j + 1) / N * Math.PI * 2;
      K.tri('X', G, P(0, 0, 0.05), P(Math.cos(a0) * r, Math.sin(a0) * r, 0.05), P(Math.cos(a1) * r, Math.sin(a1) * r, 0.05), '#2e2c2a', [0.4, 1, 0, 0]);
      K.quad('X', G, P(Math.cos(a0) * r, Math.sin(a0) * r, 0.06), P(Math.cos(a0) * r * 1.18, Math.sin(a0) * r * 1.18, 0.06), P(Math.cos(a1) * r * 1.18, Math.sin(a1) * r * 1.18, 0.06), P(Math.cos(a1) * r, Math.sin(a1) * r, 0.06), ZLATO);
    }
    K.quad('X', G, P(-0.05, 0, 0.08), P(0.05, 0, 0.08), P(0.05, r * 0.82, 0.08), P(-0.05, r * 0.82, 0.08), ZLATO);
    K.quad('X', G, P(0, -0.05, 0.08), P(r * 0.55, -0.05, 0.08), P(r * 0.55, 0.05, 0.08), P(0, 0.05, 0.08), ZLATO);
    // kamenný medailon se znakem jen na průčelí
    if (i === 0) for (let j = 0; j < 12; j++) {
      const a0 = j / 12 * Math.PI * 2, a1 = (j + 1) / 12 * Math.PI * 2, rr = 0.48;
      K.quad('X', G, P(Math.cos(a0) * rr * 0.72, Math.sin(a0) * rr * 0.72 - 1.55, 0.05), P(Math.cos(a0) * rr, Math.sin(a0) * rr - 1.55, 0.05), P(Math.cos(a1) * rr, Math.sin(a1) * rr - 1.55, 0.05), P(Math.cos(a1) * rr * 0.72, Math.sin(a1) * rr * 0.72 - 1.55, 0.05), VEZ3);
    }
  });
  // ochoz: kamenné kružbové zábradlí, nárožní fiály, uprostřed nízký válec (siréna)
  const g0 = T0 - 0.17, g1 = T1 + 0.17, gt0 = TT0 - 0.17, gt1 = TT1 + 0.17, ZH = z(21.4);
  K.box(G, g0, g1, gt1 - 0.18, gt1, z(20.7), ZH, VEZ); K.box(G, g0, g1, gt0, gt0 + 0.18, z(20.7), ZH, VEZ);
  K.box(G, g0, g0 + 0.18, gt0, gt1, z(20.7), ZH, VEZ); K.box(G, g1 - 0.18, g1, gt0, gt1, z(20.7), ZH, VEZ);
  for (const [A, B] of [[[g1, gt1], [g0, gt1]], [[g1, gt0], [g1, gt1]], [[g0, gt0], [g1, gt0]], [[g0, gt1], [g0, gt0]]]) {
    const S = stena(A, B);
    for (let u = 0.55; u < S.L - 0.45; u += 0.34) plocha(S, [[u - 0.09, z(20.84)], [u + 0.09, z(20.84)], [u + 0.09, z(21.24)], [u - 0.09, z(21.24)]], 0.01, '#3b3935');
  }
  for (const [s, t] of [[g0 + 0.2, gt0 + 0.2], [g1 - 0.2, gt0 + 0.2], [g1 - 0.2, gt1 - 0.2], [g0 + 0.2, gt1 - 0.2]]) {
    K.box(G, s - 0.26, s + 0.26, t - 0.26, t + 0.26, z(20.7), z(22.15), VEZ);
    K.jehlan(G, s, t, 0.4, 0, z(22.15), z(23.6), 4, K.sv(VEZ, 0.9));
    for (const [ds, dt] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.jehlan(G, s + ds * 0.2, t + dt * 0.2, 0.09, 0, z(22.15), z(22.6), 4, VEZ);
  }
  K.valec(G, TC, TM, 0.32, z(20.7), z(21.45), 8, VEZ2);

  // ---------- zadní (dvorní) křídla: spojovací trakt, příčné křídlo a cihlové jižní křídlo u spořitelny ----------
  const EB = z(14.5);                                                  // okap zadních křídel (laser ~16,9–17,3 m na hřebenech)
  const zadni = [16, 17, 0, 1, 2, 3, 4, 5, 6, 7].map((i) => PG[i]);
  for (let i = 0; i + 1 < zadni.length; i++) {
    const A = zadni[i], B = zadni[i + 1], j = [16, 17, 0, 1, 2, 3, 4, 5, 6][i];
    const cihla = j >= 2 && j <= 5;                                    // jižní křídlo: cihly na pískovcovém soklu (fotka 04)
    if (cihla) { SW(A, B, K.dno, z(4.6), '#b59d76'); SW(A, B, z(4.6), EB, CIHLA); const S = stena(A, B); for (const h of [z(4.6), z(9.6)]) pas(S, 0, S.L, h - 0.12, h + 0.12, 0.04, '#a49e94'); }
    else SW(A, B, K.dno, EB, DVUR);
  }
  // spojovací trakt prodloužený pod hlavní střechu (nad okapem hlavního křídla jsou jeho boky vidět)
  SW(PG[16], [PG[16][0], -11.8], EAVE - 0.2, EB, DVUR); SW([PG[7][0], -11.8], PG[7], EAVE - 0.2, EB, DVUR);
  dvorOkna(PG[16], PG[17], 2); dvorOkna(PG[17], PG[0], 1); dvorOkna(PG[5], PG[6], 2); dvorOkna(PG[6], PG[7], 1);
  K.okna(G, PG[1], PG[2], { rady: [[z(1.3), z(2.9)], [z(5.9), z(7.9)], [z(10.4), z(12.4)]], pozice: [1.0, 2.7], pocet: 2, sirka: 1.0, ram: '#e4dac2', ramS: 0.1, sklo: SKLO });
  K.deska(G, zadni, EB - 0.02, BRIDLICE, { buf: 'R' });
  // střechy: spojovací trakt (hřeben sever–jih, zajede pod hlavní střechu), jižní křídlo s valbou k ulici, příčné křídlo s valbou na západ
  K.sedlo(G, PG[16][0] - 0.02, PG[7][0] + 0.02, PG[1][1] + 0.02, -9.6, EB, 1.7, BRIDLICE, { osa: 't', presah: 0.22, stit: DVUR });
  // (přesahy jen dovnitř vlastního půdorysu: na západě sousedí 821e7b55 se stejně vysokou římsou, na východě spořitelna)
  K.sedlo(G, 1.96, 7.68, -30.36, PG[5][1] - 0.02, EB, 1.8, BRIDLICE, { osa: 't', valba: [3.0, 0], presah: 0.16, stit: CIHLA });
  K.sedlo(G, PG[1][0] + 0.06, -0.75, PG[1][1] + 0.06, PG[0][1] - 0.04, EB, 1.0, BRIDLICE, { valba: [1.0, 0], presah: 0.05, stit: DVUR });
}
