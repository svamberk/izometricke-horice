// Sousoší Kristus v zahradě Getsemanské v zahradě před kostelem Narození Panny Marie v Hořicích (barokní pískovec).
// Podle fotek z Commons (podklady-soukrome/pamatky/kristus-v-zahrade-getsemanske/fotky): nízká deska, vázovitý barokní
// podstavec (dole užší, nahoře vydutý, rozvilina na líci), hlavice, široká profilovaná římsa, skalka a na ní klesající
// Kristus podpíraný andělem s křídly, který zdviženou pravicí drží kalich. Výška celku odhadem 4,6 m.
// Líc k jihu (fotka 01 je focená od kostela, v pozadí domy v Jungmannově ulici).
export default function (M, K) {
  const KAMEN = '#948f7e', KAMEN2 = '#858170', SOCHA = '#8d8b7b', SOCHA2 = '#7e7c6c';
  const G = K.F.sub(0, 0, 0);                               // líc (−t) k jihu
  const z = K.vyskaF(G, 0, 0);
  const h = podstavec(K, G, z - 0.5, [
    [0.78, 0.78, 0], [0.78, 0.78, 0.66],                                          // deska
    [0.56, 0.56, 0.66], [0.56, 0.56, 0.8], [0.5, 0.5, 0.88],                      // patka vázy
    [0.44, 0.44, 1.0], [0.5, 0.5, 1.4], [0.58, 0.58, 1.78], [0.56, 0.56, 1.98], [0.5, 0.5, 2.1],   // váza
    [0.52, 0.52, 2.1], [0.52, 0.52, 2.38],                                        // hlavice s rozetou
    [0.58, 0.58, 2.44], [0.67, 0.67, 2.58], [0.67, 0.67, 2.7],                    // římsa
    [0.5, 0.44, 2.7], [0.46, 0.4, 3.0],                                           // skalka
  ], KAMEN);
  K.box(G, -0.1, 0.1, -0.53, -0.49, z + 0.7, z + 1.8, KAMEN2);                    // rozvilina na líci vázy
  // anděl za Kristem: šat, trup, hlava, křídla, zdvižená paže s kalichem
  K.jehlan(G, 0.05, 0.14, 0.24, 0.17, h, h + 0.85, 8, SOCHA, { buf: 'X', rot: Math.PI / 8 });
  K.box(G, -0.12, 0.22, 0.02, 0.24, h + 0.8, h + 1.28, SOCHA);
  K.jehlan(G, 0.04, 0.12, 0.09, 0.08, h + 1.28, h + 1.5, 6, SOCHA, { buf: 'X', vicko: true });
  for (const s of [-1, 1]) K.box(G, s > 0 ? 0.2 : -0.48, s > 0 ? 0.48 : -0.2, 0.22, 0.3, h + 0.85, h + 1.62, SOCHA2);   // křídla
  K.box(G, -0.24, -0.12, 0.05, 0.17, h + 1.2, h + 1.98, SOCHA);                   // zdvižená paže
  K.jehlan(G, -0.18, 0.1, 0.06, 0.1, h + 1.98, h + 2.2, 6, SOCHA2, { buf: 'X', vicko: true });   // kalich
  // Kristus: klečí, záda opřená o anděla, hlava klesá stranou
  K.box(G, -0.24, 0.24, -0.4, -0.06, h, h + 0.32, SOCHA);                         // kolena a holeně
  K.box(G, -0.2, 0.2, -0.2, 0.06, h + 0.28, h + 0.88, SOCHA);                     // trup
  K.jehlan(G, -0.22, -0.12, 0.09, 0.08, h + 0.76, h + 0.98, 6, SOCHA, { buf: 'X', vicko: true });   // hlava
  K.box(G, 0.18, 0.28, -0.2, -0.06, h + 0.3, h + 0.8, SOCHA);                     // svěšená paže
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
