// Sousoší Abela (Quido Kocian, Mrtvý Ábel) před sochařsko-kamenickou školou v Hořicích (bronz se zelenou patinou).
// Podle fotek z Commons (podklady-soukrome/pamatky/sousosi-abela/fotky): nízký kamenný sokl z kvádrů 2,5 × 1 m, na něm
// bronzová deska s přehozenou látkou, na ní ležící mrtvý Ábel (hlava na východě, nohy přes okraj desky na západě),
// na jeho těle stojí beran a vedle něj ovce. Výška asi 1,5 m. Dlouhou osou rovnoběžně se zdí školy za sousoším
// (na fotkách 1–2 m za sochou kamenný sokl budovy, odhadem severní stěna jižního křídla).
export default function (M, K) {
  const KAMEN = '#8c887e', BRONZ = '#6c9585', BRONZ2 = '#567a6c', BRONZ3 = '#7aa392';
  const G = K.F.sub(0, 0, 0);                               // s k východu (hlava), t k severu (líc)
  const z = K.vyskaF(G, 0, 0);
  K.box(G, -1.25, 1.25, -0.5, 0.5, z - 0.4, z + 0.3, KAMEN);                      // kamenný sokl
  K.box(G, -1.08, 1.06, -0.4, 0.38, z + 0.3, z + 0.36, BRONZ2);                   // spodní okraj desky
  K.box(G, -0.98, 0.98, -0.36, 0.34, z + 0.36, z + 0.72, BRONZ2);                 // deska s látkou (tmavé stružky patiny)
  const h = z + 0.72;
  K.box(G, 0.05, 0.9, -0.24, 0.18, h, h + 0.26, BRONZ);                           // trup
  K.jehlan(G, 1.0, -0.02, 0.13, 0.11, h - 0.02, h + 0.22, 6, BRONZ, { buf: 'X', vicko: true });   // hlava
  K.box(G, -0.95, 0.08, -0.2, 0.14, h, h + 0.2, BRONZ);                           // nohy
  K.box(G, -1.32, -0.95, -0.12, 0.1, h - 0.34, h + 0.1, BRONZ);                   // chodidla přes okraj desky
  // beran stojící na těle (hlavou k východu), vedle něj ovce
  K.box(G, -0.2, 0.55, -0.16, 0.16, h + 0.42, h + 0.8, BRONZ3);                   // tělo berana
  for (const s of [-0.14, 0.46]) for (const t of [-0.1, 0.1]) K.box(G, s - 0.04, s + 0.04, t - 0.04, t + 0.04, h + 0.18, h + 0.46, BRONZ);   // nohy
  K.box(G, 0.5, 0.78, -0.1, 0.1, h + 0.6, h + 0.92, BRONZ3);                      // hlava se zatočenými rohy
  K.box(G, 0.56, 0.7, -0.15, 0.15, h + 0.7, h + 0.84, BRONZ2);
  K.box(G, -0.55, -0.2, -0.02, 0.24, h + 0.18, h + 0.56, BRONZ3);                 // ovce
  K.box(G, -0.24, -0.06, 0.0, 0.18, h + 0.3, h + 0.5, BRONZ3);
}
