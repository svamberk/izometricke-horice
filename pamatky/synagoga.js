// Synagoga v Hořicích (Tovární čp. 4), dnes Husův sbor: přízemní novorománská sálová stavba.
// Podle fotek z Wikimedia Commons (fotky/synagoga 01–04: Czeva, Petr1888, Ben Skála; CC BY-SA 3.0), ortofota a laseru ČÚZK.
// Severní fasáda (do uličky): béžová omítka, obloučkový vlys pod římsou, dvě vysoká okna s pískovcovou šambránou,
// nad římsou kamenná atika s deskami Desatera, u západního konce vstupní předsíň se štítkem a třemi fiálami.
// Štíty na východě a západě bílé (kulaté okno, nahoře větrací okénko). Střecha sedlová z červenohnědě natřeného plechu.
// Jižní fasáda a západní štít nejsou na Commons nafocené: odhad podle severní a východní strany (viz model.md).
export default function (M, K) {
  // ---------- barvy (tlumené, podle fotek) ----------
  const BEZ = '#d9c7a3', BILA = '#e8e4d8', BILA2 = '#d9d4c6', SOKL = '#a39985', PISK = '#c9ad7a', PISK2 = '#b89b69';
  const STRECHA = '#8b4b44', KAMEN = '#6b665d', KAMEN2 = '#7f796e', SKLO = '#3b4451', MRIZ = '#6f4638';
  const DVERE = '#4a3a2e', KOMIN = '#9a4d42', DESKA = '#e9e6dc', OKENKO = '#a7b0b6';

  // ---------- rámec: K.F, s podél delší osy (+s k západnímu štítu), t napříč (+t k jižní fasádě, −t do uličky) ----------
  const G = K.F;
  const S0 = -6.45, S1 = 6.5, T0 = -4.7, T1 = 5.84;                  // sál (obrys z dat, srovnaný do obdélníku)
  const TM = (T0 + T1) / 2, HW = (T1 - T0) / 2;
  const P0 = 2.95, P1 = 5.83, PT = -5.84;                              // předsíň na severu u západního konce
  const OKAP = 5.4, HREBEN = 8.9;                                      // laser: hřeben 8,9 m (dva vrcholy na hřebeni), okap z fotek ~5,4 m
  const PH = 3.0, PV = 0.75;                                           // předsíň: okap a výška štítku

  // ---------- pomocné funkce (vzor radnice.js) ----------
  // stěna A -> B (vnějšek vpravo): P(u, h, k) = bod u metrů od A, výška h, k metrů před lícem
  const stena = (A, B) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [d[1], -d[0]];
    return { A, B, L, F: G.sub(A[0], A[1], Math.atan2(d[1], d[0])), P: (u, h, k = 0) => [A[0] + d[0] * u + n[0] * k, A[1] + d[1] * u + n[1] * k, h] };
  };
  // konvexní (nebo z prvního bodu hvězdicový) obrys [[u, h]…] proti směru hodin při pohledu zvenku, k metrů před lícem
  const plocha = (S, ob, k, col, aw) => { for (let i = 1; i + 1 < ob.length; i++) K.tri('X', G, S.P(...ob[0], k), S.P(...ob[i], k), S.P(...ob[i + 1], k), col, aw); };
  const pas = (S, u0, u1, h0, h1, k, col, o) => K.box(S.F, Math.min(u0, u1), Math.max(u0, u1), -k, 0.02, h0, h1, col, o);
  const arc = (u, hs, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [u + r * Math.cos(a), hs + r * Math.sin(a)]; });
  const arch = (u, w, h0, hs) => [[u - w / 2, h0], [u + w / 2, h0], ...arc(u, hs, w / 2, 0, 180)];   // obdélník s půlkruhovým záklenkem
  // vysoké okno se záklenkem: pískovcová šambrána, sklo (nebo slepé okno v omítce), červenohnědé mřížoví, parapet
  const okno = (S, u, w, h0, hs, o = {}) => {
    const r = o.ram ?? 0.2;
    plocha(S, arch(u, w + 2 * r, h0 - 0.05, hs), 0.03, o.samb || PISK);
    if (o.slepe) { plocha(S, arch(u, w, h0, hs), 0.05, o.slepe); }
    else {
      const glow = K.hash(G.x + S.A[0] * 1.7 + u * 3.1, G.y + S.A[1] + h0) < 0.4 ? 0.55 : 0, aw = [glow, 1, 0, 0];
      plocha(S, arch(u, w, h0, hs), 0.05, SKLO, aw);
      plocha(S, [[u - 0.04, h0], [u + 0.04, h0], [u + 0.04, hs + w / 2], [u - 0.04, hs + w / 2]], 0.06, MRIZ);
      for (const f of [0.33, 0.66, 1]) { const z = h0 + (hs - h0) * f; plocha(S, [[u - w / 2, z - 0.035], [u + w / 2, z - 0.035], [u + w / 2, z + 0.035], [u - w / 2, z + 0.035]], 0.06, MRIZ); }
    }
    pas(S, u - w / 2 - r - 0.06, u + w / 2 + r + 0.06, h0 - 0.2, h0 - 0.04, 0.1, o.samb || PISK2);            // parapet
  };
  // kulaté okno (rozeta) se šambránou
  const kolo = (S, u, h, r, col, ram) => {
    const N = 14;
    for (let i = 0; i < N; i++) {
      const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2;
      K.tri('X', G, S.P(u, h, 0.04), S.P(u + Math.cos(a0) * r, h + Math.sin(a0) * r, 0.04), S.P(u + Math.cos(a1) * r, h + Math.sin(a1) * r, 0.04), col, [0.4, 1, 0, 0]);
      K.quad('X', G, S.P(u + Math.cos(a0) * r, h + Math.sin(a0) * r, 0.03), S.P(u + Math.cos(a0) * (r + 0.14), h + Math.sin(a0) * (r + 0.14), 0.03), S.P(u + Math.cos(a1) * (r + 0.14), h + Math.sin(a1) * (r + 0.14), 0.03), S.P(u + Math.cos(a1) * r, h + Math.sin(a1) * r, 0.03), ram);
    }
  };
  // obloučkový vlys pod římsou: oblouky po krok m, mezi nimi pískovcové konzolky
  const vlys = (S, u0, u1, krok, hk, hv, col) => {
    const n = Math.max(1, Math.round((u1 - u0) / krok)), sp = (u1 - u0) / n;
    for (let i = 0; i < n; i++) {
      const a = u0 + i * sp, b = a + sp, um = (a + b) / 2, r = sp / 2 - 0.06;
      const ob = [[a, hk], [um - r, hk], ...arc(um, hk, r, 180, 0, 6), [b, hk], [b, hv]];
      const C = [um, hv];
      for (let j = 0; j + 1 < ob.length; j++) K.tri('X', G, S.P(...C, 0.05), S.P(...ob[j], 0.05), S.P(...ob[j + 1], 0.05), col);
      K.tri('X', G, S.P(...C, 0.05), S.P(a, hv, 0.05), S.P(a, hk, 0.05), col);
      // stín pod obloučkem (tenký tmavší lem)
      const st = arc(um, hk, r, 180, 0, 6);
      for (let j = 0; j + 1 < st.length; j++) {
        const [p, q] = [st[j], st[j + 1]];
        K.quad('X', G, S.P(p[0], p[1] - 0.07, 0.04), S.P(q[0], q[1] - 0.07, 0.04), S.P(...q, 0.04), S.P(...p, 0.04), K.sv(col, 0.8));
      }
    }
    for (let i = 0; i <= n; i++) { const u = u0 + i * sp; if (i > 0 && i < n) pas(S, u - 0.09, u + 0.09, hk - 0.3, hk + 0.05, 0.14, PISK); }
  };

  // ---------- sál: sokl, zdi, štíty ----------
  const NE = [S0, T0], NW = [S1, T0], SWr = [S1, T1], SE = [S0, T1];
  const SAL = [NE, NW, SWr, SE];
  K.hranol(G, K.odsad(SAL, 0.05), K.dno, 0.55, SOKL, { vicko: false });
  const SN = stena(NE, NW), SZ = stena(NW, SWr), SJ = stena(SWr, SE), SV = stena(SE, NE);
  K.zed(G, NE, NW, 0.5, OKAP, BEZ, 5);                                 // severní fasáda
  K.zed(G, SWr, SE, 0.5, OKAP, BEZ, 5);                                // jižní fasáda (odhad: jako severní)
  K.zed(G, NW, SWr, 0.5, OKAP, BILA, 5);                               // západní štít
  K.zed(G, SE, NE, 0.5, OKAP, BILA, 5);                                // východní štít

  // ---------- římsa a obloučkový vlys na dlouhých fasádách ----------
  for (const S of [SN, SJ]) {
    pas(S, -0.1, S.L + 0.1, 5.08, OKAP, 0.24, PISK);
    vlys(S, 0.25, S.L - 0.25, 0.9, 4.62, 5.08, K.sv(BEZ, 1.05));
  }

  // ---------- okna ----------
  const OH0 = 1.65, OHS = 3.55, OW = 1.0;                              // vysoká okna: parapet, patka záklenku, šířka skla
  const us = (S, s) => (S === SN ? s - S0 : S1 - s);
  for (const s of [-2.85, 0.75]) okno(SN, us(SN, s), OW, OH0, OHS);
  for (const s of [-2.85, 0.75, 4.35]) okno(SJ, us(SJ, s), OW, OH0, OHS);
  // lunetové okno nad střechou předsíně
  okno(SN, us(SN, (P0 + P1) / 2), 1.5, 3.0, 3.35, { ram: 0.18 });
  // pamětní deska vedle předsíně
  plocha(SN, [[us(SN, P0) - 1.15, 2.75], [us(SN, P0) - 0.45, 2.75], [us(SN, P0) - 0.45, 3.3], [us(SN, P0) - 1.15, 3.3]], 0.04, DESKA);

  // ---------- štíty: východní se slepými okny a výstupkem (Aron ha-kodeš), západní s okny (odhad) ----------
  for (const S of [SV, SZ]) {
    const c = S.L / 2, vych = S === SV;
    kolo(S, c, 6.25, 0.42, '#2f3238', PISK);
    plocha(S, arch(c, 0.38, 7.75, 7.9), 0.04, '#2f3238');            // větrací okénko pod vrcholem
    for (const du of [-2.4, 2.4]) okno(S, c + du, OW, OH0, OHS, vych ? { slepe: BILA2 } : {});
  }
  // výstupek uprostřed východního štítu (nika svatostánku) se šikmou stříškou
  const VT0 = TM - 1.0, VT1 = TM + 1.0;
  K.box(G, S0 - 0.4, S0 + 0.02, VT0, VT1, K.dno, 3.15, BILA);
  K.box(G, S0 - 0.5, S0 + 0.02, VT0 - 0.1, VT1 + 0.1, 3.15, 3.32, BILA2);
  K.quad('X', G, [S0 - 0.5, VT1 + 0.1, 3.32], [S0 - 0.5, VT0 - 0.1, 3.32], [S0, VT0 - 0.1, 3.75], [S0, VT1 + 0.1, 3.75], BILA2);
  K.box(G, S0 - 0.45, S0, VT0 - 0.05, VT1 + 0.05, K.dno, 0.55, SOKL);

  // ---------- střecha: sedlová, červenohnědý plech ----------
  const PRE = 0.3, hE = OKAP - PRE * (HREBEN - OKAP) / HW;             // přesah a výška okapové hrany
  K.sedlo(G, S0, S1, T0, T1, OKAP, HREBEN - OKAP, STRECHA, { presah: PRE, stit: BILA, tasky: false });
  const hS = (t) => OKAP + (HREBEN - OKAP) * (1 - Math.abs(t - TM) / HW);   // výška střešní plochy nad bodem t
  // drážky plechové krytiny po spádu (ortofoto: pruhy kolmo k hřebeni), hřebenáč a lemování štítů
  const DRAZKA = K.sv(STRECHA, 0.88);
  for (let s = S0 - PRE + 0.45; s < S1 + PRE - 0.2; s += 0.9) for (const te of [T0 - PRE, T1 + PRE]) {
    K.quad('R', G, [s - 0.11, te, hE + 0.03], [s + 0.11, te, hE + 0.03], [s + 0.11, TM, HREBEN + 0.03], [s - 0.11, TM, HREBEN + 0.03], DRAZKA);
  }
  K.box(G, S0 - PRE, S1 + PRE, TM - 0.13, TM + 0.13, HREBEN - 0.12, HREBEN + 0.09, K.sv(STRECHA, 0.8), { buf: 'R' });
  for (const [A, B] of [[SE, NE], [NW, SWr]]) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    K.lem(G, A, B, [[-PRE, hE - 0.16], [L / 2, HREBEN - 0.16], [L + PRE, hE - 0.16]], K.sv(STRECHA, 0.75), 0.17, 0.06, PRE - 0.06);
  }
  // okapové žlaby (červenohnědé jako střecha)
  K.box(G, S0 - PRE, S1 + PRE, T0 - PRE - 0.08, T0 - PRE + 0.1, hE - 0.15, hE + 0.02, K.sv(STRECHA, 0.78));
  K.box(G, S0 - PRE, S1 + PRE, T1 + PRE - 0.1, T1 + PRE + 0.08, hE - 0.15, hE + 0.02, K.sv(STRECHA, 0.78));
  // střešní okno na severní ploše (ortofoto)
  { const s0 = -3.9, s1 = -3.1, t0 = -3.4, t1 = -2.2, e = 0.05;
    K.quad('X', G, [s0, t0, hS(t0) + e], [s1, t0, hS(t0) + e], [s1, t1, hS(t1) + e], [s0, t1, hS(t1) + e], OKENKO); }
  // komín u severního okapu
  K.box(G, -1.55, -1.1, -4.15, -3.7, 5.6, 6.8, KOMIN);
  K.box(G, -1.62, -1.03, -4.22, -3.63, 6.8, 6.93, K.sv(KOMIN, 0.85));

  // ---------- atika s deskami Desatera nad severní římsou ----------
  { const uc = us(SN, 0.45), hw = 1.3;
    const ped = [[uc - hw, 5.05], [uc + hw, 5.05], [uc + hw, 5.85], [uc + hw - 0.12, 6.1], [uc + hw - 0.35, 6.32], [uc - hw + 0.35, 6.32], [uc - hw + 0.12, 6.1], [uc - hw, 5.85]];
    K.profil(G, NE, NW, ped, 0.5, KAMEN, { od: -0.22, bok: K.sv(KAMEN, 0.9) });
    K.profil(G, NE, NW, [[uc - hw + 0.25, 6.3], [uc + hw - 0.25, 6.3], [uc + hw - 0.25, 6.45], [uc - hw + 0.25, 6.45]], 0.4, K.sv(KAMEN, 0.92), { od: -0.17 });
    for (const du of [-0.42, 0.42]) {
      const tab = [[uc + du - 0.37, 6.45], [uc + du + 0.37, 6.45], ...arc(uc + du, 7.12, 0.37, 0, 180, 8)];
      K.profil(G, NE, NW, tab, 0.26, KAMEN2, { od: -0.16, bok: KAMEN });
    }
  }

  // ---------- vstupní předsíň ----------
  const PR = [[P0, PT], [P1, PT], [P1, T0 + 0.02], [P0, T0 + 0.02]];
  K.hranol(G, K.odsad(PR, 0.05), K.dno, 0.45, SOKL, { vicko: false });
  K.hranol(G, PR, 0.4, PH, BEZ, { vicko: false });
  const SP = stena([P0, PT], [P1, PT]);
  K.dvere(G, [P0, PT], [P1, PT], SP.L / 2, 1.15, 2.0, { oblouk: 'pul', barva: DVERE, ram: PISK, ramS: 0.26 });
  pas(stena([P0, T0], [P0, PT]), 0, -PT + T0, PH - 0.2, PH, 0.12, PISK);   // římsa na bocích
  pas(stena([P1, PT], [P1, T0]), 0, -PT + T0, PH - 0.2, PH, 0.12, PISK);
  K.sedlo(G, P0, P1, PT, T0, PH, PV, STRECHA, { osa: 't', presah: 0.18, stit: BEZ, tasky: false });
  K.lem(G, [P0, PT], [P1, PT], [[-0.1, PH], [SP.L / 2, PH + PV], [SP.L + 0.1, PH]], PISK, 0.12, 0.22, -0.05);
  // fiály: hranolový dřík s jehlanem (na předních nárožích a ve vrcholu štítku)
  const fiala = (s, t, h0, v) => {
    K.box(G, s - 0.15, s + 0.15, t - 0.15, t + 0.15, h0, h0 + v, KAMEN);
    K.box(G, s - 0.19, s + 0.19, t - 0.19, t + 0.19, h0 + v - 0.08, h0 + v + 0.04, K.sv(KAMEN, 0.9));
    K.jehlan(G, s, t, 0.27, 0, h0 + v + 0.04, h0 + v + 0.62, 4, K.sv(KAMEN, 1.08), { buf: 'X' });
  };
  fiala(P0 + 0.12, PT + 0.15, PH - 0.05, 0.5);
  fiala(P1 - 0.12, PT + 0.15, PH - 0.05, 0.5);
  fiala((P0 + P1) / 2, PT + 0.2, PH + PV - 0.1, 0.45);
}
