// Zemědělská akademie a gymnázium Hořice, historická budova (Šalounova 919, u Husova pomníku).
// Novorenesanční škola: západní průčelí k Husovu pomníku se dvěma nárožními pavilony a středním rizalitem
// (šedé mansardy, atika s kartuší), červená valbová střecha; za ní spojovací krček a východní křídlo.
// Podklady: 2 fotky z Commons (Jirka23, 2011: průčelí a nárožní pavilon), ortofoto a laser ČÚZK. Poznámky: model.md.
// Rámec K.F: s ≈ východ, t ≈ sever (natočení -3,4°); půdorys z dat je v něm pravoúhlý.
export default function (M, K) {
  const F = K.F;
  const ZED = '#e8e0c0', CLEN = '#f4f0e0', PANEL = '#efe9d3', SOKL = '#b8a684', SOKL2 = '#a8977a';
  const TASKY = '#ab5840', MANS = '#88908f', MANS2 = '#7a8282', SKLO = '#3c4654', DVERE = '#4d3a2c', CIHLA = '#8f4c38';
  const NAPIS = '#857c6b', HREBEN = '#3e4244';
  const D = K.dno;

  // ---------- pomocné funkce na hraně A -> B (vnějšek vpravo) ----------
  const hr = (A, B) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [d[1], -d[0]];
    return { A, B, L, d, n, P: (u, h, k = 0) => [A[0] + d[0] * u + n[0] * k, A[1] + d[1] * u + n[1] * k, h],
      G: (u, k = 0) => F.sub(A[0] + d[0] * u + n[0] * k, A[1] + d[1] * u + n[1] * k, Math.atan2(d[1], d[0])) };   // v G: s podél hrany, −t ven
  };
  // deska na zdi (lizéna, panel, kartuše): obdélník u0..u1 × h0..h1, tloušťka tl ven
  const deska = (e, u0, u1, h0, h1, tl, col, od = 0.01) => K.profil(F, e.A, e.B, [[u0, h0], [u1, h0], [u1, h1], [u0, h1]], tl, col, { od });
  // tenký pruh barvy těsně před zdí (spáry bosáže, písmena)
  const pruh = (e, u0, u1, h0, h1, od, col) => K.quad('X', F, e.P(u0, h0, od), e.P(u1, h0, od), e.P(u1, h1, od), e.P(u0, h1, od), col);
  const zed = (e, h0, h1, col = ZED) => K.zed(F, e.A, e.B, h0, h1, col, 5);
  const sokl = (e, h1 = 1.3) => { K.quad('X', F, e.P(0, D, 0.07), e.P(e.L, D, 0.07), e.P(e.L, h1, 0.07), e.P(0, h1, 0.07), SOKL); };
  const okno = (e, poz, w, h0, h1, o = {}) => K.okna(F, e.A, e.B, { pozice: poz, pocet: poz.length, sirka: w, rady: [[h0, h1]], sklo: SKLO, ram: CLEN, ramS: 0.16, od: 0.05, ...o });

  // ---------- výšky (laser: okap ~15,5, hřeben ~20,5–21,6, pavilony ~21,3; fotky: 3 vysoká podlaží) ----------
  const H = 15.5;                                  // horní hrana hlavní římsy
  const R0 = [2.0, 4.5], R1 = [6.45, 9.35], R2 = [10.95, 13.65];   // okna přízemí, 1. a 2. patra
  const KORDON = 5.15, PAS2 = 10.45;

  // ---------- hlavní (západní) křídlo: půdorys z dat v rámci F ----------
  const TS = -20.4, TN = 20.38, SE = -6.0, SW = -21.5, SR = -17.63, SRR = -18.04, SPE = -14.7;
  const NWt = 13.67, SWt = -13.76, RN = 6.53, RS = -6.6;
  const P = [[SE, TS], [SE, TN], [SW, TN], [SW, NWt], [SR, NWt], [SR, RN], [SRR, RN], [SRR, RS], [SR, RS], [SR, SWt], [SW, SWt], [SW, TS]];
  const E = P.map((a, i) => hr(a, P[(i + 1) % P.length]));
  // E[0] dvorní (východní) fasáda, E[1] severní čelo, E[2] SZ pavilon západ, E[3] SZ pavilon bok, E[4] ustoupená část S,
  // E[6] rizalit, E[8] ustoupená část J, E[9] JZ pavilon bok, E[10] JZ pavilon západ, E[11] jižní čelo
  for (const e of E) { sokl(e); zed(e, 1.3, H - 0.3); }
  K.rimsa(F, P, 1.15, 0.2, 0.12, SOKL2);                   // hrana soklu
  K.rimsa(F, P, KORDON, 0.4, 0.2, CLEN);                   // kordonová římsa nad přízemím
  K.rimsa(F, P, PAS2, 0.2, 0.1, CLEN);                     // parapetní pás 2. patra
  K.rimsa(F, P, H - 0.25 - 0.55, 0.25, 0.12, CLEN);        // podřímsový pás
  K.rimsa(F, P, H - 0.55, 0.55, 0.55, CLEN);               // hlavní římsa

  // okenní osa: přízemí, 1. patro s parapetním panelem a festonem nad oknem, 2. patro
  const osa = (e, u, o = {}) => {
    const w = o.w ?? 1.35;
    if (!o.bezPrizemi) okno(e, [u], w, ...R0);
    okno(e, [u], w, ...R1);
    deska(e, u - w / 2 - 0.15, u + w / 2 + 0.15, 5.62, 6.28, 0.08, PANEL);           // parapet s kuželkami
    deska(e, u - w / 2 - 0.2, u + w / 2 + 0.2, 9.62, 10.38, 0.07, PANEL);            // feston nad oknem
    okno(e, [u], w, ...R2);
  };
  // trojdílné okno (pavilony, rizalit)
  const troj = (e, u, rada, w = 0.8, k = 1.06) => okno(e, [u - k, u, u + k], w, ...rada, { ramS: 0.13 });
  // bosované lizény na nárožích pavilonů
  const lizena = (e, u, w = 0.85, bos = true) => {
    deska(e, u - w / 2, u + w / 2, 1.3, H - 0.8, 0.13, ZED);
    if (bos) for (let h = 1.3 + 0.55; h < H - 0.9; h += 0.55) pruh(e, u - w / 2, u + w / 2, h - 0.05, h + 0.05, 0.155, K.sv(ZED, 0.86));
  };

  // --- pavilony: průčelí (3 osy: 2 okna v přízemí a 1. patře, trojokno ve 2. patře) ---
  const pavCelo = (e, u0, u1) => {
    const c = (u0 + u1) / 2;
    for (const u of [c - 1.45, c + 1.45]) {
      okno(e, [u], 1.25, ...R0); okno(e, [u], 1.25, ...R1);
      deska(e, u - 0.78, u + 0.78, 5.62, 6.28, 0.08, PANEL);
    }
    deska(e, c - 2.4, c + 2.4, 9.62, 10.38, 0.07, PANEL);   // festonový pás mezi patry
    troj(e, c, R2);
    lizena(e, u0 + 0.45); lizena(e, u1 - 0.45);
  };
  pavCelo(E[2], 0, E[2].L); pavCelo(E[10], 0, E[10].L);
  pavCelo(E[1], E[1].L - 6.8, E[1].L); pavCelo(E[11], 0, 6.8);
  // boky pavilonů k rizalitu: sdružená úzká okna
  for (const e of [E[3], E[9]]) {
    const c = e === E[3] ? e.L / 2 - 0.2 : e.L / 2 + 0.2;
    for (const r of [R0, R1, R2]) okno(e, [c - 0.45, c + 0.45], 0.62, ...r, { ramS: 0.13 });
    lizena(e, e === E[3] ? 0.45 : e.L - 0.45);
  }
  // čela křídla za pavilony: 2 osy
  for (const u of [2.6, 6.1]) osa(E[1], u);
  for (const u of [E[11].L - 6.1, E[11].L - 2.6]) osa(E[11], u);
  // ustoupené části průčelí: 2 osy
  for (const e of [E[4], E[8]]) for (const u of [e.L / 2 - 1.75, e.L / 2 + 1.75]) osa(e, u);

  // --- střední rizalit: lizény, krajní osy, trojokna, nápis ve vlysu ---
  const RZ = E[6], rc = RZ.L / 2;
  for (const u of [0.4, rc - 2.2, rc + 2.2, RZ.L - 0.4]) deska(RZ, u - 0.35, u + 0.35, 1.3, H - 0.8, 0.12, CLEN);
  osa(RZ, 2.4); osa(RZ, RZ.L - 2.4);
  okno(RZ, [rc - 1.06, rc, rc + 1.06], 0.8, ...R1, { ramS: 0.13 });
  deska(RZ, rc - 1.75, rc + 1.75, 9.62, 10.38, 0.07, PANEL);
  troj(RZ, rc, R2);
  for (let i = 0; i < 17; i++) if (i !== 8) pruh(RZ, rc - 2.9 + i * 0.35, rc - 2.9 + i * 0.35 + 0.24, 13.98, 14.38, 0.06, NAPIS);   // „OBCHODNÍ AKADEMIE“

  // --- vstupní předsíň před rizalitem (přízemí, nahoře terasa s balustrádou) ---
  const PS = [[-20.79, -2.91], [SRR, -2.91], [SRR, 2.85], [-20.79, 2.85]];
  const PE = PS.map((a, i) => hr(a, PS[(i + 1) % 4]));
  for (const i of [0, 2, 3]) { sokl(PE[i], 0.6); zed(PE[i], 0.6, 5.0); }
  K.rimsa(F, PS, 4.75, 0.45, 0.2, CLEN);
  K.deska(F, PS, 5.2, K.sv(CLEN, 0.92));
  K.dvere(F, PE[3].A, PE[3].B, PE[3].L / 2, 1.8, 3.6, { oblouk: 'pul', barva: DVERE, ram: CLEN, h0: 0.6 });
  for (const i of [0, 2]) okno(PE[i], [PE[i].L / 2], 1.0, 1.9, 3.9, { oblouk: 'pul' });
  for (const u of [0.3, PE[3].L - 0.3]) deska(PE[3], u - 0.3, u + 0.3, 0.6, 4.75, 0.12, CLEN);
  for (const i of [0, 3, 2]) K.balustrada(F, K.odsad(PS, -0.15)[i], K.odsad(PS, -0.15)[(i + 1) % 4], 5.2, 0.85, CLEN, { krok: 0.45 });
  K.schody(F, -22.0, -20.79, -1.4, 1.4, 0, 0.6, 3, SOKL);

  // ---------- střechy hlavního křídla ----------
  K.valba(F, SR, SE, TS, TN, H, 4.95, TASKY, { osa: 't', presah: 0.4 });            // hřeben 20,45 m (laser 20,4–20,5)
  // pavilony: atika s balustrádou, strmá šedá mansarda s vikýři, plochý vršek s hřebenovou mříží a makovicemi
  // sever = true: SZ pavilon (t0 = NWt, t1 = TN), jinak JZ pavilon (t0 = TS, t1 = SWt)
  const pavilon = (sever) => {
    const t0 = sever ? NWt : TS, t1 = sever ? TN : SWt, s0 = SW, s1 = SPE, h0 = H, tm = (t0 + t1) / 2, sm = (s0 + s1) / 2;
    const tv = sever ? t1 : t0, tb = sever ? t0 : t1;          // vnější čelo (sever / jih) a bok k rizalitu
    const ms0 = s0 + 0.3, mt0 = t0 + 0.3, mt1 = t1 - 0.3, k = 1.4, v1 = 4.8, v2 = 0.75, z = h0 + 0.1 + v1;   // zlom 20,4 m, vršek ~21,15 m (laser 21,1–21,3)
    K.mansarda(F, ms0, s1, mt0, mt1, h0 + 0.1, v1, k, v2, MANS, { presah: 0, horni: K.sv(MANS, 0.95) });
    // balustráda atiky na vnějších stranách, přerušená vikýři; pilíře v rozích
    const bal = (a, b) => K.balustrada(F, a, b, h0, 0.95, CLEN, { krok: 0.42 });
    const o = 0.1;
    bal([s0 + o, t0 + o], [s0 + o, tm - 1.1]); bal([s0 + o, tm + 1.1], [s0 + o, t1 - o]);               // západ
    bal([s0 + o, tv - (sever ? o : -o)], [sm - 1.1, tv - (sever ? o : -o)]);                             // sever / jih
    bal([sm + 1.1, tv - (sever ? o : -o)], [s1, tv - (sever ? o : -o)]);
    bal([s0 + o, tb + (sever ? o : -o)], [SR, tb + (sever ? o : -o)]);                                   // bok k rizalitu
    for (const [a, b] of [[s0, t0], [s0, t1], [s1, tv], [SR + 0.3, tb]]) K.box(F, a - 0.3, a + 0.3, b - 0.3, b + 0.3, h0, h0 + 1.15, CLEN);
    // vikýře uprostřed vnějších stran: edikula s oknem a trojúhelníkovým frontonem
    const vik = (G) => {
      K.box(G, -0.95, 0.95, -0.05, 1.9, h0, h0 + 3.0, ZED);
      K.okna(G, [-0.95, -0.05], [0.95, -0.05], { pozice: [0.95], pocet: 1, sirka: 0.8, rady: [[h0 + 0.75, h0 + 2.45]], sklo: SKLO, ram: CLEN, ramS: 0.14, parapet: false });
      for (const x of [-0.8, 0.8]) K.box(G, x - 0.15, x + 0.15, -0.12, 0.2, h0, h0 + 3.0, CLEN);
      K.box(G, -1.15, 1.15, -0.25, 1.9, h0 + 3.0, h0 + 3.22, CLEN);
      K.stit(G, [-1.15, -0.2], [1.15, -0.2], h0 + 3.22, 0.6, CLEN, 'troj', { tl: 2.1, od: -2.1, rimsa: false, bok: MANS2 });
    };
    vik(F.sub(s0, tm, -Math.PI / 2));                                       // západ
    vik(F.sub(sm, tv, sever ? Math.PI : 0));                                // sever / jih
    // hřebenová mříž a makovice na zlomu mansardy
    const a0 = ms0 + k, a1 = s1 - k, b0 = mt0 + k, b1 = mt1 - k;
    for (const [p, q] of [[[a0, b0], [a1, b0]], [[a1, b0], [a1, b1]], [[a1, b1], [a0, b1]], [[a0, b1], [a0, b0]]]) K.tram(F, [...p, z + 0.2], [...q, z + 0.2], 0.08, 0.4, HREBEN);
    for (const [p, q] of [[a0, b0], [a1, b1], [a0, b1], [a1, b0]]) { K.box(F, p - 0.07, p + 0.07, q - 0.07, q + 0.07, z, z + 1.4, HREBEN); K.koule(F, p, q, z + 1.0, 0.13, HREBEN); }
  };
  pavilon(true); pavilon(false);

  // rizalit: mansarda nad střední částí, atikové patro se třemi okny, uprostřed pilíř s kartuší a segmentovým nástavcem
  K.mansarda(F, SRR + 0.45, -12.6, -4.6, 4.6, H + 0.1, 4.5, 1.25, 0.8, MANS, { presah: 0, horni: MANS2, hornio: { osa: 't' } });   // vršek ~20,9 m
  const RA = hr([SRR, 2.95], [SRR, -2.95]);                                  // líc atikového patra (západ)
  K.box(F, SRR, -15.9, -2.95, 2.95, H - 0.6, H + 2.9, ZED);
  okno(RA, [RA.L / 2 - 1.05, RA.L / 2, RA.L / 2 + 1.05], 0.72, H + 0.75, H + 2.2, { ramS: 0.13, parapet: false });
  for (const u of [0.3, RA.L - 0.3]) deska(RA, u - 0.3, u + 0.3, H, H + 2.9, 0.18, CLEN);           // pilastry (hermy)
  K.box(F, SRR - 0.25, -15.8, -3.15, 3.15, H + 2.9, H + 3.15, CLEN);                                // římsa atiky
  for (const [a, b] of [[[SRR, 4.6], [SRR, 2.95]], [[SRR, -2.95], [SRR, -4.6]]]) K.balustrada(F, a, b, H, 0.8, CLEN, { krok: 0.42 });
  for (const [a, b] of [[[SRR - 0.05, 2.9], [SRR - 0.05, 1.45]], [[SRR - 0.05, -1.45], [SRR - 0.05, -2.9]]]) K.balustrada(F, a, b, H + 3.15, 0.75, CLEN, { krok: 0.42 });
  K.box(F, SRR - 0.05, -17.2, -1.45, 1.45, H + 3.15, H + 5.0, ZED);                                 // pilíř s kartuší
  const KA = hr([SRR - 0.05, 1.45], [SRR - 0.05, -1.45]);
  deska(KA, 0.55, KA.L - 0.55, H + 3.35, H + 4.75, 0.12, CLEN);
  K.box(F, SRR - 0.2, -17.1, -1.6, 1.6, H + 5.0, H + 5.2, CLEN);
  K.stit(F, [SRR - 0.1, 1.5], [SRR - 0.1, -1.5], H + 5.2, 0.45, CLEN, 'pul', { tl: 0.35, od: -0.35 });  // vrchol ~21,2 m

  // šedá střecha nad napojením krčku na dvorní straně (na ortofotu, tvar nejistý): široký vikýř k východu
  K.vikyr(F, SE + 0.05, 0.3, -Math.PI / 2, 3.6, 3.0, H - 0.2, 1.7, ZED, MANS, { ram: CLEN });

  // komín z fotky (u JZ pavilonu)
  K.box(F, -12.9, -12.0, -13.3, -12.4, 18.0, 21.7, CIHLA, { top: K.sv(CIHLA, 0.7) });
  K.box(F, -13.0, -11.9, -13.4, -12.3, 21.5, 21.75, K.sv(CIHLA, 0.85));

  // ---------- dvorní (východní) fasáda hlavního křídla: hustší osy (podle ortofota), bez festonů ----------
  {
    const e = E[0];
    for (let u = 1.7; u < e.L - 1; u += 2.45) {
      const t = TS + u;
      if (t > -3.4 && t < 3.2) continue;                      // napojení krčku
      okno(e, [u], 1.2, ...R0); okno(e, [u], 1.2, ...R1); okno(e, [u], 1.2, ...R2);
    }
  }

  // ---------- spojovací krček a východní křídlo (z fotek nejsou: jednodušší, podle ortofota a laseru) ----------
  const HK = 12.0, HV = 12.3;
  const rady3 = [[1.6, 3.5], [5.3, 7.3], [9.0, 11.0]];
  // soused těsně za stěnou (budova z dat mimo památku): stěna bez oken
  const soused = (e) => { let n = 0; for (let k = 0; k < 7; k++) { const [x, y] = F.xy(...e.P((k + 0.5) / 7 * e.L, 0, 0.7).slice(0, 2)); if ((M.okoli || []).some((q) => K.vPolygonu(x, y, q.p))) n++; } return n / 7 > 0.5; };
  // jednoduché křídlo: stěny, okna v řadách; vnitrni = indexy stěn napojení (nekreslí se), bez = stěny bez oken
  const kridlo = (P0, h, rozestup, o = {}) => {
    const es = P0.map((a, i) => hr(a, P0[(i + 1) % P0.length]));
    es.forEach((e, i) => {
      if ((o.vnitrni || []).includes(i)) return;
      sokl(e, 1.0); zed(e, 1.0, h - 0.3);
      if ((o.bez || []).includes(i) || e.L < 3 || soused(e)) return;
      const n = Math.max(1, Math.floor((e.L - 1.2) / rozestup)), u0 = (e.L - (n - 1) * rozestup) / 2;
      for (let j = 0; j < n; j++) { const u = u0 + j * rozestup; if (o.preskoc && o.preskoc(i, e, u)) continue; for (const r of rady3) okno(e, [u], 1.15, ...r, { ramS: 0.14 }); }
    });
    return es;
  };
  // krček: západní užší část a východní širší část
  const KR1 = [[SE, -2.03], [2.56, -2.03], [2.56, 1.83], [SE, 1.83]];
  const KR2 = [[2.56, -2.65], [9.95, -2.65], [9.95, 2.45], [2.56, 2.45]];
  kridlo(KR1, HK, 2.6, { vnitrni: [1, 3] });
  kridlo(KR2, HK, 2.6, { vnitrni: [1], bez: [3] });
  for (const R of [KR1, KR2]) { K.rimsa(F, R, HK - 0.5, 0.5, 0.3, CLEN); K.rimsa(F, R, 4.2, 0.3, 0.15, CLEN); }
  K.sedlo(F, SE, 5.0, -2.03, 1.83, HK, 1.9, TASKY, { presah: 0.3, stit: false });     // konec schovaný pod střechou širší části
  K.sedlo(F, 2.56, 9.95, -2.65, 2.45, HK, 2.1, TASKY, { presah: 0.3, valba: [true, 0], stit: false });
  // východní křídlo (laser: hřeben ~17 m)
  const VK = [[9.95, -6.78], [21.45, -6.78], [21.45, 20.25], [9.95, 20.25]];
  kridlo(VK, HV, 2.55, { preskoc: (i, e, u) => { const t = 20.25 - u; return i === 3 && ((t > -3.3 && t < 3.1) || (t > 9.7 && t < 12.7)); } });
  K.rimsa(F, VK, 1.0, 0.15, 0.1, SOKL2);
  K.rimsa(F, VK, 4.2, 0.3, 0.15, CLEN);
  K.rimsa(F, VK, HV - 0.55, 0.55, 0.45, CLEN);
  K.valba(F, 9.95, 21.45, -6.78, 20.25, HV, 4.8, TASKY, { osa: 't', presah: 0.35 });
  // malá přístavba (vstup / schodiště) na západní straně východního křídla
  const PR = [[7.75, 10.28], [9.95, 10.28], [9.95, 12.1], [7.75, 12.1]];
  const PRE = PR.map((a, i) => hr(a, PR[(i + 1) % 4]));
  for (const i of [0, 2, 3]) { sokl(PRE[i], 0.6); zed(PRE[i], 0.6, 3.4); }
  K.deska(F, PR, 3.4, K.sv(CLEN, 0.85));
  K.rimsa(F, PR, 3.15, 0.3, 0.15, CLEN);
  K.dvere(F, PRE[3].A, PRE[3].B, PRE[3].L / 2, 1.2, 2.5, { barva: DVERE, ram: CLEN, h0: 0.2 });
}
