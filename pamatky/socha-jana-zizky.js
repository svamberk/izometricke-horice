// Socha Jana Žižky z Trocnova na vrchu Gothard v Hořicích (pískovec, zarostlý mechem).
// Podle fotek z Commons (podklady-soukrome/pamatky/socha-jana-zizky/fotky): široká deska se zkoseným okrajem, spodní
// hranolový blok s římsou, vyšší dřík s nápisem, profilovaná krycí deska, nízký sokl a stojící postava v kroužkové
// košili se suknicí, levá ruka na jílci meče, v pravé palcát opřený o zem. Výška celku odhadem 6,2 m (laser sochu mine).
export default function (M, K) {
  const KAMEN = '#8f927c', KAMEN2 = '#83866f', SOCHA = '#959884', KOV = '#6d6f62';
  const G = K.F.sub(0, 0, -Math.PI / 2);                      // líc (−t) k západu (fotka 02: v pozadí vlevo portál hřbitova)
  const z = K.vyskaF(G, 0, 0);
  let h = podstavec(K, G, z - 0.5, [
    [1.05, 1.05, 0], [1.05, 1.05, 0.7], [0.82, 0.82, 0.88],     // deska se zkoseným okrajem
    [0.78, 0.78, 0.88], [0.78, 0.78, 2.2],                       // spodní blok
    [0.84, 0.84, 2.2], [0.84, 0.84, 2.36], [0.6, 0.6, 2.42],    // římska
    [0.58, 0.58, 2.42], [0.58, 0.58, 4.15],                      // dřík s nápisem
    [0.66, 0.66, 4.22], [0.74, 0.74, 4.34], [0.74, 0.74, 4.48],  // krycí deska
    [0.5, 0.5, 4.48], [0.5, 0.5, 4.62],                          // sokl sochy
  ], KAMEN);
  // nápisová deska na líci dříku (tmavší plocha)
  K.box(G, -0.4, 0.4, -0.6, -0.58, z + 2.3, z + 3.2, KAMEN2);
  // Žižka: rozkročený postoj, suknice kroužkové košile, plášť přes rameno
  const k = 2.1 / 1.8, P = G;
  for (const x of [-0.13, 0.13]) K.box(P, (x - 0.08) * k, (x + 0.08) * k, -0.08 * k, 0.08 * k, h, h + 0.72 * k, SOCHA);   // nohy
  K.jehlan(P, 0, 0, 0.27 * k, 0.21 * k, h + 0.62 * k, h + 1.0 * k, 8, KAMEN2, { buf: 'X', rot: Math.PI / 8 });              // suknice
  K.box(P, -0.19 * k, 0.19 * k, -0.12 * k, 0.12 * k, h + 0.98 * k, h + 1.46 * k, SOCHA);                                     // trup
  K.box(P, -0.24 * k, 0.24 * k, -0.11 * k, 0.13 * k, h + 1.32 * k, h + 1.48 * k, SOCHA);                                     // ramena
  K.box(P, -0.24 * k, 0.1 * k, 0.04 * k, 0.16 * k, h + 0.7 * k, h + 1.46 * k, KAMEN2);                                       // plášť vzadu
  K.jehlan(P, 0, 0, 0.1 * k, 0.09 * k, h + 1.48 * k, h + 1.76 * k, 6, SOCHA, { buf: 'X', vicko: true });                    // hlava s čepicí
  K.box(P, -0.27 * k, -0.18 * k, -0.06 * k, 0.06 * k, h + 0.98 * k, h + 1.42 * k, SOCHA);                                     // levá paže
  K.box(P, -0.2 * k, -0.06 * k, -0.18 * k, -0.06 * k, h + 0.9 * k, h + 1.02 * k, SOCHA);                                      // ruka na jílci
  K.box(P, 0.18 * k, 0.27 * k, -0.06 * k, 0.06 * k, h + 1.0 * k, h + 1.42 * k, SOCHA);                                       // pravá paže
  K.box(P, 0.26 * k, 0.32 * k, -0.12 * k, -0.06 * k, h, h + 1.05 * k, KOV);                                                  // palcát
  K.box(P, 0.22 * k, 0.36 * k, -0.16 * k, -0.02 * k, h, h + 0.16 * k, KOV);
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
