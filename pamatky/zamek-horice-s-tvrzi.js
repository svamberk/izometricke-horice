// Zámek s tvrzí v Hořicích (Riegrova čp. 1, ÚSKP 32051/6-1160).
// Tři budovy z dat: západní křídlo (4693f871) = hlavní jednopatrová zámecká budova, jejíž jižní konec je příčná „hlava“
// s bránou do dvora a vikýřem s volským okem; hlava sahá i do západního konce jižní hospodářské budovy (8d805fab, laser i ortofoto),
// zbytek hospodářské budovy je přízemní s plechovou střechou; uprostřed dvora zbytek tvrze (b9ad87e6).
// Podle fotek z Commons (fotky/zamek 01–05), ortofota a laseru ČÚZK (DMP 1G). Poznámky: podklady-soukrome/pamatky/zamek-horice-s-tvrzi/model.md
export default function (M, K) {
  // ---------- barvy (tlumené, podle fotek) ----------
  const HREB = '#a3624b', ZED = '#dcc182', ZED_DV = '#d3b87b', SAMB = '#ebe2c8', RIMSA = '#e5dbbf', SOKL = '#a39b8e', TASKY = '#8d5646',
    SKLO = '#39424d', RAMO = '#5b4536', MRIZ = '#2c2b2c', PORTAL = '#e2d8bc', PORTAL2 = '#d2c7a9', VRATA = '#5a3b2b',
    ERB = '#a43a2f', SLUN = '#efebe0', KOMIN = '#8b5a48', NEREZ = '#aab0b5', ROURA = '#9c9e9e';
  const TVRZ = '#9e9a91', SKVRNY = ['#b39672', '#a68c6d', '#c0a17a'], PLECH = '#974b3c', PLECH_TM = '#7a3b30', DREVO = '#4b3b2e';
  const HOSP = '#cab58d', HOSP_SOKL = '#a29784', HOSP_STR = '#8b4d3e';

  // ---------- data ----------
  const D = M.data, OX = D.ram.x - M.ram.x, OY = D.ram.y - M.ram.y;
  const ring = (pre) => { const b = (D.budovy || []).find((q) => q.oid.startsWith(pre)); return b ? b.ring.map(([x, y]) => [x - OX, y - OY]) : null; };
  const RW = ring('4693f871'), RT = ring('b9ad87e6'), RO = ring('8d805fab');
  const nej = (R, f) => R.reduce((p, q) => (f(q) < f(p) ? q : p));
  const blizko = (P, a, b) => nej(P, (q) => Math.hypot(q[0] - a, q[1] - b));
  const med = (v) => { const s = v.slice().sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

  // ---------- pomocné tvary ----------
  // stěna A -> B v rámci Fr (vnějšek vpravo): S.F má s = u podél zdi od A, t dovnitř (ven = −t)
  const stena = (Fr, A, B) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
    return { A, B, L, d, F: Fr.sub(A[0], A[1], Math.atan2(d[1], d[0])) };
  };
  const blok = (S, u0, u1, h0, h1, o, col, o0 = -0.02, top) => K.box(S.F, u0, u1, -o, -o0, h0, h1, col, top ? { top } : {});
  const plocha = (S, u0, u1, h0, h1, col, o = 0.02, aw) => K.quad('X', S.F, [u0, -o, h0], [u1, -o, h0], [u1, -o, h1], [u0, -o, h1], col, aw);
  const okno = (S, u, w, h0, h1, o = {}) => K.okna(S.F, [0, 0], [1000, 0], { pozice: [u], pocet: 1, sirka: w, rady: [[h0, h1]], ...o });
  // zeď jako plocha v bufferu 'X' (styl 5 v 'W' kreslí pod úrovní M.g falešné okno a tmaví spodek, na svahu to ruší)
  const zed = (Fr, A, B, h0, h1, col) => K.quad('X', Fr, [...A, h0], [...B, h0], [...B, h1], [...A, h1], col);
  // sokl sledující terén před zdí (vršek = terén + v), po úsecích
  const sokl = (S, v, col, o = 0.025) => {
    const n = Math.max(1, Math.round(S.L / 1.5)), top = (u) => K.vyskaF(S.F, Math.min(S.L - 0.3, Math.max(0.3, u)), -0.8) + v;
    for (let i = 0; i < n; i++) { const u0 = S.L * i / n, u1 = S.L * (i + 1) / n; K.quad('X', S.F, [u0, -o, K.dno], [u1, -o, K.dno], [u1, -o, top(u1)], [u0, -o, top(u0)], col); }
  };
  // plechová střecha nad obdélníkem s0..s1 × t0..t1 (hřeben podél s, valby k0/k1, 0 = bez valby), drážky po spádu
  const plech = (Fr, s0, s1, t0, t1, h, v, col, o = {}) => {
    const p = o.p ?? 0.4, tm = (t0 + t1) / 2, hw = (t1 - t0) / 2, sl = v / hw, [k0, k1] = o.k || [hw, hw];
    const S0 = s0 - p, S1 = s1 + p, T0 = t0 - p, T1 = t1 + p, hE = h - p * sl, top = h + v, r0 = s0 + k0, r1 = s1 - k1;
    const DR = K.sv(col, 0.86), d = o.d ?? 0.9, w = 0.05, z = 0.03;
    K.quad('X', Fr, [S0, T0, hE], [S1, T0, hE], [r1, tm, top], [r0, tm, top], col);
    K.quad('X', Fr, [S1, T1, hE], [S0, T1, hE], [r0, tm, top], [r1, tm, top], col);
    if (k0 > 0) K.tri('X', Fr, [S0, T1, hE], [S0, T0, hE], [r0, tm, top], col);
    if (k1 > 0) K.tri('X', Fr, [S1, T0, hE], [S1, T1, hE], [r1, tm, top], col);
    const sk0 = k0 > 0 ? S0 : s0, sk1 = k1 > 0 ? S1 : s1;
    for (let s = sk0 + d / 2; s < sk1; s += d) for (const [T, sg] of [[T0, 1], [T1, -1]]) {        // drážky na dlouhých plochách
      let lam = 1;
      if (k0 > 0 && s < r0) lam = (s - S0) / (r0 - S0); else if (k1 > 0 && s > r1) lam = (S1 - s) / (S1 - r1);
      const t1_ = T + sg * lam * (tm - T0), h1_ = hE + lam * (top - hE);
      K.quad('X', Fr, [s - w, T, hE + z], [s + w, T, hE + z], [s + w, t1_, h1_ + z], [s - w, t1_, h1_ + z], DR);
    }
    for (const [k, S, rr, sg] of [[k0, S0, r0, 1], [k1, S1, r1, -1]]) if (k > 0) for (let t = T0 + d / 2; t < T1; t += d) {   // drážky na valbách
      const lam = 1 - Math.abs(t - tm) / (tm - T0);
      K.quad('X', Fr, [S, t - w, hE + z], [S, t + w, hE + z], [S + sg * lam * Math.abs(rr - S), t + w, hE + lam * (top - hE) + z], [S + sg * lam * Math.abs(rr - S), t - w, hE + lam * (top - hE) + z], DR);
    }
  };
  // nepravidelná skvrna opadané omítky na zdi (střed u, h; poloměry ru, rh)
  const skvrna = (S, u, h, ru, rh, col, seed) => {
    const n = 7, pts = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 0.65 + 0.35 * K.hash(seed, i); return [u + Math.cos(a) * ru * r, -0.015, h + Math.sin(a) * rh * r]; });
    for (let i = 1; i + 1 < n; i++) K.tri('X', S.F, pts[0], pts[i], pts[i + 1], col);
  };
  // kruh / mezikruží ve svislé rovině stěny (střed u, h; poloměry r0 < r1; o = odstup před lícem)
  const kruh = (S, u, h, r0, r1, o, col, n = 14, aw) => {
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, P = (r, a) => [u + Math.cos(a) * r, -o, h + Math.sin(a) * r];
      if (r0 > 0.001) K.quad('X', S.F, P(r0, a0), P(r1, a0), P(r1, a1), P(r0, a1), col, aw);
      else K.tri('X', S.F, [u, -o, h], P(r1, a0), P(r1, a1), col, aw);
    }
  };

  // =====================================================================================================
  // ZÁMEK: západní křídlo s příčnou hlavou na jihu (rámec G: počátek v JZ rohu, s = a na východ, t = b na sever podél křídla)
  // =====================================================================================================
  let G = null, HE = 0, HN = 0, ter = null;
  if (RW) {
    const SWc = nej(RW, ([x, y]) => x + y), NWc = nej(RW, ([x, y]) => x - y);
    G = K.ramec(SWc[0], SWc[1], M.g, Math.atan2(NWc[1] - SWc[1], NWc[0] - SWc[0]) - Math.PI / 2);
    const PW = RW.map(([x, y]) => G.st(x, y)), PO = RO ? RO.map(([x, y]) => G.st(x, y)) : null;
    const WN = blizko(PW, 0, 52)[1], WE = blizko(PW, 12.1, 52)[0], NK = blizko(PW, 13.7, 11.5), NKa = NK[0], NKb = NK[1];
    HN = PO ? blizko(PO, 13.7, 8)[1] : NKb;                                      // severní zeď hlavy (do dvora)
    HE = PO ? (blizko(PO, 19.4, 0.2)[0] + blizko(PO, 19.8, 2.4)[0]) / 2 : NKa;     // východní zeď hlavy (průjezd bránou je v ní)
    ter = (s, t) => K.vyskaF(G, s, t);
    const zR = med([[3, -2], [9.8, -2], [17, -2], [-2, 4], [-2, 18], [-2, 32], [-2, 46], [6, WN + 2], [WE + 2, 20], [WE + 2, 40], [16, HN + 2]].map(([s, t]) => ter(s, t)));

    // výšky (laser: okap ~8,6–8,8 m, hřebeny ~13,0 m nad terénem; členění podle fotky 01 měřené od okapu)
    const EH = zR + 8.7, RH = zR + 13.0, KOR = EH - 3.95;
    const OH0 = EH - 3.05, OH1 = EH - 1.0, OP0 = EH - 6.8, OP1 = EH - 5.05;

    // ---------- zdi ----------
    const tW = (RH - EH) / (WE / 2), tS = (RH - EH) / (HN / 2);
    const hNK = EH - tW * (NKa - WE);                                           // okap výklenku u dvora (pokračuje východní plocha střechy)
    const OBR = [[0, 0], [HE, 0], [HE, HN], [NKa, HN], [NKa, NKb], [WE, NKb], [WE, WN], [0, WN]];
    // hrany: 0 jih (průčelí s bránou), 1 východ hlavy, 2 sever hlavy (dvůr), 3–4 výklenek, 5 východ křídla (dvůr), 6 sever (ulice), 7 západ
    const E = OBR.map((A, i) => stena(G, A, OBR[(i + 1) % OBR.length]));
    E.forEach((S, i) => {
      const top = i === 3 || i === 4 ? hNK : EH;
      zed(G, S.A, S.B, K.dno, top, i === 0 || i === 7 || i === 6 ? ZED : ZED_DV);
      sokl(S, 0.55, SOKL);
    });
    K.tri('X', G, [NKa, NKb, hNK], [WE, NKb, hNK], [WE, NKb, EH], ZED_DV);    // šikmý vršek severní zdi výklenku
    // kordonová římsa (kolem celé stavby) a hlavní římsa pod okapem (jen plné zdi, výklenek je nižší)
    K.rimsa(G, OBR, KOR, 0.24, 0.11, RIMSA);
    const rims = [[0, 0.28, 0.28], [1, 0.28, 0.28], [2, 0.28, 0], [5, 0, 0.28], [6, 0.28, 0.28], [7, 0.28, 0.28]];
    for (const [i, e0, e1] of rims) {
      blok(E[i], -e0 * 0.5, E[i].L + e1 * 0.5, EH - 0.78, EH - 0.62, 0.14, RIMSA);
      blok(E[i], -e0, E[i].L + e1, EH - 0.62, EH - 0.38, 0.28, RIMSA, -0.02, K.sv(RIMSA, 1.04));
    }

    // ---------- okna ----------
    const oknoP = (S, u, slepe) => okno(S, u, 1.25, OH0, OH1, slepe ? { sklo: K.sv(ZED, 1.05), ram: SAMB, ramS: 0.17, sviti: 0 }
      : { sklo: SKLO, ram: SAMB, ramS: 0.17, pricle: RAMO });
    const oknoD = (S, u, mriz = true) => {
      okno(S, u, 1.2, OP0, OP1, { sklo: SKLO, ram: SAMB, ramS: 0.17, pricle: mriz ? MRIZ : RAMO });
      if (mriz) for (const du of [-0.33, 0.33]) plocha(S, u + du - 0.03, u + du + 0.03, OP0, OP1, MRIZ, 0.07);
    };
    const roura = (S, u, h1 = EH - 0.3) => blok(S, u - 0.07, u + 0.07, K.dno, h1, 0.2, ROURA, 0.06);

    // jižní průčelí hlavy: 5 os, v přízemí 3 okna s mřížemi, sluneční hodiny a portál brány pod 4. a 5. osou (fotky 01, 03)
    const SJ = E[0], OSY = [-2, -1, 0, 1, 2].map((k) => HE / 2 + k * 3.65), PC = (OSY[3] + OSY[4]) / 2;
    OSY.forEach((u) => oknoP(SJ, u, false));
    OSY.slice(0, 3).forEach((u) => oknoD(SJ, u));
    roura(SJ, 0.3); roura(SJ, HE - 0.3);
    // sluneční hodiny mezi 2. a 3. osou
    const SH = (OSY[1] + OSY[2]) / 2;
    plocha(SJ, SH - 0.72, SH + 0.72, EH - 6.35, EH - 4.65, SLUN, 0.03);
    for (const [u0, u1, h0, h1] of [[-0.72, 0.72, -6.35, -6.27], [-0.72, 0.72, -4.73, -4.65], [-0.72, -0.64, -6.35, -4.65], [0.64, 0.72, -6.35, -4.65]]) plocha(SJ, SH + u0, SH + u1, EH + h0, EH + h1, '#5d5248', 0.035);
    for (const k of [-2, -1, 0, 1, 2]) K.tram(SJ.F, [SH, -0.04, EH - 4.85], [SH + k * 0.26, -0.04, EH - 5.95 + Math.abs(k) * 0.12], 0.04, 0.01, '#5d5248');
    K.tram(SJ.F, [SH, -0.03, EH - 4.85], [SH, -0.5, EH - 5.3], 0.05, 0.05, '#3d3a37');
    // portál brány: pískovcový rám s pilastry, segmentový oblouk, nad ním kartuš se znakem (přes kordonovou římsu)
    const PTOP = EH - 3.5, PW2 = 2.6, VR = 1.47, VS = EH - 5.6;
    blok(SJ, PC - PW2, PC + PW2, K.dno, PTOP - 0.25, 0.15, PORTAL);
    blok(SJ, PC - 1.2, PC + 1.2, PTOP - 0.3, PTOP, 0.15, PORTAL);
    for (const sg of [-1, 1]) blok(SJ, PC + sg * (PW2 - 0.25) - 0.25, PC + sg * (PW2 - 0.25) + 0.25, K.dno, PTOP - 0.55, 0.22, PORTAL2);
    blok(SJ, PC - PW2 - 0.1, PC + PW2 + 0.1, PTOP - 0.55, PTOP - 0.3, 0.26, PORTAL2);
    okno(SJ, PC, 2 * VR, ter(PC, -1) - 0.05, VS, { oblouk: 'seg', sklo: VRATA, ram: K.sv(PORTAL, 1.03), ramS: 0.2, parapet: false, sviti: 0, od: 0.17 });
    plocha(SJ, PC - 0.03, PC + 0.03, ter(PC, -1), VS + 0.55, '#3b281e', 0.19);
    for (const h of [0.9, 2.2, 3.4]) plocha(SJ, PC - VR + 0.1, PC + VR - 0.1, ter(PC, -1) + h, ter(PC, -1) + h + 0.06, '#3b281e', 0.19);
    // kartuš se znakem
    K.profil(SJ.F, [0, 0], [1, 0], [[PC - 0.55, EH - 4.65], [PC + 0.55, EH - 4.65], [PC + 0.62, EH - 4.1], [PC + 0.45, EH - 3.55], [PC, EH - 3.35], [PC - 0.45, EH - 3.55], [PC - 0.62, EH - 4.1]], 0.12, SAMB, { od: 0.17 });
    K.profil(SJ.F, [0, 0], [1, 0], [[PC - 0.3, EH - 4.0], [PC - 0.3, EH - 3.65], [PC + 0.3, EH - 3.65], [PC + 0.3, EH - 4.0], [PC, EH - 4.38]], 0.05, ERB, { od: 0.29 });
    K.profil(SJ.F, [0, 0], [1, 0], [[PC - 0.07, EH - 4.2], [PC - 0.07, EH - 3.7], [PC + 0.07, EH - 3.7], [PC + 0.07, EH - 4.2]], 0.02, '#e9e4d6', { od: 0.34 });

    // západní průčelí: 15 os, v krajních osách patra slepá okna (fotky 03, 04, 05)
    const SZ = E[7], nOs = 15, okr = 2.35, roz = (WN - 2 * okr) / (nOs - 1), bOs = (k) => okr + k * roz;
    for (let k = 0; k < nOs; k++) { const u = SZ.L - bOs(k); oknoP(SZ, u, k === 0 || k === nOs - 1); oknoD(SZ, u); }
    for (const b of [0.3, 13.9, 24.1, 41.0, WN - 0.3]) roura(SZ, SZ.L - b);
    // dvorní (východní) průčelí křídla: stejné osy, uprostřed dveře
    const SV = E[5];
    for (let k = 0; k < nOs; k++) {
      const u = bOs(k) - NKb; if (u < 1.0 || u > SV.L - 1.0) continue;
      oknoP(SV, u, false);
      if (k === 8) okno(SV, u, 1.3, ter(WE + 1, bOs(k)) + 0.1, OP1, { sklo: VRATA, ram: SAMB, ramS: 0.17, parapet: false, sviti: 0 });
      else oknoD(SV, u, false);
    }
    // severní průčelí do ulice: 3 osy
    const SS = E[6];
    for (const du of [-3.6, 0, 3.6]) { oknoP(SS, SS.L / 2 + du, false); oknoD(SS, SS.L / 2 + du); }
    // hlava: východní zeď (nad hospodářskou budovou) a severní zeď do dvora s výjezdem z průjezdu
    oknoP(E[1], HN / 2, false); oknoD(E[1], 1.2);
    const SHs = E[2];
    okno(SHs, HE - PC, 2.6, ter(PC, HN + 1) - 0.05, VS, { oblouk: 'seg', sklo: '#2a2622', ram: SAMB, ramS: 0.18, parapet: false, sviti: 0 });
    oknoP(SHs, HE - OSY[4], false);

    // ---------- střecha: valbová, u hlavy hřeben napříč (T), křídlo s valbou na severu; tašky ----------
    const p = 0.45, EHs = EH - p * tS, EHw = EH - p * tW, EHm = (EHs + EHw) / 2;
    const J = [WE / 2, HN / 2, RH], RN = [WE / 2, WN - WE / 2, RH], RE = [HE - HN / 2, HN / 2, RH];
    const O1 = [-p, -p, EHm], O2 = [HE + p, -p, EHs], O3 = [HE + p, HN + p, EHs], O4 = [WE + p, HN + p, EHm], O5 = [WE + p, WN + p, EHw], O6 = [-p, WN + p, EHw];
    const aw = [1, G.P(0, 0, RH)[1], G.P(0, 0, EHw)[1], 0];
    const strecha = (pts, col = TASKY, a = aw) => { for (let i = 1; i + 1 < pts.length; i++) K.tri('R', G, pts[0], pts[i], pts[i + 1], col, a); };
    strecha([O1, J, RN, O6]); strecha([O1, O2, RE, J]); strecha([O2, O3, RE]); strecha([O3, O4, J, RE]); strecha([O4, O5, RN, J]); strecha([O5, O6, RN]);
    // hřebenáče a nárožáky (na ortofotu světlejší oranžové linky), úžlabí plechové
    const lin = (A, B, col = HREB, w = 0.26) => K.tram(G, [A[0], A[1], A[2] + 0.06], [B[0], B[1], B[2] + 0.06], w, 0.12, col);
    for (const [A, B] of [[J, RN], [J, RE], [O1, J], [O2, RE], [O3, RE], [O5, RN], [O6, RN]]) lin(A, B);
    lin(O4, J, '#6f6a66', 0.3);
    // střecha výklenku (pokračuje východní plocha křídla)
    const hE = (a) => EH - tW * (a - WE) - 0.02;
    strecha([[WE + p, HN + p, hE(WE + p)], [NKa + 0.3, HN + p, hE(NKa + 0.3)], [NKa + 0.3, NKb + 0.3, hE(NKa + 0.3)], [WE + p, NKb + 0.3, hE(WE + p)]]);

    // ---------- vikýř s volským okem uprostřed jižní střechy (fotky 01, 03, 05) ----------
    const DU = OSY[2], DB = 0.28, DH = EH + 2.55, DR = EH + 3.45;
    const SD = stena(G, [DU - 2.3, DB], [DU + 2.3, DB]), c = 2.3;
    K.profil(SD.F, [0, 0], [1, 0], [[c - 1.2, EH - 0.05], [c + 1.2, EH - 0.05], [c + 1.2, DH], [c - 1.2, DH]], 0.22, ZED, { od: 0 });
    const vol = [[1.2, -0.05], [2.15, -0.05], [2.15, 0.48], [1.92, 0.6], [1.66, 0.92], [1.5, 1.3], [1.36, 1.68], [1.2, 1.95]];
    for (const sg of [1, -1]) K.profil(SD.F, [0, 0], [1, 0], (sg > 0 ? vol : vol.slice().reverse()).map(([u, h]) => [c + sg * u, EH + h]), 0.18, SAMB, { od: 0.02 });
    for (const sg of [-1, 1]) blok(SD, c + sg * 1.05 - 0.12, c + sg * 1.05 + 0.12, EH - 0.05, DH, 0.27, SAMB);
    blok(SD, c - 1.45, c + 1.45, DH, DH + 0.24, 0.36, SAMB, -0.02, K.sv(SAMB, 1.04));
    K.stit(G, [DU - 1.4, DB], [DU + 1.4, DB], DH + 0.24, 0.8, ZED, 'troj', { tl: 0.22, od: 0, lem: SAMB });
    kruh(SD, c, EH + 1.35, 0.47, 0.68, 0.25, SAMB);
    kruh(SD, c, EH + 1.35, 0, 0.47, 0.24, SKLO, 14, [K.hash(DU, EH) < 0.4 ? 0.55 : 0, 1, 0, 0]);
    plocha(SD, c - 0.47, c + 0.47, EH + 1.31, EH + 1.39, SAMB, 0.26); plocha(SD, c - 0.04, c + 0.04, EH + 0.88, EH + 1.82, SAMB, 0.26);
    // boky a sedlová stříška vikýře (zapadá do jižní plochy střechy)
    const hS = (b) => EH + tS * b, bE = (DH - EH) / tS, bR = (DR - EH) / tS;
    for (const sg of [-1, 1]) K.tri('X', G, [DU + sg * 1.2, DB, hS(DB) - 0.05], [DU + sg * 1.2, DB, DH], [DU + sg * 1.2, bE, DH], ZED_DV);
    const awD = [1, G.P(0, 0, DR)[1], G.P(0, 0, DH)[1], 0];
    for (const sg of [-1, 1]) strecha([[DU + sg * 1.35, DB - 0.1, DH - 0.05], [DU + sg * 1.35, bE + 0.12, DH - 0.05], [DU, bR + 0.1, DR], [DU, DB - 0.1, DR]], TASKY, awD);
    K.tram(G, [DU, DB - 0.1, DR + 0.05], [DU, bR - 0.1, DR + 0.05], 0.22, 0.1, HREB);
    for (const sg of [-1, 1]) kruh(SD, c + sg * 1.93, EH + 0.3, 0.07, 0.19, 0.22, K.sv(SAMB, 0.88), 10);    // oka volut

    // ---------- komíny (ortofoto, fotky 04, 05): cihlové na hřebeni, u hlavy dvě nerezové vložky ----------
    const komin = (a, b, w, d, top) => {
      K.box(G, a - w / 2, a + w / 2, b - d / 2, b + d / 2, RH - 2.3, top, KOMIN);
      K.box(G, a - w / 2 - 0.07, a + w / 2 + 0.07, b - d / 2 - 0.07, b + d / 2 + 0.07, top - 0.16, top, K.sv(KOMIN, 0.8));
    };
    komin(7.2, 43.3, 0.6, 0.9, RH + 0.75); komin(8.3, 34.5, 0.6, 0.9, RH + 0.4); komin(WE / 2 + 0.2, 25.6, 0.6, 1.0, RH + 0.85);
    for (const da of [-0.25, 0.25]) K.valec(G, 5.4 + da, 6.4, 0.11, RH - 1.2, RH + 1.35, 8, NEREZ);
  }

  // =====================================================================================================
  // HOSPODÁŘSKÁ BUDOVA na jihu dvora (zbytek 8d805fab za hlavou zámku): přízemní, okrová omítka, plechová střecha s valbou na východě
  // =====================================================================================================
  if (RW && RO) {
    const PO = RO.map(([x, y]) => G.st(x, y));
    const s0 = blizko(PO, 19.8, 2.4), s1 = blizko(PO, 47, 2.9), n1 = blizko(PO, 47, 8);
    const zO = med([[25, 1], [33, 1], [41, 1], [s1[0] + 1.5, 5], [28, HN + 2], [40, HN + 2]].map(([s, t]) => ter(s, t)));
    const OHE = zO + 3.1, OHR = zO + 5.1, OE = (s1[0] + n1[0]) / 2, OS = (s0[1] + s1[1]) / 2;
    const OP = [[HE, s0[1]], s1, n1, [HE, HN]];
    const EO = OP.map((A, i) => stena(G, A, OP[(i + 1) % OP.length]));
    EO.forEach((S, i) => { if (i === 3) return; zed(G, S.A, S.B, K.dno, OHE, HOSP); sokl(S, 0.45, HOSP_SOKL); });
    plech(G, HE, OE, OS, HN, OHE, OHR - OHE, HOSP_STR, { k: [0, (HN - OS) / 2], p: 0.35 });
    const ok = (S, u) => okno(S, u, 0.9, zO + 1.3, zO + 2.3, { sklo: SKLO, ram: '#ddd2b6', ramS: 0.1, pricle: RAMO });
    const dv = (S, u, w = 1.15, obl = 0) => okno(S, u, w, K.vyskaF(S.F, u, -1) - 0.05, zO + 2.15, { oblouk: obl, sklo: DREVO, ram: '#ddd2b6', ramS: 0.12, parapet: false, sviti: 0 });
    const [SJo, SVo, SSo] = EO;
    dv(SJo, 2.4, 1.1, 'pul'); for (const u of [6.5, 11.5, 16.5, 21.5]) ok(SJo, u); dv(SJo, 14.0);
    for (const u of [3.5, 11.0, 19.0]) dv(SSo, u, 1.3); for (const u of [7.2, 15.0, 23.0]) ok(SSo, u);
    ok(SVo, SVo.L / 2);
  }

  // =====================================================================================================
  // TVRZ uprostřed dvora: přízemní, šedá oprýskaná omítka s kamenem, nízká valba z červeného plechu, vrata a seníkový vikýř (fotka 02)
  // =====================================================================================================
  if (RT) {
    const SWt = nej(RT, ([x, y]) => x + y), NWt = nej(RT, ([x, y]) => x - y);
    const T = K.ramec(SWt[0], SWt[1], M.g, Math.atan2(NWt[1] - SWt[1], NWt[0] - SWt[0]) - Math.PI / 2);
    const PT = RT.map(([x, y]) => T.st(x, y));
    const TB = blizko(PT, 0, 25)[1], TA = (blizko(PT, 16, 0)[0] + blizko(PT, 16, 25)[0]) / 2;
    const AE = blizko(PT, 20.2, 12)[0], AS = blizko(PT, 20.2, 6.8)[1], AN = blizko(PT, 20.2, 18.2)[1];
    const zT = med([[8, -2], [-2, 6], [-2, 18], [8, TB + 2], [TA + 2, 3], [TA + 2, TB - 3], [AE + 2, 12]].map(([s, t]) => K.vyskaF(T, s, t)));
    const TE = zT + 4.3, TR = zT + 7.6, tv = (TR - TE) / (TA / 2);
    const OB = [[0, 0], [TA, 0], [TA, TB], [0, TB]];
    const ET = OB.map((A, i) => stena(T, A, OB[(i + 1) % 4]));
    ET.forEach((S) => zed(T, S.A, S.B, K.dno, TE, TVRZ));
    // přístavek na východě (pultová střecha navazuje na východní plochu)
    const AH = zT + 2.95, AT = zT + 4.1;
    zed(T, [AE, AS], [AE, AN], K.dno, AH, TVRZ);
    zed(T, [TA, AS], [AE, AS], K.dno, AH, TVRZ); K.tri('X', T, [TA, AS, AH], [AE, AS, AH], [TA, AS, AT], TVRZ);
    zed(T, [AE, AN], [TA, AN], K.dno, AH, TVRZ); K.tri('X', T, [AE, AN, AH], [TA, AN, AH], [TA, AN, AT], TVRZ);
    const hP = (a) => AT - (AT - AH) * (a - TA) / (AE - TA);
    K.quad('X', T, [TA, AS - 0.3, hP(TA)], [AE + 0.3, AS - 0.3, hP(AE + 0.3)], [AE + 0.3, AN + 0.3, hP(AE + 0.3)], [TA, AN + 0.3, hP(TA)], PLECH);
    for (let b = AS - 0.3 + 0.45; b < AN + 0.3; b += 0.9) K.quad('X', T, [TA, b - 0.05, hP(TA) + 0.03], [AE + 0.3, b - 0.05, hP(AE + 0.3) + 0.03], [AE + 0.3, b + 0.05, hP(AE + 0.3) + 0.03], [TA, b + 0.05, hP(TA) + 0.03], K.sv(PLECH, 0.86));
    // hlavní střecha: valba z plechu (hřeben sever–jih)
    plech(T.sub(TA / 2, TB / 2, Math.PI / 2), -TB / 2, TB / 2, -TA / 2, TA / 2, TE, TR - TE, PLECH, { p: 0.4 });
    // komín na severní valbě (ortofoto)
    K.box(T, 6.6, 7.4, 19.7, 21.2, TE + 0.8, TR + 0.45, '#8f5444'); K.box(T, 6.52, 7.48, 19.62, 21.28, TR + 0.3, TR + 0.45, '#6f4237');
    // západní průčelí (k zámku): velká vrata se segmentovým záklenkem, menší dveře, nad vraty seníkový vikýř
    const SZt = ET[3], uB = (b) => SZt.L - b;
    okno(SZt, uB(12.0), 2.9, zT - 0.1, zT + 2.65, { oblouk: 'seg', sklo: DREVO, ram: null, parapet: false, sviti: 0 });
    for (const du of [-0.7, 0, 0.7]) plocha(SZt, uB(12.0) + du - 0.025, uB(12.0) + du + 0.025, zT, zT + 3.2, '#352a21', 0.05);
    okno(SZt, uB(4.4), 1.05, zT - 0.1, zT + 2.0, { sklo: DREVO, ram: null, parapet: false, sviti: 0 });
    // skvrny opadané omítky (kámen, cihla) – fotka 02
    const skv = [[3, 1.6, 1.0, 0.8, 0.6, 0], [3, 6.0, 2.9, 0.6, 0.45, 1], [3, 9.6, 0.7, 0.7, 0.45, 2], [3, 15.8, 3.1, 0.6, 0.5, 0], [3, 18.8, 1.3, 1.4, 1.2, 1],
      [3, 22.4, 1.8, 1.2, 1.5, 0], [3, 23.5, 3.2, 0.8, 0.6, 2], [0, 1.8, 2.9, 0.8, 0.6, 2], [0, 10.7, 0.8, 1.2, 0.6, 0], [1, 3.6, 2.4, 0.6, 0.6, 1], [2, 5.0, 0.7, 1.0, 0.5, 0]];
    skv.forEach(([i, u, h, ru, rh, k], j) => skvrna(ET[i], u, zT + h, ru, rh, K.mix(TVRZ, SKVRNY[k], 0.75), j + 1));
    // vikýř nad vraty na západní ploše střechy
    const dB = 11.6, dW = 1.0, dF = 0.2, dH = TE + 1.75, dR = TE + 2.35, aE = (dH - TE) / tv, aR = (dR - TE) / tv;
    K.box(T, dF, dF + 0.08, dB - dW, dB + dW, TE - 0.05, dH, PLECH_TM);
    K.quad('X', T, [dF - 0.01, dB - 0.42, TE + 0.35], [dF - 0.01, dB + 0.42, TE + 0.35], [dF - 0.01, dB + 0.42, TE + 1.45], [dF - 0.01, dB - 0.42, TE + 1.45], '#2a2420');
    K.tri('X', T, [dF, dB - dW, dH], [dF, dB + dW, dH], [dF, dB, dR - 0.05], PLECH_TM);
    for (const sg of [-1, 1]) K.tri('X', T, [dF, dB + sg * dW, TE + tv * dF - 0.05], [dF, dB + sg * dW, dH], [aE, dB + sg * dW, dH], PLECH_TM);
    for (const sg of [-1, 1]) K.quad('X', T, [dF - 0.2, dB + sg * (dW + 0.15), dH - 0.05], [aE + 0.1, dB + sg * (dW + 0.15), dH - 0.05], [aR + 0.1, dB, dR], [dF - 0.2, dB, dR], PLECH);
    // drobná okénka a dveře na ostatních stranách
    const okT = (S, u) => okno(S, u, 0.7, zT + 2.0, zT + 2.9, { sklo: SKLO, ram: null, pricle: '#3e3a35', parapet: false });
    okT(ET[0], 4.2); okT(ET[0], 11.8); okT(ET[2], TA - 11.0);
    okno(ET[2], TA - 5.0, 1.0, zT - 0.1, zT + 2.0, { sklo: DREVO, ram: null, parapet: false, sviti: 0 });
    const SVa = stena(T, [AE, AS], [AE, AN]);
    okT(SVa, 2.2); okT(SVa, SVa.L - 2.2); okno(SVa, SVa.L / 2, 1.0, zT - 0.1, zT + 2.0, { sklo: DREVO, ram: null, parapet: false, sviti: 0 });
  }
}
