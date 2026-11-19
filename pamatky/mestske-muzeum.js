// Městské muzeum v Hořicích (Okresní dům, nám. Jiřího z Poděbrad čp. 160): novorenesanční palác z hořického pískovce.
// Podle fotek z Commons (fotky/muzeum 01–03), ortofota a laseru ČÚZK. Poznámky: podklady-soukrome/pamatky/mestske-muzeum/model.md
// Přední křídlo (2. ring oid 17b6ba5e): průčelí do náměstí (VJV) v 7 osách: rustikované přízemí s okny v segmentových obloucích
// a vstupem uprostřed, balustráda a párové korintské sloupy v patře, balkon na krakorcích, vlys s okénky, korunní římsa, atika
// s balustrádou, vázami a kartuší nad nápisem „Okresní dům“. Nízká sedlová střecha z červeného plechu (laser: hřeben 13 m),
// za ní přízemní výstavní sál (1. ring) s plochou střechou ~5,2 m a dvěma pásy světlíků.
export default function (M, K) {
  // ---------- barvy (tlumené, podle fotek 2016 a 2024) ----------
  const PISK = '#d8c49d', PISK_SV = '#e3d3b0', PISK_TM = '#b6a27d', RUST = '#cfba91', SPARA = '#a48f6b', SOKL = '#b09c7a',
    SOKL2 = '#9b886b', SLOUP = '#e5d7b6', SLOUP_TM = '#cbb994', RIMSA = '#ddcca6', RIMSA_TM = '#b9a681', BOK = '#c8b48f',
    BOK_TM = '#ad9a77', OMITKA = '#d3c4a3', OMITKA_SV = '#e2d7bf', RAM = '#6b4434', SKLO = '#4b5867', DVERE = '#86503a',
    PLECH = '#a2594b', PLECH_TM = '#86473c', LEM = '#9c4b3d', CERV = '#a6493c', ATIKA = '#dccaa4', VAZA = '#cdbd9b',
    AGAVE = '#3f4b38', KOMIN = '#99604b', KOMIN_SV = '#d0c4aa', MRIZ = '#3a3632', ZED0 = '#d7cfbb', SOKL0 = '#ab9d82',
    PLOCHA = '#bdb6a6', LISTA = '#a3a6a6', SVETLIK = '#b6c2c8', SVETLIK_R = '#8f9ba2', KLIMA = '#d6d6d1', OKNO_S = '#8b908f';

  // ---------- rámec průčelí: s = u podél průčelí od jižního (JJZ) rohu, t = d hloubka do domu, vnějšek = −t ----------
  const D = M.data, OX = D.ram.x - M.ram.x, OY = D.ram.y - M.ram.y;
  const vys = (b) => b.top - b.base, iF = vys(D.budovy[0]) > vys(D.budovy[1]) ? 0 : 1;
  const loc = (b) => K.ccw(b.ring.map(([x, y]) => [x - OX, y - OY]));
  const RF = loc(D.budovy[iF]), RB = loc(D.budovy[1 - iF]);
  let kF = 0, lm = 0;
  for (let i = 0; i < RF.length; i++) { const a = RF[i], b = RF[(i + 1) % RF.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > lm) { lm = l; kF = i; } }
  const A0 = RF[kF], B0 = RF[(kF + 1) % RF.length], L = lm;
  const G = K.ramec(A0[0], A0[1], M.g, Math.atan2(B0[1] - A0[1], B0[0] - A0[0]));
  const PF = RF.map(([x, y]) => G.st(x, y)), PB = RB.map(([x, y]) => G.st(x, y));
  const zK = (s, t) => G.st(...K.F.xy(s, t));                          // bod z rámce K.F (podle ortofota a laseru) do G
  const H0 = K.vyskaF(G, L / 2, -2.0), z = (h) => H0 + h, DNO = K.dno - H0;   // výšky od chodníku před průčelím

  // ---------- pomocné: řez polygonem, ořez polopřímkou, triangulace ----------
  const rez = (P, d) => {                                               // rozsah u polygonu v hloubce d
    const us = [];
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] - d) * (b[1] - d) <= 0 && a[1] !== b[1]) us.push(a[0] + (b[0] - a[0]) * (d - a[1]) / (b[1] - a[1])); }
    return [Math.min(...us), Math.max(...us)];
  };
  const orez = (P, f) => {                                              // ponechá část polygonu, kde f(p) >= 0
    const out = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], fa = f(a), fb = f(b);
      if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) { const k = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    }
    return out;
  };
  const trojuhelniky = (P) => {                                         // ořezávání uší (P proti směru hodin)
    const idx = P.map((_, i) => i), out = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    for (let g = 0; idx.length > 3 && g < 200; g++) {
      let ok = false;
      for (let k = 0; k < idx.length; k++) {
        const i0 = idx[(k + idx.length - 1) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length];
        if (cr(P[i0], P[i1], P[i2]) <= 1e-9) continue;
        if (idx.some((j) => j !== i0 && j !== i1 && j !== i2 && K.vPolygonu(P[j][0], P[j][1], [P[i0], P[i1], P[i2]]))) continue;
        out.push([i0, i1, i2]); idx.splice(k, 1); ok = true; break;
      }
      if (!ok) break;
    }
    if (idx.length === 3) out.push(idx.slice());
    return out;
  };

  // ---------- střecha předního křídla (laser: hřeben 13,05 m v hloubce 6,3 m, okap vpředu 10,5 m za atikou, vzadu 10,1 m) ----------
  const DR = 6.3, HR = 13.05, SKF = 0.43, SKR = 0.36;
  const hS = (d) => (d < DR ? HR - SKF * (DR - d) : HR - SKR * (d - DR));
  // nízká přístavba v jihozápadním rohu (laser ~8 m, na ortofotu červená plochá střecha): u < UA, d > DA
  const DA = PF.reduce((m, p) => (p[0] < 1 && p[1] > 5 && p[1] < 11.5 ? Math.max(m, p[1]) : m), 9.7), UA = 1.9, HP = 8.3;
  const strecha = (P, col, dz = 0) => {
    for (const [i, j, k] of trojuhelniky(P)) K.tri('R', G, [...P[i], z(hS(P[i][1]) + dz)], [...P[j], z(hS(P[j][1]) + dz)], [...P[k], z(hS(P[k][1]) + dz)], col);
  };
  const predni = orez(orez(PF, (p) => DR - p[1]), (p) => p[1] - 0.3);
  strecha(predni, PLECH);
  strecha(orez(orez(PF, (p) => p[1] - DR), (p) => DA - p[1]), PLECH);
  strecha(orez(orez(PF, (p) => p[1] - DA), (p) => p[0] - UA), PLECH);
  const pristavba = orez(orez(PF, (p) => p[1] - DA), (p) => UA - p[0]);
  K.deska(G, pristavba, z(HP), CERV, { buf: 'R' });
  // stojaté drážky plechu (ortofoto: pruhy po spádu), hřebenáč, přesah nad sálem, světlejší (novější?) pole plechu na zadní ploše
  const [rS, rN] = rez(PF, DR), PFd = PF.map(([u, d]) => [d, u]), DRAZKA = K.sv(PLECH, 0.86);
  for (let u = rS + 0.6; u < rN - 0.3; u += 0.85) {
    let [d0, d1] = rez(PFd, u); d0 = Math.max(d0, 0.35); if (u < UA) d1 = Math.min(d1, DA);
    const q = (uu, d) => [uu, d, z(hS(d) + 0.025)];
    for (const [a, b] of [[d0, DR], [DR, d1]]) if (b - a > 0.3) K.quad('R', G, q(u - 0.05, a), q(u + 0.05, a), q(u + 0.05, b), q(u - 0.05, b), DRAZKA);
  }
  K.box(G, rS + 0.05, rN - 0.05, DR - 0.14, DR + 0.14, z(HR - 0.06), z(HR + 0.08), PLECH_TM);
  for (let i = 0; i < PF.length; i++) {
    const a = PF[i], b = PF[(i + 1) % PF.length];
    if (Math.abs(a[1] - b[1]) > 0.3 || a[1] < 14 || Math.abs(a[0] - b[0]) < 3) continue;   // zadní hrana nad sálem
    const n = Math.sign(a[0] - b[0]) * 0.32;
    K.quad('R', G, [...a, z(hS(a[1]))], [...b, z(hS(b[1]))], [b[0], b[1] + n, z(hS(b[1] + n))], [a[0], a[1] + n, z(hS(a[1] + n))], PLECH);
  }
  const pole = [zK(9.4, -3.7), zK(9.4, -7.6), zK(4.6, -7.4), zK(4.6, -3.7)].map(([u, d]) => [Math.max(u, UA + 0.2), d]);
  K.quad('R', G, ...pole.map(([u, d]) => [u, d, z(hS(d) + 0.04)]).reverse(), '#ab634f');
  // střešní okna (ortofoto: 5 na přední ploše, 2 na zadní)
  const stresniOkno = (u, d) => {
    const q = (du, dd, k) => [u + du, d + dd, z(hS(d + dd) + k)];
    K.quad('X', G, q(-0.48, -0.62, 0.05), q(0.48, -0.62, 0.05), q(0.48, 0.62, 0.05), q(-0.48, 0.62, 0.05), OKNO_S);
    K.quad('X', G, q(-0.38, -0.5, 0.08), q(0.38, -0.5, 0.08), q(0.38, 0.5, 0.08), q(-0.38, 0.5, 0.08), SKLO, [K.hash(u, d) < 0.3 ? 0.5 : 0, 1, 0, 0]);
  };
  for (const [s, t] of [[13.3, 5.75], [13.3, 1.75], [13.4, -1.7], [13.5, -5.55], [13.5, -9.0], [8.0, 1.5], [8.1, -1.7]]) {
    const [u, d] = zK(s, t), [a, b] = rez(PF, d); stresniOkno(Math.min(Math.max(u, a + 0.7), b - 0.7), d);
  }

  // ---------- zdi předního křídla (kromě průčelí): štítové zdi u sousedů kvádrové bez oken, zadní omítnuté ----------
  const vPristavbe = (p) => p[0] < UA - 1e-6 && p[1] > DA + 1e-6;
  const vrsek = (p, prist) => (prist ? z(HP + 0.25) : z(hS(p[1])));
  const zed = (a, b, prist, col, h0 = K.dno) => K.quad('X', G, [...a, h0], [...b, h0], [...b, vrsek(b, prist)], [...a, vrsek(a, prist)], col);
  const hrany = [];
  for (let i = 0; i < PF.length; i++) {
    const a = PF[i], b = PF[(i + 1) % PF.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (i === kF || l < 0.05) continue;
    const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    const typ = n[0] < -0.7 ? 'J' : n[0] > 0.7 ? 'S' : n[1] > 0.7 ? 'Z' : 'X';
    // body zlomu: hřeben, hranice přístavby
    const ks = [0, 1];
    for (const [c, v] of [[1, DR], [1, DA], [0, UA]]) { const k = (v - a[c]) / (b[c] - a[c]); if (k > 1e-4 && k < 1 - 1e-4) ks.push(k); }
    ks.sort((x, y) => x - y);
    for (let j = 0; j + 1 < ks.length; j++) {
      const p = [a[0] + (b[0] - a[0]) * ks[j], a[1] + (b[1] - a[1]) * ks[j]], q = [a[0] + (b[0] - a[0]) * ks[j + 1], a[1] + (b[1] - a[1]) * ks[j + 1]];
      const prist = vPristavbe([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
      const col = typ === 'J' || typ === 'S' ? BOK : OMITKA;
      zed(p, q, prist, col);
      if (!prist && (typ === 'J' || typ === 'S')) {                     // oplechování koruny štítové zdi (jen nad vlastní zdí)
        const o = (r) => [r[0] - n[0] * 0.17, r[1] - n[1] * 0.17, vrsek(r, false) + 0.05];
        K.tram(G, o(p), o(q), 0.34, 0.1, PLECH_TM);
      }
      hrany.push({ p, q, typ, prist, n });
    }
  }
  // kvádrování jižní štítové zdi (nad sousedem je vidět z mapy): vodorovné spáry po 0,62 m
  for (const e of hrany) {
    const { p, q } = e;
    if (e.typ !== 'J' || e.prist || Math.abs(q[1] - p[1]) < 1) continue;
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), Fe = G.sub(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0])), kd = (d) => (d - p[1]) / (q[1] - p[1]);
    for (let h = 5.6; h < HR; h += 0.62) {
      const d0 = DR - (HR - h - 0.1) / SKF, d1 = DR + (HR - h - 0.1) / SKR;   // část zdi, kde je vršek nad spárou
      const s0 = Math.max(0, Math.min(kd(d0), kd(d1))), s1 = Math.min(1, Math.max(kd(d0), kd(d1)));
      if (s1 - s0 < 0.02) continue;
      K.quad('X', Fe, [s0 * len, -0.02, z(h - 0.03)], [s1 * len, -0.02, z(h - 0.03)], [s1 * len, -0.02, z(h + 0.03)], [s0 * len, -0.02, z(h + 0.03)], K.mix(BOK, BOK_TM, 0.6));
    }
  }
  // stupeň mezi hlavní střechou a přístavbou: zeď do přístavby (k ZSZ) a bočně (k JJZ)
  {
    const [uS] = rez(PF, DA + 0.01), dz = rez(PF.map(([u, d]) => [d, u]), UA)[1];   // zadní líc v u = UA
    K.quad('X', G, [UA, DA, z(HP)], [uS, DA, z(HP)], [uS, DA, z(hS(DA))], [UA, DA, z(hS(DA))], OMITKA);
    K.quad('X', G, [UA, dz, z(HP)], [UA, DA, z(HP)], [UA, DA, z(hS(DA))], [UA, dz, z(hS(dz))], OMITKA);
    K.rimsa(G, pristavba, z(HP), 0.25, 0.04, LISTA);
  }
  // zadní fasáda nad sálem: okna patra, okapová římsa
  for (const e of hrany) {
    if (e.typ !== 'Z' || e.prist) continue;
    const len = Math.hypot(e.q[0] - e.p[0], e.q[1] - e.p[1]), Fe = G.sub(e.p[0], e.p[1], Math.atan2(e.q[1] - e.p[1], e.q[0] - e.p[0]));
    const hE = Math.min(hS(e.p[1]), hS(e.q[1]));
    K.box(Fe, 0, len, -0.22, 0.02, z(hE - 0.32), z(hE - 0.05), OMITKA_SV);
    if (len < 8) continue;
    const poz = [7.15, 10.05, 12.94, 15.45].map((u) => (e.p[0] - u)).filter((s) => s > 0.9 && s < len - 0.9);
    K.okna(Fe, [0, 0], [1000, 0], { pozice: poz, pocet: poz.length, sirka: 1.05, rady: [[z(6.5), z(8.35)]], sklo: SKLO, ram: OMITKA_SV, ramS: 0.13, pricle: RAM });
  }

  // ---------- komíny (laser: 14,7 m u severní a 13,6 m u jižní štítové zdi; světlý komín vlevo od kartuše podle fotky 02 = odhad) ----------
  const komin = (u0, u1, d0, d1, top, col) => {
    const hb = Math.min(hS(d0), hS(d1)) - 0.3;
    K.box(G, u0, u1, d0, d1, z(hb), z(top - 0.15), col);
    K.box(G, u0 - 0.06, u1 + 0.06, d0 - 0.06, d1 + 0.06, z(top - 0.15), z(top), K.sv(col, 0.82));
  };
  { const [, uN] = rez(PF, 6.7); komin(uN - 0.8, uN - 0.1, 5.75, 6.65, 14.7, KOMIN); }
  { const [uS] = rez(PF, 5.65); komin(uS + 0.1, uS + 0.78, 4.8, 5.65, 13.6, KOMIN_SV); }
  komin(7.6, 8.35, 5.0, 5.7, 13.7, KOMIN_SV);

  // ---------- PRŮČELÍ ----------
  const sk = L / 20.09;
  const C = [0.82, 3.38, 5.9, 8.4].map((u) => u * sk); C.push(...C.slice().reverse().map((u) => L - u));   // osy párových sloupů
  const OSY = C.slice(0, 7).map((u, k) => (u + C[k + 1]) / 2);                                              // 7 okenních os
  const UC = OSY[3];
  const blok = (u0, u1, h0, h1, o, col, top) => K.box(G, u0, u1, -o, 0.02, z(h0), z(h1), col, top ? { top } : {});
  const plocha = (u0, u1, h0, h1, col, o = 0, aw) => K.quad('X', G, [u0, -o, z(h0)], [u1, -o, z(h0)], [u1, -o, z(h1)], [u0, -o, z(h1)], col, aw);
  const tvar = (pts, o, col, aw) => { for (let i = 1; i + 1 < pts.length; i++) K.tri('X', G, [pts[0][0], -o, z(pts[0][1])], [pts[i][0], -o, z(pts[i][1])], [pts[i + 1][0], -o, z(pts[i + 1][1])], col, aw); };
  const sviti = (u, h) => [K.hash(G.x + u * 3.1, G.y + h) < 0.35 ? 0.55 : 0, 1, 0, 0];
  // segmentový oblouk: poloměr, střed a úhel patky pro okno s půlšířkou a, patkou hs a vzepětím f
  const oblouk = (a, hs, f) => { const R = (a * a + f * f) / (2 * f); return { R, hc: hs + f - R, th: Math.acos(a / R) }; };
  const arcPts = (u, a, hs, f, m = 8) => { const { R, hc, th } = oblouk(a, hs, f), p = []; for (let i = 0; i <= m; i++) { const q = th + (Math.PI - 2 * th) * i / m; p.push([u + R * Math.cos(q), hc + R * Math.sin(q)]); } return p; };
  const klenaky = (u, a, hs, f, dr, m, zav) => {                       // vějíř klenáků a klenák (svorník) nahoře
    const { R, hc, th } = oblouk(a, hs, f), r0 = R + 0.05;
    for (let k = 0; k < m; k++) {
      const a0 = th + (Math.PI - 2 * th) * k / m, a1 = th + (Math.PI - 2 * th) * (k + 1) / m, mid = k === (m - 1) / 2;
      const r1 = r0 + dr + (mid ? zav : 0), p = (r, q) => [u + r * Math.cos(q), mid ? -0.1 : -0.05, z(hc + r * Math.sin(q))];
      K.quad('X', G, p(r0, a0), p(r1, a0), p(r1, a1), p(r0, a1), mid ? PISK_SV : k % 2 ? K.sv(PISK_SV, 0.97) : K.sv(RUST, 0.9));
    }
  };

  // sokl, hrubý pás, profil; rustikované přízemí se spárami; hladké kvádrové patro
  blok(0, L, DNO, 1.15, 0.13, SOKL);
  blok(0, L, 1.15, 1.6, 0.11, SOKL2);
  blok(0, L, 1.6, 1.74, 0.17, PISK_SV);
  plocha(0, L, 1.74, 5.0, RUST);
  for (let h = 2.14; h < 4.95; h += 0.4) plocha(0, L, h - 0.04, h + 0.04, SPARA, 0.015);
  plocha(0, L, 5.0, 10.0, PISK);
  // přízemí: 6 oken v segmentových obloucích s vějíři klenáků (krajní dvojice široká, u vstupu užší), uprostřed vstup
  OSY.forEach((u, k) => {
    if (k === 3) return;
    const siroke = k !== 2 && k !== 4, a = siroke ? 0.78 : 0.5, hs = 3.85, f = siroke ? 0.35 : 0.25, h0 = 2.2, tr = 3.5;
    tvar([[u - a, h0], [u + a, h0], ...arcPts(u, a, hs, f)], 0.04, SKLO, sviti(u, 2));
    for (const [u0, u1, g0, g1] of [[u - a, u - a + 0.08, h0, hs], [u + a - 0.08, u + a, h0, hs], [u - 0.04, u + 0.04, h0, tr], [u - a, u + a, tr - 0.04, tr + 0.04], [u - a, u + a, h0, h0 + 0.08]]) plocha(u0, u1, g0, g1, RAM, 0.06);
    klenaky(u, a, hs, f, siroke ? 0.55 : 0.5, 7, 0.2);
    blok(u - a - 0.12, u + a + 0.12, h0 - 0.15, h0, 0.12, PISK_SV);              // parapet
    if (k % 2 === 0) plocha(u - 0.3, u + 0.3, 0.45, 0.78, MRIZ, 0.14);          // větrací mřížka sklepa v soklu
  });
  // hlavní vstup: dvoukřídlé dveře s kulatými okénky v horní části, schody, velký vějíř klenáků pod balkonem
  {
    const a = 1.05, hs = 3.95, f = 0.35;
    tvar([[UC - a, 0.3], [UC + a, 0.3], ...arcPts(UC, a, hs, f)], 0.04, DVERE);
    plocha(UC - 0.03, UC + 0.03, 0.3, hs + f, K.sv(DVERE, 0.7), 0.05);
    plocha(UC - a, UC + a, 3.11, 3.19, K.sv(DVERE, 0.7), 0.05);
    for (const s of [-1, 1]) tvar(Array.from({ length: 10 }, (_, i) => [UC + s * 0.5 + Math.cos(i / 10 * 2 * Math.PI) * 0.26, 3.62 + Math.sin(i / 10 * 2 * Math.PI) * 0.26]), 0.06, SKLO, sviti(UC + s, 3));
    klenaky(UC, a, hs, f, 0.6, 9, 0.05);
    const t0 = K.vyskaF(G, UC, -0.9) - H0;
    blok(UC - 1.4, UC + 1.4, Math.min(t0, 0) - 0.3, 0.15, 0.75, SOKL);
    blok(UC - 1.3, UC + 1.3, 0.15, 0.3, 0.38, SOKL);
  }
  // kordonová římsa, balkon na čtyřech krakorcích
  blok(0, L, 5.0, 5.35, 0.34, RIMSA, K.sv(RIMSA, 1.04));
  const BW = 2.2;
  blok(UC - BW, UC + BW, 5.0, 5.35, 0.95, RIMSA, K.sv(RIMSA, 1.04));
  for (const du of [-2.0, -1.35, 1.35, 2.0]) {
    K.box(G, UC + du - 0.15, UC + du + 0.15, -0.9, 0.02, z(4.55), z(5.0), RIMSA_TM);
    K.box(G, UC + du - 0.13, UC + du + 0.13, -0.5, 0.02, z(4.05), z(4.55), RIMSA_TM);
  }
  // balustráda patra mezi podstavci sloupů a balustráda balkonu
  const PODW = 0.5;
  for (let k = 0; k < 8; k++) {
    const u0 = k === 0 ? 0 : C[k] - PODW, u1 = k === 7 ? L : C[k] + PODW;
    blok(u0, u1, 5.35, 6.2, 0.46, PISK_SV);
    blok(u0 - 0.04, u1 + 0.04, 6.2, 6.32, 0.52, RIMSA);
  }
  for (let k = 0; k < 7; k++) if (k !== 3) K.balustrada(G, [C[k] + PODW, -0.22], [C[k + 1] - PODW, -0.22], z(5.35), 0.92, PISK_SV, { krok: 0.36 });
  K.balustrada(G, [UC - BW + 0.15, -0.8], [UC + BW - 0.15, -0.8], z(5.35), 0.92, PISK_SV, { krok: 0.36 });
  for (const s of [-1, 1]) K.balustrada(G, [UC + s * (BW - 0.15), -0.8], [UC + s * (BW - 0.15), -0.5], z(5.35), 0.92, PISK_SV, { krok: 0.36 });
  for (const u of [UC - BW + 0.18, UC + BW - 0.18]) K.box(G, u - 0.2, u + 0.2, -0.95, -0.62, z(5.35), z(6.32), RIMSA);
  // párové korintské sloupy (3/4 sloupy) s patkou a hlavicí
  for (const c of C) for (const du of [-0.28, 0.28]) {
    const u = c + du;
    K.box(G, u - 0.26, u + 0.26, -0.44, 0.02, z(6.32), z(6.47), SLOUP_TM);
    K.valec(G, u, -0.19, 0.19, z(6.47), z(8.5), 8, SLOUP);
    K.jehlan(G, u, -0.19, 0.2, 0.3, z(8.5), z(8.86), 8, SLOUP, { buf: 'X' });
    K.box(G, u - 0.32, u + 0.32, -0.52, 0.02, z(8.86), z(8.96), SLOUP_TM);
  }
  // okna patra: kamenná šambrána, hnědý rám s křížem, parapet, nadokenní římsa; uprostřed balkonové dveře
  OSY.forEach((u, k) => {
    const w = k === 3 ? 1.2 : 1.1, a = w / 2, h0 = k === 3 ? 5.42 : 6.32, h1 = 8.15;
    plocha(u - a - 0.14, u + a + 0.14, h0 - 0.02, h1 + 0.14, PISK_SV, 0.02);
    plocha(u - a, u + a, h0, h1, SKLO, 0.04, sviti(u, 7));
    const tr = h0 + (h1 - h0) * 0.7;
    for (const [u0, u1, g0, g1] of [[u - a, u - a + 0.07, h0, h1], [u + a - 0.07, u + a, h0, h1], [u - a, u + a, h1 - 0.07, h1], [u - a, u + a, h0, h0 + 0.07], [u - 0.035, u + 0.035, h0, h1], [u - a, u + a, tr - 0.035, tr + 0.035]]) plocha(u0, u1, g0, g1, RAM, 0.06);
    plocha(u - a - 0.2, u + a + 0.2, h1 + 0.14, h1 + 0.3, PISK_SV, 0.03);
    blok(u - a - 0.32, u + a + 0.32, h1 + 0.3, h1 + 0.44, 0.2, RIMSA);
  });
  // kladí: architráv, vlys s okénky mezaninu a rozetami nad sloupy (předsazené nad páry), zubořez, korunní římsa s plechem
  blok(0, L, 8.96, 9.18, 0.12, RIMSA);
  for (const c of C) {
    blok(Math.max(0, c - PODW), Math.min(L, c + PODW), 8.96, 9.82, 0.46, RIMSA);
    plocha(c - 0.17, c + 0.17, 9.36, 9.66, PISK_TM, 0.47);
  }
  for (const u of OSY) {
    plocha(u - 0.47, u + 0.47, 9.3, 9.72, PISK_SV, 0.02);
    plocha(u - 0.4, u + 0.4, 9.36, 9.66, SKLO, 0.035, sviti(u, 9));
    plocha(u - 0.035, u + 0.035, 9.36, 9.66, RAM, 0.045);
  }
  blok(0, L, 9.82, 10.0, 0.56, RIMSA_TM);
  blok(0, L, 10.0, 10.4, 0.76, RIMSA, LEM);
  // atika: podstavce nad páry sloupů s dvojicí váz (agáve), balustráda, uprostřed deska s nápisem a kartuše se znakem a korunou
  const PA = 0.48;
  for (let k = 0; k < 8; k++) {
    const u0 = k === 0 ? 0 : C[k] - PA, u1 = k === 7 ? L : C[k] + PA;
    K.box(G, u0, u1, -0.06, 0.42, z(10.4), z(11.32), ATIKA);
    K.box(G, u0 - (k === 0 ? 0 : 0.06), u1 + (k === 7 ? 0 : 0.06), -0.12, 0.48, z(11.32), z(11.42), RIMSA);
    for (const du of [-0.24, 0.24]) {
      K.rotace(G, C[k] + du, 0.18, z(11.42), [[0.09, 0], [0.13, 0.06], [0.19, 0.18], [0.16, 0.3], [0.1, 0.35], [0.15, 0.42]], 6, VAZA, { buf: 'X' });
      K.jehlan(G, C[k] + du, 0.18, 0.2, 0.02, z(11.84), z(12.12), 5, AGAVE, { buf: 'X' });
    }
  }
  for (let k = 0; k < 7; k++) if (k !== 3) K.balustrada(G, [C[k] + PA, 0.18], [C[k + 1] - PA, 0.18], z(10.4), 0.78, ATIKA, { krok: 0.34 });
  {
    const u0 = C[3] + PA, u1 = C[4] - PA, w = u1 - u0;
    K.box(G, u0, u1, -0.05, 0.4, z(10.4), z(11.18), ATIKA);
    plocha(u0 + 0.3, u1 - 0.3, 10.62, 10.96, PISK_TM, 0.06);          // nápis OKRESNÍ DŮM
    const c0 = u0 + 0.12, cw = w - 0.24;
    const prof = [[0, 11.18], [cw, 11.18], [cw, 11.55], [cw - 0.1, 11.95], [cw - 0.32, 12.25], [cw - 0.62, 12.45], [cw / 2 + 0.22, 12.55], [cw / 2 - 0.22, 12.55], [0.62, 12.45], [0.32, 12.25], [0.1, 11.95], [0, 11.55]];
    K.profil(G, [c0, 0.3], [c0 + cw, 0.3], prof, 0.32, ATIKA);
    tvar(Array.from({ length: 12 }, (_, i) => [UC + Math.cos(i / 12 * 2 * Math.PI) * 0.46, 11.86 + Math.sin(i / 12 * 2 * Math.PI) * 0.56]), 0.05, PISK_TM);
    tvar([[UC - 0.27, 12.2], [UC - 0.27, 11.72], [UC, 11.45], [UC + 0.27, 11.72], [UC + 0.27, 12.2]], 0.07, K.sv(PISK_TM, 0.84));   // štít znaku
    K.box(G, UC - 0.24, UC + 0.24, 0.0, 0.26, z(12.5), z(12.72), PISK_TM);
    for (const du of [-0.16, 0, 0.16]) K.jehlan(G, UC + du, 0.13, 0.08, 0, z(12.72), z(12.9), 4, PISK_TM, { buf: 'X' });
  }

  // ---------- zadní výstavní sál (1. ring): plochá střecha ~5,2 m, dva pásy světlíků, klimatizace ----------
  const HSAL = 5.2;
  for (const e of K.hrany(G, PB)) {
    const m = [(e.A[0] + e.B[0]) / 2 + e.n[0] * 0.3, (e.A[1] + e.B[1]) / 2 + e.n[1] * 0.3];
    if (K.vPolygonu(m[0], m[1], PF)) continue;                          // zeď k přednímu křídlu
    K.quad('X', G, [...e.A, K.dno], [...e.B, K.dno], [...e.B, z(HSAL + 0.25)], [...e.A, z(HSAL + 0.25)], ZED0);
    K.quad('X', G, [e.A[0] + e.n[0] * 0.03, e.A[1] + e.n[1] * 0.03, K.dno], [e.B[0] + e.n[0] * 0.03, e.B[1] + e.n[1] * 0.03, K.dno],
      [e.B[0] + e.n[0] * 0.03, e.B[1] + e.n[1] * 0.03, z(0.55)], [e.A[0] + e.n[0] * 0.03, e.A[1] + e.n[1] * 0.03, z(0.55)], SOKL0);
    const Fe = G.sub(e.A[0], e.A[1], Math.atan2(e.B[1] - e.A[1], e.B[0] - e.A[0]));
    K.box(Fe, 0, e.L, e.soused > 0.5 ? 0 : -0.06, 0.3, z(HSAL + 0.25), z(HSAL + 0.38), LISTA);
    if (e.soused < 0.5 && e.L > 9 && e.n[1] > 0.8) K.dvere(Fe, [0, 0], [1000, 0], e.L / 2, 2.4, z(2.7), { barva: SKLO, ram: LISTA, ramS: 0.12, h0: K.vyskaF(Fe, e.L / 2, -0.5) + 0.05 });
  }
  K.deska(G, PB, z(HSAL), PLOCHA, { buf: 'R' });
  for (const [t0, t1] of [[3.3, 5.9], [-2.1, 0.5]]) {
    K.box(K.F, -10.8, 0.2, t0, t1, z(HSAL), z(HSAL + 0.3), LISTA);
    K.sedlo(K.F, -10.8, 0.2, t0, t1, z(HSAL + 0.3), 0.55, SVETLIK, { presah: 0.04, tasky: false, stit: SVETLIK_R });
  }
  for (const s0 of [-4.75, -1.75]) {
    K.box(K.F, s0, s0 + 1.7, -4.5, -3.55, z(HSAL), z(HSAL + 0.85), KLIMA);
    for (const ds of [0.45, 1.25]) K.jehlan(K.F, s0 + ds, -4.02, 0.32, 0.32, z(HSAL + 0.85), z(HSAL + 0.87), 8, '#55595b', { buf: 'X', vicko: true });
  }
}
