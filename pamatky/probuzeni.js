// Socha Probuzení (Jan Štursa) před sochařsko-kamenickou školou v Hořicích (pískovec).
// Podle fotek z Commons (podklady-soukrome/pamatky/probuzeni/fotky): hladký hranolový kamenný kvádr, na něm skalnatá
// deska a klečící nahá dívka, která se narovnává, dlouhé vlasy splývají po zádech, za ní a vedle ní řasená látka.
// Výška celku asi 2 m. Líc k západu, k ulici (za sochou je fasáda školy s bosovaným přízemím a modrý smrk).
export default function (M, K) {
  const KAMEN = '#a6a193', SKALA = '#99948a', SOCHA = '#a39e90', SOCHA2 = '#938e81';
  const G = K.F.sub(0, 0, -Math.PI / 2);                    // líc (−t) k západu
  const z = K.vyskaF(G, 0, 0);
  const h0 = podstavec(K, G, z - 0.4, [[0.43, 0.37, 0], [0.43, 0.37, 0.88]], KAMEN);   // kvádr 0,86 × 0,74 × 0,48 m
  K.box(G, -0.38, 0.36, -0.32, 0.33, h0, h0 + 0.12, SKALA);                           // skalnatá deska
  const h = h0 + 0.12;
  K.box(G, -0.3, 0.3, 0.02, 0.32, h, h + 0.16, SOCHA2);                               // holeně a chodidla vzadu
  for (const x of [-0.11, 0.11]) K.box(G, x - 0.08, x + 0.08, -0.16, 0.06, h, h + 0.52, SOCHA);   // stehna klečící postavy
  K.box(G, -0.16, 0.16, -0.11, 0.1, h + 0.5, h + 0.98, SOCHA);                        // trup
  K.box(G, -0.2, 0.2, -0.09, 0.1, h + 0.88, h + 1.0, SOCHA);                          // ramena
  K.jehlan(G, 0, -0.02, 0.09, 0.08, h + 1.0, h + 1.24, 6, SOCHA, { buf: 'X', vicko: true });   // hlava
  K.box(G, -0.12, 0.12, 0.06, 0.15, h + 0.62, h + 1.16, SOCHA2);                      // vlasy po zádech
  K.box(G, 0.18, 0.26, -0.06, 0.1, h + 0.62, h + 0.98, SOCHA);                        // paže
  K.box(G, -0.26, -0.18, -0.04, 0.12, h + 0.7, h + 1.12, SOCHA);                      // paže zdvižená k vlasům
  K.box(G, -0.36, -0.14, -0.05, 0.3, h, h + 0.66, SOCHA2);                            // řasená látka u boku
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
