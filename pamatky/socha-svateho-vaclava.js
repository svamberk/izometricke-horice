// Socha sv. Václava na vrchu Gothard v Hořicích (barokní pískovec, zarostlý mechem).
// Podle fotek z Commons (podklady-soukrome/pamatky/socha-svateho-vaclava/fotky): tři kamenné stupně, hranolový sokl,
// barokní dřík s vydutou spodní částí (reliéf v kartuši), široká profilovaná římsa, sokl sochy a sv. Václav v knížecí
// čapce s pláštěm, vlevo korouhev na žerdi, vpravo u nohou štít s orlicí. Výška celku odhadem 5,9 m (laser sochu mine).
export default function (M, K) {
  const KAMEN = '#8e9379', KAMEN2 = '#7f846b', SOCHA = '#989b84';
  const G = K.F.sub(0, 0, -Math.PI * 0.58);                  // líc (−t) k západu až severozápadu, ke štěrkové cestě
  const z = K.vyskaF(G, 0, 0);
  const h = podstavec(K, G, z - 0.5, [
    [1.35, 1.35, 0], [1.35, 1.35, 0.75], [1.12, 1.12, 0.75], [1.12, 1.12, 1.0], [0.9, 0.9, 1.0], [0.9, 0.9, 1.22],   // tři stupně
    [0.52, 0.52, 1.22], [0.52, 0.52, 1.88], [0.58, 0.58, 1.95], [0.58, 0.58, 2.02], [0.47, 0.47, 2.08],             // sokl s římskou
    [0.55, 0.55, 2.28], [0.56, 0.56, 2.5], [0.45, 0.45, 2.78], [0.39, 0.39, 2.98], [0.39, 0.39, 3.68],              // vydutý dřík
    [0.47, 0.47, 3.74], [0.58, 0.58, 3.9], [0.58, 0.58, 4.04],                                                       // římsa
    [0.36, 0.36, 4.04], [0.36, 0.36, 4.3],                                                                          // sokl sochy
  ], KAMEN);
  K.box(G, -0.28, 0.28, -0.42, -0.39, z + 2.5, z + 3.1, KAMEN2);               // kartuše s reliéfem na líci dříku
  const k = postava(K, G, h, 1.85, SOCHA, { plast: true });
  K.box(G, -0.26 * k, -0.17 * k, -0.07 * k, 0.07 * k, h + 0.98 * k, h + 1.42 * k, SOCHA);       // pravá paže
  K.box(G, 0.17 * k, 0.26 * k, -0.07 * k, 0.07 * k, h + 1.05 * k, h + 1.42 * k, SOCHA);         // levá paže k žerdi
  K.box(G, -0.1 * k, 0.1 * k, -0.1 * k, 0.1 * k, h + 1.74 * k, h + 1.84 * k, KAMEN2);           // knížecí čapka
  K.box(G, 0.27 * k, 0.33 * k, -0.06 * k, 0.0, h, h + 2.35 * k, KAMEN2);                        // žerď korouhve
  K.box(G, 0.33 * k, 0.72 * k, -0.04 * k, 0.02 * k, h + 1.55 * k, h + 2.25 * k, SOCHA);         // korouhev
  K.box(G, -0.52 * k, -0.24 * k, -0.12 * k, -0.02 * k, h, h + 0.62 * k, SOCHA);                 // štít s orlicí u nohou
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

// stojící postava v počátku rámce G (líc k −t), výška v: šat do země (o.roucho = false → nohy), trup, ramena, hlava,
// o.plast = plášť přes záda; paže si kreslí každá socha sama (vrací měřítko k)
function postava(K, G, z, v, col, o = {}) {
  const k = v / 1.8, c2 = o.c2 || K.sv(col, 0.9);
  if (o.roucho !== false) K.jehlan(G, 0, 0.02 * k, 0.26 * k, 0.19 * k, z, z + 0.95 * k, 8, col, { buf: 'X', rot: Math.PI / 8 });
  else for (const x of [-0.1, 0.1]) K.box(G, (x - 0.075) * k, (x + 0.075) * k, -0.075 * k, 0.075 * k, z, z + 0.95 * k, col);
  K.box(G, -0.18 * k, 0.18 * k, -0.11 * k, 0.11 * k, z + 0.9 * k, z + 1.42 * k, col);
  K.box(G, -0.23 * k, 0.23 * k, -0.1 * k, 0.12 * k, z + 1.3 * k, z + 1.46 * k, col);
  if (o.plast) K.box(G, -0.25 * k, 0.25 * k, 0.07 * k, 0.18 * k, z + 0.12 * k, z + 1.44 * k, c2);
  K.jehlan(G, 0, 0, 0.1 * k, 0.085 * k, z + 1.46 * k, z + 1.74 * k, 6, col, { buf: 'X', vicko: true });
  return k;
}
