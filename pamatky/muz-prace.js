// Socha Muž práce u Husovy ulice v Hořicích (bronz na hrubě opracovaném kamenném pilíři).
// Podle fotek z Commons (podklady-soukrome/pamatky/muz-prace/fotky): pilíř z hrubě tesaného kamene asi 0,6 × 0,55 × 1,6 m
// na podezdívce z lomového kamene, na něm bronzový dělník v klobouku, rozkročený, s kamenným kvádrem neseným v obou rukou
// před tělem. Výška celku odhadem 3,4 m. Líc k jihu, ke křižovatce (na fotkách je za sochou cihlový štít domu čp. 27).
export default function (M, K) {
  const KAMEN = '#8b857a', LOM = '#7d786e', BRONZ = '#4f5b50', BRONZ2 = '#45503f', KVADR = '#857d70';
  const G = K.F.sub(0, 0, -Math.PI / 8);                    // líc (−t) k jihu až jihojihozápadu
  const z = K.vyskaF(G, 0, 0);
  K.box(G, -0.5, 0.45, -0.45, 0.42, z - 0.4, z + 0.16, LOM);                       // podezdívka z lomového kamene
  K.box(G, -0.38, 0.12, -0.36, 0.1, z + 0.16, z + 0.26, K.sv(LOM, 0.92));
  const h = podstavec(K, G, z + 0.12, [
    [0.32, 0.29, 0], [0.31, 0.28, 0.8], [0.3, 0.27, 1.62],                          // hrubý, mírně zúžený pilíř
  ], KAMEN);
  // bronzový dělník
  const k = 1.8 / 1.8;
  for (const x of [-0.13, 0.13]) K.box(G, (x - 0.08) * k, (x + 0.08) * k, -0.08 * k, 0.08 * k, h, h + 0.92 * k, BRONZ2);   // rozkročené nohy
  K.box(G, -0.19 * k, 0.19 * k, -0.11 * k, 0.11 * k, h + 0.88 * k, h + 1.42 * k, BRONZ);                                   // trup
  K.box(G, -0.23 * k, 0.23 * k, -0.1 * k, 0.11 * k, h + 1.3 * k, h + 1.46 * k, BRONZ);                                     // ramena
  K.jehlan(G, 0, 0, 0.1 * k, 0.085 * k, h + 1.46 * k, h + 1.7 * k, 6, BRONZ, { buf: 'X', vicko: true });                 // hlava
  K.box(G, -0.17 * k, 0.17 * k, -0.17 * k, 0.17 * k, h + 1.66 * k, h + 1.69 * k, BRONZ2);                                 // krempa klobouku
  K.box(G, -0.1 * k, 0.1 * k, -0.1 * k, 0.1 * k, h + 1.69 * k, h + 1.8 * k, BRONZ2);
  for (const x of [-0.25, 0.25]) K.box(G, (x - 0.06) * k, (x + 0.06) * k, -0.3 * k, 0.05 * k, h + 1.02 * k, h + 1.4 * k, BRONZ);   // paže dopředu
  K.box(G, -0.27 * k, 0.27 * k, -0.48 * k, -0.14 * k, h + 0.98 * k, h + 1.26 * k, KVADR);                                  // nesený kvádr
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
