// Socha Panny Marie s Ježíškem (přenesená z osady Chvalina) před kostelem Narození Panny Marie v Hořicích (pískovec).
// Podle fotek z Commons (podklady-soukrome/pamatky/socha-panny-marie-s-jeziskem/fotky): nízká deska, hranolový sokl
// s římskou, dřík s vydutou spodní částí a nápisovou kartuší, profilovaná římsa, dvoustupňový sokl sochy, oblak a Panna
// Marie s korunou, na levé ruce Ježíšek. Výška celku odhadem 4,5 m. Líc k východu (fotka 01: za sochou je nízká
// budova západně od věže, vpravo balustráda u ulice). Stojí asi 8 m severně od věže kostela, s jeho modelem se nekříží.
export default function (M, K) {
  const KAMEN = '#999780', KAMEN2 = '#8a8873', SOCHA = '#9c9a86', SOCHA2 = '#8e8c78';
  const G = K.F.sub(0, 0, Math.PI / 2);                     // líc (−t) k východu
  const z = K.vyskaF(G, 0, 0);
  const h = podstavec(K, G, z - 0.5, [
    [0.68, 0.68, 0], [0.68, 0.68, 0.6],                                           // deska
    [0.58, 0.58, 0.6], [0.58, 0.58, 1.1], [0.62, 0.62, 1.15], [0.62, 0.62, 1.2], [0.5, 0.5, 1.25],   // sokl s římskou
    [0.58, 0.58, 1.4], [0.6, 0.6, 1.6], [0.5, 0.5, 1.86], [0.42, 0.42, 2.06], [0.42, 0.42, 2.36],   // vydutý dřík
    [0.52, 0.52, 2.42], [0.62, 0.62, 2.55], [0.62, 0.62, 2.63],                   // římsa
    [0.42, 0.42, 2.63], [0.42, 0.42, 2.83], [0.34, 0.34, 2.83], [0.34, 0.34, 3.05],   // dvoustupňový sokl sochy
  ], KAMEN);
  K.box(G, -0.36, 0.36, -0.62, -0.58, z + 0.95, z + 1.45, KAMEN2);               // nápisová kartuše na výdutku
  K.box(G, -0.3, 0.3, -0.26, 0.24, h, h + 0.14, SOCHA2);                          // oblak
  const k = postava(K, G, h + 0.12, 1.7, SOCHA, { plast: true, c2: SOCHA2 });
  const z1 = h + 0.12;
  K.box(G, -0.27 * k, -0.17 * k, -0.12 * k, 0.06 * k, z1 + 0.95 * k, z1 + 1.4 * k, SOCHA);           // pravá paže
  K.box(G, 0.12 * k, 0.4 * k, -0.24 * k, 0.0, z1 + 1.05 * k, z1 + 1.42 * k, SOCHA);                  // Ježíšek na levé ruce
  K.jehlan(G, 0.26 * k, -0.12 * k, 0.07 * k, 0.06 * k, z1 + 1.42 * k, z1 + 1.58 * k, 6, SOCHA, { buf: 'X', vicko: true });
  K.jehlan(G, 0, 0, 0.1 * k, 0.11 * k, z1 + 1.72 * k, z1 + 1.84 * k, 6, KAMEN2, { buf: 'X', vicko: true });   // koruna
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
