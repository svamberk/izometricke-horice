// Kostel Narození Panny Marie v Hořicích (K. I. Dientzenhofer, 1741–1748, báň 1748).
// Podle fotek z Wikimedia Commons (podklady-soukrome/…/fotky, fotky/kostel_np_marie), ortofota a laseru ČÚZK.
// Křížový půdorys: západní průčelí se zaoblenými nárožími a atikovým štítem s Madonou, loď, příčná loď s valbami,
// presbytář zakončený půlkruhovou apsidou se sanktusníkem, nízké sakristie po stranách apsidy, hranolová věž
// vestavěná do severní strany lodi (tři patra, zvonové patro s arkádami, hodiny ve štítcích, osmiboká báň s lucernou).
export default function (M, K) {
  const ZED = '#e4c690', BILA = '#efeadf', SOKL = '#b4aa98', STRECHA = [162, 100, 79], BAN = '#596067', PLECH = '#7b8085';
  const SKLO = '#46505e', TMA = '#34312e', ZLATO = K.C.zlato, KAMEN = '#8c877c', PISKOVEC = '#c2b391';
  // rámec v ose kostela: s na východ (ke kněžišti), t na sever, osa lodi t = 0 (osa je jen 2,5° od východu, rám z dat 13°)
  const G = K.ramec(M.ram.x + 0.403, M.ram.y + 0.20, M.g, -0.0436);
  const D = K.dno, ZDI = 16.9, HREBEN = 23.0, ARCH = 14.3, PR = 0.6;
  const RAD = Math.PI / 180, KF = 1 / Math.cos(Math.PI / 8);            // KF: poloměr ke stěně osmiúhelníku -> k vrcholu
  const L = (A, B) => Math.hypot(B[0] - A[0], B[1] - A[1]);
  const pil = (A, B, poz, w = 1.2, h0 = 0.6, h1 = ARCH, k = 0.16) => K.pilastry(G, A, B, poz.map((u) => (u < 0 ? L(A, B) + u : u)), w, k, h0, h1, BILA);
  // okno s bílou šambránou kopírující oblouk (barokní „housle“ zjednodušené na půlkruh)
  const okno = (A, B, u, w, h0, h1, o = {}) => {
    const rs = o.rs ?? 0.32, ob = o.ob ?? 'pul', od = o.od ?? 0;
    if (u < 0) u += L(A, B);
    if (rs > 0) K.okna(G, A, B, { pozice: [u], pocet: 1, sirka: w + 2 * rs, rady: [[h0 - rs, h1]], oblouk: ob, sklo: o.ram || BILA, ram: null, parapet: false, sviti: 0, od: od + 0.03 });
    K.okna(G, A, B, { pozice: [u], pocet: 1, sirka: w, rady: [[h0, h1]], oblouk: ob, sklo: o.sklo || SKLO, ram: null, parapet: false, sviti: o.sviti ?? 0.5, od: od + 0.07 });
  };
  const dvere = (A, B, u, w, v, ob = 'seg') => K.dvere(G, A, B, u < 0 ? L(A, B) + u : u, w, v, { oblouk: ob, barva: K.C.dvere, ram: PISKOVEC, ramS: 0.3 });
  const bod = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  const oblouk = (c, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * RAD; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
  const osm = (c, r) => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [c[0] + r * KF * Math.cos(a), c[1] + r * KF * Math.sin(a)]; });
  const rot = (c, prof, col, buf = 'R') => K.rotace(G, c[0], c[1], 0, prof.map(([r, h]) => [r * KF, h]), 8, col, { rot: Math.PI / 8, buf });

  // ---------- půdorys (podle obrysu z dat v rámci G) ----------
  const AC = [14.4, 0], AR = 6.2;                                     // apsida: střed a poloměr
  const apsida = oblouk(AC, AR, -90, 90, 24);                         // vrcholy po 7,5° (lizény a okna na násobcích 15°)
  const P = [
    ...oblouk([-19.0, -4.9], 1.4, 180, 270, 3),                        // JZ zaoblené nároží průčelí
    [-14.06, -6.3], [-14.06, -8.05], [-7.3, -8.05], [-7.3, -12.3], [-6.5, -13.1], [3.17, -13.1], [3.97, -12.3], [3.97, -7.95],
    [10.5, -7.95], [10.5, -6.2], ...apsida, [10.5, 6.2], [10.5, 7.95], [3.97, 7.95], [3.97, 12.3], [3.17, 13.1], [-6.5, 13.1],
    [-7.3, 12.3], [-7.3, 8.05], [-14.06, 8.05], [-14.06, 6.3],
    ...oblouk([-19.0, 4.9], 1.4, 90, 180, 3),                          // SZ nároží
  ];
  K.hranol(G, P, D, 0.6, SOKL, { vicko: false });
  K.hranol(G, P, 0.6, ZDI, ZED, { vicko: false });
  K.rimsa(G, P, ARCH, 0.35, 0.18, BILA);                               // architráv nad hlavicemi lizén
  K.rimsa(G, P, 15.8, 0.65, 0.65, BILA);                               // hlavní římsa (16,5 m)

  // ---------- fasády: lizény (pilastry) a okna ----------
  // západní průčelí: zdvojené pilastry, portál, velké okno, nad římsou atika s nikou (Madona) a trojúhelníkovým štítem
  const ZA = [-20.4, 4.9], ZB = [-20.4, -4.9];
  pil(ZA, ZB, [0.6, 1.95, 7.85, 9.2], 1.0, 0.6, ARCH, 0.22);
  okno(ZA, ZB, 4.9, 2.2, 7.2, 12.0, { rs: 0.4 });
  dvere(ZA, ZB, 4.9, 2.2, 4.0, 'pul');
  const atika = [[0, 16.45], [0.45, 17.6], [0.85, 18.6], [1.15, 19.6], [1.3, 20.5], [1.3, 23.7], [8.5, 23.7], [8.5, 20.5], [8.65, 19.6], [8.95, 18.6], [9.35, 17.6], [9.8, 16.45]];
  K.profil(G, ZA, ZB, atika, 2.6, ZED, { od: -2.5, bok: K.sv(ZED, 0.95) });            // atika: okrová hmota se zaoblenými boky
  K.profil(G, ZA, ZB, [[1.0, 23.95], [4.9, 25.9], [8.8, 23.95]], 0.9, BILA, { od: -0.75 });       // štít
  K.lem(G, ZA, ZB, [[0.9, 23.65], [8.9, 23.65]], BILA, 0.3, 0.55, 0.0);
  K.lem(G, ZA, ZB, [[0.85, 24.05], [4.9, 25.85], [8.95, 24.05]], BILA, 0.22, 0.5, 0.05);
  K.lem(G, ZA, ZB, atika.slice(0, 6), BILA, 0.2, 0.35, 0.0);          // lemy zaoblených boků
  K.lem(G, ZA, ZB, atika.slice(6).reverse(), BILA, 0.2, 0.35, 0.0);
  for (const [u0, u1] of [[1.3, 2.05], [3.25, 6.55], [7.75, 8.5]]) K.quad('X', G, [-20.52, 4.9 - u0, 16.45], [-20.52, 4.9 - u1, 16.45], [-20.52, 4.9 - u1, 23.65], [-20.52, 4.9 - u0, 23.65], BILA);   // pilastry a rám niky
  K.okna(G, ZA, ZB, { pozice: [4.9], pocet: 1, sirka: 2.5, rady: [[17.2, 21.9]], oblouk: 'pul', sklo: '#d6cfbf', ram: null, parapet: false, sviti: 0, od: 0.15 });   // nika
  K.socha(G, -20.75, 0, 17.3, 5.0, KAMEN);                              // Madona (V. Suchomel, 1926)
  K.box(G, -20.6, -19.8, -0.45, 0.45, 25.4, 26.3, BILA);               // podstavec hvězdy
  K.box(G, -20.25, -20.15, -0.06, 0.06, 26.3, 28.1, ZLATO);
  K.tram(G, [-20.2, -0.75, 26.55], [-20.2, 0.75, 27.85], 0.12, 0.12, ZLATO);
  K.tram(G, [-20.2, 0.75, 26.55], [-20.2, -0.75, 27.85], 0.12, 0.12, ZLATO);
  K.tram(G, [-20.2, -0.9, 27.2], [-20.2, 0.9, 27.2], 0.12, 0.12, ZLATO);

  // boky západní části (okno, pod ním vchod)
  for (const [A, B] of [[[-19.0, -6.3], [-14.06, -6.3]], [[-14.06, 6.3], [-19.0, 6.3]]]) {
    const u = Math.abs(-16.85 - A[0]);
    pil(A, B, A[0] < -15 ? [0.5, -0.5] : [-0.5], 1.0);
    okno(A, B, u, 1.6, 6.4, 11.6);
    dvere(A, B, u, 1.4, 2.9);
  }
  pil([-14.06, -6.3], [-14.06, -8.05], [0.875], 1.75);                 // ustupující hrana u lodi
  // loď (jih; sever zakrývá věž)
  pil([-14.06, -8.05], [-7.3, -8.05], [0.6, -0.6]);
  okno([-14.06, -8.05], [-7.3, -8.05], 3.38, 1.9, 5.8, 11.8);
  // příčná loď (ramena se zkosenými nárožími)
  for (const sg of [-1, 1]) {
    const q = (s, t) => [s, sg * t], par = (A, B) => (sg < 0 ? [A, B] : [B, A]);   // sever: hrany v opačném pořadí
    const [zA, zB] = par(q(-7.3, 8.05), q(-7.3, 12.3));                 // západní stěna ramene (jen jih, sever je ve věži)
    if (sg < 0) { pil(zA, zB, [-0.55]); okno(zA, zB, 2.0, 1.4, 6.2, 11.6); }
    const [kA, kB] = par(q(-7.3, 12.3), q(-6.5, 13.1));
    if (sg < 0) pil(kA, kB, [L(kA, kB) / 2], L(kA, kB));
    const [cA, cB] = par(q(-6.5, 13.1), q(3.17, 13.1));                 // čelo ramene
    pil(cA, cB, sg < 0 ? [0.6, 2.9, 6.77, -0.6] : [0.6, 2.9, 6.77, 8.8]);
    okno(cA, cB, 4.835, 2.2, 6.0, 12.0, { rs: 0.4 });
    dvere(cA, cB, 4.835, 1.6, 3.3);
    const [vA, vB] = par(q(3.17, 13.1), q(3.97, 12.3));
    pil(vA, vB, [L(vA, vB) / 2], L(vA, vB));
    const [eA, eB] = par(q(3.97, 12.3), q(3.97, 7.95));                  // východní stěna ramene
    pil(eA, eB, sg < 0 ? [0.55] : [-0.55]);
    okno(eA, eB, 2.175, 1.4, 6.2, 11.6);
    // presbytář (2 okna), ustupující hrana, rovná část apsidy
    const [pA, pB] = par(q(3.97, 7.95), q(10.5, 7.95));
    pil(pA, pB, [0.5, 3.27, -0.5]);
    okno(pA, pB, 1.9, 1.3, 6.9, 11.6); okno(pA, pB, 4.63, 1.3, 6.9, 11.6);
    const [sA, sB] = par(q(10.5, 7.95), q(10.5, 6.2));
    pil(sA, sB, [L(sA, sB) / 2], L(sA, sB));
    const [aA, aB] = par(q(10.5, 6.2), q(14.4, 6.2));
    pil(aA, aB, sg < 0 ? [-0.45] : [0.45], 0.9);
    okno(aA, aB, 1.95, 1.3, 7.4, 11.6);
  }
  // apsida: lizény, velká okna v šikmých polích, okna u sakristií, uprostřed slepé pole
  for (const th of [-60, -15, 15, 60]) { const [ps, pt] = bod(AC, AR, th); K.box(G.sub(ps, pt, th * RAD), -0.15, 0.16, -0.6, 0.6, 0.6, ARCH, BILA); }
  for (const sg of [-1, 1]) {
    const [A, B] = sg < 0 ? [bod(AC, AR, -45), bod(AC, AR, -30)] : [bod(AC, AR, 30), bod(AC, AR, 45)];
    okno(A, B, L(A, B) / 2, 1.5, 6.0, 11.6, { rs: 0.35, od: AR * (1 - Math.cos(7.5 * RAD)) });
    const [C, E] = sg < 0 ? [bod(AC, AR, -90), bod(AC, AR, -60)] : [bod(AC, AR, 60), bod(AC, AR, 90)];
    okno(C, E, L(C, E) / 2, 1.3, 7.4, 11.6, { od: AR * (1 - Math.cos(15 * RAD)) });
  }
  { const [A, B] = [bod(AC, AR, -15), bod(AC, AR, 15)];
    K.okna(G, A, B, { pocet: 1, sirka: 1.9, rady: [[2.2, 11.4]], oblouk: 'pul', sklo: BILA, ram: null, parapet: false, sviti: 0, od: AR * (1 - Math.cos(15 * RAD)) + 0.03 }); }

  // ---------- sakristie po stranách apsidy (nízké, plechová valba) ----------
  for (const sg of [-1, 1]) {
    const t0 = sg < 0 ? -10.45 : 6.0, t1 = sg < 0 ? -6.0 : 10.45, tv = sg < 0 ? t0 : t1;
    K.box(G, 8.2, 16.25, t0, t1, D, 0.5, SOKL); K.box(G, 8.2, 16.25, t0, t1, 0.5, 4.3, ZED);
    const PS = [[8.2, t0], [16.25, t0], [16.25, t1], [8.2, t1]];
    K.rimsa(G, PS, 3.95, 0.35, 0.25, BILA);
    const [oA, oB] = sg < 0 ? [[8.2, tv], [16.25, tv]] : [[16.25, tv], [8.2, tv]];
    pil(oA, oB, [0.4, -0.4], 0.8, 0.5, 3.95, 0.1);
    for (const u of [2.6, 5.45]) okno(oA, oB, u, 0.9, 1.7, 3.1, { ob: 'seg', rs: 0.18, sviti: 0.2 });
    const [eA, eB] = sg < 0 ? [[16.25, t0], [16.25, -6.0]] : [[16.25, 6.0], [16.25, t1]];
    okno(eA, eB, sg < 0 ? 1.9 : L(eA, eB) - 1.9, 0.9, 1.7, 3.1, { ob: 'seg', rs: 0.18, sviti: 0.2 });
    K.sedlo(G, 8.2, 16.25, t0, t1, 4.3, 1.9, PLECH, { valba: true, presah: 0.3, tasky: false });
  }

  // ---------- střechy: kříž hřebenů ve 23 m, valby ramen, kužel apsidy ----------
  const V = HREBEN - ZDI;
  K.sedlo(G, -14.06, 10.5, -8.0, 8.0, ZDI, V, STRECHA, { valba: [0, 6.5], presah: PR, stit: ZED });              // loď + presbytář (valba k apsidě jako na ortofotu)
  K.sedlo(G, -7.3, 3.97, -13.1, 13.1, ZDI, V, STRECHA, { osa: 't', valba: true, presah: PR });                 // příčná loď
  K.sedlo(G, -19.6, -14.06, -6.3, 6.3, ZDI, V * 6.3 / 8, STRECHA, { valba: [3.2, 0], presah: PR, stit: false });   // užší západní část za atikou (nižší hřeben)
  {                                                                     // apsida: užší sedlo do valby presbytáře + půlkužel
    const s0 = 4.0, R0 = AR + PR, hE = ZDI - PR * V / AR, aw = [1, G.P(0, 0, HREBEN)[1], G.P(0, 0, hE)[1], 0];
    K.quad('R', G, [s0, -R0, hE], [AC[0], -R0, hE], [AC[0], 0, HREBEN], [s0, 0, HREBEN], STRECHA, aw);
    K.quad('R', G, [AC[0], R0, hE], [s0, R0, hE], [s0, 0, HREBEN], [AC[0], 0, HREBEN], STRECHA, aw);
    const kr = oblouk(AC, R0, -90, 90, 24);
    for (let i = 0; i < 24; i++) K.tri('R', G, [...kr[i], hE], [...kr[i + 1], hE], [AC[0], 0, HREBEN], STRECHA, aw);
  }
  // sanktusník nad apsidou
  K.box(G, AC[0] - 0.9, AC[0] + 0.9, -0.9, 0.9, 21.4, 24.0, BAN);
  K.jehlan(G, AC[0], 0, 0.95 * KF, 0.95 * KF, 24.0, 26.0, 8, BAN, { rot: Math.PI / 8, buf: 'X' });
  { const O = osm(AC, 0.95); for (let i = 0; i < 8; i++) K.okna(G, O[i], O[(i + 1) % 8], { pocet: 1, sirka: 0.42, rady: [[24.35, 25.4]], oblouk: 'pul', sklo: TMA, ram: null, parapet: false, sviti: 0, od: 0.03 }); }
  rot(AC, [[1.15, 26.0], [1.15, 26.3]], BAN, 'X');
  rot(AC, [[1.0, 26.3], [0.85, 26.9], [0.55, 27.6], [0.28, 28.3], [0.1, 28.8], [0.05, 29.8]], BAN);
  K.koule(G, AC[0], 0, 29.8, 0.22, ZLATO);
  K.kriz(G, AC[0], 0, 30.24, 1.1, ZLATO);

  // ---------- věž ----------
  const ctverec = (s0, s1, t0, t1) => [[s0, t0], [s1, t0], [s1, t1], [s0, t1]];
  const hrany4 = (Q) => Q.map((A, i) => [A, Q[(i + 1) % 4]]);
  const V1 = ctverec(-14.72, -6.25, 6.25, 14.87), V2 = ctverec(-14.47, -6.5, 6.5, 14.62), VC = [-10.485, 10.56];
  K.hranol(G, V1, D, 0.6, SOKL, { vicko: false });
  K.hranol(G, V1, 0.6, 16.8, ZED, { vicko: false });
  for (const [A, B] of hrany4(V1)) pil(A, B, [0.7, -0.7], 1.4, 0.6, 15.3, 0.2);
  K.rimsa(G, V1, 15.3, 0.5, 0.15, BILA);
  K.rimsa(G, V1, 16.0, 0.8, 0.5, BILA);
  { const [A, B] = hrany4(V1)[2]; okno(A, B, L(A, B) / 2, 1.1, 6.0, 7.7, { rs: 0.25 }); dvere(A, B, L(A, B) / 2, 1.5, 3.0); }   // sever
  { const [A, B] = hrany4(V1)[3]; okno(A, B, 4.3, 1.1, 6.0, 7.7, { rs: 0.25 }); }                                             // západ
  // 2. patro s oknem, zvonové patro se dvěma arkádami na každé straně
  K.hranol(G, V2, 16.8, 30.4, ZED, { vicko: false });
  for (const [A, B] of hrany4(V2)) {
    const l = L(A, B);
    pil(A, B, [0.55, -0.55], 1.1, 16.8, 24.45, 0.15);
    okno(A, B, l / 2, 1.5, 19.3, 22.3, { rs: 0.28, sklo: TMA, sviti: 0 });
    pil(A, B, [0.5, -0.5], 1.0, 25.1, 29.95, 0.15);
    for (const du of [-1.35, 1.35]) {
      okno(A, B, l / 2 + du, 1.7, 26.1, 28.3, { rs: 0.24, sklo: TMA, sviti: 0 });
      K.okna(G, A, B, { pozice: [l / 2 + du], pocet: 1, sirka: 1.7, rady: [[26.1, 26.75]], sklo: BILA, ram: null, parapet: false, sviti: 0, od: 0.1 });   // poprsnice arkády
    }
  }
  K.rimsa(G, V2, 24.45, 0.65, 0.35, BILA);
  K.rimsa(G, V2, 29.95, 0.35, 0.15, BILA);
  K.rimsa(G, V2, 30.3, 0.8, 0.5, BILA);
  K.deska(G, V2, 31.1, BAN);
  // hodiny ve štítcích nad římsou na všech čtyřech stranách
  for (const [A, B] of hrany4(V2)) {
    const l = L(A, B), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], at = (u) => [A[0] + d[0] * u, A[1] + d[1] * u];
    K.stit(G, at(l / 2 - 1.6), at(l / 2 + 1.6), 31.1, 1.7, BILA, 'pul', { tl: 0.45, od: 0.05 });
    K.hodiny(G, A, B, l / 2, 31.3, 0.95, { od: 0.58 });
  }
  // osmiboká cibulová báň s lucernou (podle fotek: báň skoro na šířku věže, lucerna s arkádami, makovice, kříž do 51,5 m)
  rot(VC, [[3.5, 31.1], [3.95, 31.8], [4.05, 32.7], [3.85, 33.9], [3.25, 35.2], [2.4, 36.4], [1.8, 37.3], [1.55, 38.1]], BAN);
  rot(VC, [[1.75, 38.1], [1.75, 38.9]], BAN, 'X');
  K.jehlan(G, VC[0], VC[1], 1.5 * KF, 1.5 * KF, 38.9, 42.4, 8, BAN, { rot: Math.PI / 8, buf: 'X' });
  { const O = osm(VC, 1.5); for (let i = 0; i < 8; i++) K.okna(G, O[i], O[(i + 1) % 8], { pocet: 1, sirka: 0.7, rady: [[39.3, 41.3]], oblouk: 'pul', sklo: TMA, ram: null, parapet: false, sviti: 0, od: 0.03 }); }
  rot(VC, [[1.9, 42.4], [1.9, 42.75]], BAN, 'X');
  rot(VC, [[1.6, 42.75], [1.35, 43.4], [1.0, 44.1], [0.6, 44.8], [0.3, 45.5], [0.14, 46.0], [0.06, 48.3]], BAN);
  K.koule(G, VC[0], VC[1], 48.3, 0.45, ZLATO);
  K.kriz(G, VC[0], VC[1], 49.2, 2.3, ZLATO);
}
