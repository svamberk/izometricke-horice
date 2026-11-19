// Bývalá spořitelna v Hořicích (nám. Jiřího z Poděbrad 342, dnes MěÚ), novorenesance 1864.
// Podle fotek z Commons (fotky/radnice 01, 03, 04; fotky/namesti 12, 13), ortofota a laseru ČÚZK. Poznámky: podklady-soukrome/pamatky/sporitelna/model.md
// Půdorys z dat (5 vrcholů): jižní průčelí 8 os, východní (do ulice) 5 + 3 (rizalit s vysokými okny sálu) + 5 os, severní do náměstí 7 os,
// západ: štítové zdi k radnici a sousedům. Střecha: tři křídla kolem dvou zastřešených dvorků s příčným křídlem (podle laseru a ortofota).
export default function (M, K) {
  const G = K.ramec(M.ram.x, M.ram.y, M.g, 0);                 // s = východ, t = sever, h = výška nad M.g
  const P = K.pudorys(0, G, 0.3), n = P.length;                 // proti směru hodin
  // ---------- barvy (tlumené, podle fotek) ----------
  const ZED = '#e4dbc8', ZED_ZAD = '#d9d0bd', PISK = '#bba383', PISK_SV = '#ccb894', PISK_TM = '#a08a69', SOKL = '#93806a',
    ROH = '#ad9675', RAM = '#d2bb92', PIL = '#ddcdab', RIMSA = '#dbcdae', VAZA = '#c6b08b', SKLO = '#48525d', SKLO_P = '#9aa3a2',
    DREVO = '#a9703f', DVERE = '#5b4433', ZELEZO = '#2b2b2f', STRECHA = '#4d5158', PLOCHA = '#46494f', CIHLA = '#93604b', SVETLIK = '#8fa3ae', SKLO_S = '#93a9b3';
  // ---------- výšky (m nad M.g; laser: římsa ~14,9, hřebeny 17,5–18,9, dvorky ~16,2) ----------
  const H_PR = 5.0, H_KOR = 5.45, H_FR = 12.85, H_RI = 14.25, H_RT = 14.85, H_E = 15.0, H_R = 18.4, H_C = 16.2, H_X = 17.9;
  const A0 = [0, 0];

  // ---------- hrany půdorysu ----------
  const ed = [];
  for (let i = 0; i < n; i++) {
    const A = P[i], B = P[(i + 1) % n], L = Math.hypot(B[0] - A[0], B[1] - A[1]), dir = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
    const nv = [dir[1], -dir[0]];                                // vnější normála
    const typ = nv[1] < -0.7 ? 'J' : nv[0] > 0.7 ? 'V' : nv[1] > 0.7 ? 'S' : 'Z';
    ed.push({ i, A, B, L, dir, typ, F: G.sub(A[0], A[1], Math.atan2(dir[1], dir[0])) });   // F: s = u podél zdi, vnějšek = −t
  }
  const volna = ed.map((e) => e.typ !== 'Z');
  // rovnoběžné odsazení s hloubkou pro každou hranu zvlášť (d > 0 dovnitř)
  const odsadHrany = (d) => {
    const Ln = ed.map((e) => ({ p: [e.A[0] - e.dir[1] * d[e.i], e.A[1] + e.dir[0] * d[e.i]], dir: e.dir }));
    return P.map((_, j) => {
      const a = Ln[(j + n - 1) % n], b = Ln[j], den = a.dir[0] * b.dir[1] - a.dir[1] * b.dir[0];
      if (Math.abs(den) < 1e-6) return b.p;
      const tt = ((b.p[0] - a.p[0]) * b.dir[1] - (b.p[1] - a.p[1]) * b.dir[0]) / den;
      return [a.p[0] + a.dir[0] * tt, a.p[1] + a.dir[1] * tt];
    });
  };
  const uNa = (e, X) => (X[0] - e.A[0]) * e.dir[0] + (X[1] - e.A[1]) * e.dir[1];
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

  // ---------- pomocné tvary na zdi (rámec hrany: u podél, o = výstupek ven) ----------
  const blok = (F, u0, u1, h0, h1, o, col, o0 = -0.02, top) => K.box(F, u0, u1, -o, -o0, h0, h1, col, top ? { top } : {});
  const plocha = (F, u0, u1, h0, h1, col, o = 0) => K.quad('X', F, [u0, -o, h0], [u1, -o, h0], [u1, -o, h1], [u0, -o, h1], col);
  const okno = (F, u, w, h0, h1, o) => K.okna(F, A0, [1000, 0], { pozice: [u], pocet: 1, sirka: w, rady: [[h0, h1]], ...o });
  const archivolta = (F, u, hs, r0, r1, o = 0.035, m = 8) => {   // kamenný oblouk z klenáků kolem okna v přízemí
    for (let k = 0; k < m; k++) {
      const a0 = Math.PI * k / m, a1 = Math.PI * (k + 1) / m, p = (r, a) => [u + Math.cos(a) * r, -o, hs + Math.sin(a) * r];
      K.quad('X', F, p(r0, a0), p(r1, a0), p(r1, a1), p(r0, a1), k % 2 ? PISK_SV : K.sv(PISK_SV, 0.93));
    }
  };
  const ovalOkno = (F, u, h, rx = 0.34, ry = 0.24) => {           // volské oko ve vlysu
    const m = 10, o = 0.05, p = (r, a) => [u + Math.cos(a) * rx * r, -o, h + Math.sin(a) * ry * r];
    const aw = [K.hash(F.x + u * 1.7, F.y + h) < 0.3 ? 0.55 : 0, 1, 0, 0];
    for (let k = 0; k < m; k++) {
      const a0 = 2 * Math.PI * k / m, a1 = 2 * Math.PI * (k + 1) / m;
      K.tri('X', F, [u, -o, h], p(1, a0), p(1, a1), SKLO, aw);
      K.quad('X', F, p(1, a0), p(1.5, a0), p(1.5, a1), p(1, a1), RAM);
    }
  };
  const fronton = (F, u, h, w) => {                               // stupňovitý nadokenní fronton (piano nobile)
    const a = w / 2 + 0.32, b = w * 0.27 + 0.18, c = w * 0.1 + 0.14;
    K.profil(F, A0, [1000, 0], [[u - a, h], [u + a, h], [u + a, h + 0.22], [u + b, h + 0.22], [u + b, h + 0.46], [u + c, h + 0.46],
      [u + c, h + 0.7], [u - c, h + 0.7], [u - c, h + 0.46], [u - b, h + 0.46], [u - b, h + 0.22], [u - a, h + 0.22]], 0.16, RAM, { od: 0.02 });
  };
  const zabradli = (F, A, B, h, v) => {                          // železné zábradlí balkonu
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), Z = F.sub(A[0], A[1], Math.atan2(B[1] - A[1], B[0] - A[0]));
    K.box(Z, 0, L, -0.04, 0.04, h + v - 0.07, h + v, ZELEZO);
    K.box(Z, 0, L, -0.03, 0.03, h + 0.08, h + 0.16, ZELEZO);
    const m = Math.max(2, Math.round(L / 0.19));
    for (let k = 0; k <= m; k++) { const u = k * L / m; K.box(Z, u - 0.035, u + 0.035, -0.03, 0.03, h, h + v - 0.07, ZELEZO); }
  };
  const balkon = (F, u, w, d = 0.95) => {
    K.box(F, u - w / 2, u + w / 2, -d, 0.02, H_KOR - 0.02, H_KOR + 0.16, RIMSA);
    const nk = Math.max(2, Math.round(w / 2.6) + 1);
    for (let k = 0; k < nk; k++) { const uk = u - w / 2 + 0.3 + k * (w - 0.6) / (nk - 1); K.box(F, uk - 0.14, uk + 0.14, -d + 0.15, 0.02, H_PR - 0.55, H_KOR - 0.02, RIMSA); }
    const h = H_KOR + 0.16, v = 1.0, a = u - w / 2 + 0.06, b = u + w / 2 - 0.06, t = -d + 0.06;
    zabradli(F, [a, t], [b, t], h, v); zabradli(F, [a, -0.02], [a, t], h, v); zabradli(F, [b, t], [b, -0.02], h, v);
  };
  const vaza = (F, u) => {                                        // podstavec a váza (šiška) nad korunní římsou
    K.box(F, u - 0.26, u + 0.26, -0.58, -0.06, H_RT, H_RT + 0.42, VAZA);
    K.rotace(F, u, -0.32, H_RT + 0.42, [[0.13, 0], [0.24, 0.12], [0.27, 0.3], [0.21, 0.5], [0.11, 0.68], [0.01, 0.8]], 6, VAZA, { buf: 'X' });
  };
  const terenU = (F, u) => K.vyskaF(F, u, -0.6);

  // ---------- průčelí ----------
  // c: osy [{u, p (přízemí: okno | dvere | brana | velke), b (balkon), v (vysoké okno sálu)}], rohy [[u0, u1]], pil [u], vazy [u],
  //    balkony [[u, w]], sokl (vršek soklu), ext [začátek, konec] (římsy přetažené za roh), relief u
  function fasada(e, c) {
    const F = e.F, L = e.L, [x0, x1] = c.ext;
    plocha(F, 0, L, K.dno, H_PR, PISK);
    plocha(F, 0, L, H_PR, H_E, ZED);
    K.pasy(F, A0, [L, 0], c.sokl, H_PR - 0.1, 0.55, PISK_TM, { od: 0.02 });   // bosáž přízemí
    // sokl mezi dveřmi
    const dv = c.osy.filter((q) => q.p === 'dvere' || q.p === 'brana').map((q) => [q.u - (q.p === 'brana' ? 1.4 : 0.75), q.u + (q.p === 'brana' ? 1.4 : 0.75)]);
    let u0 = -x0;
    for (const [a, b] of [...dv, [L + x1, L + x1]]) { if (a - u0 > 0.1) blok(F, u0, a, K.dno, c.sokl, 0.12, SOKL); u0 = b; }
    // přízemí: okna a dveře v obloucích
    for (const q of c.osy) {
      const tb = terenU(F, q.u) + 0.05;
      if (q.p === 'okno') {
        okno(F, q.u, 1.2, 1.3, 3.2, { oblouk: 'pul', sklo: SKLO_P, ram: null, parapet: false, pricle: DREVO });
        archivolta(F, q.u, 3.2, 0.62, 1.05);
        blok(F, q.u - 0.75, q.u + 0.75, 1.1, 1.3, 0.12, PISK_SV);
      } else if (q.p === 'velke') {
        okno(F, q.u, 2.4, 1.0, 3.4, { oblouk: 'pul', sklo: SKLO_P, ram: null, parapet: false, pricle: DREVO });
        archivolta(F, q.u, 3.4, 1.22, 1.62);
        blok(F, q.u - 1.35, q.u + 1.35, 0.8, 1.0, 0.12, PISK_SV);
      } else if (q.p === 'brana') {
        okno(F, q.u, 2.5, tb, 3.3, { oblouk: 'pul', sklo: DVERE, ram: null, parapet: false, sviti: 0 });
        archivolta(F, q.u, 3.3, 1.27, 1.7);
      } else {
        okno(F, q.u, 1.25, tb, 3.2, { oblouk: 'pul', sklo: SKLO, ram: null, parapet: false, pricle: DREVO });
        okno(F, q.u, 1.25, tb, Math.max(tb + 0.5, 1.9), { sklo: DVERE, ram: null, parapet: false, sviti: 0, od: 0.05 });
        archivolta(F, q.u, 3.2, 0.64, 1.07);
      }
    }
    // kordonová římsa nad přízemím
    blok(F, -x0, L + x1, H_PR, H_KOR, 0.26, RIMSA, -0.02, K.sv(RIMSA, 1.06));
    // nárožní a rizalitové pásy (bosované)
    for (const [a, b] of c.rohy) { blok(F, a, b, H_KOR, H_RI, 0.07, ROH); K.pasy(F, [a, 0], [b, 0], H_KOR, H_RI, 0.55, K.sv(ROH, 0.82), { od: 0.08 }); }
    // pilastry s hlavicemi
    for (const u of c.pil) { blok(F, u - 0.25, u + 0.25, H_KOR, H_FR - 0.4, 0.1, PIL); blok(F, u - 0.38, u + 0.38, H_FR - 0.45, H_FR + 0.05, 0.17, VAZA); }
    // okna pater
    for (const q of c.osy) {
      if (q.v) {                                                   // vysoké okno sálu přes dvě patra
        okno(F, q.u, 1.7, 5.75, 11.0, { oblouk: 'pul', sklo: SKLO, ram: RAM, ramS: 0.2, pricle: DREVO, parapet: false });
        ovalOkno(F, q.u, 13.55);
        continue;
      }
      const dole = q.b ? 5.7 : 6.05;
      okno(F, q.u, 1.3, dole, 8.2, { sklo: SKLO, ram: RAM, ramS: 0.19, pricle: DREVO, parapet: !q.b });
      fronton(F, q.u, 8.4, 1.3);
      if (!q.b) blok(F, q.u - 0.72, q.u + 0.72, 5.5, 5.88, 0.06, RAM);              // parapetní deska s reliéfem
      okno(F, q.u, 1.25, 10.0, 11.9, { sklo: SKLO, ram: RAM, ramS: 0.18, pricle: DREVO });
      blok(F, q.u - 0.92, q.u + 0.92, 12.02, 12.3, 0.17, RAM);                       // nadokenní římsa
      ovalOkno(F, q.u, 13.55);
    }
    if (c.relief !== undefined) blok(F, c.relief - 0.55, c.relief + 0.55, 6.25, 7.9, 0.09, RAM);   // znak města
    for (const [u, w] of c.balkony) balkon(F, u, w);
    // vlys, konzoly (atlanti), korunní římsa, vázy
    blok(F, -x0, L + x1, H_FR - 0.08, H_FR + 0.1, 0.1, RIMSA);
    for (const u of c.vazy) blok(F, u - 0.2, u + 0.2, H_FR + 0.1, H_RI, 0.2, VAZA);
    blok(F, -x0, L + x1, H_RI, H_RI + 0.25, 0.34, RIMSA);
    blok(F, -x0 * 1.8, L + x1 * 1.8, H_RI + 0.25, H_RT, 0.62, RIMSA, -0.02, K.sv(RIMSA, 1.05));
    for (const u of c.vazy) vaza(F, u);
  }

  const osyRovne = (L, nn, sp) => Array.from({ length: nn }, (_, k) => L / 2 + (k - (nn - 1) / 2) * sp);
  const mezi = (us) => us.slice(1).map((u, k) => (u + us[k]) / 2);
  const RR = 0.9;                                                  // šířka nárožního pásu
  for (const e of ed) {
    const L = e.L, ext = [volna[(e.i + n - 1) % n] ? 0.34 : 0, volna[(e.i + 1) % n] ? 0.34 : 0];
    if (e.typ === 'J') {                                           // jižní průčelí: 8 os, brána v 2. ose, velké okno v 7., balkony nad nimi
      const us = osyRovne(L, 8, 3.05), m = mezi(us);
      const pr = ['dvere', 'brana', 'dvere', 'dvere', 'dvere', 'dvere', 'velke', 'okno'];
      fasada(e, { osy: us.map((u, k) => ({ u, p: pr[k], b: k === 1 || k === 6 })), rohy: [[0, RR], [L - RR, L]], pil: [m[0], m[1], m[5], m[6]],
        vazy: [0.45, ...m, L - 0.45], balkony: [[us[1], 3.7], [us[6], 3.7]], sokl: -0.6, ext: [0.34, ext[1]], relief: m[3] });
    } else if (e.typ === 'S') {                                    // severní průčelí do náměstí: 7 os (od východu), velké okno 2. osa, brána 6. osa
      const us = osyRovne(L, 7, 2.84), m = mezi(us);
      const pr = ['dvere', 'velke', 'dvere', 'okno', 'okno', 'brana', 'okno'];
      fasada(e, { osy: us.map((u, k) => ({ u, p: pr[k], b: k === 1 || k === 5 })), rohy: [[0, RR], [L - RR, L]], pil: [m[0], m[1], m[4], m[5]],
        vazy: [0.45, ...m, L - 0.45], balkony: [[us[1], 3.7], [us[5], 3.7]], sokl: 0.65, ext });
    } else if (e.typ === 'V') {                                    // východní průčelí: 5 + rizalit 3 vysoká okna sálu + 5 os
      const kr = (L - 10.17) / 2, r0 = kr, r1 = L - kr, sp = 2.63;
      const jih = Array.from({ length: 5 }, (_, k) => kr - 1.17 - (4 - k) * sp), sever = jih.map((u) => L - u).reverse();
      const riz = [L / 2 - 3.02, L / 2, L / 2 + 3.02];
      const osy = [...jih.map((u) => ({ u, p: 'okno' })), ...riz.map((u) => ({ u, p: 'okno', v: true })), ...sever.map((u) => ({ u, p: 'okno' }))];
      fasada(e, { osy, rohy: [[0, RR], [L - RR, L], [r0, r0 + 1.0], [r1 - 1.0, r1]], pil: mezi(riz),
        vazy: [...mezi(jih), r0 + 0.5, ...mezi(riz), r1 - 0.5, ...mezi(sever)], balkony: [[L / 2, r1 - r0]], sokl: 0.7, ext });
    }
  }

  // ---------- střecha: křídla kolem dvou zastřešených dvorků ----------
  const dR = ed.map((e) => ({ J: 5.4, V: 7.0, S: 5.0, Z: 0 })[e.typ]), dI = ed.map((e) => ({ J: 8.2, V: 12.0, S: 8.0, Z: 0 })[e.typ]);
  const RP = odsadHrany(dR), IP = odsadHrany(dI);
  const awR = (h0, h1) => [1, G.P(0, 0, h1)[1], G.P(0, 0, h0)[1], 0];
  for (const e of ed) {
    if (!volna[e.i]) continue;
    const i = e.i, j = (i + 1) % n;
    K.quad('R', G, [...P[i], H_E], [...P[j], H_E], [...RP[j], H_R], [...RP[i], H_R], STRECHA, awR(H_E, H_R));
    K.quad('R', G, [...RP[i], H_R], [...RP[j], H_R], [...IP[j], H_C], [...IP[i], H_C], STRECHA, awR(H_C, H_R));
  }
  K.deska(G, IP, H_C, PLOCHA, { buf: 'R' });                     // střechy dvorků

  // ---------- západní a severozápadní štítové zdi (k radnici a sousedům) ----------
  const Wz = ed.filter((e) => e.typ === 'Z').sort((a, b) => b.L - a.L), ez = Wz[0];   // ez = dlouhá západní zeď
  for (const e of Wz) {
    const F = e.F, L = e.L, i = e.i, j = (i + 1) % n, pv = volna[(i + n - 1) % n], nv = volna[j];
    plocha(F, 0, L, K.dno, H_E, ZED_ZAD);
    const prof = [[0, H_E], [L, H_E]];
    if (nv) prof.push([uNa(e, RP[j]), H_R], [uNa(e, IP[j]), H_C]); else prof.push([L, H_C]);
    if (pv) prof.push([uNa(e, IP[i]), H_C], [uNa(e, RP[i]), H_R]); else prof.push([0, H_C]);
    K.profil(F, A0, [L, 0], prof, 0.3, ZED_ZAD, { od: -0.3, bok: '#9b968c' });   // oplechovaná koruna štítové zdi
  }
  // obnažená část západní zdi jižního křídla (nad nízkým sousedem) a malý dvorek u radnice: jednoduchá okna, bosáž, římsy kolem rohu
  if (ez) {
    const F = ez.F, L = ez.L;
    // kde končí vysoký soused (821e7b55): římsy a okna jen na části nad nízkým domkem, s odstupem 0,4 m
    const vysokySoused = (u) => { const [x, y] = F.xy(u, -0.5), q = M.okoli.find((o) => K.vPolygonu(x, y, o.p)); return q && q.e - M.g > 5; };
    let a = L - 0.3; while (a > L - 9 && !vysokySoused(a - 0.25)) a -= 0.25;
    a = Math.min(a + 0.4, L - 6.5);
    plocha(F, a, L, K.dno, H_PR, PISK, 0.005);
    K.pasy(F, [a, 0], [L, 0], 0.7, H_PR - 0.1, 0.55, PISK_TM, { od: 0.025 });
    plocha(F, a, L, H_PR, H_E, ZED, 0.005);
    blok(F, a, L + 0.34, H_PR, H_KOR, 0.26, RIMSA, -0.02, K.sv(RIMSA, 1.06));
    blok(F, L - RR, L, H_KOR, H_RI, 0.07, ROH); K.pasy(F, [L - RR, 0], [L, 0], H_KOR, H_RI, 0.55, K.sv(ROH, 0.82), { od: 0.08 });
    for (const u of [L - 2.3, L - 5.3]) {
      okno(F, u, 1.25, 6.05, 8.2, { sklo: SKLO, ram: RAM, ramS: 0.17, pricle: DREVO });
      okno(F, u, 1.2, 10.0, 11.9, { sklo: SKLO, ram: RAM, ramS: 0.16, pricle: DREVO });
      blok(F, u - 0.85, u + 0.85, 8.35, 8.6, 0.14, RAM);
      ovalOkno(F, u, 13.55);
    }
    okno(F, L - 3.8, 1.2, 1.3, 3.2, { oblouk: 'pul', sklo: SKLO_P, ram: null, parapet: false, pricle: DREVO });
    archivolta(F, L - 3.8, 3.2, 0.62, 1.05);
    blok(F, a, L + 0.34, H_FR - 0.08, H_FR + 0.1, 0.1, RIMSA);
    blok(F, a, L + 0.34, H_RI, H_RI + 0.25, 0.34, RIMSA);
    blok(F, a, L + 0.62, H_RI + 0.25, H_RT, 0.62, RIMSA, -0.02, K.sv(RIMSA, 1.05));
    for (const u of [2.7]) {                                      // dvorek mezi radnicí a spořitelnou
      okno(F, u, 1.1, 6.1, 8.0, { sklo: SKLO, ram: null, pricle: DREVO });
      okno(F, u, 1.1, 10.0, 11.7, { sklo: SKLO, ram: null, pricle: DREVO });
    }
  }

  // ---------- příčné křídlo mezi dvorky (sedlo, hřeben V–Z) se světlíky ----------
  if (ez) {
    const sW = (t) => ez.A[0] + (t - ez.A[1]) * (ez.B[0] - ez.A[0]) / (ez.B[1] - ez.A[1]);
    const t0 = -3.5, t1 = 4.5, tm = 0.5, s1 = 3.6, aw = awR(H_C, H_X);
    K.quad('R', G, [sW(t0), t0, H_C], [s1, t0, H_C], [s1, tm, H_X], [sW(tm), tm, H_X], STRECHA, aw);
    K.quad('R', G, [sW(tm), tm, H_X], [s1, tm, H_X], [s1, t1, H_C], [sW(t1), t1, H_C], STRECHA, aw);
    K.tri('X', G, [sW(t0), t0, H_C], [sW(t1), t1, H_C], [sW(tm), tm, H_X], ZED_ZAD);
    const hJ = (t) => H_C + (t - t0) / (tm - t0) * (H_X - H_C) + 0.05, hS = (t) => H_C + (t1 - t) / (t1 - tm) * (H_X - H_C) + 0.05;
    for (const [a, b] of [[-10.6, -8.6], [-8.2, -6.2]]) {
      K.quad('X', G, [a, t0 + 0.7, hJ(t0 + 0.7)], [b, t0 + 0.7, hJ(t0 + 0.7)], [b, tm - 0.3, hJ(tm - 0.3)], [a, tm - 0.3, hJ(tm - 0.3)], SVETLIK);
      K.quad('X', G, [a, tm + 0.3, hS(tm + 0.3)], [b, tm + 0.3, hS(tm + 0.3)], [b, t1 - 0.7, hS(t1 - 0.7)], [a, t1 - 0.7, hS(t1 - 0.7)], SVETLIK);
    }
    // prosklené střechy dvorků (nízká sedla ze skla na rámu)
    for (const [a, b, c0, c1] of [[-9.0, -4.0, 6.6, 9.4], [-10.0, -5.2, -8.6, -5.8]]) {
      K.box(G, a, b, c0, c1, H_C, H_C + 0.3, '#6c767c');
      K.sedlo(G, a, b, c0, c1, H_C + 0.3, 0.75, SKLO_S, { presah: 0.05, tasky: false, stit: '#7c878d' });
    }
  }

  // ---------- střešní okna a komíny ----------
  const eJ = ed.find((e) => e.typ === 'J'), eV = ed.find((e) => e.typ === 'V'), eS = ed.find((e) => e.typ === 'S');
  const stresniOkno = (e, a, f, wa, wf) => {                      // a = poloha podél průčelí (0–1), f = podíl cesty od okapu k hřebeni
    const d = dR[e.i], p = (aa, ff) => [e.A[0] + e.dir[0] * aa * e.L - e.dir[1] * ff * d, e.A[1] + e.dir[1] * aa * e.L + e.dir[0] * ff * d, H_E + ff * (H_R - H_E) + 0.06];
    K.quad('X', G, p(a - wa, f - wf), p(a + wa, f - wf), p(a + wa, f + wf), p(a - wa, f + wf), SVETLIK);
  };
  if (eJ) for (const a of [0.06, 0.11, 0.25, 0.3, 0.44, 0.49, 0.63, 0.73, 0.79]) stresniOkno(eJ, a, 0.3, 0.5 / eJ.L, 0.12);
  if (eV) for (const a of [0.16, 0.23, 0.29, 0.775, 0.876]) stresniOkno(eV, a, 0.45, 0.5 / eV.L, 0.09);
  const komin = (X, top) => { K.box(G, X[0] - 0.35, X[0] + 0.35, X[1] - 0.45, X[1] + 0.45, H_C, top, CIHLA); K.box(G, X[0] - 0.43, X[0] + 0.43, X[1] - 0.53, X[1] + 0.53, top, top + 0.14, '#6e5d52'); };
  if (eJ && eV && eS) {
    komin(lerp(RP[eJ.i], RP[(eJ.i + 1) % n], 0.72), 19.3); komin(lerp(RP[eJ.i], RP[(eJ.i + 1) % n], 0.16), 18.9);
    komin(lerp(RP[eV.i], RP[(eV.i + 1) % n], 0.55), 19.7);
    komin(lerp(RP[eS.i], RP[(eS.i + 1) % n], 0.42), 19.3); komin(lerp(RP[eS.i], RP[(eS.i + 1) % n], 0.78), 19.3);
  }
}
