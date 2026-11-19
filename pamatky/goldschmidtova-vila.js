// Goldschmidtova vila v Hořicích (Maixnerova 706), novorenesanční vila 1891–1893.
// Podle fotek z Commons (fotky/goldschmidtova_vila 01–03: SZ průčelí s termálním oknem, JZ průčelí s arkýřem a balkonem,
// hranolová vyhlídková věž na západním nároží), ortofota a laseru ČÚZK. Poznámky: podklady-soukrome/pamatky/goldschmidtova-vila/model.md
// Rámec K.F: s míří na SZ, t na JZ, h nad M.g. Jádro 17,4 × 17,4 m se středními rizality na všech čtyřech stranách
// (štíty, za nimi příčná sedla), nízká valbová střecha s prosklenou lucernou, na JV zahradní salon s terasou na střeše
// a terasy u zahradního průčelí (JV strana bez fotek: podle ortofota a laseru, tvar odhadnut).
export default function (M, K) {
  const G = K.F, D = K.dno;
  // ---------- barvy (tlumené, podle fotek: krémový pískovec, cihlová pole v patře, tmavá břidlice) ----------
  const PISK = '#d3c39b', PISK_SV = '#e1d5b3', PISK_TM = '#ae9c77', RELIEF = '#bfac85', CIHLA = '#a05b47',
    SOKL = '#a39b88', SOKL_TM = '#857d6c', STRECHA = '#4b5058', STRECHA2 = '#42464d', STRECHA_V = '#3e434a', CAP = '#33373c',
    SKLO = '#3c4650', SKLO_L = '#8a9ea8', DVERE = '#55402f', TMAVA = '#2c2e31', KOMIN = '#93573f';
  // ---------- výšky (m nad M.g; laser: věž ~17,2, štít SV ~14,8, balkon nad arkýřem ~6,8; poměry pater z fotky SZ průčelí) ----------
  const H_SO = 2.7, F0 = 2.9, H_KO = 6.4, H_KO1 = 6.9, H_FR = 10.9, H_RI = 11.65, H_RT = 12.2, H_AT = 12.8, V_PED = 1.25;
  const GF = [F0 + 0.55, F0 + 2.95], P1 = [H_KO1 + 0.5, H_KO1 + 2.9];

  // ---------- pomocné tvary na zdi (rámec hrany: u podél, o = výstupek ven, ven = −t) ----------
  const hrana = (A, B) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]); return { A, B, L, F: G.sub(A[0], A[1], Math.atan2(B[1] - A[1], B[0] - A[0])) }; };
  const blok = (F, u0, u1, h0, h1, o, col, o0 = -0.02) => K.box(F, u0, u1, -o, -o0, h0, h1, col);
  const plocha = (F, u0, u1, h0, h1, col, o = 0) => K.quad('X', F, [u0, -o, h0], [u1, -o, h0], [u1, -o, h1], [u0, -o, h1], col);
  const okno = (F, u, w, h0, h1, o = {}) => K.okna(F, [0, 0], [1000, 0], { pozice: [u], pocet: 1, sirka: w, rady: [[h0, h1]], sklo: SKLO, ram: PISK_SV, ramS: 0.15, ...o });
  const kruh = (F, u, h, r, col, o, n = 12) => {
    for (let k = 0; k < n; k++) {
      const a0 = 2 * Math.PI * k / n, a1 = 2 * Math.PI * (k + 1) / n;
      K.tri('X', F, [u, -o, h], [u + Math.cos(a0) * r, -o, h + Math.sin(a0) * r], [u + Math.cos(a1) * r, -o, h + Math.sin(a1) * r], col);
    }
  };
  const pulkruh = (F, u, h, r, col, o, aw, n = 12) => {
    for (let k = 0; k < n; k++) {
      const a0 = Math.PI * k / n, a1 = Math.PI * (k + 1) / n;
      K.tri('X', F, [u, -o, h], [u + Math.cos(a0) * r, -o, h + Math.sin(a0) * r], [u + Math.cos(a1) * r, -o, h + Math.sin(a1) * r], col, aw);
    }
  };
  const archivolta = (F, u, h, r0, r1, col, o, n = 12) => {
    for (let k = 0; k < n; k++) {
      const a0 = Math.PI * k / n, a1 = Math.PI * (k + 1) / n, p = (r, a) => [u + Math.cos(a) * r, -o, h + Math.sin(a) * r];
      K.quad('X', F, p(r0, a0), p(r1, a0), p(r1, a1), p(r0, a1), col);
    }
  };
  const lizenaPrizemi = (F, a, b) => { blok(F, a, b, H_SO, H_KO, 0.08, PISK); K.pasy(F, [a, 0], [b, 0], H_SO, H_KO, 0.42, PISK_TM, { od: 0.09 }); };
  const pilastr = (F, a, b, ozdoba) => {
    blok(F, a + 0.05, b - 0.05, H_KO1, H_FR - 0.25, ozdoba ? 0.12 : 0.1, PISK_SV);
    if (ozdoba) plocha(F, a + 0.2, b - 0.2, H_KO1 + 0.45, H_FR - 0.55, RELIEF, 0.125);     // reliéf (groteska) v pilastru rizalitu
    blok(F, a - 0.02, b + 0.02, H_FR - 0.25, H_FR, 0.18, PISK_SV);                          // hlavice
  };
  const sklep = (F, u, w = 0.85) => {                         // sklepní okénko v soklu (jen kde je nad terénem)
    const g = K.vyskaF(F, u, -0.2), h0 = Math.max(1.3, g + 0.25), h1 = 2.25;
    if (h1 - h0 > 0.35) okno(F, u, w, h0, h1, { ram: null, parapet: false, sklo: TMAVA, sviti: 0, od: 0.11 });
  };
  const oknoPrizemi = (F, u, w = 1.15) => {
    okno(F, u, w, ...GF, { ramS: 0.14 });
    blok(F, u - 0.17, u + 0.17, GF[1] + 0.08, GF[1] + 0.5, 0.1, PISK_SV);                 // klenák
    sklep(F, u);
  };
  const oknoPatro = (F, u, w = 1.15, stit = true) => {
    okno(F, u, w, ...P1, { ramS: 0.17 });
    plocha(F, u - w / 2 - 0.15, u + w / 2 + 0.15, H_KO1 + 0.1, P1[0] - 0.2, RELIEF, 0.03);  // parapetní reliéf
    blok(F, u - w / 2 - 0.3, u + w / 2 + 0.3, P1[1] + 0.17, P1[1] + 0.32, 0.2, PISK_SV);    // nadokenní římsa
    if (stit) K.stit(F, [u - w / 2 - 0.3, 0], [u + w / 2 + 0.3, 0], P1[1] + 0.32, 0.5, PISK_SV, 'troj', { tl: 0.2, od: 0, rimsa: false });
  };
  const atika = (F, L, balustr) => {
    blok(F, 0, L, H_RT, H_AT - 0.1, 0, PISK, -0.35);
    blok(F, -0.03, L + 0.03, H_AT - 0.1, H_AT, 0.06, PISK_SV, -0.4);
    if (balustr && L > 2.4) {                                  // zapuštěné pole s kuželkami uprostřed atiky
      const c = L / 2;
      plocha(F, c - 0.9, c + 0.9, H_RT + 0.1, H_AT - 0.14, PISK_TM, 0.005);
      for (let k = 0; k < 6; k++) { const u = c - 0.75 + k * 0.3; blok(F, u - 0.055, u + 0.055, H_RT + 0.1, H_AT - 0.14, 0.03, PISK_SV, -0.05); }
    }
  };
  const balustrada = (A, B, h, v = 0.85, krok = 0.3) => K.balustrada(G, A, B, h, v, PISK_SV, { krok });
  const sloupek = (P, h, v = 0.95) => K.box(G, P[0] - 0.17, P[0] + 0.17, P[1] - 0.17, P[1] + 0.17, h, h + v, PISK_SV);
  // stěna z dat: sokl s kvádry, přízemí s bosáží, patro a vlys
  const stena = (e, prizemi = true) => {
    const F = e.F, L = e.L;
    blok(F, 0, L, D, H_SO, 0.1, SOKL);
    K.pasy(F, [0, 0], [L, 0], D, H_SO - 0.15, 0.55, SOKL_TM, { od: 0.11 });
    if (prizemi) { plocha(F, 0, L, H_SO, H_KO, PISK); K.pasy(F, [0, 0], [L, 0], H_SO, H_KO, 0.42, PISK_TM, { od: 0.01 }); }
  };

  // ---------- jádro vily (proti směru hodin, ven vpravo) ----------
  const CORE = [
    [-6.8, -9.1], [-1.72, -9.1], [-1.72, -10.06], [5.43, -10.06], [5.43, -9.1],   // SV průčelí
    [10.65, -9.1], [10.65, -4.21], [11.25, -4.21], [11.25, 3.22], [10.65, 3.22],  // SZ průčelí (do ulice)
    [10.65, 8.25], [5.77, 8.25], [5.77, 8.9], [-1.77, 8.9], [-1.77, 8.25],        // JZ průčelí (pohled mapy)
    [-6.8, 8.25], [-6.8, 2.7], [-7.3, 2.7], [-7.3, -3.3], [-6.8, -3.3],           // JV zahradní průčelí
  ];
  const TYP = ['bay', 'ret', 'rSV', 'ret', 'bay', 'bay', 'ret', 'rSZ', 'ret', 'bay', 'bay', 'ret', 'rJZ', 'ret', 'bay', 'bay', 'ret', 'rJV', 'ret', 'bay'];
  const E = CORE.map((A, i) => ({ ...hrana(A, CORE[(i + 1) % CORE.length]), i, typ: TYP[i] }));

  for (const e of E) {
    const F = e.F, L = e.L;
    stena(e, e.typ !== 'rJV');
    plocha(F, 0, L, H_KO, H_FR, PISK);
    plocha(F, 0, L, H_FR, H_RI, PISK_SV);
    if (e.typ === 'ret') { atika(F, L, false); continue; }
    if (e.typ !== 'bay') continue;
    // nárožní pole: bosované lizény, v patře pilastry s hlavicemi a cihlové pole, jedno okno v ose, atika s kuželkami
    const pw = 0.7, uc = L / 2;
    lizenaPrizemi(F, 0, pw); lizenaPrizemi(F, L - pw, L);
    pilastr(F, 0, pw); pilastr(F, L - pw, L);
    plocha(F, pw, L - pw, H_KO1 + 0.35, H_FR - 0.02, CIHLA, 0.01);
    oknoPrizemi(F, uc);
    oknoPatro(F, uc);
    for (const u of [0.18, 0.52, L - 0.52, L - 0.18]) blok(F, u - 0.09, u + 0.09, H_FR + 0.08, H_RI, 0.22, PISK_SV);   // konzoly
    atika(F, L, true);
  }
  // římsy kolem jádra: sokl, kordonová římsa nad přízemím, vlys, hlavní římsa
  K.rimsa(G, CORE, H_SO - 0.18, 0.22, 0.16, SOKL);
  K.rimsa(G, CORE, H_KO, H_KO1 - H_KO - 0.15, 0.13, PISK_SV);
  K.rimsa(G, CORE, H_KO1 - 0.15, 0.15, 0.24, PISK_SV);
  K.rimsa(G, CORE, H_FR, 0.1, 0.07, PISK_SV);
  K.rimsa(G, CORE, H_RI, 0.2, 0.24, PISK_SV);
  K.rimsa(G, CORE, H_RI + 0.2, H_RT - H_RI - 0.2, 0.5, PISK_SV, { top: K.sv(PISK_SV, 1.04) });

  // ---------- rizality: lizény, pilastry s reliéfy, štít s medailonem, příčné sedlo za štítem ----------
  const rizalit = (e, prizemi = true) => {
    const F = e.F, L = e.L;
    if (prizemi) { lizenaPrizemi(F, 0, 0.65); lizenaPrizemi(F, L - 0.65, L); }
    pilastr(F, 0, 0.75, true); pilastr(F, L - 0.75, L, true);
    for (const u of [0.2, 0.55, L - 0.55, L - 0.2]) blok(F, u - 0.1, u + 0.1, H_FR + 0.08, H_RI, 0.24, PISK_SV);
    K.stit(F, [-0.05, 0], [L + 0.05, 0], H_RT, V_PED, PISK_SV, 'troj', { tl: 0.5, od: -0.25 });
    kruh(F, L / 2, H_RT + V_PED * 0.4, 0.3, RELIEF, 0.27);
    K.sedlo(F, 0.1, L - 0.1, 0.15, 6.5, H_RT, V_PED - 0.05, STRECHA, { osa: 't', presah: 0.12, stit: false });
  };
  const R = Object.fromEntries(E.filter((e) => e.typ[0] === 'r').map((e) => [e.typ, e]));

  // JZ (pohled mapy): v přízemí arkýř, nad ním balkon s kuželkovou balustrádou, v patře trojité okno se štítkem
  {
    const e = R.rJZ, F = e.F, L = e.L, c = 3.78;            // u = 5,77 − s
    rizalit(e);
    for (const u of [c - 1.5, c - 0.5, c + 0.5, c + 1.5]) blok(F, u - 0.11, u + 0.11, P1[0] - 0.1, P1[1] + 0.2, 0.1, PISK_SV);
    okno(F, c, 0.78, ...P1, { pozice: [c - 1.0, c, c + 1.0], pocet: 3, ram: null, parapet: false, od: 0.03 });
    blok(F, c - 1.75, c + 1.75, P1[0] - 0.22, P1[0] - 0.08, 0.16, PISK_SV);
    blok(F, c - 1.75, c + 1.75, P1[1] + 0.2, P1[1] + 0.4, 0.2, PISK_SV);
    K.stit(F, [c - 1.75, 0], [c + 1.75, 0], P1[1] + 0.4, 0.55, PISK_SV, 'troj', { tl: 0.22, od: 0, rimsa: false });
    // arkýř (jen přízemí) s balkonem na střeše
    const BAY = [[-0.23, 8.9], [4.21, 8.9], [4.21, 10.06], [-0.23, 10.06]];
    const EB = BAY.map((A, i) => hrana(A, BAY[(i + 1) % 4]));
    for (const i of [1, 2, 3]) { stena(EB[i]); }
    { const f = EB[2], F2 = f.F, L2 = f.L;               // čelo arkýře: 3 okna mezi lizénami
      for (const [a, b] of [[0, 0.42], [1.53, 1.75], [2.69, 2.91], [L2 - 0.42, L2]]) lizenaPrizemi(F2, a, b);
      for (const u of [0.97, 2.22, 3.47]) { okno(F2, u, 0.8, ...GF, { ramS: 0.12 }); sklep(F2, u, 0.7); }
    }
    for (const i of [1, 3]) okno(EB[i].F, EB[i].L / 2, 0.5, ...GF, { ramS: 0.1 });
    K.rimsa(G, BAY, H_KO, H_KO1 - H_KO - 0.15, 0.13, PISK_SV);
    K.rimsa(G, BAY, H_KO1 - 0.15, 0.15, 0.24, PISK_SV);
    K.rimsa(G, BAY, H_SO - 0.18, 0.22, 0.16, SOKL);
    K.deska(G, BAY, H_KO1, PISK_SV);
    const BI = K.odsad(BAY, -0.12);
    for (const i of [1, 2, 3]) balustrada(BI[i], BI[(i + 1) % 4], H_KO1, 0.8, 0.26);
    for (const i of [1, 2, 3, 0]) sloupek(BI[i], H_KO1, 0.92);
  }
  // SZ (do ulice): v přízemí okno – dveře – okno mezi lizénami, v patře velké půlkruhové (termální) okno s balkonkem
  {
    const e = R.rSZ, F = e.F, L = e.L, c = L / 2;           // u = t + 4,21
    rizalit(e);
    for (const [a, b] of [[c - 1.42, c - 0.86], [c + 0.86, c + 1.42]]) lizenaPrizemi(F, a, b);
    oknoPrizemi(F, c - 2.25); oknoPrizemi(F, c + 2.25);
    K.dvere(F, [0, 0], [1000, 0], c, 1.3, GF[1] + 0.1, { h0: F0, barva: DVERE, ram: PISK_SV, ramS: 0.16 });
    blok(F, c - 0.2, c + 0.2, GF[1] + 0.15, GF[1] + 0.47, 0.1, PISK_SV);
    // termální okno: reliéfní cvikly, prosklený půlkruh, kamenné sloupky, archivolta na pilířcích
    const hs = H_KO1 + 1.1, r = 2.5;
    plocha(F, 0.8, L - 0.8, 8.9, H_FR - 0.05, RELIEF, 0.005);
    pulkruh(F, c, hs, r, SKLO, 0.02, [0.4, 1, 0, 0]);
    plocha(F, c - r, c + r, H_KO1 + 0.25, hs, PISK, 0.015);
    okno(F, c, 1.3, H_KO1 + 0.3, hs + 0.02, { ram: null, parapet: false, od: 0.02 });
    for (const u of [c - 0.75, c + 0.75]) blok(F, u - 0.1, u + 0.1, H_KO1 + 0.25, hs + Math.sqrt(r * r - (u - c) ** 2), 0.07, PISK_SV);
    archivolta(F, c, hs, r, r + 0.33, PISK_SV, 0.08);
    for (const u of [c - r - 0.33, c + r]) blok(F, u, u + 0.33, H_KO1, hs, 0.08, PISK_SV);
    blok(F, c - 0.22, c + 0.22, hs + r - 0.05, hs + r + 0.42, 0.12, PISK_SV);           // klenák
    // balkonek před středním oknem
    blok(F, c - 1.05, c + 1.05, H_KO1 - 0.2, H_KO1 + 0.05, 0.62, PISK_SV);
    for (const u of [c - 0.8, c + 0.8]) blok(F, u - 0.12, u + 0.12, H_KO1 - 0.65, H_KO1 - 0.2, 0.5, PISK_SV);
    K.balustrada(F, [c - 0.98, -0.52], [c + 0.98, -0.52], H_KO1 + 0.05, 0.72, PISK_SV, { krok: 0.24 });
    K.balustrada(F, [c - 0.98, -0.05], [c - 0.98, -0.52], H_KO1 + 0.05, 0.72, PISK_SV, { krok: 0.24 });
    K.balustrada(F, [c + 0.98, -0.52], [c + 0.98, -0.05], H_KO1 + 0.05, 0.72, PISK_SV, { krok: 0.24 });
  }
  // SV (bez fotek, odhad): tři osy oken v obou podlažích, nad středním oknem štítek
  {
    const e = R.rSV, F = e.F, L = e.L, c = L / 2;
    rizalit(e);
    for (const u of [c - 1.95, c, c + 1.95]) { oknoPrizemi(F, u, 1.1); oknoPatro(F, u, 1.05, u === c); }
  }
  // JV (zahradní průčelí, bez fotek): v patře balkonové dveře na terasu salonu a dvě okna
  {
    const e = R.rJV, F = e.F, L = e.L, c = L / 2;
    rizalit(e, false);
    K.dvere(F, [0, 0], [1000, 0], c, 1.2, P1[1] + 0.1, { h0: H_KO1 + 0.05, barva: SKLO, ram: PISK_SV, ramS: 0.17 });
    blok(F, c - 0.9, c + 0.9, P1[1] + 0.27, P1[1] + 0.42, 0.2, PISK_SV);
    K.stit(F, [c - 0.9, 0], [c + 0.9, 0], P1[1] + 0.42, 0.5, PISK_SV, 'troj', { tl: 0.2, od: 0, rimsa: false });
    for (const u of [c - 1.6, c + 1.6]) oknoPatro(F, u, 0.9, false);
  }

  // ---------- zahradní salon na JV (přízemí s nárožním polygonálním arkýřem, na střeše terasa) ----------
  {
    const GR = [[-7.3, 2.7], [-10.3, 2.7], [-10.3, 1.18], [-10.83, 0.81], [-11.29, -0.37], [-10.7, -1.55], [-10.19, -1.84], [-10.15, -3.3], [-7.3, -3.3]];
    const EG = GR.map((A, i) => hrana(A, GR[(i + 1) % GR.length]));
    for (let i = 0; i < EG.length - 1; i++) {
      const f = EG[i]; stena(f);
      if (f.L > 1.2) { okno(f.F, f.L / 2, Math.min(1.1, f.L - 0.45), F0 + 0.15, GF[1] + 0.1, { ramS: 0.13, parapet: false }); sklep(f.F, f.L / 2, 0.7); }
    }
    K.rimsa(G, GR, H_SO - 0.18, 0.22, 0.16, SOKL);
    K.rimsa(G, GR, H_KO, H_KO1 - H_KO - 0.15, 0.13, PISK_SV);
    K.rimsa(G, GR, H_KO1 - 0.15, 0.15, 0.24, PISK_SV);
    K.deska(G, GR, H_KO1, PISK_SV);
    const GI = K.odsad(GR, -0.12);
    for (let i = 0; i < GI.length - 1; i++) balustrada(GI[i], GI[i + 1], H_KO1, 0.8, 0.3);
    for (const i of [0, 1, 2, 4, 6, 7, 8]) sloupek(GI[i], H_KO1, 0.92);
  }
  // ---------- terasy u zahradního průčelí (laser ~3,0 a ~2,2 m) ----------
  const terasa = (P, h, hrany) => {
    K.hranol(G, P, D, h - 0.15, SOKL, { vicko: false });
    for (const i of hrany) { const f = hrana(P[i], P[(i + 1) % P.length]); K.pasy(f.F, [0, 0], [f.L, 0], D, h - 0.2, 0.55, SOKL_TM, { od: 0.01 }); }
    K.rimsa(G, P, h - 0.15, 0.15, 0.12, SOKL);
    K.deska(G, P, h, '#cfc5ad');
    const PI = K.odsad(P, -0.12);
    for (const i of hrany) { balustrada(PI[i], PI[(i + 1) % P.length], h, 0.85, 0.3); sloupek(PI[i], h); sloupek(PI[(i + 1) % P.length], h); }
  };
  terasa([[-6.8, 2.7], [-6.8, 8.25], [-9.96, 8.23], [-9.9, 2.7]], H_SO, [1, 2]);
  terasa([[-6.8, -9.1], [-6.8, -3.3], [-9.15, -3.27], [-8.8, -8.85]], 2.25, [2, 3]);

  // ---------- střecha: nízká valba nad jádrem (za atikou), nahoře plošina s prosklenou lucernou ----------
  {
    const s0 = -6.45, s1 = 10.3, t0 = -8.75, t1 = 7.9, h = H_RT + 0.25, v = 1.55, k = v / 0.3;     // sklon ~17° (fotka SZ: střecha jen ~1 m nad atikou)
    const A = [[s0, t0], [s1, t0], [s1, t1], [s0, t1]], T = [[s0 + k, t0 + k], [s1 - k, t0 + k], [s1 - k, t1 - k], [s0 + k, t1 - k]];
    const aw = [1, G.P(0, 0, h + v)[1], G.P(0, 0, h)[1], 0];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.quad('R', G, [...A[i], h], [...A[j], h], [...T[j], h + v], [...T[i], h + v], STRECHA, aw); }
    K.deska(G, T, h + v, STRECHA2, { buf: 'R' });
    const cs = (s0 + s1) / 2, ct = (t0 + t1) / 2, hl = 2.45;
    K.box(G, cs - hl, cs + hl, ct - hl, ct + hl, h + v, h + v + 0.22, '#6d7377');
    K.jehlan(G, cs, ct, (hl - 0.05) * Math.SQRT2, 0, h + v + 0.22, h + v + 1.0, 4, SKLO_L);
    // komín (z fotky SZ průčelí: vlevo za štítem)
    K.box(G, 3.7, 4.5, -4.6, -3.9, H_RT + 0.9, H_RT + 3.25, KOMIN, { top: K.sv(KOMIN, 0.7) });
    K.box(G, 3.6, 4.6, -4.7, -3.8, H_RT + 3.05, H_RT + 3.3, PISK_SV);
  }

  // ---------- vyhlídková věž na západním nároží (laser vršek ~17,2 m) ----------
  {
    const s0 = 4.9, s1 = 10.1, t0 = 2.5, t1 = 7.7, TP = [[s0, t0], [s1, t0], [s1, t1], [s0, t1]];
    const ET = TP.map((A, i) => hrana(A, TP[(i + 1) % 4]));
    const H0 = H_RT - 0.5, HV = H_AT + 2.65, HC = HV + 0.4;
    ET.forEach((f, i) => {
      const F = f.F, L = f.L, c = L / 2, vnejsi = i === 1 || i === 2;
      plocha(F, 0, L, H0, HV, vnejsi ? PISK : K.sv(PISK, 1.03));
      plocha(F, 0, L, HV, HC, PISK_SV);
      blok(F, 0, 0.45, H_AT, HV, 0.08, PISK_SV); blok(F, L - 0.45, L, H_AT, HV, 0.08, PISK_SV);   // nárožní pilastry
      // arkáda na všech stranách: střední otevřený oblouk, po stranách slepé oblouky; vnější strany s balustrádou
      blok(F, 0, L, H_AT, H_AT + 0.32, 0.1, PISK_SV);
      okno(F, c, 1.1, H_AT + 0.85, H_AT + 1.85, { oblouk: 'pul', sklo: TMAVA, ramS: 0.13, parapet: false, sviti: 0 });
      for (const u of [c - 1.5, c + 1.5]) okno(F, u, 0.82, H_AT + 0.75, H_AT + 1.8, { oblouk: 'pul', sklo: PISK_TM, ramS: 0.11, parapet: false, sviti: 0 });
      for (const u of [c - 0.83, c + 0.83]) blok(F, u - 0.1, u + 0.1, H_AT + 0.32, HV - 0.2, 0.05, PISK_SV);
      if (vnejsi) K.balustrada(F, [c - 0.62, -0.16], [c + 0.62, -0.16], H_AT + 0.32, 0.55, PISK_SV, { krok: 0.2, sokl: false });
    });
    K.rimsa(G, TP, HC, 0.35, 0.28, PISK_SV, { top: K.sv(PISK_SV, 1.04) });
    const cs = (s0 + s1) / 2, ct = (t0 + t1) / 2, hw = (s1 - s0) / 2;
    K.jehlan(G, cs, ct, (hw + 0.42) * Math.SQRT2, 0.35 * Math.SQRT2, HC + 0.35, HC + 1.1, 4, STRECHA_V, { vicko: STRECHA_V });   // nízký jehlan (ortofoto), vršek ~17 m
    // korouhev
    K.box(G, cs - 0.04, cs + 0.04, ct - 0.04, ct + 0.04, HC + 1.1, HC + 2.4, CAP);
    K.koule(G, cs, ct, HC + 1.3, 0.11, CAP);
    K.box(G, cs, cs + 0.55, ct - 0.02, ct + 0.02, HC + 1.9, HC + 2.2, CAP);
    K.box(G, cs - 0.3, cs + 0.3, ct - 0.02, ct + 0.02, HC + 1.65, HC + 1.71, CAP);
  }
}
