// Socha sv. Gottharda (Godeharda) na vrchu Gothard v Hořicích (barokní pískovec, teplý okrový tón).
// Podle fotek z Commons (podklady-soukrome/pamatky/socha-svateho-gottharda/fotky): nízká deska, hranolový sokl s římskou,
// dřík s bílou nápisovou deskou a volutovými konzolkami na bocích, profilovaná krycí deska, sokl sochy a biskup v mitře
// s pláštěm, pravice zdvižená k žehnání. Výška celku odhadem 4,8 m (laser sochu mine). Líc k jihozápadu (fotky).
export default function (M, K) {
  const KAMEN = '#bca37a', KAMEN2 = '#ab9169', SOCHA = '#c4af8a', DESKA = '#e2ddd0';
  const G = K.F.sub(0, 0, -Math.PI / 4);                    // líc (−t) k jihozápadu
  const z = K.vyskaF(G, 0, 0);
  const h = podstavec(K, G, z - 0.5, [
    [0.95, 0.95, 0], [0.95, 0.95, 0.74], [0.86, 0.86, 0.8],                       // deska se zkosením
    [0.62, 0.62, 0.8], [0.62, 0.62, 1.5], [0.68, 0.68, 1.55], [0.68, 0.68, 1.63], [0.52, 0.52, 1.72],   // sokl s římskou
    [0.5, 0.5, 1.72], [0.5, 0.5, 2.78],                                            // dřík
    [0.58, 0.58, 2.84], [0.67, 0.67, 2.95], [0.67, 0.67, 3.05],                    // krycí deska
    [0.43, 0.43, 3.05], [0.43, 0.43, 3.28], [0.38, 0.38, 3.32], [0.38, 0.38, 3.5], // sokl sochy
  ], KAMEN);
  K.box(G, -0.3, 0.3, -0.53, -0.5, z + 1.38, z + 2.12, DESKA);                    // nápisová deska na líci
  for (const s of [-0.5, 0.5]) K.box(G, s - 0.07, s + 0.07, -0.18, 0.18, z + 1.9, z + 2.28, KAMEN2);   // volutové konzolky na bocích
  const k = postava(K, G, h, 1.75, SOCHA, { plast: true });
  K.jehlan(G, 0, 0, 0.12 * k, 0.03 * k, h + 1.7 * k, h + 2.0 * k, 4, SOCHA, { buf: 'X' });    // mitra
  K.box(G, -0.27 * k, -0.17 * k, -0.08 * k, 0.06 * k, h + 1.28 * k, h + 1.86 * k, SOCHA);    // pravice zdvižená k žehnání
  K.box(G, 0.12 * k, 0.3 * k, -0.24 * k, -0.08 * k, h + 1.0 * k, h + 1.12 * k, SOCHA);       // levá ruka s knihou před tělem
  K.box(G, 0.17 * k, 0.26 * k, -0.08 * k, 0.07 * k, h + 1.05 * k, h + 1.42 * k, SOCHA);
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
