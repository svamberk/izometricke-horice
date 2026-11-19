// Kostel sv. Máří Magdaleny v Jeřicích (barokní přestavba 1787) a samostatná zvonice východně od kostela.
// Podle fotek z Wikimedia Commons (Petr1888, CC BY-SA 3.0: průčelí, od jihovýchodu se zvonicí, od severovýchodu),
// ortofota a laseru ČÚZK. Obdélná loď se sedlovou střechou (na západě štít, na východě strmá valba), stejně vysoký
// užší presbytář s trojbokým (půlosmiúhelníkovým) závěrem a valbou, dvě nízké přístavby (sakristie, oratoř) po stranách
// presbytáře s valbovými střechami a okuly, štíhlý osmiboký sanktusník s bání na styku lodi a presbytáře.
// Západní průčelí: bílé plochy v okrových lizénách, kamenný portál, volutový štít se zvoncovým nástavcem a jehlanci.
// Zvonice: hranolová, šedá omítka, nárožní lizény, světlá římsa, okna s žaluziemi, dveře od jihu, nízká stanová
// střecha se zvoncovou stříškou a křížem.
export default function (M, K) {
  const KF = 1 / Math.cos(Math.PI / 8);
  const BILA = '#ebe6db', OKR = '#d8b28a', OKR2 = '#e0c29f', SOKL = '#b3a78f', KAMEN = '#aaa395', KRYT = '#878983';
  const STRECHA = [184, 98, 66], BAN = '#4f5654', TMA = '#2c2b2a', SKLO = '#46505e', DVERE = '#6e4c37', ZLATO = K.C.zlato;
  const ZV = '#aaa295', ZV2 = '#d4cfc3', ZVSOKL = '#8e887c', ZVSTR = [160, 80, 62], ZALUZ = '#3d3530';
  // rámec v ose kostela: s na východ (k presbytáři), t na sever; počátek uprostřed rozpětí půdorysu kostela z dat
  const P0 = K.pudorys(0, K.F, 0);
  const sMin = Math.min(...P0.map((p) => p[0])), sMax = Math.max(...P0.map((p) => p[0]));
  const tMin = Math.min(...P0.map((p) => p[1])), tMax = Math.max(...P0.map((p) => p[1]));
  const G = K.F.sub((sMin + sMax) / 2, (tMin + tMax) / 2);
  const D = K.dno, SO = 0.5, EAVE = 7.8, HR = 12.7, TA = -0.1;   // okap lodi a presbytáře, hřeben, osa
  const L = (A, B) => Math.hypot(B[0] - A[0], B[1] - A[1]);
  const bodNa = (A, B, u) => { const l = L(A, B); return [A[0] + (B[0] - A[0]) * u / l, A[1] + (B[1] - A[1]) * u / l]; };
  const g = (P) => K.vyskaF(G, P[0], P[1]);
  // zeď A -> B od K.dno: sokl do so nad terénem (sleduje svah po kusech), nad ním omítka do h1
  const stena = (A, B, col, h1, so = SO, sc = SOKL) => {
    const n = Math.max(1, Math.ceil(L(A, B) / 4));
    for (let i = 0; i < n; i++) {
      const Q0 = bodNa(A, B, L(A, B) * i / n), Q1 = bodNa(A, B, L(A, B) * (i + 1) / n), z0 = g(Q0) + so, z1 = g(Q1) + so;
      K.quad('X', G, [...Q0, D], [...Q1, D], [...Q1, z1], [...Q0, z0], sc);
      K.quad('X', G, [...Q0, z0], [...Q1, z1], [...Q1, h1], [...Q0, h1], col);
    }
  };
  // vodorovný pás podél hrany A -> B (vnějšek vpravo): výška h..h+v, přesah p, prodloužení e na koncích
  const pas = (A, B, h, v, p, col, e = p) => { const a = Math.atan2(B[1] - A[1], B[0] - A[0]); K.box(G.sub(A[0], A[1], a), -e, L(A, B) + e, -p, 0.02, h, h + v, col); };
  const rimsa = (A, B, col, h = EAVE, e = 0.4) => { pas(A, B, h - 0.62, 0.3, 0.14, col, Math.max(0, e - 0.25)); pas(A, B, h - 0.32, 0.32, 0.4, col, e); };
  const pil = (A, B, poz, col, w = 0.6, h1 = EAVE - 1.5, k = 0.1) => {
    for (let u of poz) { if (u < 0) u += L(A, B); K.pilastry(G, A, B, [u], w, k, g(bodNa(A, B, u)) + SO, h1, col); }
  };
  const okno = (A, B, u, w, h0, h1, o = {}) => {
    const rs = o.rs ?? 0.16, ob = o.ob ?? 'pul';
    if (u < 0) u += L(A, B);
    if (rs > 0) K.okna(G, A, B, { pozice: [u], pocet: 1, sirka: w + 2 * rs, rady: [[h0 - rs, h1]], oblouk: ob, sklo: o.ram || OKR2, ram: null, parapet: false, sviti: 0, od: 0.03 });
    K.okna(G, A, B, { pozice: [u], pocet: 1, sirka: w, rady: [[h0, h1]], oblouk: ob, sklo: o.sklo || SKLO, ram: null, parapet: false, sviti: o.sviti ?? 0.4, od: 0.07 });
  };
  const kruh = (u0, h0, r, n = 12) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [u0 + r * Math.cos(a), h0 + r * Math.sin(a)]; });
  const okulus = (A, B, u, h, r) => {
    K.profil(G, A, B, kruh(u, h, r + 0.13), 0.06, K.sv(BILA, 0.9), { od: 0 });
    K.profil(G, A, B, kruh(u, h, r), 0.03, SKLO, { od: 0.04 });
  };
  const rot8 = (c, prof, col, buf = 'R') => K.rotace(G, c[0], c[1], 0, prof.map(([r, h]) => [r * KF, h]), 8, col, { rot: Math.PI / 8, buf });
  const awR = (top, low) => [1, G.P(0, 0, top)[1], G.P(0, 0, low)[1], 0];

  // ---------- loď (s −11,46 .. 5,65, t −5,23 .. 5,03) ----------
  const NS0 = -11.46, NS1 = 5.65, NT0 = TA - 5.13, NT1 = TA + 5.13;
  const SW = [NS0, NT0], SE = [NS1, NT0], NE = [NS1, NT1], NW = [NS0, NT1];
  for (const [A, B] of [[SW, SE], [SE, NE], [NE, NW], [NW, SW]]) { stena(A, B, BILA, EAVE); rimsa(A, B, OKR2); pas(A, B, EAVE - 1.5, 0.88, 0.06, OKR, 0.06); }
  // boky lodi: nárožní a mezilehlé lizény, tři vysoká okna se segmentem nahoře, na jihu boční vchod pod západním oknem
  const bay = (NS1 - NS0) / 3;
  for (const [A, B] of [[SW, SE], [NE, NW]]) {
    pil(A, B, [0.3, bay, 2 * bay, -0.3], OKR);
    for (let i = 0; i < 3; i++) okno(A, B, bay * (i + 0.5), 1.25, 3.6, 5.5);
  }
  K.dvere(G, SW, SE, bay * 0.5, 1.2, g(bodNa(SW, SE, bay * 0.5)) + 2.3, { h0: g(bodNa(SW, SE, bay * 0.5)), oblouk: 'seg', barva: DVERE, ram: OKR2, ramS: 0.18 });

  // ---------- západní průčelí ----------
  const WA = NW, WB = SW, WL = L(WA, WB), uc = WL / 2;     // A sever -> B jih, vnějšek na západ
  const gW = g([NS0, TA]);
  pil(WA, WB, [0.28, uc - 2.1, uc + 2.1, -0.28], OKR, 0.56, EAVE - 1.5, 0.1);
  pas([NS0, TA + 1.82], [NS0, TA - 1.82], gW + 4.3, 0.45, 0.08, OKR, 0);           // vodorovný pás mezi vnitřními lizénami
  // kamenný portál s nástavcem a vázami, nad ním malé čtvercové okénko
  K.dvere(G, WA, WB, uc, 1.55, gW + 2.05, { h0: gW, oblouk: 'pul', barva: DVERE, ram: KAMEN, ramS: 0.32 });
  pil(WA, WB, [uc - 1.32, uc + 1.32], OKR, 0.4, gW + 3.05, 0.14);
  K.box(G, NS0 - 0.3, NS0 + 0.02, TA - 1.3, TA + 1.3, gW + 3.05, gW + 3.3, KAMEN);
  for (const dt of [-1.05, 0, 1.05]) K.box(G, NS0 - 0.24, NS0 - 0.04, TA + dt - 0.12, TA + dt + 0.12, gW + 3.3, gW + (dt ? 3.65 : 3.8), OKR2);
  K.okna(G, WA, WB, { pozice: [uc], pocet: 1, sirka: 0.42, rady: [[5.25, 5.7]], sklo: TMA, ram: null, parapet: false, sviti: 0 });
  K.box(G, NS0 - 0.08, NS0 + 0.02, NT0, NT1, D, gW + 0.6, SOKL);                     // pískovcový sokl průčelí
  // štít: křídla se čtvrtkruhy a podstavci s jehlanci, střední nástavec se zvoncovým (esovitým) vrcholem
  const HW = WL / 2, E = EAVE;
  const pul = [[HW, E], [HW, E + 0.75], [HW - 0.75, E + 0.75]];
  for (let i = 1; i <= 8; i++) { const th = i / 8 * Math.PI / 2; pul.push([2.2 + (HW - 0.75 - 2.2) * Math.cos(th), E + 0.75 + 1.75 * Math.sin(th)]); }
  pul.push([2.2, E + 3.3]);
  for (let i = 1; i <= 10; i++) { const p = i / 10; pul.push([2.2 * (1 - p), E + 3.3 + 1.85 * (p + 0.14 * Math.sin(2 * Math.PI * p))]); }
  const obrys = [...pul.map(([x, h]) => [uc - x, h]), ...pul.slice(0, -1).reverse().map(([x, h]) => [uc + x, h])];
  K.profil(G, WA, WB, obrys, 0.5, OKR, { od: -0.38 });
  const hrana = obrys.slice(2, -2);                                                    // krycí plech po obrysu
  K.lem(G, WA, WB, hrana, KRYT, 0.12, 0.62, -0.42);
  for (const sg of [-1, 1]) {
    const u = uc + sg * (HW - 0.375);
    K.box(G.sub(NS0, TA + (uc - u)), -0.5, 0.25, -0.42, 0.42, E + 0.75, E + 0.9, KRYT);
    K.jehlan(G, NS0 - 0.1, TA + (uc - u), 0.2 * Math.SQRT2, 0.02, E + 0.9, E + 1.95, 4, KRYT, { buf: 'X' });
    // bílé plochy štítu v okrovém rámu: čtvrtkruh křídla a vysoké pole středního nástavce
    const kr = [[2.2, E + 0.1]]; for (let i = 0; i <= 8; i++) { const th = i / 8 * Math.PI / 2; kr.push([2.2 + 1.45 * Math.cos(th), E + 0.1 + 1.85 * Math.sin(th)]); }
    const st = [[0.28, E + 0.1], [1.65, E + 0.1], [1.65, E + 2.9], [1.2, E + 3.15], [0.7, E + 3.35], [0.28, E + 3.5]];
    for (const pl of [kr, st]) K.profil(G, WA, WB, pl.map(([x, h]) => [uc + sg * x, h]), 0.05, BILA, { od: 0.1 });
  }
  K.box(G, NS0 - 0.3, NS0 + 0.1, TA - 0.22, TA + 0.22, E + 5.12, E + 5.35, KRYT);
  K.kriz(G, NS0 - 0.1, TA, E + 5.35, 0.8, TMA);

  // ---------- presbytář: rovná část a půlosmiúhelníkový závěr (střed C, poloměr vepsané kružnice AP) ----------
  const C = [8.0, TA], AP = 3.44, RV = AP * KF;
  const v = [-67.5, -22.5, 22.5, 67.5].map((d) => [C[0] + RV * Math.cos(d * Math.PI / 180), C[1] + RV * Math.sin(d * Math.PI / 180)]);
  const PS0 = [NS1, TA - AP], PN0 = [NS1, TA + AP];
  const pres = [[PS0, v[0]], [v[0], v[1]], [v[1], v[2]], [v[2], v[3]], [v[3], PN0]];
  for (const [A, B] of pres) { stena(A, B, BILA, EAVE, 0.35); rimsa(A, B, OKR2); pas(A, B, EAVE - 1.0, 0.36, 0.05, OKR2, 0.05); }
  for (const [A, B] of [pres[1], pres[3]]) {                                          // okna v šikmých stěnách závěru v mělké nice
    K.okna(G, A, B, { pozice: [L(A, B) / 2], pocet: 1, sirka: 1.75, rady: [[2.9, 4.55]], oblouk: 'pul', sklo: K.sv(BILA, 0.93), ram: null, parapet: false, sviti: 0, od: 0.02 });
    okno(A, B, L(A, B) / 2, 1.2, 3.2, 4.45, { rs: 0, sviti: 0.5 });
  }

  // ---------- přístavby po stranách presbytáře (jih sakristie, sever oratoř): valbové střechy, okuly ----------
  const EA = 4.3, VA = 1.9, AS0 = NS1, AS1 = v[0][0];
  for (const sg of [-1, 1]) {
    const tIn = sg < 0 ? TA - AP : TA + AP, tOut = sg < 0 ? -7.15 : 7.18;
    const Q = sg < 0 ? [[AS0, tOut], [AS1, tOut], [AS1, tIn], [AS0, tIn]] : [[AS1, tIn], [AS1, tOut], [AS0, tOut], [AS0, tIn]];
    const ven = sg < 0 ? [[Q[0], Q[1]], [Q[1], Q[2]], [Q[3], Q[0]]] : [[Q[0], Q[1]], [Q[1], Q[2]], [Q[2], Q[3]]];
    for (const [A, B] of ven) { stena(A, B, BILA, EA, 0.35); rimsa(A, B, OKR2, EA, 0.3); }
    const bok = sg < 0 ? ven[0] : ven[1], vychod = sg < 0 ? ven[1] : ven[0];         // bok (na jih / sever) a východní stěna
    okulus(bok[0], bok[1], L(...bok) / 2, 2.75, 0.42);
    okulus(vychod[0], vychod[1], L(...vychod) / 2, 2.75, 0.42);
    const t0 = Math.min(tIn, tOut), t1 = Math.max(tIn, tOut);
    K.sedlo(G, AS0, AS1, t0, t1, EA, VA, STRECHA, { osa: 't', valba: sg < 0 ? [true, 0] : [0, true], presah: 0.3, stit: false });
  }

  // ---------- střechy lodi a presbytáře ----------
  const K1 = NS1 - 3.9;                                                               // délka východní valby lodi (hřeben končí u sanktusníku)
  K.sedlo(G, NS0 + 0.5, NS1, NT0, NT1, EAVE, HR - EAVE, STRECHA, { valba: [0, K1], presah: 0.4, stit: BILA });
  {
    const pr = 0.4, ap = AP + pr, hE = EAVE - pr * (HR - EAVE) / AP, rv = ap * KF, rs = NS1 - K1 - 0.3, aw = awR(HR, hE);
    const ev = [-67.5, -22.5, 22.5, 67.5].map((d) => [C[0] + rv * Math.cos(d * Math.PI / 180), C[1] + rv * Math.sin(d * Math.PI / 180), hE]);
    const top = [C[0], C[1], HR];
    K.quad('R', G, [rs, TA - ap, hE], ev[0], top, [rs, TA, HR], STRECHA, aw);
    for (let i = 0; i < 3; i++) K.tri('R', G, ev[i], ev[i + 1], top, STRECHA, aw);
    K.quad('R', G, ev[3], [rs, TA + ap, hE], [rs, TA, HR], top, STRECHA, aw);
  }
  // malé vikýře (volská oka) na obou plochách lodi
  for (const sg of [-1, 1]) K.vikyr(G, -3.0, TA + sg * 3.0, sg < 0 ? Math.PI : 0, 0.75, 1.3, EAVE + 2.0, 0.6, BILA, STRECHA);

  // ---------- sanktusník (osmiboký, tmavý plech, arkádová okna, báň, lucernička, špice, kříž) ----------
  const TS = [3.9, TA], HB = HR + 0.3;                                               // HB = spodek osmibokého těla nad hřebenem
  rot8(TS, [[0.82, HR - 1.6], [0.82, HB]], BAN, 'X');                                 // sokl sanktusníku (oplechovaný)
  rot8(TS, [[0.9, HB], [0.9, HB + 0.15]], BAN, 'X');
  rot8(TS, [[0.72, HB + 0.15], [0.72, HB + 2.25]], BAN, 'X');
  {
    const O = Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [TS[0] + 0.72 * KF * Math.cos(a), TS[1] + 0.72 * KF * Math.sin(a)]; });
    for (let i = 0; i < 8; i++) K.okna(G, O[i], O[(i + 1) % 8], { pocet: 1, sirka: 0.32, rady: [[HB + 0.45, HB + 1.6]], oblouk: 'pul', sklo: TMA, ram: null, parapet: false, sviti: 0, od: 0.02 });
  }
  const HC = HB + 2.25;
  rot8(TS, [[0.9, HC], [0.9, HC + 0.2]], BAN, 'X');
  rot8(TS, [[0.8, HC + 0.2], [0.94, HC + 0.55], [0.9, HC + 0.95], [0.68, HC + 1.35], [0.38, HC + 1.65], [0.2, HC + 1.9], [0.18, HC + 2.15]], BAN);
  rot8(TS, [[0.18, HC + 2.15], [0.35, HC + 2.45], [0.33, HC + 2.7], [0.17, HC + 3.0], [0.07, HC + 3.15], [0.04, HC + 4.2]], BAN);
  K.koule(G, TS[0], TS[1], HC + 4.1, 0.11, ZLATO);
  K.kriz(G, TS[0], TS[1], HC + 4.3, 1.0, TMA);

  // ---------- zvonice (samostatná budova z dat, druhá podle plochy) ----------
  if (M.budovy[1]) {
    const PZ = K.pudorys(1, G, 0.3);
    const zs0 = Math.min(...PZ.map((p) => p[0])), zs1 = Math.max(...PZ.map((p) => p[0])), zt0 = Math.min(...PZ.map((p) => p[1])), zt1 = Math.max(...PZ.map((p) => p[1]));
    const ZC = [(zs0 + zs1) / 2, (zt0 + zt1) / 2], zw = Math.min(zs1 - zs0, zt1 - zt0) / 2, gz = g(ZC);
    const Z = [[ZC[0] - zw, ZC[1] - zw], [ZC[0] + zw, ZC[1] - zw], [ZC[0] + zw, ZC[1] + zw], [ZC[0] - zw, ZC[1] + zw]];
    const zstr = [[Z[0], Z[1]], [Z[1], Z[2]], [Z[2], Z[3]], [Z[3], Z[0]]];             // J, V, S, Z
    const ZE = gz + 9.5;
    for (const [A, B] of zstr) {
      stena(A, B, ZV, gz + 8.25, 0.55, ZVSOKL);
      K.pilastry(G, A, B, [0.3, 2 * zw - 0.3], 0.6, 0.08, g(A) + 0.55, gz + 8.25, K.sv(ZV, 1.04));
      pas(A, B, gz + 8.25, 0.6, 0.06, ZV2, 0.06);                                      // vlys
      pas(A, B, ZE - 0.65, 0.3, 0.22, ZV2, 0.22); pas(A, B, ZE - 0.35, 0.35, 0.48, ZV2, 0.48);   // římsa
      K.okna(G, A, B, { pozice: [zw], pocet: 1, sirka: 1.15, rady: [[5.45 + gz, 7.3 + gz]], oblouk: 'pul', sklo: ZV2, ram: null, parapet: false, sviti: 0, od: 0.03 });
      K.okna(G, A, B, { pozice: [zw], pocet: 1, sirka: 0.85, rady: [[5.6 + gz, 7.3 + gz]], oblouk: 'pul', sklo: ZALUZ, ram: null, parapet: false, sviti: 0, od: 0.06 });
    }
    // průchod na hřbitov v přízemí: vrata od jihu (ke schodům z obce), na severu otevřený oblouk
    { const [A, B] = zstr[0], z0 = g(bodNa(A, B, zw)); K.dvere(G, A, B, zw, 1.15, z0 + 2.25, { h0: z0, oblouk: 'pul', barva: '#7a3d31', ram: ZV2, ramS: 0.22 }); }
    { const [A, B] = zstr[2], z0 = g(bodNa(A, B, zw)); K.dvere(G, A, B, zw, 1.15, z0 + 2.25, { h0: z0, oblouk: 'pul', barva: TMA, ram: ZV2, ramS: 0.22 }); }
    // stanová střecha s přesahem, zvoncová stříška, makovice a kříž
    const pz = 0.5, hE = ZE - 0.05, HZ = gz + 10.65, aw = [1, G.P(0, 0, HZ)[1], G.P(0, 0, hE)[1], 0];
    K.jehlan(G, ZC[0], ZC[1], (zw + pz) * Math.SQRT2, 1.2 * Math.SQRT2, hE, HZ, 4, ZVSTR, { aw });
    K.rotace(G, ZC[0], ZC[1], HZ, [[1.2, 0], [1.08, 0.18], [1.04, 0.4], [1.14, 0.45], [0.8, 0.7], [0.42, 1.0], [0.14, 1.3], [0.04, 1.45]].map(([r, h]) => [r * Math.SQRT2, h]), 4, ZVSTR, { rot: Math.PI / 4, buf: 'R' });
    K.koule(G, ZC[0], ZC[1], HZ + 1.4, 0.12, ZLATO);
    K.kriz(G, ZC[0], ZC[1], HZ + 1.6, 1.0, TMA);
  }
}
