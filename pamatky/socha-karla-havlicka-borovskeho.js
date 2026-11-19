// Socha Karla Havlíčka Borovského v parku v Jablonského ulici v Hořicích (pískovec).
// Podle fotek z Commons (podklady-soukrome/pamatky/socha-karla-havlicka-borovskeho/fotky): dvoustupňová deska, vysoký
// hladký hranolový dřík z kvádrů s nápisem KAREL HAVLÍČEK BOROVSKÝ, nízký sokl sochy a nadživotní postava v dlouhém
// plášti se zkříženýma rukama na prsou, v levé ruce klobouk, vpravo u nohou dubová ratolest, vzadu opěrný pilířek.
// Výška celku odhadem 4,9 m. Líc k jihu, ke škole (na fotce 01 je vpravo za sochou červený buk, na ortofotu východně).
// Bod je posunutý o 0,5 m na bod sochy z OpenStreetMap (sedí s podstavcem na ortofotu i s obecnou sochou mapy).
export default function (M, K) {
  const KAMEN = '#a39c8b', KAMEN2 = '#958e7d', SOCHA = '#8f8a7e', SOCHA2 = '#7f7a6f';
  const G = K.F.sub(0, 0, 0);                               // líc (−t) k jihu
  const z = K.vyskaF(G, 0, 0);
  const h = podstavec(K, G, z - 0.5, [
    [0.84, 0.8, 0], [0.84, 0.8, 0.64], [0.72, 0.68, 0.64], [0.72, 0.68, 0.8],     // dva stupně desky
    [0.54, 0.52, 0.8], [0.54, 0.52, 2.72],                                          // dřík
    [0.48, 0.46, 2.72], [0.48, 0.46, 2.94],                                         // sokl sochy
  ], KAMEN);
  for (const zz of [1.35, 2.0]) K.box(G, -0.545, 0.545, -0.53, 0.53, z + zz - 0.02, z + zz + 0.02, KAMEN2);   // spáry kvádrů
  K.box(G, -0.32, 0.32, -0.535, -0.52, z + 2.0, z + 2.12, '#6f6a5f');               // nápis
  const k = postava(K, G, h, 2.45, SOCHA, { plast: true, c2: SOCHA2 });
  K.jehlan(G, 0, 0.06 * k, 0.36 * k, 0.24 * k, h, h + 0.9 * k, 8, SOCHA2, { buf: 'X', rot: Math.PI / 8 });   // plášť rozevřený dole
  K.box(G, -0.2 * k, 0.2 * k, -0.2 * k, -0.1 * k, h + 1.15 * k, h + 1.3 * k, SOCHA);                       // zkřížené ruce na prsou
  K.box(G, 0.2 * k, 0.32 * k, -0.14 * k, 0.04 * k, h + 0.72 * k, h + 0.92 * k, SOCHA2);                    // klobouk v levé ruce
  K.box(G, -0.42 * k, -0.24 * k, -0.08 * k, 0.1 * k, h + 0.55 * k, h + 1.05 * k, SOCHA2);                  // dubová ratolest
  K.box(G, -0.14 * k, 0.14 * k, 0.12 * k, 0.26 * k, h, h + 0.8 * k, SOCHA2);                               // opěrný pilířek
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
