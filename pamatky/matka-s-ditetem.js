// Sousoší Matka s dítětem před mateřskou školou (Husův dětský dům, Jablonského 1108) v Hořicích (pískovec).
// Podle fotek z Commons (podklady-soukrome/pamatky/matka-s-ditetem/fotky): nízký kamenný kvádr u schodů na předprostor
// školy, na něm deska a sedící žena v šátku, která na klíně drží dítě zvednuté k tváři. Výška celku asi 1,9 m
// (laser 2,2 m). Líc k východu, k chodníku a ulici (na fotce 03 je za sochou vchod do školy).
// Bod je posunutý o 0,2 m na bod sochy z OpenStreetMap.
export default function (M, K) {
  const KAMEN = '#918e82', SOCHA = '#9d998d', SOCHA2 = '#8d897d';
  const G = K.F.sub(0, 0, Math.PI / 2);                     // líc (−t) k východu
  const z = K.vyskaF(G, 0, 0);
  const h = podstavec(K, G, z - 0.5, [
    [0.44, 0.44, 0], [0.44, 0.44, 0.92],                     // kvádr
    [0.37, 0.33, 0.92], [0.37, 0.33, 1.12],                  // deska
  ], KAMEN);
  K.box(G, -0.22, 0.22, -0.02, 0.3, h, h + 0.42, SOCHA2);                  // sedátko
  K.box(G, -0.24, 0.22, -0.34, -0.12, h, h + 0.45, SOCHA);                 // sukně přes kolena dolů k chodidlům
  K.box(G, -0.24, 0.22, -0.34, 0.08, h + 0.38, h + 0.56, SOCHA);           // klín
  K.box(G, -0.19, 0.17, -0.08, 0.18, h + 0.5, h + 0.98, SOCHA);            // trup
  K.box(G, -0.25, 0.2, -0.06, 0.16, h + 0.86, h + 1.0, SOCHA);             // ramena
  K.jehlan(G, -0.04, -0.03, 0.12, 0.08, h + 1.0, h + 1.27, 6, SOCHA2, { buf: 'X', vicko: true });   // hlava v šátku
  K.box(G, -0.27, -0.17, -0.2, 0.06, h + 0.62, h + 0.95, SOCHA);           // pravá paže kolem dítěte
  K.box(G, 0.02, 0.26, -0.26, -0.04, h + 0.56, h + 1.08, SOCHA);           // dítě na klíně
  K.jehlan(G, 0.13, -0.15, 0.09, 0.07, h + 1.08, h + 1.28, 6, SOCHA, { buf: 'X', vicko: true });    // hlavička v čepci
}

// hranolový podstavec ze svislého profilu [[půlšířka s, půlhloubka t, výška], …] zdola nahoru, nahoře víko; vrací výšku vršku
function podstavec(K, G, z, prof, col) {
  for (let i = 0; i + 1 < prof.length; i++) {
    const [a0, b0, h0] = prof[i], [a1, b1, h1] = prof[i + 1];
    const R0 = [[-a0, -b0], [a0, -b0], [a0, b0], [-a0, b0]], R1 = [[-a1, -b1], [a1, -b1], [a1, b1], [-a1, b1]];
    const c = h1 > h0 + 1e-6 ? col : K.sv(col, 0.94);
    for (let j = 0; j < 4; j++) { const q = (j + 1) % 4; K.quad('X', G, [...R0[j], z + h0], [...R0[q], z + h0], [...R1[q], z + h1], [...R1[j], z + h1], c); }
  }
  const [a, b, h] = prof[prof.length - 1];
  K.quad('X', G, [-a, -b, z + h], [a, -b, z + h], [a, b, z + h], [-a, b, z + h], col);
  return z + h;
}
