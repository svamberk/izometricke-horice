// Hřbitovní kostel sv. Gotharda v Hořicích (původně románský, barokně přestavěný; věž u jižní strany kněžiště).
// Podle fotek z Wikimedia Commons (fotky/kostel_gothard: jih 2018, západ 2018, sever 2011, JZ 2022), ortofota a laseru ČÚZK.
// Loď se sedlovou střechou (na západě štít, na východě strmá valba), užší a nižší kněžiště s valbou, mohutná hranolová
// věž u jižní strany (vlnitá římsa nad okny 2. patra, zvonové patro, zvonová báň, lucerna se sloupky, cibulka s křížem).
// Západní průčelí šedé (neopravené): středový rizalit se šikmými boky, portál, slepé okno a nika, obloukový pás,
// štít s volutami a nástavcem s oválným oknem. Jižní strana a věž žluté s lososovými římsami a šambránami (oprava 2018),
// sever a východ šedé (stav na fotkách 2011/2018). Terén klesá od východu k západu o ~2 m: sokl a vchody ho sledují.
export default function (M, K) {
  const RAD = Math.PI / 180, KF = 1 / Math.cos(Math.PI / 8);
  const ZED = '#dcbf66', LEM = '#c47059', SEDA = '#a9a499', SEDA2 = '#bdb8ac', SEDA3 = '#96918a', SOKL = '#948d82', KAMEN = '#a59f92';
  const STRECHA = [176, 94, 66], PLECH = '#874c47', SKLO = '#46505e', TMA = '#2f2b29', DREVO = '#54443a', ZLATO = K.C.zlato, OPLECH = '#7d7a76';
  // rámec v ose kostela: s na východ (ke kněžišti), t na sever; osa je o 3,5° otočená proti rámu z dat (podle zdí v půdorysu)
  const G = K.ramec(M.ram.x, M.ram.y, M.g, M.ram.a + 3.5 * RAD);
  const D = K.dno, SO = 0.6, EAVE = 7.6, HN = 13.2, HP = 11.2, HC = 14.5;
  const L = (A, B) => Math.hypot(B[0] - A[0], B[1] - A[1]);
  const bodNa = (A, B, u) => { const l = L(A, B); return [A[0] + (B[0] - A[0]) * u / l, A[1] + (B[1] - A[1]) * u / l]; };
  const g = (P) => K.vyskaF(G, P[0], P[1]);                                // terén pod bodem (relativně k M.g)
  // zeď A -> B od K.dno: sokl do výšky so nad terénem (sleduje svah po kusech ~4 m), nad ním omítka do h1
  const stena = (A, B, col, h1 = EAVE, so = SO) => {
    const n = Math.max(1, Math.ceil(L(A, B) / 4));
    for (let i = 0; i < n; i++) {
      const P0 = bodNa(A, B, L(A, B) * i / n), P1 = bodNa(A, B, L(A, B) * (i + 1) / n), z0 = g(P0) + so, z1 = g(P1) + so;
      K.quad('X', G, [...P0, D], [...P1, D], [...P1, z1], [...P0, z0], SOKL);
      K.quad('X', G, [...P0, z0], [...P1, z1], [...P1, h1], [...P0, h1], col);
    }
  };
  // vodorovný pás podél hrany A -> B (vnějšek vpravo): výška h..h+v, přesah p, prodloužení e na koncích (rohy)
  const pas = (A, B, h, v, p, col, e = p) => { const a = Math.atan2(B[1] - A[1], B[0] - A[0]); K.box(G.sub(A[0], A[1], a), -e, L(A, B) + e, -p, 0.02, h, h + v, col); };
  const rimsa = (A, B, col, e = 0.35) => { pas(A, B, EAVE - 0.55, 0.25, 0.15, col, e - 0.2); pas(A, B, EAVE - 0.3, 0.3, 0.35, col, e); };
  // lizény od soklu (podle terénu v místě) do h1
  const pil = (A, B, poz, col, w = 0.7, h1 = EAVE - 0.55, k = 0.12, so = SO) => {
    for (let u of poz) { if (u < 0) u += L(A, B); K.pilastry(G, A, B, [u], w, k, g(bodNa(A, B, u)) + so, h1, col); }
  };
  // okno se šambránou kopírující oblouk
  const okno = (A, B, u, w, h0, h1, o = {}) => {
    const rs = o.rs ?? 0.22, ob = o.ob ?? 'pul', od = o.od ?? 0;
    if (u < 0) u += L(A, B);
    if (rs > 0) K.okna(G, A, B, { pozice: [u], pocet: 1, sirka: w + 2 * rs, rady: [[h0 - rs, h1]], oblouk: ob, sklo: o.ram || LEM, ram: null, parapet: false, sviti: 0, od: od + 0.03 });
    K.okna(G, A, B, { pozice: [u], pocet: 1, sirka: w, rady: [[h0, h1]], oblouk: ob, sklo: o.sklo || SKLO, ram: null, parapet: false, sviti: o.sviti ?? 0.4, od: od + 0.07 });
  };
  const rot8 = (c, prof, col, buf = 'R') => K.rotace(G, c[0], c[1], 0, prof.map(([r, h]) => [r * KF, h]), 8, col, { rot: Math.PI / 8, buf });

  // ---------- loď (s −11,5 .. 4,47, t −4,25 .. 7,45) se západním rizalitem ----------
  const SW = [-11.5, -4.25], SWk = [-11.5, -3.0], Wj = [-12.6, -1.4], Ws = [-12.6, 4.6], NWk = [-11.5, 6.2], NW = [-11.5, 7.45];
  const NE = [4.47, 7.45], NEp = [4.47, 5.75], SEv = [3.35, -4.25];
  // jižní zeď (žlutá): dvě vysoká okna, u věže boční vchod, lizény, pás pod římsou
  stena(SW, SEv, ZED);
  pil(SW, SEv, [0.35, 8.5], ZED);
  okno(SW, SEv, 4.25, 1.3, 3.2, 5.75);
  okno(SW, SEv, 12.2, 1.3, 3.2, 5.75);
  { const z = g(bodNa(SW, SEv, 12.2)); K.dvere(G, SW, SEv, 12.2, 1.2, z + 2.2, { h0: z, oblouk: 'seg', barva: K.C.dvere, ram: LEM, ramS: 0.2 }); }
  pas(SW, SEv, 6.62, 0.14, 0.05, LEM, 0);
  rimsa(SW, SEv, LEM);
  // severní zeď (šedá): dvě okna s kamennými šambránami
  stena(NE, NW, SEDA);
  pil(NE, NW, [-0.35, 7.95], SEDA);
  okno(NE, NW, 3.77, 1.3, 3.2, 5.75, { ram: SEDA2 });
  okno(NE, NW, 11.72, 1.3, 3.2, 5.75, { ram: SEDA2 });
  pas(NE, NW, 6.62, 0.14, 0.05, SEDA2, 0);
  rimsa(NE, NW, SEDA2);
  stena(NEp, NE, SEDA); rimsa(NEp, NE, SEDA2);                        // kus východní zdi lodi nad kněžištěm
  // západní průčelí: nároží, šikmé boky, středový rizalit
  for (const [A, B] of [[NW, NWk], [NWk, Ws], [Ws, Wj], [Wj, SWk], [SWk, SW]]) stena(A, B, SEDA);
  pil(NW, NWk, [0.35], SEDA); pil(SWk, SW, [-0.35], SEDA);
  pil(Ws, Wj, [0.35, -0.35], SEDA, 0.7, EAVE - 0.55, 0.15);
  for (const [A, B] of [[NW, NWk], [NWk, Ws], [Ws, [-12.6, 3.7]], [[-12.6, -0.5], Wj], [Wj, SWk], [SWk, SW]]) rimsa(A, B, SEDA2, 0.25);
  K.deska(G, [[-11.5, -3.0], [-11.5, -1.4], [-12.6, -1.4]], EAVE + 0.02, OPLECH);   // stříšky šikmých boků
  K.deska(G, [[-12.6, 4.6], [-11.5, 4.6], [-11.5, 6.2]], EAVE + 0.02, OPLECH);
  K.deska(G, [[-12.6, -1.4], [-11.5, -1.4], [-11.5, 4.6], [-12.6, 4.6]], EAVE + 0.01, SEDA2);
  // rizalit: portál (u terénu, ten je tu o ~0,9 m níž než střed), slepé okno, nika, obloukový pás
  const WA = Ws, WB = Wj, uc = 3.0, gW = g([-12.6, 1.6]);             // A sever -> B jih (ven na západ), střed rizalitu
  K.dvere(G, WA, WB, uc, 1.4, gW + 2.45, { h0: gW, oblouk: 'pul', barva: '#4b3b2f', ram: SEDA2, ramS: 0.3 });
  okno(WA, WB, uc, 1.3, 3.6, 5.3, { ram: SEDA2, sklo: SEDA3, rs: 0.2, sviti: 0 });
  okno(WA, WB, uc, 0.85, 6.45, 7.6, { ram: SEDA2, sklo: SEDA3, rs: 0.16, sviti: 0 });
  const oblPas = Array.from({ length: 17 }, (_, i) => { const u = 0.6 + 4.8 * i / 16, x = Math.abs(u - uc) / 2.4; return [u, EAVE - 0.1 + 2.6 * Math.cos(Math.PI / 2 * x) ** 2]; });
  K.lem(G, WA, WB, oblPas, SEDA2, 0.22, 0.3, -0.05);
  // štít: křídla s volutami, nástavec s oválným oknem, segmentová stříška, křížek
  const pulka = [[2.25, EAVE], [2.25, 8.3], [2.05, 8.7], [1.85, 9.2], [1.7, 9.75], [1.6, 10.2], [1.5, 10.5], [1.5, 13.35], [1.64, 13.35], [1.64, 13.55], [1.42, 13.85], [1.0, 14.15], [0.5, 14.35], [0, 14.42]];
  const stit = [...pulka.map(([x, h]) => [uc - x, h]), ...pulka.slice(0, -1).reverse().map(([x, h]) => [uc + x, h])];
  K.profil(G, WA, WB, stit, 1.25, SEDA, { od: -1.2 });
  K.lem(G, WA, WB, pulka.slice(8).map(([x, h]) => [uc - x, h]).concat(pulka.slice(8, -1).reverse().map(([x, h]) => [uc + x, h])), OPLECH, 0.12, 1.3, -1.22);
  K.box(G, -12.85, -11.35, -0.12, 3.32, 11.65, 11.95, SEDA2);         // římsa nástavce
  for (const t0 of [3.85, -1.4]) { K.box(G, -12.75, -11.95, t0, t0 + 0.75, EAVE, 8.75, SEDA); K.box(G, -12.85, -11.85, t0 - 0.1, t0 + 0.85, 8.75, 8.95, SEDA2); }   // podstavce na nárožích rizalitu
  const kruh = (u0, h0, rx, ry, n = 12) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [u0 + rx * Math.cos(a), h0 + ry * Math.sin(a)]; });
  for (const sg of [-1, 1]) K.profil(G, WA, WB, kruh(uc + sg * 1.78, 10.3, 0.38, 0.38, 8), 1.0, SEDA2, { od: -0.8 });   // voluty
  K.profil(G, WA, WB, kruh(uc, 12.65, 0.7, 0.88, 16), 0.08, SEDA2, { od: 0 });     // oválné okno (slepé)
  K.profil(G, WA, WB, kruh(uc, 12.65, 0.5, 0.68, 16), 0.04, SEDA3, { od: 0.08 });
  K.kriz(G, -12.0, 1.6, 14.4, 1.3, TMA);
  K.box(G, -14.05, -12.6, 0.2, 3.0, D, gW + 0.15, KAMEN);              // nízký práh před portálem (výstupek půdorysu z dat)

  // ---------- kněžiště (s 4,47 .. 14,2, t −2,5 .. 5,75) ----------
  const PSv = [9.85, -2.5], PSE = [14.2, -2.5], PNE = [14.2, 5.75], PNW = [4.47, 5.75];
  stena(PSv, PSE, ZED); pil(PSv, PSE, [-0.35], ZED);
  okno(PSv, PSE, 2.15, 1.5, 3.1, 5.6);
  pas(PSv, PSE, 6.62, 0.14, 0.05, LEM, 0); rimsa(PSv, PSE, LEM);
  stena(PSE, PNE, SEDA); pil(PSE, PNE, [0.35, -0.35], SEDA);
  pas(PSE, PNE, 6.62, 0.14, 0.05, SEDA2, 0); rimsa(PSE, PNE, SEDA2);
  stena(PNE, PNW, SEDA); pil(PNE, PNW, [0.35], SEDA);
  okno(PNE, PNW, 3.6, 1.3, 3.4, 5.75, { ram: SEDA2 });
  okno(PNE, PNW, 7.6, 1.3, 3.4, 5.75, { ram: SEDA2 });
  pas(PNE, PNW, 6.62, 0.14, 0.05, SEDA2, 0); rimsa(PNE, PNW, SEDA2);

  // ---------- střechy ----------
  K.sedlo(G, -11.5, 4.47, -4.25, 7.45, EAVE, HN - EAVE, STRECHA, { valba: [0, 3.5], presah: 0.45, stit: SEDA });
  K.sedlo(G, 2.0, 14.2, -2.5, 5.75, EAVE, HP - EAVE, STRECHA, { valba: [0, true], presah: 0.45, stit: false });
  // střešní okna na jižních plochách (foto od jihu): rovina lodi h = 7,17 + (t + 4,7)·0,957, kněžiště h = 7,21 + (t + 2,95)·0,872
  const naLodi = (t) => 7.17 + (t + 4.7) * 0.957 + 0.05, naKnez = (t) => 7.21 + (t + 2.95) * 0.872 + 0.05;
  K.quad('X', G, [0.35, -2.3, naLodi(-2.3)], [0.95, -2.3, naLodi(-2.3)], [0.95, -1.55, naLodi(-1.55)], [0.35, -1.55, naLodi(-1.55)], SKLO, [0.25, 1, 1, 0]);
  K.quad('X', G, [11.2, -1.2, naKnez(-1.2)], [11.85, -1.2, naKnez(-1.2)], [11.85, -0.3, naKnez(-0.3)], [11.2, -0.3, naKnez(-0.3)], SKLO, [0.25, 1, 1, 0]);

  // ---------- věž (6,5 × 6,5 m, u jižní strany na styku lodi a kněžiště) ----------
  const TC = [6.6, -4.25], T1 = [3.35, -7.5], T2 = [9.85, -7.5], T3 = [9.85, -1.0], T4 = [3.35, -1.0];
  const strany = [[T1, T2], [T2, T3], [T3, T4], [T4, T1]];                 // J, V, S, Z
  for (const [A, B] of strany) {
    stena(A, B, ZED, 13.7, 0.7);
    pil(A, B, [0.3, -0.3], ZED, 0.6, 13.15, 0.1, 0.7);                      // nárožní lizény
    pas(A, B, 13.15, 0.15, 0.06, LEM, 0.06);                                // vlys
    pas(A, B, 13.65, 0.3, 0.2, LEM, 0.2);
    pas(A, B, 13.95, 0.55, 0.45, LEM, 0.45);                                // hlavní římsa
  }
  // jih: okno přízemí s kamenným ostěním, dvě okna 2. patra pod vlnitou římsou, dvě okna zvonového patra
  okno(T1, T2, 1.55, 1.0, 1.7, 3.2, { ram: KAMEN, rs: 0.18 });
  for (const u of [1.55, 4.95]) { okno(T1, T2, u, 1.1, 5.0, 6.4); okno(T1, T2, u, 1.15, 9.6, 11.9, { sklo: DREVO, sviti: 0 }); }
  const vlna = [[0, 7.45]];
  for (const c of [1.55, 4.95]) for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8); vlna.push([c + 0.95 * Math.cos(a), 7.45 + 0.7 * Math.sin(a)]); }
  vlna.push([6.5, 7.45]);
  K.lem(G, T1, T2, vlna, LEM, 0.22, 0.25, -0.03);
  // ostatní strany: jedno okno zvonového patra uprostřed, rovný pás římsy
  for (const [A, B] of strany.slice(1)) { okno(A, B, 3.25, 1.15, 9.6, 11.9, { sklo: DREVO, sviti: 0 }); pas(A, B, 7.45, 0.22, 0.22, LEM); }

  // zvonová báň (čtyřboká: prohnutá obruba, vypouklé rameno, krk), lucerna se sloupky, cibulka, makovice, kříž (vršek ~25,6 m)
  const zvon = [[3.75, 0], [3.25, 0.1], [2.8, 0.28], [2.45, 0.55], [2.22, 0.88], [2.15, 1.2], [2.22, 1.5], [2.3, 1.75], [2.25, 2.0], [2.05, 2.25], [1.7, 2.48], [1.3, 2.64], [0.95, 2.78]];
  K.rotace(G, TC[0], TC[1], HC, zvon.map(([a, h]) => [a * Math.SQRT2, h]), 4, PLECH, { rot: Math.PI / 4, buf: 'R' });
  const H1 = HC + 2.8;
  rot8(TC, [[1.15, H1], [1.15, H1 + 0.75]], PLECH, 'X');                   // podstavec lucerny
  rot8(TC, [[1.27, H1 + 0.75], [1.27, H1 + 0.95]], PLECH, 'X');
  rot8(TC, [[0.62, H1 + 0.95], [0.62, H1 + 2.2]], TMA, 'X');                // tmavé nitro lucerny
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4, r = 1.0 * KF; K.box(G.sub(TC[0] + r * Math.cos(a), TC[1] + r * Math.sin(a), a), -0.1, 0.1, -0.1, 0.1, H1 + 0.95, H1 + 2.2, PLECH); }
  rot8(TC, [[1.08, H1 + 2.0], [1.08, H1 + 2.25]], PLECH, 'X');
  rot8(TC, [[1.05, H1 + 2.25], [1.38, H1 + 2.5], [1.38, H1 + 2.7]], PLECH, 'X');   // římsa lucerny
  rot8(TC, [[1.3, H1 + 2.7], [1.0, H1 + 2.85], [0.78, H1 + 3.05], [0.72, H1 + 3.2]], PLECH);
  const HO = H1 + 3.2;
  rot8(TC, [[0.72, 0], [0.88, 0.2], [0.97, 0.5], [0.92, 0.85], [0.72, 1.2], [0.42, 1.5], [0.22, 1.8], [0.12, 2.1], [0.05, 3.2]].map(([r, h]) => [r, HO + h]), PLECH);
  K.koule(G, TC[0], TC[1], HO + 3.2, 0.16, ZLATO);
  K.kriz(G, TC[0], TC[1], HO + 3.5, 1.6, ZLATO);
}
