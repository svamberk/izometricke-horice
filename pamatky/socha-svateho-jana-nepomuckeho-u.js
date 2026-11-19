// Socha sv. Jana Nepomuckého u kostela Narození Panny Marie v Hořicích (barokní pískovec), na kruhovém záhonu
// u křižovatky Komenského a Jungmannovy ulice. Podle fotek z Commons (podklady-soukrome/pamatky/socha-svateho-jana-
// nepomuckeho-u/fotky): stupeň, sokl s volutami na nárožích, dřík s reliéfem, profilovaná římsa, sokl sochy a světec
// v klerice s rochetou a pláštěm, s biretem, v náručí krucifix, kolem hlavy svatozář s hvězdami.
// Výška celku odhadem 4,4 m. Líc k východu, ke křižovatce (na fotkách je za sochou kostel a jeho věž).
export default function (M, K) {
  const KAMEN = '#b2a68c', KAMEN2 = '#a1957c', SOCHA = '#aa9f88', SOCHA2 = '#998e78', ZLATO = '#d0aa4a', TMAVA = '#4a4640';
  const G = K.F.sub(0, 0, Math.PI / 2);                     // líc (−t) k východu
  const z = K.vyskaF(G, 0, 0);
  const h = podstavec(K, G, z - 0.5, [
    [0.7, 0.7, 0], [0.7, 0.7, 0.66],                                              // stupeň
    [0.56, 0.56, 0.66], [0.56, 0.56, 0.86], [0.5, 0.5, 1.12], [0.38, 0.38, 1.46],   // sokl s volutami
    [0.36, 0.36, 1.46], [0.36, 0.36, 2.38],                                       // dřík s reliéfem
    [0.45, 0.45, 2.44], [0.53, 0.53, 2.57], [0.53, 0.53, 2.68],                   // římsa
    [0.34, 0.34, 2.68], [0.34, 0.34, 2.96],                                       // sokl sochy
  ], KAMEN);
  for (const s of [-0.5, 0.5]) for (const t of [-0.5, 0.5]) K.box(G, s - 0.08, s + 0.08, t - 0.08, t + 0.08, z + 0.16, z + 0.66, KAMEN2);   // voluty
  K.box(G, -0.24, 0.24, -0.39, -0.36, z + 1.08, z + 1.78, KAMEN2);               // reliéf na líci dříku
  const k = postava(K, G, h, 1.75, SOCHA, { plast: true, c2: SOCHA2 });
  K.box(G, -0.25 * k, 0.25 * k, -0.13 * k, 0.13 * k, h + 1.22 * k, h + 1.42 * k, K.sv(SOCHA, 1.08));   // rocheta / pelerínka
  K.box(G, -0.1 * k, 0.1 * k, -0.1 * k, 0.1 * k, h + 1.72 * k, h + 1.84 * k, SOCHA2);                // biret
  K.tram(G, [0.18 * k, -0.2 * k, h + 0.95 * k], [-0.14 * k, -0.18 * k, h + 1.55 * k], 0.06, 0.06, TMAVA);   // krucifix v náručí
  K.box(G, -0.12 * k, 0.12 * k, -0.24 * k, -0.18 * k, h + 1.3 * k, h + 1.36 * k, TMAVA);
  K.box(G, -0.24 * k, 0.24 * k, -0.18 * k, -0.06 * k, h + 1.05 * k, h + 1.2 * k, SOCHA);               // paže přes prsa
  for (let i = 0; i < 5; i++) {                                                   // svatozář s hvězdami
    const a = Math.PI * (0.1 + 0.8 * i / 4), r = 0.24 * k, hz = h + 1.62 * k;
    K.box(G, Math.cos(a) * r - 0.04, Math.cos(a) * r + 0.04, 0.0, 0.05, hz + Math.sin(a) * r - 0.04, hz + Math.sin(a) * r + 0.04, ZLATO);
  }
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
