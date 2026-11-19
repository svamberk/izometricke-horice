// Pomník Mistra Jana Husa (Ladislav Šaloun, 1914) v Husově ulici v Hořicích, před budovou akademie (pískovec).
// Podle fotek z Commons (podklady-soukrome/pamatky/sousosi-mistra-jana-husa/fotky) a ortofota: sousoší stojí na
// stupňovitém soklu 8,4 × 11,8 m (delší strana sever–jih), lícem k západu, k dlážděnému předprostoru. Na soklu skála,
// která se zvedá od jižního pylonu k severu až pod postavu Husa v dlouhém plášti (nápis „Otevřel skálu…“ na čele
// skály), na nárožích k předprostoru dva kvádrové pylony s postavami: na severním zahalená žena, na jižním nahý muž.
// Výšky odhadem podle fotek: sokl 1 m, vrchol skály 2,8 m, Hus 3,5 m, celkem asi 6,3 m (laser v okolí bodu max. 4,3 m,
// štíhlou postavu nejspíš minul). Bod z Wikidat leží uprostřed vyvýšeného soklu na ortofotu, ponechán.
export default function (M, K) {
  const STUPEN = '#958b78', SOKL = '#9c917c', SKALA = '#a39379', PYLON = '#a0957e', SOCHA = '#a29479', HUS = '#9b8e76';
  const G = K.F;                                             // s = východ, t = sever (líc k −s, k západu)
  const z = K.vyskaF(G, 0, 0), D = z - 0.5;
  // stupňovitý sokl: dva stupně a hladký sokl s římsou
  K.box(G, -4.2, 4.2, -5.9, 5.9, D, z + 0.25, STUPEN);
  K.box(G, -3.85, 3.9, -5.55, 5.55, z + 0.25, z + 0.5, K.sv(STUPEN, 1.03));
  K.box(G, -3.5, 3.6, -5.2, 5.2, z + 0.5, z + 1.0, SOKL);
  K.box(G, -3.56, 3.66, -5.26, 5.26, z + 0.92, z + 1.02, K.sv(SOKL, 1.06));
  const H0 = z + 1.02;
  // skála: výšková plocha nad soklem, hřbet od jihu (nízko) k severu pod Husa, strmé čelo k západu, pozvolna k východu
  const lin = (x, P) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return P[P.length - 1][1]; };
  const hreben = [[-5.0, 0.15], [-4.0, 0.55], [-1.0, 1.3], [1.4, 2.0], [2.6, 1.6], [3.6, 0.9], [4.6, 0.35], [5.0, 0.15]];
  const pricne = [[-2.5, 0], [-2.1, 0.55], [-1.6, 0.95], [-1.2, 1], [0.9, 1], [2.2, 0.6], [3.3, 0.2]];
  const S0 = -2.5, S1 = 3.3, T0 = -5.0, T1 = 5.0, ns = 12, nt = 20;
  const vys = (s, t) => H0 + Math.max(0.03, lin(t, hreben) * lin(s, pricne) + (K.hash(s * 3.1, t * 2.7) - 0.5) * 0.12);
  const bod = (i, j) => { const s = S0 + (S1 - S0) * i / ns, t = T0 + (T1 - T0) * j / nt; return [s, t, vys(s, t)]; };
  for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) {
    const a = bod(i, j), b = bod(i + 1, j), c = bod(i + 1, j + 1), d = bod(i, j + 1);
    const col = K.sv(SKALA, 0.93 + 0.12 * K.hash(i * 1.7, j * 2.3));
    K.tri('X', G, a, b, c, col); K.tri('X', G, a, c, d, col);
  }
  // boky skály dolů na sokl (aby nikde nebyla mezera)
  for (let i = 0; i < ns; i++) for (const j of [0, nt]) { const a = bod(i, j), b = bod(i + 1, j); K.quad('X', G, [a[0], a[1], H0], [b[0], b[1], H0], b, a, K.sv(SKALA, 0.9)); }
  for (let j = 0; j < nt; j++) for (const i of [0, ns]) { const a = bod(i, j), b = bod(i, j + 1); K.quad('X', G, [a[0], a[1], H0], [b[0], b[1], H0], b, a, K.sv(SKALA, 0.9)); }
  // nápis na čele skály pod Husem
  K.quad('X', G, [-1.75, 0.2, H0 + 1.0], [-1.75, 2.4, H0 + 1.0], [-1.75, 2.4, H0 + 1.35], [-1.75, 0.2, H0 + 1.35], K.sv(SKALA, 0.86));
  // pylony na nárožích k předprostoru, na severním zahalená žena, na jižním nahý muž
  for (const sg of [1, -1]) {
    K.box(G, -3.3, -2.3, sg > 0 ? 2.5 : -4.9, sg > 0 ? 4.9 : -2.5, H0, H0 + 1.6, PYLON);
    K.box(G, -3.36, -2.24, sg > 0 ? 2.44 : -4.96, sg > 0 ? 4.96 : -2.44, H0 + 1.53, H0 + 1.65, K.sv(PYLON, 1.06));
    K.box(G, -3.32, -3.3, sg > 0 ? 3.0 : -4.4, sg > 0 ? 4.4 : -3.0, H0 + 0.8, H0 + 1.35, K.sv(PYLON, 0.94));   // nápisová deska
    const F2 = G.sub(-2.75, sg * 2.2, -Math.PI / 2);         // postava u pylonu, líc k západu
    K.jehlan(F2, 0, 0, 0.26, 0.18, H0, H0 + 0.9, 8, SOCHA, { buf: 'X', rot: Math.PI / 8 });
    K.box(F2, -0.18, 0.18, -0.1, 0.12, H0 + 0.86, H0 + 1.4, SOCHA);
    K.jehlan(F2, 0, 0.02, 0.1, 0.085, H0 + 1.4, H0 + 1.66, 6, SOCHA, { buf: 'X', vicko: true });
    K.box(F2, sg > 0 ? -0.5 : 0.18, sg > 0 ? -0.18 : 0.5, 0.0, 0.12, H0 + 1.3, H0 + 1.42, SOCHA);   // paže opřená o pylon
    if (sg > 0) K.box(F2, -0.3, 0.3, 0.05, 0.2, H0 + 0.1, H0 + 1.62, K.sv(SOCHA, 0.92));            // závoj přes hlavu a záda
  }
  // Hus: vysoká postava v dlouhém plášti na vrcholu skály
  const sH = 0.3, tH = 1.5, zH = vys(sH, tH) - 0.05, P = G.sub(sH, tH, -Math.PI / 2), k = 3.4 / 1.8;
  K.jehlan(P, 0, 0.08 * k, 0.34 * k, 0.2 * k, zH, zH + 1.0 * k, 8, HUS, { buf: 'X', rot: Math.PI / 8 });   // plášť rozložený po skále
  K.box(P, -0.19 * k, 0.19 * k, -0.11 * k, 0.13 * k, zH + 0.95 * k, zH + 1.44 * k, HUS);
  K.box(P, -0.24 * k, 0.24 * k, -0.1 * k, 0.14 * k, zH + 1.3 * k, zH + 1.47 * k, HUS);
  K.jehlan(P, 0, 0, 0.1 * k, 0.085 * k, zH + 1.47 * k, zH + 1.74 * k, 6, HUS, { buf: 'X', vicko: true });
  K.box(P, -0.12 * k, 0.24 * k, -0.2 * k, -0.06 * k, zH + 1.05 * k, zH + 1.3 * k, HUS);          // ruce složené na prsou pod pláštěm
}
