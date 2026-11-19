// Střední uměleckoprůmyslová škola kamenická a sochařská v Hořicích (Husova 675) a její ohradní zdi se sochami (ÚSKP 27485/6-1188).
// Novorenesanční budova: západní průčelí do Husovy ulice s nárožními pavilony (volutové štíty) a úzkým středním rizalitem
// (atika se sousoším), severní křídlo s ateliéry (velká okna v přízemí, prosklený pás ve 2. patře, světlíky na severní střeše),
// jižní křídlo (světlíky ateliérů na severní střeše), střední křídlo s příčným křídlem do dvora, nízká dílna na jihovýchodě.
// Ohradní zdi pokračují z nároží západního průčelí k severu a k jihu (po plotech z dat): zeď s volutovou atikou, sochy na pilířích,
// kovaná brána, za ní druhý úsek až k sousednímu domu. Podklady: 4 fotky z Commons (fotky/socharska_skola), ortofoto a laser ČÚZK.
// Poznámky: podklady-soukrome/pamatky/ohradni-zed-horicke-socharske-sk/model.md
export default function (M, K) {
  const G = K.ramec(M.ram.x, M.ram.y, M.g, 0.0068);          // osy budovy: s ≈ východ, t ≈ sever (půdorys z dat je v něm pravoúhlý)
  const SV = K.svet, D = K.dno;
  // ---------- barvy (tlumené, podle fotek: světle šedobéžová omítka, pískovcový sokl, břidlicová střecha) ----------
  const ZED = '#bab3a3', ZED_P = '#afa897', CLEN = '#cac3b0', CLEN_SV = '#d4cdba', SOKL = '#9a8e76', SPARA = '#9c947f',
    SKLO = '#3f4955', RAM = '#c9c2ae', PRICLE = '#6b5644', ATEL = '#8a7a59', STRECHA = '#5d636b',
    PLOCHA = '#6c6c69', SVETLIK = '#8ea4b0', CIHLA = '#8a5947', DVERE = '#4b3a2d', NIKA = '#7d776a';
  const KAMEN = '#aca491', KAMEN_T = '#978f7d', KAMEN_SV = '#bcb4a1', SOCHA = '#8e887b', ZELEZO = '#2c2d2f';
  // ---------- výšky nad M.g (laser: okapy W ~15,9, S ~16,5, N ~15,2, hřebeny 18,8–19,0, dílna 4,6) ----------
  const H_W = 15.9, H_K = 16.3, H_N = 15.2, H_X = 15.6, H_R = 18.9, H_RC = 18.8, H_A = 4.6, H_SP = 15.2;
  const R0 = [1.6, 3.9], R1 = [6.3, 8.8], R2 = [10.5, 12.7], KOR = 5.0;

  // ---------- pomocné funkce na hraně A -> B (vnějšek vpravo) ----------
  const hr = (A, B) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [d[1], -d[0]];
    return { A, B, L, d, n, P: (u, h, k = 0) => [A[0] + d[0] * u + n[0] * k, A[1] + d[1] * u + n[1] * k, h],
      F: (u = 0) => G.sub(A[0] + d[0] * u, A[1] + d[1] * u, Math.atan2(d[1], d[0])) };   // v F: s podél hrany, −t ven
  };
  const zed = (e, h0, h1, col = ZED) => K.zed(G, e.A, e.B, h0, h1, col, 5);
  const pas = (e, u0, u1, h0, h1, k, col, top) => K.box(e.F(), u0, u1, -k, 0.02, h0, h1, col, top ? { top } : {});
  const plocha = (e, u0, u1, h0, h1, k, col) => K.quad('X', G, e.P(u0, h0, k), e.P(u1, h0, k), e.P(u1, h1, k), e.P(u0, h1, k), col);
  const okno = (e, poz, w, [h0, h1], o = {}) => K.okna(G, e.A, e.B, { pozice: poz, pocet: poz.length, sirka: w, rady: [[h0, h1]],
    sklo: SKLO, ram: RAM, ramS: 0.13, pricle: PRICLE, od: 0.04, ...o });
  const osy = (L, n, sp) => Array.from({ length: n }, (_, i) => L / 2 + (i - (n - 1) / 2) * sp);
  const fronton = (e, u, h, w, v = 0.5) => K.stit(G, e.P(u - w / 2, 0).slice(0, 2), e.P(u + w / 2, 0).slice(0, 2), h, v, CLEN, 'troj', { tl: 0.16, od: 0.02, rimsa: false });

  // korunní římsa: vlys, páska, konzoly, deska; ex = přesah na koncích (vypouklý roh 0,68, vnitřní 0)
  const korunni = (e, H, ex = [0.68, 0.68], konzoly = true) => {
    const L = e.L, F = e.F();
    K.box(F, -ex[0] * 0.15, L + ex[1] * 0.15, -0.07, 0.02, H - 1.55, H - 0.6, K.sv(ZED, 1.03));
    K.box(F, -ex[0] * 0.3, L + ex[1] * 0.3, -0.2, 0.02, H - 1.72, H - 1.55, CLEN);
    if (konzoly) for (let u = 0.4; u < L - 0.25; u += 0.75) K.box(F, u - 0.09, u + 0.09, -0.52, -0.05, H - 1.3, H - 0.6, CLEN);
    K.box(F, -ex[0], L + ex[1], -0.68, 0.02, H - 0.6, H, CLEN, { top: CLEN_SV });
  };
  const jednoducha = (e, H, ex = [0.45, 0.45]) => K.box(e.F(), -ex[0], e.L + ex[1], -0.45, 0.02, H - 0.45, H, CLEN, { top: CLEN_SV });
  // hlavní fasáda: sokl, bosované přízemí, kordonová římsa, hladká patra, korunní římsa
  const fasada = (e, H, ex, o = {}) => {
    zed(e, D, KOR, ZED_P); zed(e, KOR, H, ZED);
    pas(e, 0, e.L, D, 0.8, 0.08, SOKL);
    K.pasy(G, e.A, e.B, 0.8, KOR, 0.55, SPARA, { od: 0.03 });
    pas(e, -ex[0] * 0.3, e.L + ex[1] * 0.3, KOR, KOR + 0.42, 0.18, CLEN, CLEN_SV);
    pas(e, -ex[0] * 0.15, e.L + ex[1] * 0.15, R2[0] - 0.42, R2[0] - 0.28, 0.08, CLEN);           // parapetní pás 2. patra
    if (o.korunni !== false) korunni(e, H, ex, o.konzoly !== false);
  };
  // nárožní bosáž (střídavé kvádry) na hraně e v místě u (strana = +1 směrem do zdi od začátku, −1 od konce)
  const kvadry = (e, u, strana, h0, h1) => {
    for (let h = h0, i = 0; h < h1 - 0.3; h += 0.55, i++) {
      const w = i % 2 ? 0.55 : 0.85, a = strana > 0 ? u : u - w, b = strana > 0 ? u + w : u;
      pas(e, a, b, h + 0.04, h + 0.51, 0.06, K.sv(ZED, 1.04));
    }
  };

  // ---------- hrany půdorysu (z dat, v rámci G) ----------
  const E = {
    jzZ: hr([-12.95, -14.05], [-12.95, -22.55]),   // JZ pavilon, západní líc
    jih: hr([-12.95, -22.55], [12.92, -22.55]),    // jižní průčelí
    jvV: hr([12.92, -22.55], [12.92, -14.05]),     // jižní křídlo, východní štít
    dV: hr([12.92, -14.05], [12.92, -7.3]),        // dílna, východ
    dS: hr([12.92, -7.3], [7.42, -7.3]),           // dílna, sever
    pV: hr([7.42, -7.3], [7.42, 7.84]),            // příčné křídlo, východ
    pS: hr([7.42, 7.84], [2.02, 7.84]),            // příčné křídlo, sever (dvorek)
    sV1: hr([2.02, 7.84], [2.02, 10.78]),          // střední křídlo, východ (dvorek)
    sJ: hr([2.02, 10.78], [7.15, 10.78]),          // spojovací krček, jih
    sV2: hr([7.15, 10.78], [7.15, 14.05]),         // spojovací krček, východ
    svJ: hr([7.15, 14.05], [11.87, 14.05]),        // severní křídlo, jižní líc (dvůr)
    svV: hr([11.87, 14.05], [11.87, 22.54]),       // severní křídlo, východní štít
    sev: hr([11.87, 22.54], [-12.9, 22.54]),       // severní průčelí (ateliéry)
    szZ: hr([-12.9, 22.54], [-12.9, 14.03]),       // SZ pavilon, západní líc
    szJ: hr([-12.9, 14.03], [-10.82, 14.03]),      // SZ pavilon, jižní bok
    zap: hr([-10.82, 14.03], [-10.82, -14.05]),    // ustoupené západní průčelí
    jzS: hr([-10.82, -14.05], [-12.95, -14.05]),   // JZ pavilon, severní bok
    // líce nad nižšími částmi
    jkS: hr([12.92, -14.05], [2.02, -14.05]),      // jižní křídlo, severní líc nad dílnou
    skV: hr([2.02, -14.05], [2.02, -7.3]),         // střední křídlo, východ nad dílnou
    pkJ: hr([2.02, -7.3], [7.42, -7.3]),           // příčné křídlo, jih nad dílnou
    skV2: hr([2.02, 10.78], [2.02, 14.05]),        // střední křídlo nad krčkem
    svJ2: hr([2.02, 14.05], [7.15, 14.05]),        // severní křídlo nad krčkem
  };
  const X = 0.68;

  // ---------- západní průčelí do ulice ----------
  // pavilony: 2 osy, přízemí v bosáži, 1. patro s trojúhelníkovými frontony, 2. patro, nárožní bosáž, korunní římsa s konzolami
  for (const e of [E.jzZ, E.szZ]) {
    fasada(e, H_K, [X, X]);
    const us = [2.55, e.L - 2.55];
    okno(e, us, 1.25, R0, { ram: null, pricle: PRICLE });
    okno(e, us, 1.3, R1); for (const u of us) fronton(e, u, R1[1] + 0.2, 1.8, 0.55);
    okno(e, us, 1.25, R2);
    kvadry(e, 0, 1, KOR + 0.42, H_K - 1.72); kvadry(e, e.L, -1, KOR + 0.42, H_K - 1.72);
  }
  for (const e of [E.jzS, E.szJ]) fasada(e, H_K, e === E.szJ ? [X, 0] : [0, X]);
  // ustoupená střední část: 4 + rizalit + 4 osy
  {
    const e = E.zap, L = e.L, us = [1.6, 4.5, 7.4, 10.3, L - 10.3, L - 7.4, L - 4.5, L - 1.6];
    fasada(e, H_W, [0, 0]);
    okno(e, us, 1.2, R0, { ram: null });
    okno(e, us, 1.25, R1); for (const u of us) pas(e, u - 0.85, u + 0.85, R1[1] + 0.22, R1[1] + 0.4, 0.14, CLEN, CLEN_SV);   // nadokenní římsy
    okno(e, us, 1.2, R2);
  }
  // střední rizalit (úzký, předstupuje 0,35 m): portál, okno s frontonem, lizény, atika se sousoším a vázami
  {
    const t0 = -2.3, t1 = 2.3, s0 = -11.17, s1 = -10.82;
    const RZ = hr([s0, t1], [s0, t0]), RN = hr([s1, t1], [s0, t1]), RJ = hr([s0, t0], [s1, t0]);
    for (const e of [RN, RJ]) { zed(e, D, KOR, ZED_P); zed(e, KOR, H_W, ZED); }
    fasada(RZ, H_W, [X, X]);
    korunni(RN, H_W, [0, X], false); korunni(RJ, H_W, [X, 0], false);
    const c = RZ.L / 2;
    K.dvere(G, RZ.A, RZ.B, c, 1.7, 3.7, { oblouk: 'pul', barva: DVERE, ram: CLEN, h0: 0.25 });
    K.schody(G, s0 - 1.2, s0, -1.3, 1.3, 0, 0.3, 2, SOKL);
    for (const u of [0.3, RZ.L - 0.3]) pas(RZ, u - 0.3, u + 0.3, KOR + 0.42, H_W - 1.72, 0.12, K.sv(ZED, 1.04));   // lizény
    okno(RZ, [c], 1.5, [R1[0], R1[1] + 0.3], { oblouk: 'seg' }); fronton(RZ, c, R1[1] + 0.75, 2.2, 0.6);
    okno(RZ, [c], 1.3, R2);
    // atika a sousoší (sedící postavy), vázy v rozích
    K.box(G, s0 - 0.05, s0 + 2.2, t0 + 0.05, t1 - 0.05, H_W - 0.3, H_W + 1.5, ZED);
    K.box(G, s0 - 0.2, s0 + 2.3, t0 - 0.1, t1 + 0.1, H_W + 1.5, H_W + 1.72, CLEN, { top: CLEN_SV });
    K.box(G, s0 + 0.15, s0 + 1.75, -1.25, 1.25, H_W + 1.72, H_W + 2.0, KAMEN);
    const z = H_W + 2.0;
    K.box(G, s0 + 0.3, s0 + 1.1, -1.1, -0.35, z, z + 0.55, SOCHA); K.socha(G, s0 + 0.85, -0.7, z + 0.35, 1.2, SOCHA, { a: Math.PI / 2 });
    K.box(G, s0 + 0.3, s0 + 1.1, 0.35, 1.1, z, z + 0.55, SOCHA); K.socha(G, s0 + 0.85, 0.7, z + 0.35, 1.2, SOCHA, { a: Math.PI / 2, ruka: true });
    K.socha(G, s0 + 1.2, 0, z, 1.75, SOCHA, { a: Math.PI / 2, ruka: true });
    for (const t of [t0 + 0.35, t1 - 0.35]) K.rotace(G, s0 + 0.35, t, H_W + 1.72, [[0.12, 0], [0.24, 0.15], [0.26, 0.4], [0.14, 0.62], [0.02, 0.8]], 8, KAMEN, { buf: 'X' });
  }

  // ---------- jižní průčelí (9 os, jako západní střed) ----------
  {
    const e = E.jih, us = osy(e.L, 9, 2.8);
    fasada(e, H_K, [X, X]);
    okno(e, us, 1.2, R0, { ram: null });
    okno(e, us, 1.25, R1); for (const u of us) pas(e, u - 0.85, u + 0.85, R1[1] + 0.22, R1[1] + 0.4, 0.14, CLEN, CLEN_SV);
    okno(e, us, 1.2, R2);
    kvadry(e, 0, 1, KOR + 0.42, H_K - 1.72); kvadry(e, e.L, -1, KOR + 0.42, H_K - 1.72);
  }

  // ---------- severní průčelí: ateliéry (velká okna v přízemí, okna 1. patra, prosklený pás ve 2. patře) ----------
  {
    const e = E.sev, L = e.L;
    zed(e, D, KOR, ZED_P); zed(e, KOR, H_N, ZED);
    pas(e, 0, L, D, 0.8, 0.08, SOKL);
    K.pasy(G, e.A, e.B, 0.8, KOR, 0.55, SPARA, { od: 0.03 });
    pas(e, -0.2, L + 0.2, KOR, KOR + 0.42, 0.18, CLEN, CLEN_SV);
    okno(e, [2.4, 7.2, 12.0, 16.8, 21.6], 2.8, [1.25, 4.4], { sklo: '#4a5560', ram: ATEL, ramS: 0.1, pricle: ATEL });
    const u1 = osy(L, 9, 2.6);
    okno(e, u1, 1.2, R1); for (const u of u1) pas(e, u - 0.8, u + 0.8, R1[1] + 0.22, R1[1] + 0.38, 0.12, CLEN);
    pas(e, 0.4, L - 0.4, 10.05, 10.35, 0.1, CLEN);
    K.okna(G, e.A, e.B, { rozestup: 1.3, okraj: 0.55, sirka: 1.14, rady: [[10.45, 14.25]], sklo: '#56636f', ram: ATEL, ramS: 0.08, pricle: ATEL, parapet: false, od: 0.05, sviti: 0.25 });
    jednoducha(e, H_N, [0.45, 0.45]);
  }

  // ---------- dvorní a východní líce (jednodušeji) ----------
  const dvor = (e, H, h0, us, ex, o = {}) => {
    if (h0 < KOR) zed(e, h0, KOR, ZED_P);
    if (h0 <= 0) pas(e, 0, e.L, D, 0.8, 0.08, SOKL);
    zed(e, Math.max(h0, KOR), H, ZED);
    if (h0 < KOR) pas(e, -ex[0] * 0.3, e.L + ex[1] * 0.3, KOR, KOR + 0.42, 0.18, CLEN, CLEN_SV);
    if (us.length) {
      if (h0 < R0[0]) okno(e, us, 1.15, R0, { ram: null });
      if (h0 < R1[0]) okno(e, us, 1.2, R1, { ram: o.ram ?? null });
      if (h0 < R2[0] && H > R2[1] + 1) okno(e, us, 1.15, R2, { ram: o.ram ?? null });
    }
    if (H - h0 > 2) korunni(e, H, ex, false);
  };
  dvor(E.jvV, H_K, D, osy(E.jvV.L, 2, 3.4), [X, X], { ram: RAM });
  dvor(E.svV, H_K, D, osy(E.svV.L, 2, 3.4), [X, X], { ram: RAM });
  dvor(E.pV, H_X, D, osy(E.pV.L, 6, 2.5), [0, X], { ram: RAM });
  dvor(E.pS, H_X, D, osy(E.pS.L, 2, 2.4), [X, 0]);
  dvor(E.sV1, H_W, D, [E.sV1.L / 2], [0, 0]);
  dvor(E.sJ, H_SP, D, osy(E.sJ.L, 2, 2.4), [0, X]);
  dvor(E.sV2, H_SP, D, [E.sV2.L / 2], [X, 0]);
  dvor(E.svJ, H_K, D, osy(E.svJ.L, 2, 2.4), [0, X]);
  dvor(E.jkS, H_K, H_A, osy(E.jkS.L, 4, 2.6), [X, 0]);
  dvor(E.skV, H_W, H_A, osy(E.skV.L, 2, 2.6), [0, 0]);
  dvor(E.pkJ, H_X, H_A, osy(E.pkJ.L, 2, 2.4), [0, X]);
  zed(E.skV2, H_SP, H_W); zed(E.svJ2, H_SP, H_K);
  jednoducha(E.skV2, H_W, [0, 0]); korunni(E.svJ2, H_K, [0, 0], false);
  // nízká dílna (jihovýchod): přízemí s velkými okny, plochá střecha s atikou
  for (const e of [E.dV, E.dS]) {
    zed(e, D, H_A, ZED_P); pas(e, 0, e.L, D, 0.6, 0.08, SOKL);
    okno(e, osy(e.L, 2, e.L / 2), 1.9, [1.0, 3.5], { ram: null, pricle: PRICLE });
  }
  K.deska(G, [[2.02, -14.05], [12.92, -14.05], [12.92, -7.3], [2.02, -7.3]], H_A, PLOCHA, { buf: 'R' });
  K.box(E.dV.F(), -0.1, E.dV.L, -0.1, 0.25, H_A - 0.2, H_A + 0.25, CLEN); K.box(E.dS.F(), 0, E.dS.L, -0.1, 0.25, H_A - 0.2, H_A + 0.25, CLEN);

  // ---------- střechy ----------
  // sedlo s hřebenem podél s (t0 jih, t1 sever), okapy h0 / h1 (mohou se lišit), hřeben v tr ve výšce hr; pe přesah okapu, štíty na koncích
  const awR = (top, low) => [1, G.P(0, 0, top)[1], G.P(0, 0, low)[1], 0];
  const sedlo2 = (s0, s1, t0, t1, h0, h1, tr, hrr, col, o = {}) => {
    const pe = o.pe ?? 0.5, k0 = (hrr - h0) / (tr - t0), k1 = (hrr - h1) / (t1 - tr);
    const T0 = t0 - pe, H0 = h0 - pe * k0, T1 = t1 + pe, H1 = h1 - pe * k1;
    K.quad('R', G, [s0, T0, H0], [s1, T0, H0], [s1, tr, hrr], [s0, tr, hrr], col, awR(hrr, H0));
    K.quad('R', G, [s1, T1, H1], [s0, T1, H1], [s0, tr, hrr], [s1, tr, hrr], col, awR(hrr, H1));
    if (o.stit !== false) for (const s of [s0, s1]) K.tri('X', G, [s, t0, h0], [s, t1, h1], [s, tr, hrr], o.stit || ZED);
  };
  // jižní křídlo (oba okapy 16,3, hřeben 18,9)
  sedlo2(-12.95, 12.92, -22.55, -14.05, H_K, H_K, -18.3, H_R, STRECHA);
  // severní křídlo: severní okap níž (prosklený pás ateliérů), strmější severní plocha se světlíky
  sedlo2(-12.9, 11.87, 14.05, 22.54, H_K, H_N, 18.3, H_R, STRECHA);
  // střední křídlo (hřeben S–J od hřebene k hřebeni, konce schované ve střechách křídel)
  {
    const s0 = -10.82, s1 = 2.02, sr = (s0 + s1) / 2, t0 = -18.3, t1 = 18.3, pe = 0.5, k = (H_RC - H_W) / (sr - s0), He = H_W - pe * k;
    K.quad('R', G, [s0 - pe, t1, He], [s0 - pe, t0, He], [sr, t0, H_RC], [sr, t1, H_RC], STRECHA, awR(H_RC, He));
    K.quad('R', G, [s1 + pe, t0, He], [s1 + pe, t1, He], [sr, t1, H_RC], [sr, t0, H_RC], STRECHA, awR(H_RC, He));
  }
  // příčné křídlo do dvora: valba na východě, hřeben se napojí na střední křídlo; na styku plochá plechová plošina (ortofoto)
  K.sedlo(G, -4.4, 7.42, -7.3, 7.84, H_X, H_RC - H_X, STRECHA, { valba: [0, true], presah: 0.45, stit: false });
  K.box(G, -4.9, -0.9, -1.2, 1.7, 18.15, 19.2, K.sv(STRECHA, 0.92), { top: '#a9b1b4' });     // laser ~19,2: nízký světlík nad schodištěm
  // spojovací krček: plochá střecha
  K.deska(G, [[2.02, 10.78], [7.15, 10.78], [7.15, 14.05], [2.02, 14.05]], H_SP, PLOCHA, { buf: 'R' });
  // štíty: západní volutové (pavilony do ulice), východní prosté štítové zdi s oplechovanou korunou
  // fotka 01: atika 0,6 m přes celou šířku, střední část (~56 % šířky) s vydutými náběhy do 2,4 m, segmentová hlavice do ~2,9 m
  const stitVoluta = (e, u0, u1, h) => {
    const L = u1 - u0, at = 0.6, hs = 2.4, hv = 2.95, a0 = 0.12, a1 = 0.22, p = [[u0, h], [u0, h + at]];
    for (let i = 0; i <= 6; i++) { const q = Math.PI / 2 * i / 6; p.push([u0 + L * (a0 + (a1 - a0) * Math.sin(q)), h + hs - (hs - at) * Math.cos(q)]); }
    for (let j = 1; j < 8; j++) { const q = Math.PI * j / 8; p.push([u0 + L * (0.5 - (0.5 - a1) * Math.cos(q)), h + hs + (hv - hs) * Math.sin(q)]); }
    for (let i = 6; i >= 0; i--) { const q = Math.PI / 2 * i / 6; p.push([u1 - L * (a0 + (a1 - a0) * Math.sin(q)), h + hs - (hs - at) * Math.cos(q)]); }
    p.push([u1, h + at], [u1, h]);
    K.profil(G, e.A, e.B, p, 0.55, ZED, { od: -0.35, bok: K.sv(ZED, 0.9) });
    pas(e, u0 - 0.1, u1 + 0.1, h + at - 0.05, h + at + 0.12, 0.32, CLEN);                       // římska atiky
    pas(e, u0 + L * a1 - 0.12, u1 - L * a1 + 0.12, h + hs - 0.08, h + hs + 0.06, 0.3, CLEN);  // římska pod hlavicí
    const c = (u0 + u1) / 2;
    plocha(e, c - 0.36, c + 0.36, h + at + 0.45, h + hs - 0.3, 0.215, NIKA);                      // okénko / nika
    for (const u of [c - 1.25, c + 1.25]) pas(e, u - 0.16, u + 0.16, h + at + 0.12, h + hs - 0.08, 0.3, K.sv(ZED, 1.04));   // lizény štítu
  };
  stitVoluta(E.jzZ, 0.3, E.jzZ.L - 0.3, H_K);
  stitVoluta(E.szZ, 0.3, E.szZ.L - 0.3, H_K);
  const stitVych = (e, h0, h1, hrr) => K.profil(G, e.A, e.B, [[0, h0 - 0.6], [-0.05, h0 + 0.12], [e.L / 2, hrr + 0.3], [e.L + 0.05, h1 + 0.12], [e.L, h1 - 0.6]], 0.5, ZED, { od: -0.45, bok: '#bdbab2' });
  stitVych(E.jvV, H_K, H_K, H_R);
  stitVych(E.svV, H_K, H_N, H_R);
  // světlíky ateliérů: severní plocha severního křídla (4 skupiny 4 × 3), severní plocha jižního křídla na východě
  const svetliky = (s0, s1, ta, tb, nS, nT, hAt) => {
    const ds = (s1 - s0) / nS, dt = (tb - ta) / nT;
    for (let i = 0; i < nS; i++) for (let j = 0; j < nT; j++) {
      const a = s0 + i * ds + 0.08, b = s0 + (i + 1) * ds - 0.08, c = ta + j * dt + 0.08, d = ta + (j + 1) * dt - 0.08;
      const aw = [K.hash(a, c) < 0.2 ? 0.5 : 0, 1, 0, 0];
      K.quad('X', G, [a, c, hAt(c) + 0.07], [b, c, hAt(c) + 0.07], [b, d, hAt(d) + 0.07], [a, d, hAt(d) + 0.07], SVETLIK, aw);
    }
  };
  const hSev = (t) => H_R - (H_R - H_N) * (t - 18.3) / (22.54 - 18.3);
  for (const [a, b] of [[-11.4, -7.7], [-5.2, -1.5], [0.7, 4.5], [6.7, 10.3]]) svetliky(a, b, 19.9, 22.0, 4, 3, hSev);
  const hJk = (t) => H_R - (H_R - H_K) * (t + 18.3) / (-14.05 + 18.3);
  svetliky(2.7, 12.5, -16.8, -14.75, 8, 3, hJk);
  // komíny (laser: lokální maxima ~19,7 na hřebeni středního křídla; fotka: komín u SZ pavilonu)
  const komin = (s, t, h0, h1) => { K.box(G, s - 0.4, s + 0.4, t - 0.5, t + 0.5, h0, h1, CIHLA); K.box(G, s - 0.48, s + 0.48, t - 0.58, t + 0.58, h1, h1 + 0.14, '#6e5a4e'); };
  komin(-3.6, 7.2, 17.5, 19.75); komin(-3.6, -7.8, 17.5, 19.75); komin(-8.6, 18.0, 18.0, 19.8);

  // ---------- ohradní zdi se sochami (po plotech z dat: sever x = −877,7, jih x = −877,55; místní souřadnice čtverce) ----------
  // rámec zdi: s podél zdi (od začátku y0 k severu), +t = západ (do ulice); prvky: pilíře, brána
  const zedSochy = (x0, y0, L, prvky) => {
    const Z = SV.sub(x0, y0, Math.PI / 2), ter = (u) => K.vyskaF(Z, u, 0);
    const pil = prvky.filter((q) => q.p);
    // úseky zdi mezi sousedními pilíři (ne přes bránu)
    for (let i = 0; i + 1 < pil.length; i++) {
      const a = pil[i], b = pil[i + 1];
      if (prvky.some((q) => q.brana && q.brana[0] >= a.u && q.brana[1] <= b.u)) continue;
      const u0 = a.u + a.w / 2, u1 = b.u - b.w / 2, z0 = Math.min(ter(u0), ter(u1)), z = (ter(u0) + ter(u1)) / 2;
      K.box(Z, u0, u1, -0.3, 0.3, z0 - 0.5, z + 2.15, KAMEN);
      K.box(Z, u0, u1, -0.33, 0.33, z0 - 0.5, z + 0.75, KAMEN_T);                                // spodní řádek kvádrů
      // dvě řady vpadlých polí na uliční (západní) straně
      const n = Math.max(1, Math.round((u1 - u0) / 1.0));
      for (const [h0, h1] of [[0.9, 1.45], [1.58, 2.02]]) for (let k = 0; k < n; k++) {
        const a0 = u0 + (u1 - u0) * k / n + 0.07, a1 = u0 + (u1 - u0) * (k + 1) / n - 0.07;
        K.quad('X', Z, [a0, 0.305, z + h0], [a1, 0.305, z + h0], [a1, 0.305, z + h1], [a0, 0.305, z + h1], KAMEN_T);
      }
      K.box(Z, u0 - 0.05, u1 + 0.05, -0.38, 0.38, z + 2.15, z + 2.4, KAMEN_SV);                 // krycí římsa
      // volutová atika: u pilířů vysoko, uprostřed nízko
      const m = 10, pr = [[u0, z + 2.4]];
      for (let k = 0; k <= m; k++) { const f = k / m, hh = 0.28 + 0.47 * Math.pow(Math.abs(2 * f - 1), 2.5); pr.push([u0 + (u1 - u0) * f, z + 2.4 + hh]); }
      pr.push([u1, z + 2.4]);
      K.profil(Z, [u0, 0.16], [u1, 0.16], pr.map(([u, h]) => [u - u0, h]), 0.32, KAMEN, { od: 0, bok: K.sv(KAMEN, 1.06) });
    }
    for (const q of pil) {
      const z = ter(q.u), w = q.w / 2, hp = q.socha || q.ozdoba ? 3.35 : 3.0;
      K.box(Z, q.u - w, q.u + w, -w, w, Math.min(ter(q.u - w), ter(q.u + w)) - 0.5, z + hp, KAMEN);
      K.box(Z, q.u - w - 0.07, q.u + w + 0.07, -w - 0.07, w + 0.07, z + hp, z + hp + 0.15, KAMEN_SV);
      if (q.socha || q.ozdoba === 'maska') K.quad('X', Z, [q.u - 0.22, w + 0.01, z + 2.6], [q.u + 0.22, w + 0.01, z + 2.6], [q.u + 0.22, w + 0.01, z + 3.1], [q.u - 0.22, w + 0.01, z + 3.1], KAMEN_T);   // reliéf
      if (q.socha) K.socha(Z, q.u, 0, z + hp + 0.15, 1.85, SOCHA, { a: q.socha > 1 ? Math.PI : 0, ruka: q.socha % 2 === 0 });
      if (q.ozdoba === 'vaza') K.rotace(Z, q.u, 0, z + hp + 0.15, [[0.14, 0], [0.26, 0.12], [0.3, 0.35], [0.2, 0.55], [0.12, 0.62], [0.2, 0.72], [0.02, 0.9]], 8, KAMEN, { buf: 'X' });
    }
    // kovaná brána: dole plné desky, nad nimi pruty, nahoře oblouk
    for (const q of prvky.filter((q) => q.brana)) {
      const [u0, u1] = q.brana, z = Math.max(ter(u0), ter(u1)), sp = 0.17;
      K.box(Z, u0, u1, -0.12, 0.14, z - 0.3, z + 1.45, ZELEZO);                                  // plné desky (schovají i plot z dat)
      for (const h of [1.45, 2.15, 2.9]) K.box(Z, u0, u1, -0.04, 0.04, z + h, z + h + 0.07, ZELEZO);
      for (let u = u0 + sp / 2; u < u1; u += sp) {
        const f = (u - u0) / (u1 - u0), top = 2.95 + 0.45 * Math.sin(Math.PI * f);
        K.box(Z, u - 0.022, u + 0.022, -0.022, 0.022, z + 1.45, z + top, ZELEZO);
      }
      K.box(Z, (u0 + u1) / 2 - 0.03, (u0 + u1) / 2 + 0.03, -0.05, 0.05, z, z + 3.4, ZELEZO);   // střed (dvě křídla)
    }
  };
  // sever: od nároží SZ pavilonu (y 38,2) přes bránu (vjezd podél severní strany školy) k domu Husova 800 (y 55,2)
  zedSochy(-877.7, 38.2, 16.9, [
    { p: 1, u: 0.3, w: 0.55 }, { p: 1, u: 2.45, w: 0.75, socha: 1 }, { p: 1, u: 4.55, w: 0.75, socha: 2 }, { p: 1, u: 6.35, w: 0.8, ozdoba: 'maska' },
    { brana: [6.75, 10.15] },
    { p: 1, u: 10.55, w: 0.8, ozdoba: 'vaza' }, { p: 1, u: 12.6, w: 0.75, socha: 3 }, { p: 1, u: 14.7, w: 0.75, socha: 4 }, { p: 1, u: 16.6, w: 0.55 },
  ]);
  // jih: od domu Husova 738 (y −24,7) přes bránu (vjezd) k nároží JZ pavilonu (y −6,9)
  zedSochy(-877.55, -24.7, 17.8, [
    { p: 1, u: 0.3, w: 0.55 }, { p: 1, u: 2.5, w: 0.75, socha: 2 }, { p: 1, u: 4.8, w: 0.75, socha: 1 }, { p: 1, u: 7.1, w: 0.8, ozdoba: 'maska' },
    { brana: [7.5, 10.7] },
    { p: 1, u: 11.1, w: 0.8, ozdoba: 'vaza' }, { p: 1, u: 13.3, w: 0.75, socha: 4 }, { p: 1, u: 15.5, w: 0.75, socha: 3 }, { p: 1, u: 17.5, w: 0.55 },
  ]);
}
