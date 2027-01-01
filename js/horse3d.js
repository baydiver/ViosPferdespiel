/* Pferdemodell: Körperformen (glatt verschmolzene Kapseln) werden zu einem Netz, das an einem
   Skelett hängt. Die Beine werden vom Huf her gelöst (inverse Kinematik): Ein aufgesetzter Huf
   bleibt am Boden stehen, der Körper bewegt sich darüber hinweg.
   Koordinaten: x nach vorn, y nach oben, z zur rechten Seite des Pferdes. */

// Eigenständige Funktion ohne THREE, damit sie auch in einem Worker laufen kann.
function horseBuilder() {
  const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // Knochen: 0 Rumpf, 1 Becken, 2-4 und 31 Hals, 5 Kopf, 6-10 vorn rechts, 11-15 vorn links, 16-20 hinten rechts, 21-25 hinten links, 26-28 Schweif, 29/30 Ohren
  const F = i => 100 + i, H_ = i => 200 + i, boneId = (c, z) => c < 100 ? c : c < 200 ? (z >= 0 ? 6 : 11) + c - 100 : (z >= 0 ? 16 : 21) + c - 200;

  // s: {bulk, legs, arch, dish, mane, feather, curl, stand} je 0..1, foal 0..1, dazu ram (Ramskopf) und ohr (gebogene Ohren) 0..1, sx Geschlechtstyp (1 Hengst, -1 Stute), tr hochtragend 0..1, bau: Körperbau der Rasse, zwölf Werte, siehe koerperbau.js
  function shapeOf(s) {
    const f = s.foal, bk = s.bulk, jg = 1 - .65 * f, sx = s.sx || 0, hg = Math.max(0, sx), stu = Math.max(0, -sx), trg = s.tr || 0, /* Hengste: kräftiger Hals mit Kamm, starke Ganaschen, breite Brust. Stuten: feinerer Kopf und Hals, längere Flanke, breiteres Becken */
      [rl, ti, hAn, hLa, hSt, ks, kg, po, ro, hu, oh, au, hw = 0, ka = 0] = (s.bau || [0, 0, 0, 0, 0, 0, 0, 0, 12.6 + bk * 2.4, 7.8 + bk * bk * 2.8, 0, 0, 0, 0]).map((v, i) => i < 8 || i > 9 ? v * jg : v).map((v, i) => v + ([stu * .30 - hg * .12, 0, hg * .10, 0, hg * .52 * (1 - .65 * Math.max(0, v)) - stu * .28, 0, hg * .16 - stu * .22, hg * .18, hg * .18 - stu * .12][i] || 0)), L = mix(mix(.93, 1.085, s.legs) - bk * .055 - ti * .048, 1.17, f), len = mix(mix(1.025, 1.06, bk) * (1 + rl * .070), .76, f);
    const o = (L - 1) * .9, br = mix(mix(.89, 1.18, bk) * (1 + ti * .070), .73, f), wd = mix(mix(.85, 1.22, bk) * (1 + ti * .05 + po * .035), .80, f), lt = mix(1.03 * Math.pow(ro / 12.8, 1.5), .74 * Math.pow(ro / 12.8, .6), f), nt = mix(mix(.89, 1.46, bk) * (1 + hSt * .15), .70, f), hr = mix(hu * .00765, .048 * Math.pow(hu / 8.4, .6), f), hy = .031 + .45 * hr, pm = 1 + po * .040; // hr halbe Huflänge, hy mittlere Höhe des Kronrands
    const X = x => x * len, G = y => y * L, P = [], cy = 1.215 + o;
    const add = (bone, a, b, ra, rb, zs, k) => P.push({ bone, a, b, ra, rb, zs, k });
    const Y = y => cy + (y - 1.215) * br; // Rumpfhöhe, skaliert um die Körpermitte
    // Rumpf: Brustkorb, Bauch, Lende, Widerrist
    add(0, [X(.36), Y(1.210), 0], [X(.06), Y(1.209), 0], .326 * br, .321 * br, .82 * wd, .06);
    add(0, [X(.06), Y(1.209) - .035 * trg, 0], [X(-.26), Y(1.263) - .020 * stu - .085 * trg, 0], .320 * br * (1 + .06 * trg), .280 * br * (1 + .035 * stu + .19 * trg), (1.02 + .02 * stu + .16 * trg) * wd, .06);
    add(0, [X(-.24), Y(1.284) - .045 * trg, 0], [X(-.44), Y(1.312), 0], .252 * br * (1 + .11 * trg), .238 * br, (.96 + .08 * trg) * wd, .06);
    /* Widerrist: höchster Punkt des Rückens hinter dem Halsansatz, bei Sportpferden ausgeprägt, bei Kaltblütern und Ponys flach und breit.
       Dahinter fällt die Linie in die Sattellage ab und steigt über die Lende wieder zur Kruppe an. */
    const wi = cl(1.12 - bk * .85 + (s.legs - .5) * .25, .2, 1.15) * (1 - f * .5), kr = cl(.5 + s.arch * .35 - s.dish * .6, 0, 1);
    add(0, [X(.42), Y(1.492), 0], [X(.29), Y(1.496) + .024 * wi, 0], .088 * br, .076 * br, mix(.86, .60, wi), .10); add(0, [X(.29), Y(1.496) + .024 * wi, 0], [X(.06), Y(1.440), 0], .074 * br, .040 * br, mix(.90, .62, wi), .09);
    /* Brust: Sie steht nach Fotos nur knapp vor den Beinen und fällt fast senkrecht zum Unterarm ab. Der Unterhals setzt oberhalb mit einem leichten Knick an */
    add(0, [X(.500), Y(1.27), 0], [X(.530), Y(1.12), 0], .165 * br * (1 + .05 * hg - .02 * stu), .150 * br * (1 + .06 * hg), (1.08 + .05 * hg) * wd, .09);
    add(0, [X(.560), Y(1.085), .100 * wd], [X(.505), Y(1.005), .094 * wd], .098 * br, .092 * br, .95, .05);
    add(F(0), [X(.375), Y(1.345), .150 * wd], [X(.415), Y(1.06), .150 * wd], .066 * br, .052 * br, .62, .022); // Trizeps
    add(0, [X(.535), Y(1.185), .128 * wd], [X(.560), Y(1.100), .130 * wd], .080 * br, .074 * br, .80, .018); // Buggelenk
    // Becken und Kruppe
    add(1, [X(-.45), Y(1.332) + .008 * bk - .006 * ks, 0], [X(-.605), Y(1.306) + .010 * (1 - kr) - .050 * ks, 0], .229 * br, .212 * br * (1 + po * .02), (1.0 + .045 * stu) * wd, .06);
    const sp = cl((bk - .55) / .45); add(1, [X(-.47), Y(1.382) + .010 * sp - .008 * ks, (.085 + .030 * sp) * wd], [X(-.685), Y(1.250) - .012 * ks, (.10 + .018 * sp) * wd], .152 * br * pm, .148 * br * pm, .95 * wd, .05); // Kaltblüter: gespaltene Kruppe
    add(1, [X(-.375), Y(1.392), .135 * wd], [X(-.425), Y(1.362), .160 * wd], .062 * br, .066 * br, .85, .040); // Hüfthöcker
    const dock = [X(-.66) - .165 * br, Y(1.392) + .022 * (1 - kr) - .052 * ks];
    add(1, [X(-.62), Y(1.420) - .034 * ks, 0], [dock[0] + .01, dock[1], 0], .095, .044, .9, .08);
    /* Hals: Die Wirbelsäule tritt tief in der Brust aus und schwingt S-förmig nach oben. Vor dem Widerrist liegt
       die Oberlinie leicht hohl, zum Genick hin wölbt sie sich. Am Ansatz ist der Hals tief, an der Kehle schmal.
       Länge nach der Faustregel der Exterieurlehre: Vom Widerrist zum Genick sind es rund anderthalb Kopflängen, bei edlen Rassen etwas mehr, bei schweren etwas weniger. */
    /* bo: stolz gebogener Hals der aufgerichteten Rassen. Die Aufrichtung bleibt, aber die Mittellinie wölbt sich vor dem Genick nach oben und neigt sich dann nach vorn;
       der Kopf hängt weiter vorn am Genick, und die Kehle bleibt frei. */
    const bo = cl((s.arch - .50) / .42) * (1 - f * .55), nl = mix(mix(.850, .835, bk) * (1 + hLa * .105) * (1 + .035 * bo), .67 * mix(1.03, .93, bk) * (1 + hLa * .15) * (1 + .055 * bo), f), na = mix(.80, .97, s.arch) + f * .10 + hAn * .185 + hw * .15 - .085 * bo;
    const N0 = [X(.46) - hAn * .012, Y(1.27) + hAn * .040], P0 = [N0[0] + Math.cos(na) * nl, N0[1] + Math.sin(na) * nl], dir = [Math.cos(na), Math.sin(na)], up = [-dir[1], dir[0]], hump = .022 + s.arch * .050 + hg * .013 + bk * .008 - f * .015 + hSt * .008 + Math.max(0, hAn) * .008 + ka * .030, swan = (.030 + s.arch * .012) * (1 - .55 * bo) * (1 - .55 * Math.max(0, -ka)); // hw Halshaltung, ka Kammlinie: gerader Kamm heißt auch weniger Schwung
    const at = (t, q, z = 0) => { const c = q + Math.sin(cl(t) * Math.PI) * hump - Math.sin(cl(t) * 2 * Math.PI) * swan + Math.sin(cl(t) ** 1.25 * Math.PI) * .055 * bo; return [N0[0] + dir[0] * nl * t + up[0] * c, N0[1] + dir[1] * nl * t + up[1] * c, z]; };
    const NR = [[0, .262 * br], [.20, .208 * mix(br, nt, .5)], [.40, .188 * nt], [.60, .163 * nt], [.80, .122 * nt * (1 - .07 * bo)], [.915, .088 * nt * (1 - .10 * bo)]], NQ = [.010, .020, -.002, -.014, -.002, .010]; // Mitte rückt nach unten, was unten dazukommt
    // Bei gebogenem Hals wird jedes Stück noch einmal geteilt, sonst bekäme der Kamm Ecken
    const zw = bo > .05 ? 2 : 1, nq = i => NQ[i] * (i ? nt : 1); for (let i = 0; i < 5; i++) for (let j = 0; j < zw; j++) { const p = u => [mix(NR[i][0], NR[i + 1][0], u), mix(nq(i), nq(i + 1), u), mix(NR[i][1], NR[i + 1][1], u)], a = p(j / zw), b = p((j + 1) / zw); add(i < 2 ? 2 : i < 3 ? 3 : 4, at(a[0], a[1]), at(b[0], b[1]), a[2] * (1 - .055 * (zw - 1) * Math.min(1, a[0] * 4)), b[2] * (1 - .055 * (zw - 1) * Math.min(1, b[0] * 4)), [.64, .58, .54, .48, .42][i], i > 3 ? .034 : i ? .05 : .10); }
    add(4, at(.86, .030 * nt), at(.985, .012), .078 * nt, .070 * nt, .62, .03); // Genick
    if (hg) { add(3, at(.30, .140 * nt), at(.60, .118 * nt), .052 * nt * (1 + .18 * hg), .054 * nt * (1 + .24 * hg), .74, .07); add(4, at(.60, .118 * nt), at(.92, .056 * nt), .054 * nt * (1 + .24 * hg), .046 * nt, .72, .07); } // Hengstkamm
    if (zw > 1) { const k = [[.22, .150, .056], [.38, .134, .055], [.54, .112, .053], [.70, .086, .050], [.85, .060, .046], [.98, .036, .043]]; for (let i = 0; i < 5; i++) add(i < 3 ? 3 : 4, at(k[i][0], k[i][1] * nt), at(k[i + 1][0], k[i + 1][1] * nt), k[i][2] * nt, k[i + 1][2] * nt, .70, .07); } // Kammlinie folgt dem Bogen
    else { add(3, at(.24, .150 * nt), at(.72, .088 * nt), .058 * nt, .050 * nt, .70, .08); add(4, at(.70, .090 * nt), at(.98, .040), .050 * nt, .046 * nt, .70, .07); }
    add(3, at(.78, -.040 * nt, .030), at(.16, -.150 * nt, .082 * nt), .036 * nt, .068 * nt, .80, .022); // Kopf-Arm-Muskel über der Drosselrinne
    // Kopf
    const hs = mix(mix(1.03, 1.07, bk) * (1 + kg * .080), .84, f), ha = -mix(.90, 1.10, s.arch) + .09 * bo, hd = [Math.cos(ha), Math.sin(ha)], hf = [-hd[1], hd[0]];
    const hl = .885; // Kopflänge im Verhältnis zu den Quermaßen
    const H = (t, q, z = 0) => [P0[0] + (hd[0] * t * hl + hf[0] * q) * hs, P0[1] + (hd[1] * t * hl + hf[1] * q) * hs, z * hs];
    const dsh = mix(.010, -.022, s.dish) + bk * .006 - f * .010 + (s.ram || 0) * .026 * (1 - f * .5), hh = q => q * hs, fc = 1 - f * .10, hb = mix(1.04, 1.12, bk);
    /* Der Kopf entsteht aus Querschnitten längs der Kopfachse, Maße nach echten Pferden (Kopflänge .60):
       t = Lage, o = Nasenlinie, u = Unterkante, m = Höhe der breitesten Stelle, w = halbe Breite, e/g = Rundung oben/unten.
       Große runde Ganasche, gerade Nasenlinie, zum Maul hin wieder etwas voller */
    const loft = [ // t, o, u, m, w, e, g
      [.020, .080, -.096, .010, .080, 2.2, 2.0], [.075, .096, -.156, .018, .099, 2.4, 1.9], [.130, .103, -.196, .022, .113, 2.7, 1.9], [.185, .102, -.211, .024, .121, 2.9, 1.8], [.240, .095 + dsh * .3, -.206, .016, .117, 2.9, 1.8],
      [.300, .085 + dsh * .8, -.189, .004, .105, 2.7, 1.9], [.360, .077 + dsh, -.169, -.008, .091, 2.5, 2.0], [.420, .070 + dsh * .8, -.151, -.014, .080, 2.4, 2.0], [.480, .066 + dsh * .3, -.137, -.018, .075, 2.3, 2.0], [.535, .058, -.128, -.022, .073, 2.2, 2.1]
    ].map(q => [q[0], q[1], q[2] * (q[0] < .3 ? fc : 1), q[3], q[4] * hb * (1 + f * .05), q[5], q[6]]);
    const hj = P.length;
    add(5, H(.160, -.098, .052), H(.212, -.088, .056), hh(.104 * (1 + .07 * hg - .05 * stu)), hh(.100 * (1 + .07 * hg - .05 * stu)), .58 + .05 * hg, .020); // Ganasche: runde Kaumuskelplatte
    add(5, H(.150, .054, .076), H(.236, .042, .090), hh(.036), hh(.026), 1.0, .026); // Augenbogen
    add(5, H(.050, .050, .036), H(.120, .058, .050), hh(.050), hh(.044), 1.0, .030); // Schläfe
    add(5, H(.235, -.012, .100), H(.400, -.022, .084), hh(.019), hh(.013), 1.0, .020); // Jochbeinleiste
    add(5, H(.500, .022, .048), H(.560, .006, .052), hh(.031), hh(.031), 1.0, .014); // Nüstern
    add(5, H(.560, -.006, .014), H(.592, -.038, .014), hh(.048), hh(.040), 1.0, .018); // Oberlippe
    add(5, H(.490, -.104), H(.560, -.102), hh(.033), hh(.030), 1.25, .012); // Unterlippe und Kinn
    /* Huf: Zehenwand und Trachten laufen parallel, vorn gut 50, hinten gut 55 Grad, und die Fessel steht in derselben Richtung. Vorn breiter und runder als hinten.
       Der Fesselkopf steht so weit hinter dem Huf, dass ein Lot durch ihn knapp hinter den Ballen auf den Boden trifft. x ist die Mitte der Sohle, tn der Tangens des Winkels */
    const huf = (B, x, tn, zs) => { const r = hr * tn / Math.hypot(1, tn), u = .05, w = .15 * r; add(B(4), [x - hy / tn, hy, zl], [x + u / tn, -u, zl], r - w, r + w * u / hy, zs, .008); }, TV = 1.31, TH = 1.46;
    // Vorderbein
    const zl = mix(.150, .195, bk) * mix(1, .72, f), stufe = (y, o, u) => { const v = cl((o - y) / (o - u)); return v * v * (3 - 2 * v); }, /* Lot: Vom Ellbogen bis zum Fesselkopf steht das Vorderbein senkrecht, ebenso das Röhrbein hinten */
      g = (x, y) => [X(.47) + .082 * (1 - f * .5) + (x - .47) * mix(1, .85, f) - .054 * stufe(y, .97, .50), G(y), zl];
    add(F(0), [X(.36), Y(1.43), .115 * wd], [X(.565), Y(1.17), .150 * wd], .105 * br, .118 * br, .58, .035);
    add(F(0), [X(.415), Y(1.20), .150 * wd], [g(.452, .97)[0], G(.97), zl], .134 * br, .098 * mix(lt, br, .5), .60, .058);
    add(F(1), g(.462, .955), g(.474, .74), .094 * lt, .070 * lt, .82, .06); // Unterarm: vorn kräftig, das Bein steht von der Seite gesehen im Lot
    add(F(1), g(.474, .74), g(.472, .55), .070 * lt, .048 * lt, .84, .03);
    add(F(1), g(.478, .540), g(.480, .497), .052 * lt, .054 * lt, .94, .020);
    add(F(2), g(.480, .497), g(.476, .455), .054 * lt, .045 * lt, .94, .020);
    add(F(2), g(.472, .45), g(.463, .215), .0355 * lt, .0345 * lt, .90, .020);
    add(F(2), g(.439, .47), g(.430, .215), .0205 * lt, .0225 * lt, .78, .014);
    add(F(3), g(.452, .200), g(.450, .178), .049 * lt, .049 * lt, .94, .020);
    const hvx = g(.454, .19)[0] + .103 * L * mix(1, .84, f); add(F(3), g(.456, .180), [hvx - hy / TV - .004, hy + .012, zl], .041 * lt, mix(.037 * lt, hr * .68, .55), 1, .022); huf(F, hvx, TV, 1.20);
    // Hinterbein
    const h = (x, y) => [X(-.60) + (x + .60) * mix(1, .85, f) - .030 * stufe(y, .66, .20), G(y), zl];
    const sf = .66 + .24 * cl((bk - .3) / .6) * (1 - f);
    add(H_(0), [X(-.55), Y(1.27), .115 * wd], [h(-.445, 1)[0], G(1.0), zl * 1.02], .205 * br * pm, .128 * br * pm, sf, .052);
    add(H_(0), [X(-.700), Y(1.23), .100 * wd], [h(-.648, .9)[0], G(.90), zl], .134 * br * pm, .074 * mix(lt, br, .6) * pm, .84, .050);
    { const q = cl((bk - .35) / .5) * (1 - f); if (q > 0) add(H_(0), [X(-.62), Y(1.17), .118 * wd], [h(-.575, .93)[0], G(.93), zl * 1.06], .150 * br * q, .118 * br * q, sf, .075); } // runde Hinterhand schwerer Pferde, sonst bliebe zwischen Oberschenkel und Hose eine Delle
    add(H_(1), h(-.652, .90), h(-.690, .72), .066 * mix(lt, br, .6), .034 * lt, .80, .050); // Hosenmuskel
    add(H_(1), h(-.445, .955), h(-.62, .70), .114 * mix(lt, br, .5) * pm, .061 * lt, .76, .050);
    add(H_(1), h(-.612, .84), h(-.750, .672), .026 * lt, .027 * lt, .7, .028);
    add(H_(2), h(-.704, .655), h(-.697, .565), .053 * lt, .052 * lt, .80, .025);
    add(H_(2), h(-.750, .668), h(-.736, .60), .032 * lt, .028 * lt, .78, .018);
    add(H_(2), h(-.697, .555), h(-.676, .215), .0395 * lt, .0350 * lt, .84, .018);
    add(H_(2), h(-.731, .56), h(-.705, .215), .0215 * lt, .0225 * lt, .76, .015);
    add(H_(3), h(-.674, .200), h(-.670, .178), .051 * lt, .051 * lt, .94, .020);
    const hhx = h(-.672, .19)[0] + .094 * L * mix(1, .84, f); add(H_(3), h(-.666, .180), [hhx - hy / TH - .004, hy + .012, zl], .043 * lt, mix(.038 * lt, hr * .68, .55), 1, .022); huf(H_, hhx, TH, 1.08);
    /* Muskellinien: weiche Rillen auf der Oberfläche. [Anfang, Ende, halbe Breite, Tiefe], Lage nach Fotos stehender Pferde.
       Bei Fohlen kaum zu sehen, bei Sportpferden deutlicher als bei runden Kaltblütern und Ponys. */
    const mk = (1 - .85 * f) * mix(1.75, 1.10, bk), zs = .24 * wd, R = [], ri = (ax, ay, bx, by, w, t) => R.push([[X(ax), Y(ay), zs], [X(bx), Y(by), zs], w, t * mk]);
    ri(.43, 1.40, .600, 1.19, .042, .008); // Vorderkante der Schulter
    ri(.375, 1.27, .49, 1.13, .034, .006); // zwischen Schulterblatt und Oberarm
    ri(.235, 1.34, .285, 1.02, .046, .011); // hinter Schulter und Ellbogen
    ri(-.325, 1.40, -.345, 1.08, .062, .0100); // Flanke vor Hüfte und Knie
    ri(-.505, 1.40, -.492, .93, .062, .0034); // Oberschenkel
    ri(-.672, 1.42, -.618, .90, .050, .0044); // Hosenlinie
    ri(.30, 1.10, .47, 1.075, .030, .004); // Unterkante des Oberarms über dem Ellbogen
    { const a = at(.16, -.30), b = at(.86, -.20); R.push([[a[0], a[1], .12 * wd], [b[0], b[1], .10 * wd], .030 * nt, .006 * mk]); } // Drosselrinne am Hals
    if (f < .5) { const kn = (1 - f) * mix(1, .45, bk); add(1, [X(-.315), Y(1.425), .205 * wd], [X(-.375), Y(1.405), .222 * wd], .034 * br * kn + .01, .030 * br * kn + .01, 1, .055); add(0, [X(.560), Y(1.215), .125 * wd], [X(.545), Y(1.185), .140 * wd], .050 * br * kn + .01, .044 * br * kn + .01, 1, .060); } // Hüfthöcker und Buggelenk
    R.push([[...h(-.52, .90).slice(0, 2), zl * 1.45], [...h(-.660, .70).slice(0, 2), zl * 1.35], .022, .005 * mk], [[...g(.440, .90).slice(0, 2), zl * 1.55], [...g(.468, .62).slice(0, 2), zl * 1.35], .015, .006 * mk]); // Unterschenkel und Unterarm
    const fb = cl((s.feather - .30) / .7) * (1 - f); if (fb > 0) for (const [B, q] of [[F, g], [H_, h]]) { const x = B === F ? .452 : -.676, v = B === F ? .036 : .040; add(B(2), q(x - .008, .20 + .16 * fb), q(x + .004, .135), (v + .008 * fb) * lt, (v + .030 * fb) * lt, .96, .05); add(B(3), q(x + .004, .135), q(x + .022, .052), (v + .030 * fb) * lt, (v + .046 * fb) * lt, 1, .04); }
    const p2 = a => [a[0], a[1]], J = {
      root: [0, cy], pelvis: [X(-.40), Y(1.33)], neck: [p2(at(0, 0)), p2(at(.24, 0)), p2(at(.49, 0)), p2(at(.75, 0))], head: p2(H(.01, -.01)), dock,
      F: [[X(.440), Y(1.45)], [g(.403, .97)[0], G(.935)], p2(g(.475, .49)), p2(g(.454, .19)), [hvx, .080]],
      H: [[X(-.54), Y(1.28)], p2(h(-.425, .97)), p2(h(-.706, .605)), p2(h(-.668, .19)), [hhx, .080]]
    };
    const kc = H(.20, -.20), kd = at(.90, 0), kl = Math.hypot(kd[0] - kc[0], kd[1] - kc[1]); // Richtung, in die sich die Kehle einzieht
    let top = cy + .37 * br;
    /* Stellen zum Berühren (putzplatz.js): [Knochen, x, y, seitlich]; ohne seitlich liegt der Punkt auf der Oberfläche der sichtbaren Seite */
    const kz = (t, q, z) => { const p = H(t, q); return [5, p[0], p[1], z * hs]; }, zo = { stirn: kz(.20, .085, .035), ohren: kz(.015, .075, .055), ganasche: kz(.19, -.09, .085), nase: kz(.52, 0, .055), maehne: [3, ...p2(at(.55, .16))], hals: [31, ...p2(at(.42, -.02))], widerrist: [0, X(.24), Y(1.60)], schulter: [0, X(.40), Y(1.30)], brust: [0, X(.52), Y(1.10)], ruecken: [0, X(-.10), Y(1.55)], bauch: [0, X(-.02), Y(1.02)], flanke: [1, X(-.25), Y(1.18)], kruppe: [1, X(-.46), Y(1.56)], schweif: [1, dock[0] + .05, dock[1]], keule: [1, X(-.58), Y(1.14)], vorarm: [6, g(.455, .80)[0], G(.80)] };
    return { zo, huf: [hy, hvx - .5 * hy / TV, hhx - .5 * hy / TH, hr], P, R, J, hd, hf, hs, hl, P0, N0, zl, L, elbow: G(.90), top, lt, nt, br, wd, loft, hj, brust: [X(.20), Y(1.49), X(.585), Y(1.13)], kehl: [(kd[0] - kc[0]) / kl * .085 * hs, (kd[1] - kc[1]) / kl * .085 * hs], muz: p2(H(.628, -.060)), bit: p2(H(.470, -.066)), seat: [X(.06), Y(1.465)], half: .31 * br * .88 * wd, foal: f, na, nl, at, H, G, X, Y };
  }

  function build(s, c = .025) {
    const K = shapeOf(s), P = K.P, n = P.length, Q = new Float64Array(n * 12); // schnelle, flache Ablage
    P.forEach((p, i) => { const zi = 1 / p.zs, b = [p.b[0] - p.a[0], p.b[1] - p.a[1], (p.b[2] - p.a[2]) * zi]; Q.set([p.a[0], p.a[1], p.a[2], b[0], b[1], b[2], 1 / (b[0] ** 2 + b[1] ** 2 + b[2] ** 2 + 1e-9), p.ra, p.rb - p.ra, zi, p.k * 1.6, 0], i * 12); });
    const pd = (j, x, y, z) => { const px = x - Q[j], py = y - Q[j + 1], pz = (z - Q[j + 2]) * Q[j + 9]; let t = (px * Q[j + 3] + py * Q[j + 4] + pz * Q[j + 5]) * Q[j + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - Q[j + 3] * t, dy = py - Q[j + 4] * t, dz = pz - Q[j + 5] * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - Q[j + 7] - Q[j + 8] * t; };
    // Kopf: weich verbundene Querschnitte als Nachschlagetabelle, an beiden Enden rund geschlossen
    const LN = 96, LT = new Float64Array(LN * 6), t0 = K.loft[0][0], t1 = K.loft[K.loft.length - 1][0]; for (let i = 0; i < LN; i++) { const t = mix(t0, t1, i / (LN - 1)), A = K.loft; let k = 0; while (k < A.length - 2 && t > A[k + 1][0]) k++; const h = A[k + 1][0] - A[k][0], u = (t - A[k][0]) / h; for (let q = 1; q < 7; q++) { const sl = (a, b) => (A[b][q] - A[a][q]) / (A[b][0] - A[a][0]), m0 = k ? sl(k - 1, k + 1) : sl(0, 1), m1 = k < A.length - 2 ? sl(k, k + 2) : sl(k, k + 1), u2 = u * u, u3 = u2 * u; LT[i * 6 + q - 1] = (2 * u3 - 3 * u2 + 1) * A[k][q] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * A[k + 1][q] + (u3 - u2) * h * m1; } }
    const hc = K.H(.28, -.03), hr = .40 * K.hs, hdx = K.hd[0], hdy = K.hd[1], hfx = K.hf[0], hfy = K.hf[1], head = (x, y, z) => { const D = Math.hypot(x - hc[0], y - hc[1], z); if (D > hr + .16) return D - hr; const dx = (x - K.P0[0]) / K.hs, dy = (y - K.P0[1]) / K.hs, t = (dx * hdx + dy * hdy) / K.hl, q = dx * hfx + dy * hfy, w = Math.abs(z) / K.hs, f = cl((t - t0) / (t1 - t0)) * (LN - 1), i = Math.min(LN - 2, f | 0), a = f - i, g = c => LT[i * 6 + c] * (1 - a) + LT[i * 6 + 6 + c] * a, m = g(2), v = q - m, up = v > 0, A = up ? g(0) - m : m - g(1), W = g(3), n = up ? g(4) : g(5), ax = t > t1 ? t - t1 : t < t0 ? t0 - t : 0, cp = t > t1 ? .062 : .070; let N = Math.pow(Math.pow(Math.abs(v) / A, n) + Math.pow(w / W, n), 1 / n); const l = Math.hypot(v, w, ax); if (ax) N = Math.hypot(N, ax / cp); return N < .05 ? -.9 * Math.min(A, W) * K.hs : (N - 1) * l / N * .94 * K.hs; };
    // Hüllkugeln: Körperteile, die weit weg liegen, werden übersprungen, das Ergebnis bleibt gleich
    const CB = new Float64Array(n * 4); P.forEach((p, i) => CB.set([(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, (p.a[2] + p.b[2]) / 2, p.zs > 1 ? 1e6 : Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]) / 2 + Math.max(p.ra, p.rb) + p.k * 1.6], i * 4));
    const RQ = new Float64Array(K.R.flatMap(q => { const dx = q[1][0] - q[0][0], dy = q[1][1] - q[0][1]; return [...q[0], dx, dy, 0, 1 / (dx * dx + dy * dy), 1 / (q[2] * q[2]), q[3]]; }));
    const hj = K.hj * 12, field = (x, y, z) => { if (z < 0) z = -z; let d = 1e3; for (let j = 0, u = 0; j < n * 12; j += 12, u += 4) { if (j === hj) { const e = head(x, y, z), k = mix(.026, .040, cl(((x - K.P0[0]) * hfx + (y - K.P0[1]) * hfy) / K.hs / .10 + .55)), h = k - Math.abs(d - e); if (e < d) d = e; if (h > 0) d -= h * h / (4 * k); } const ux = x - CB[u], uy = y - CB[u + 1], uz = z - CB[u + 2], R = d + CB[u + 3]; if (R > 0 && ux * ux + uy * uy + uz * uz > R * R) continue; const e = pd(j, x, y, z), k = Q[j + 10], h = k - Math.abs(d - e); if (e < d) d = e; if (h > 0) d -= h * h / (4 * k); } if (d < .09 && d > -.09) for (let j = 0; j < RQ.length; j += 9) { const px = x - RQ[j], py = y - RQ[j + 1], pz = (z - RQ[j + 2]) * .28; let t = (px * RQ[j + 3] + py * RQ[j + 4]) * RQ[j + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ax = px - RQ[j + 3] * t, ay = py - RQ[j + 4] * t, e = (ax * ax + ay * ay + pz * pz) * RQ[j + 7]; if (e < 5) d += RQ[j + 8] * Math.exp(-e) * (.10 + .90 * Math.min(1, 4.6 * t * (1 - t))); }
      return y < .001 && d < .001 - y ? .001 - y : d; };
    { // Rumpfbreite als Raster und Umfang des Halsansatzes: Danach liegen Sattel und Geschirr genau auf der Haut
      const wz = (x, y) => { let a = 0, b = .6; if (field(x, y, 0) > 0) return 0; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; field(x, y, m) < 0 ? a = m : b = m; } return a; }, S = K.skin = { x: K.X(-.62), dx: .05, nx: 27, y: K.Y(.80), dy: .035, ny: 29, z: [] }; for (let j = 0; j < S.ny; j++) for (let i = 0; i < S.nx; i++) S.z.push(+wz(S.x + i * S.dx, S.y + j * S.dy).toFixed(4));
      const c = K.at(.13, -.01), a = .36, ux = -Math.sin(a), uy = Math.cos(a), go = q => { let d = .05; while (d < .6 && field(c[0] + ux * d * q, c[1] + uy * d * q, 0) < 0) d += .006; return d; }, hi = go(1), lo = go(-1); let w = 0; for (let k = -4; k <= 4; k++) { const d = (hi - lo) / 2 + k * (hi + lo) / 10; w = Math.max(w, wz(c[0] + ux * d, c[1] + uy * d)); } K.kumt = { x: c[0] + ux * (hi - lo) / 2, y: c[1] + uy * (hi - lo) / 2, a, r: (hi + lo) / 2, w }; }
    let x0 = 9, x1 = -9, y1 = 0, z1 = 0;
    for (const p of P) for (const [q, r] of [[p.a, p.ra], [p.b, p.rb]]) { x0 = Math.min(x0, q[0] - r); x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r); z1 = Math.max(z1, q[2] + r * p.zs); }
    x0 -= .08; x1 += .08; y1 += .08; z1 += .08; const y0 = -.05, nx = Math.ceil((x1 - x0) / c), ny = Math.ceil((y1 - y0) / c), hz = Math.ceil(z1 / c), nz = hz * 2 + 1, Fd = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k), B = 4, lim = c * B * .87 * 1.9;
    for (let k = 0; k <= hz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const d = field(x0 + (i + 1.5) * c, y0 + (j + 1.5) * c, (k + 1.5) * c), far = Math.abs(d) > lim;
      for (let kk = k; kk < Math.min(k + B, hz + 1); kk++) for (let jj = j; jj < Math.min(j + B, ny); jj++) for (let ii = i; ii < Math.min(i + B, nx); ii++) { const v = far ? d : field(x0 + ii * c, y0 + jj * c, kk * c); Fd[I(ii, jj, hz + kk)] = v; Fd[I(ii, jj, hz - kk)] = v; }
    }
    const pos = [], nor = [], aC = [], aP = [], aR = [], si = [], sw = [], idx = [], vmap = new Int32Array(Fd.length).fill(-1), W = new Float64Array(32), nc = Math.cos(K.na), ns = Math.sin(K.na), sst = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    // Wie stark sich die Haut hier wölbt (plus) oder einsinkt (minus): Abstand der Nachbarpunkte auf der Tangentialebene
    const wolb = (x, y, z, a, b, c) => { const r = .050, lx = -b, ly = a, l = Math.hypot(lx, ly) || 1, ux = lx / l, uy = ly / l, vx = -c * uy, vy = c * ux, vz = a * uy - b * ux; const m = (field(x + ux * r, y + uy * r, z) + field(x - ux * r, y - uy * r, z) + field(x + vx * r, y + vy * r, z + vz * r) + field(x - vx * r, y - vy * r, z - vz * r)) / 4 - .0065; return cl(m * 19, -.16, .20); };
    const near = (x, y, z) => { // Hautgewichte aus der Nähe zu den Körperteilen
      W.fill(0); const az = Math.abs(z), leg = cl(az / .07) ** 1.5;
      for (let i = 0; i < n; i++) { const code = P[i].bone, b = boneId(code, z); let v = Math.exp(-Math.max(-.05, pd(i * 12, x, y, az)) / .034); if (code >= 100 && code % 100 === 0) v *= leg; if (v > W[b]) W[b] = v; } { const v = Math.exp(-Math.max(-.05, head(x, y, az)) / .034); if (v > W[5]) W[5] = v; }
      const N = W[2] + W[3] + W[4]; if (N > 1e-6) { // Der Hals biegt sich gleichmäßig über vier Gelenke, der Widerrist bleibt am Rumpf
        const g = W[0] + N, dx = x - K.N0[0], dy = y - K.N0[1], t0 = (dx * nc + dy * ns) / K.nl, t = t0 - .44 * (dy * nc - dx * ns) * cl(1.1 - t0), a = sst(.05, .36, t), b = sst(.22, .54, t), c = sst(.44, .74, t), d = sst(.68, .94, t); W[0] = g * (1 - a); W[2] = g * (a - b); W[31] = g * (b - c); W[3] = g * (c - d); W[4] = g * d; }
      const e = []; for (let q = 0; q < 4; q++) { let m = 0; for (let b = 1; b < 32; b++) if (W[b] > W[m]) m = b; e.push([m, W[m]]); W[m] = 0; } const t = e.reduce((a, q) => a + q[1], 0) || 1; return [e.map(q => q[0]), e.map(q => q[1] / t)];
    };
    const coat = (x, y, hw) => { const dx = x - K.P0[0], dy = y - K.P0[1]; return [x > K.N0[0] + .16 && y > K.elbow * 1.13 ? 2 : y / K.elbow, (dx * K.hd[0] + dy * K.hd[1]) / (.62 * K.hs * K.hl), (dx * K.hf[0] + dy * K.hf[1]) / K.hs, hw]; };
    let root = [0, 0, 0, -1];
    // Haarlinie: folgt der Oberfläche ohne Lücke von der Stirn zwischen den Ohren über das Genick bis zum Widerrist
    const line = [], onTop = p => { for (let i = 0; i < 6; i++) { const e = .006, v = field(p[0], p[1], 0) + .010; let gx = field(p[0] + e, p[1], 0) - field(p[0] - e, p[1], 0), gy = field(p[0], p[1] + e, 0) - field(p[0], p[1] - e, 0); const l = Math.hypot(gx, gy) || 1; p[2] = gx / l; p[3] = gy / l; p[0] -= p[2] * v; p[1] -= p[3] * v; } return p; };
    { let q = K.H(.052, .16), p = [q[0], q[1], 0, 1]; for (let g = 0; g < 90 && field(p[0], p[1], 0) > -.010; g++) { p[0] -= K.hf[0] * .004; p[1] -= K.hf[1] * .004; } for (let i = 0; i < 420; i++) { onTop(p); line.push([p[0], p[1]]); if (((p[0] - K.N0[0]) * nc + (p[1] - K.N0[1]) * ns) / K.nl < .19 && i > 20) break; p = [p[0] - p[3] * .006, p[1] + p[2] * .006, 0, 1]; } }
    const lineD = (x, y) => { let m = 9, j = 0; for (let i = 0; i < line.length; i += 2) { const d = (line[i][0] - x) ** 2 + (line[i][1] - y) ** 2; if (d < m) { m = d; j = i; } } return [Math.sqrt(m), j]; }, hairy = (x, y, z) => { const a = Math.abs(z); if (a > .06 || y < K.N0[1]) return 0; const [d, j] = lineD(x, y); return cl(1.7 - a / .034) * cl(1.9 - d / .022) * cl(j / 4) * cl((line.length - j) / 14); };
    const push = (p, m, part, line, skin, cc, ao = 1) => { pos.push(p[0], p[1], p[2]); nor.push(m[0], m[1], m[2]); aP.push(part, line, ao); si.push(...skin[0]); sw.push(...skin[1]); aC.push(...cc); aR.push(...root); return pos.length / 3 - 1; };
    const ea = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3], eb = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7], g8 = new Float64Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0; for (let q = 0; q < 8; q++) { const v = Fd[I(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; g8[q] = v; if (v < 0) m |= 1 << q; } if (m === 0 || m === 255) continue;
      let sx = 0, sy = 0, sz = 0, cnt = 0; for (let e = 0; e < 12; e++) { const a = ea[e], b = eb[e]; if ((g8[a] < 0) === (g8[b] < 0)) continue; const t = g8[a] / (g8[a] - g8[b]); sx += mix(a & 1, b & 1, t); sy += mix(a >> 1 & 1, b >> 1 & 1, t); sz += mix(a >> 2, b >> 2, t); cnt++; }
      let x = x0 + (i + sx / cnt) * c, y = y0 + (j + sy / cnt) * c, z = (k - hz + sz / cnt) * c; const e = .010;
      const a = field(x + e, y - e, z - e), b = field(x - e, y - e, z + e), d = field(x - e, y + e, z - e), f = field(x + e, y + e, z + e); let gx = a - b - d + f, gy = -a - b + d + f, gz = -a + b - d + f; const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
      if (y < .013) { const Y = .006, q = field(x, Y, z), u = field(x + e, Y, z) - field(x - e, Y, z), w = field(x, Y, z + e) - field(x, Y, z - e), l = Math.hypot(u, w); y = .002; if (l > 1e-5 && Math.abs(q) < c * .9) { x -= u / l * q; z -= w / l * q; gx = u / l; gy = 0; gz = w / l; } } // Tragrand: Die Hufwand endet sauber am Boden
      if (y > .004) { const q = cl(field(x, y, z), -.4 * c, .4 * c); x -= gx * q; y -= gy * q; z -= gz * q; } // Punkt genau auf die Oberfläche ziehen
      const ao = cl(.5 * cl(field(x + gx * .05, y + gy * .05, z + gz * .05) / .05) + .5 * cl(field(x + gx * .16, y + gy * .16, z + gz * .16) / .16)) + (y > K.elbow * .5 ? wolb(x, y, z, gx, gy, gz) : 0); // Verschattung in Falten, dazu Muskelwölbung
      const skin = near(x, y, z); let hw = 0; skin[0].forEach((b, q) => { if (b === 5) hw += skin[1][q]; }); const cr = hairy(x, y, z); vmap[I(i, j, k)] = push([x, y, z], [gx, gy, gz], 0, cr, skin, coat(x, y, hw), ao);
    }
    const quad = (a, b, d, e, fl) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; fl ? idx.push(a, b, d, a, d, e) : idx.push(a, d, b, a, e, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const v = Fd[I(i, j, k)] < 0;
      if (v !== Fd[I(i + 1, j, k)] < 0) quad(vmap[I(i, j - 1, k - 1)], vmap[I(i, j, k - 1)], vmap[I(i, j, k)], vmap[I(i, j - 1, k)], v);
      if (v !== Fd[I(i, j + 1, k)] < 0) quad(vmap[I(i - 1, j, k - 1)], vmap[I(i - 1, j, k)], vmap[I(i, j, k)], vmap[I(i, j, k - 1)], v);
      if (v !== Fd[I(i, j, k + 1)] < 0) quad(vmap[I(i - 1, j - 1, k)], vmap[I(i, j - 1, k)], vmap[I(i, j, k)], vmap[I(i - 1, j, k)], v); }

    const coarse = idx.slice(), nb = pos.length / 3; { const fine = new Uint8Array(nb), Mid = new Map(), out = [], hot = i => { const y = pos[i * 3 + 1]; return aC[i * 4 + 3] > .35 || y < K.elbow * .98; }; for (let i = 0; i < nb; i++) fine[i] = hot(i) ? 1 : 0;
      const mid = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; let m = Mid.get(k); if (m !== undefined) return m; let x = (pos[a * 3] + pos[b * 3]) / 2, y = (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2, z = (pos[a * 3 + 2] + pos[b * 3 + 2]) / 2; let g = [nor[a * 3] + nor[b * 3], nor[a * 3 + 1] + nor[b * 3 + 1], nor[a * 3 + 2] + nor[b * 3 + 2]]; { const l = Math.hypot(...g) || 1; g = [g[0] / l, g[1] / l, g[2] / l]; } if (y > .004) { const q = cl(field(x, y, z), -.5 * c, .5 * c); x -= g[0] * q; y -= g[1] * q; z -= g[2] * q; }
        if (y > .004 && y < .11 || aC[a * 4 + 3] > .35) { const e = .006, A = field(x + e, y - e, z - e), B = field(x - e, y - e, z + e), D = field(x - e, y + e, z - e), F = field(x + e, y + e, z + e), gx = A - B - D + F, gy = -A - B + D + F, gz = -A + B - D + F, l = Math.hypot(gx, gy, gz) || 1; g = [gx / l, gy / l, gz / l]; }
        const ao = (aP[a * 3 + 2] + aP[b * 3 + 2]) / 2, wt = new Map(); for (const v of [a, b]) for (let q = 0; q < 4; q++) { const w = sw[v * 4 + q] / 2; if (w > 0) wt.set(si[v * 4 + q], (wt.get(si[v * 4 + q]) || 0) + w); } const ws = [...wt].sort((p, q) => q[1] - p[1]).slice(0, 4), wn = ws.reduce((t, q) => t + q[1], 0) || 1; while (ws.length < 4) ws.push([0, 0]); const skin = [ws.map(q => q[0]), ws.map(q => q[1] / wn)], hw = (aC[a * 4 + 3] + aC[b * 4 + 3]) / 2; m = push([x, y, z], g, 0, (aP[a * 3 + 1] + aP[b * 3 + 1]) / 2, skin, coat(x, y, hw), ao); Mid.set(k, m); return m; };
      for (let i = 0; i < idx.length; i += 3) { const [a, b, d] = [idx[i], idx[i + 1], idx[i + 2]], E = [[a, b], [b, d], [d, a]].map(([p, q]) => fine[p] && fine[q] ? mid(p, q) : -1), n = E.filter(e => e >= 0).length; if (!n) out.push(a, b, d); else if (n === 3) out.push(a, E[0], E[2], E[0], b, E[1], E[2], E[1], d, E[0], E[1], E[2]); else if (n === 1) { const q = E.findIndex(e => e >= 0), T = [a, b, d], u = T[q], v = T[(q + 1) % 3], w = T[(q + 2) % 3]; out.push(u, E[q], w, E[q], v, w); } else { const q = E.findIndex(e => e < 0), T = [a, b, d], u = T[q], v = T[(q + 1) % 3], w = T[(q + 2) % 3], m1 = E[(q + 1) % 3], m2 = E[(q + 2) % 3]; out.push(w, m2, m1, m2, u, v, m2, v, m1); } }
      idx.length = 0; for (const v of out) idx.push(v); }
    /* Fernnetz: Aus der Entfernung ist ein Pferd kaum daumennagelgroß. Rumpf und Hals werden in doppelt so große Zellen gefasst, Kopf und Beine bleiben, wie sie sind,
       und Strähnen behalten nur jeden zweiten bis dritten Ring. Es nutzt dieselben Punkte, nur weniger davon */
    const weit = []; { const g = 2.1 * c, Z = new Map(), rep = new Int32Array(nb); for (let i = 0; i < nb; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; rep[i] = i; if (aC[i * 4 + 3] > .35 || y < K.elbow * .98) continue; const k = Math.floor(x / g) + ',' + Math.floor(y / g) + ',' + Math.floor(z / g), e = Z.get(k) || [0, 0, 0, []]; e[0] += x; e[1] += y; e[2] += z; e[3].push(i); Z.set(k, e); }
      for (const [sx, sy, sz, L] of Z.values()) { const n = L.length; let b = L[0], m = 9; for (const i of L) { const d = (pos[i * 3] - sx / n) ** 2 + (pos[i * 3 + 1] - sy / n) ** 2 + (pos[i * 3 + 2] - sz / n) ** 2; if (d < m) { m = d; b = i; } } for (const i of L) rep[i] = b; }
      for (let i = 0; i < coarse.length; i += 3) { const a = rep[coarse[i]], b = rep[coarse[i + 1]], d = rep[coarse[i + 2]]; if (a !== b && b !== d && a !== d) weit.push(a, b, d); } }
    const ringe = N => { const R = []; for (let i = 0; i < N; i += N < 9 ? 2 : 3) R.push(i); R.push(N); return R; };
    const nHi = idx.length;
    // Strähnen und Ohren: flache, spitz zulaufende Schläuche
    const V = (a, b, t) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t], norm = a => { const l = Math.hypot(...a) || 1; return a.map(q => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let sid = 0, kanten = 6; function tube(path, rad, wide, flat, part, line, skinOf, cc) { const S = kanten, base = [], N = path.length - 1; sid++;
      path.forEach((p, i) => { const T = norm(V(path[Math.min(i + 1, N)], path[Math.max(i - 1, 0)], -1)), w = typeof wide === 'function' ? wide(i / N) : wide, Wd = norm(V(w, T, -(w[0] * T[0] + w[1] * T[1] + w[2] * T[2]))), U = cross(T, Wd), sk = skinOf(p, i / N); if (part === 1 && root[3] >= 0) root = [root[0], root[1], root[2], i / N];
        for (let q = 0; q < S; q++) { const a = q / S * 6.2832, ca = Math.cos(a), sa = Math.sin(a); base.push(push(V(V(p, Wd, ca * rad[i]), U, sa * rad[i] * flat), norm(V(V([0, 0, 0], Wd, ca * flat), U, sa)), part, line, sk, cc ? cc(p) : [2, -1, sid * 7.3 + 3 * (1 - Math.abs(2 * q / S - 1)), i / N], .8 + .2 * i / N)); } });
      for (let i = 0; i < N; i++) for (let q = 0; q < S; q++) { const a = base[i * S + q], b = base[i * S + (q + 1) % S], d = base[(i + 1) * S + q], e = base[(i + 1) * S + (q + 1) % S]; idx.push(a, b, d, b, e, d); }
      const F = ringe(N), h = S > 4 ? 2 : 1; for (let i = 0; i < F.length - 1; i++) for (let q = 0; q < S; q += h) { const r = (q + h) % S, a = base[F[i] * S + q], b = base[F[i] * S + r], d = base[F[i + 1] * S + q], e = base[F[i + 1] * S + r]; weit.push(a, b, d, b, e, d); } }
    function ball(p, a, b, cz, part, line, hd = K.hd, hf = K.hf) { const U = 12, R = 8, b0 = pos.length / 3; for (let v = 0; v <= R; v++) for (let u = 0; u <= U; u++) { const th = v / R * Math.PI, ph = u / U * 6.2832, m = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; push([p[0] + hd[0] * m[0] * a + hf[0] * m[1] * b, p[1] + hd[1] * m[0] * a + hf[1] * m[1] * b, p[2] + m[2] * cz], m, part, line, [[5, 0, 0, 0], [1, 0, 0, 0]], [m[0], m[1], m[2] * (p[2] < 0 ? -1 : 1), 1]); }
      for (let v = 0; v < R; v++) for (let u = 0; u < U; u++) { const q = b0 + v * (U + 1) + u; idx.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); weit.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); } }
    const surfZ = (x, y) => { let z = .3; while (z > 0 && field(x, y, z) > 0) z -= .002; return z; }, headSkin = () => [[5, 0, 0, 0], [1, 0, 0, 0]];
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, hs = K.hs, ears = [];
    for (const sg of [1, -1]) {
      const big = 1.10 + s.foal * .20 + ((s.bau || [])[11] || 0) * .09, e = K.H(.200, .026), ez = surfZ(e[0], e[1]), er = .0325 * hs * big, eh = .0232 * hs * big, th = .62, Ed = [K.hd[0] * Math.cos(th) + K.hf[0] * Math.sin(th), K.hd[1] * Math.cos(th) + K.hf[1] * Math.sin(th)], Ef = [-Ed[1], Ed[0]]; ball([e[0], e[1], sg * (ez - .0090)], er, eh, .0190, 5, 0, Ed, Ef);
      const arc = (f, n) => Array.from({ length: n }, (_, i) => f(i / (n - 1))), skn = p => coat(p[0], p[1], 1), loc = (a, b, lift) => { const x = e[0] + Ed[0] * a + Ef[0] * b, y = e[1] + Ed[1] * a + Ef[1] * b; return [x, y, sg * (Math.max(surfZ(x, y), ez - .0085 + .0170 * Math.sqrt(Math.max(0, 1 - (a / er) ** 2 - (b / eh) ** 2))) + lift)]; };
      tube(arc(t => { const a = Math.PI * (1.04 - 1.08 * t); return loc(Math.cos(a) * er * 1.06, Math.sin(a) * eh * .80 + .0010, .0010); }, 9), [.002, .0052, .0068, .0076, .0078, .0074, .0064, .0048, .002].map(q => q * hs * 1.12), [0, 0, 1], .72, 8, 0, headSkin, skn);
      tube(arc(t => { const a = Math.PI * (1 + t); return loc(Math.cos(a) * er * 1.02, Math.sin(a) * eh * .82, -.0008); }, 8), [.002, .0040, .0048, .0052, .0052, .0046, .0036, .002].map(q => q * hs * 1.12), [0, 0, 1], .7, 8, 0, headSkin, skn);
      const no = K.H(.553, .006), na = .42, Nd = [K.hd[0] * Math.cos(na) + K.hf[0] * Math.sin(na), K.hd[1] * Math.cos(na) + K.hf[1] * Math.sin(na)], Nf = [-Nd[1], Nd[0]], nq = (a, b) => { const x = no[0] + Nd[0] * a + Nf[0] * b, y = no[1] + Nd[1] * a + Nf[1] * b; return [x, y, sg * surfZ(x, y)]; }; { const p = nq(0, 0); ball([p[0], p[1], p[2] - sg * .0045], .0180 * hs, .0255 * hs, .0085, 6, 0, Nd, Nf); }
      tube(arc(t => { const a = t * 5.3 - .9, p = nq(Math.cos(a) * (.0200 - .0045 * Math.sin(a)) * hs, Math.sin(a) * .0285 * hs); p[2] += sg * .0012; return p; }, 12), [.001, .0035, .0052, .0060, .0062, .0062, .0060, .0056, .0050, .0044, .0032, .001].map(q => q * hs), [0, 0, 1], .8, 0, 0, headSkin, skn);
      const ea = K.H(.030, .070), z = sg * .050 * hs, el = .178 * hs * mix(1, .90, s.bulk) * (1 + s.foal * .15) * (1 + ((s.bau || [])[10] || 0) * .15), eb = sg > 0 ? 29 : 30; ears.push([ea[0], ea[1], z]);
      const Fw = norm([.80, .10, sg * .52]), NU = 9, NV = 10, wd = u => (.0415 * Math.pow(Math.sin(Math.PI * (.22 + .78 * Math.pow(u, 1.18))), .72) + .0012) * hs * (1 + s.bulk * .08); for (const inn of [0, 1]) { const b0 = pos.length / 3; for (let i = 0; i <= NU; i++) { const u = i / NU, c = [ea[0] - .010 + u * el * .16 - u * u * .010, ea[1] - .026 + u * el, z + sg * (Math.sin(u * 2.6) * .016 - u * .006 + (s.ohr || 0) * (Math.sin(u * 2.2) * .012 - u * u * u * .078 * hs))], Up = norm([.14, 1, 0]), Rt = norm(cross(Up, Fw)), Fo = cross(Rt, Up), w = wd(u) - inn * .0035, open = mix(2.75, 2.05, Math.min(1, u * 1.6)); for (let q = 0; q <= NV; q++) { const a = (q / NV * 2 - 1) * open, sa = Math.sin(a), ca = -Math.cos(a), d = V(V([0, 0, 0], Rt, sa), Fo, ca * .82); push(V(c, d, w), norm(inn ? d.map(v => -v) : d), 4, 0, [[eb, 5, 0, 0], [Math.min(1, .35 + u * 1.6), Math.max(0, .65 - u * 1.6), 0, 0]], [2, -.1, 0, 0], inn ? .20 + .25 * u : .55 + .45 * Math.min(1, u * 2.5)); } }
        for (let i = 0; i < NU; i++) for (let q = 0; q < NV; q++) { const a = b0 + i * (NV + 1) + q, b = a + 1, c = a + NV + 1, d = c + 1; const E = inn ? [a, b, c, b, d, c] : [a, c, b, b, c, d]; idx.push(...E); weit.push(...E); } }
    }
    // Mähne: jede Strähne hängt an ihrem Ansatz am Mähnenkamm (aR), im Shader wirken Schwerkraft und Fahrtwind
    const jung = s.foal > .8 || s.stand, poll = (jung ? .05 : .10) * hs / .006, crest = t => { const f = Math.min(line.length - 1.001, mix(poll, line.length - 1, t)), k = Math.floor(f), a = line[k], b = line[k + 1]; return [mix(a[0], b[0], f - k), mix(a[1], b[1], f - k), 0]; };
    /* ml und sl: gewählte Länge von Mähne und Schweif, siehe langhaar.js. Frisch gekürzte Haare enden gerade */
    const ml = s.ml || 1, sl = s.sl || 1, schnittM = cl((1 - ml) * 2.2), schnittS = cl((1 - sl) * 3.4), mlen = Math.min(.74, mix(.11, .60, s.mane) * ml) * mix(1, .3, s.foal), curl = s.curl ? 1 : 0, nM = jung ? 0 : 96;
    /* Feine Haare, die aufrecht stehen: der Flaum junger Fohlen und die geschnittene Stehmähne. Ab einem halben Jahr ist der Flaum lang genug und legt sich zur Seite.
       glatt: Die Stehmähne erwachsener Pferde ist dicht, gleichmäßig gekürzt und in der Mitte am höchsten */
    if (jung) { root = [0, 0, 0, -1]; kanten = 3; const reif = cl((1 - s.foal) / .4), glatt = s.stand ? cl((.62 - s.foal) * 2.4) : 0, nF = glatt ? 460 : 330, sum = [0, 1, 2].map(() => rnd() * 6.28); for (let i = 0; i < nF; i++) {
      const t = cl((i + rnd()) / nF), r = crest(t), a = crest(Math.max(0, t - .04)), b = crest(Math.min(1, t + .04)), L0 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, vx = (a[0] - b[0]) / L0, vy = (a[1] - b[1]) / L0, reihe = i % 5 / 2 - 1; // v zeigt zum Genick, der Kamm steht senkrecht dazu
      const kipp = (s.stand ? mix(.10, .05, glatt) : .22) * (.6 + .8 * rnd()), seite = reihe * 1.2 + .5 * Math.sin(t * 15 + sum[0]) + (rnd() - .5) * .8 > 0 ? 1 : -1, l = (s.stand ? mix(.042, .100, reif) : mix(.042, .062, reif * 3)) * mix(.70 + .55 * rnd(), .88 + .05 * rnd() + .20 * Math.sin(t * 3.1), glatt) * (1 - .55 * cl((t - .70) / .30)) * mix(.75, 1, cl(t / .10)), ph = rnd() * 6.28, hinten = mix(.32 + .16 * Math.sin(t * 23 + sum[1]) + .20 * (rnd() - .5), .20, glatt * .85), pth = [], rad = [];
      let x = r[0] + vy * .010, y = r[1] - vx * .010, z = reihe * .017 + (rnd() - .5) * .006; for (let q = 0; q <= 4; q++) { const u = q / 4; pth.push([x, y, z]); rad.push(mix(.0068, .0082, glatt) * (1 + .25 * s.bulk) * [1, 1.05, mix(.90, 1, glatt), mix(.58, .88, glatt), mix(.05, .30, glatt)][q]); const w = seite * (Math.abs(reihe) * .20 + kipp * (.4 + 1.2 * u)), cw = Math.cos(w), kr = Math.sin(u * 5 + ph) * .20 * (1 - glatt * .8), dx = -vy * cw + vx * (kr - hinten), dy = vx * cw + vy * (kr - hinten), dz = Math.sin(w), d = l / 4 / Math.hypot(dx, dy, dz); x += dx * d; y += dy * d; z += dz * d; }
      tube(pth, rad, [vx, vy, 0], .60, 1, .10, () => near(r[0], r[1], 0)); } kanten = 6; }
    for (let i = 0; i < nM; i++) { const t = 1 - Math.pow(1 - i / (nM - 1), 1.18), r = crest(t), l = mlen * (.72 + .36 * Math.sin(t * 2.6 + .4)) * mix(.62 + rnd() * .52, .90, schnittM) * (1 - .84 * cl((t - .66) / .34) ** 1.3) * mix(.62, 1, cl(t / .14)), pth = [], rad = [], w0 = (.017 + s.mane * .006) * (1 + .5 * t * t) * (1 - s.foal * .35); rnd();
      const c0 = crest(Math.max(0, t - .05)), c1 = crest(Math.min(1, t + .05)), fi = Math.atan2(c0[1] - c1[1], c0[0] - c1[0]), ux = -Math.sin(fi), uy = Math.cos(fi), wide = b => { let z = 0; while (field(r[0] - ux * b, r[1] - uy * b, z) < 0 && z < .4) z += .003; return z; }; let dp = .06; while (field(r[0] - ux * dp, r[1] - uy * dp, 0) < 0 && dp < .52) dp += .008;
      const R = dp / 2, Wm = Math.max(.03, wide(R)), ex = cl(Math.log(Math.max(.01, wide(R * .35)) / Wm) / Math.log(.5775), .35, 1.5), zat = (x, y) => { let z = 0; while (field(x, y, z) < 0 && z < .4) z += .004; return z; }; let wk = 1; for (let q = 1; q <= 7; q++) { const d = l * q / 7, a = -d * Math.sin(fi), b = d * Math.cos(fi), Ra = Math.max(R - a * .13, .05), qq = 1 - cl(b / Ra), hm = Wm * Ra / R * Math.pow(Math.max(1e-4, 1 - qq * qq), ex); wk = Math.max(wk, zat(r[0], r[1] - d) / Math.max(.02, hm)); } const Wk = Wm * Math.min(wk, t > .7 ? 1.35 : 1.9), sk = near(r[0], r[1], 0), S = 4, N = 9, base = [];
      for (let q = 0; q <= N; q++) { const u = q / N, rd = w0 * [.70, 1, 1.05, 1.02, .95, .84, .70, .52, .30, .02][q]; root = [r[0], r[1], 0, u]; for (let e = 0; e < S; e++) { const a = e / S * 6.2832, ca = Math.cos(a), sa = Math.sin(a); base.push(push([ca * rd, sa * rd * .30, 0], [ca * .3, sa, 0], 1, ex, sk, [R, Wk, fi, u * l], .74 + .26 * Math.min(1, u * 2.2))); } }
      for (let q = 0; q < N; q++) for (let e = 0; e < S; e++) { const a = base[q * S + e], b = base[q * S + (e + 1) % S], d = base[(q + 1) * S + e], f = base[(q + 1) * S + (e + 1) % S]; idx.push(a, d, b, b, d, f); } const F = ringe(N); for (let q = 0; q < F.length - 1; q++) for (let e = 0; e < S; e++) { const a = base[F[q] * S + e], b = base[F[q] * S + (e + 1) % S], d = base[F[q + 1] * S + e], f = base[F[q + 1] * S + (e + 1) % S]; weit.push(a, d, b, b, d, f); } }
    root = [0, 0, 0, -1];
    for (let i = 0; i < 37; i++) { const a = ((i * 7 % 37) / 36 - .5) * 2, t0 = mix(-.075, .045, (i % 7) / 6), l = ((s.stand ? .17 : mix(.14, .37, s.mane) * mix(1, Math.min(ml, 1.2), .6)) * mix(1, .4, s.foal) - t0 * .8) * hs * (1 - a * a * .30) * (.78 + rnd() * .36), pth = [], rad = [], tw = (rnd() - .5) * .022; for (let q = 0; q <= 8; q++) { const u = q / 8, zz = (a * .024 + a * u * .026 + tw * u) * hs, h = K.H(t0 + u * l / hs, .14); let x = h[0], y = h[1], g = 0; while (field(x, y, zz) > .004 + .011 * Math.sin(Math.min(1, u * 1.4) * 2.6) && g++ < 110) { x -= K.hf[0] * .003; y -= K.hf[1] * .003; } pth.push([x, y, zz]); rad.push([.008, .0125, .0135, .0130, .0118, .0100, .0075, .0045, .0008][q] * (.8 + s.mane * .35)); } tube(pth, rad, [0, 0, 1], .42, 1, .09, headSkin); }
    // Schweif
    const D = K.J.dock, tl = Math.min((D[1] - .04) / 1.12, mix(.66, 1.10, Math.max(s.mane, .4)) * mix(1, .42, s.foal) * sl), nT = 54, trag = cl((s.arch - .45) * 1.6) * (1 - s.foal * .5) * (1 - s.bulk * .6), seg = tl * .36; K.tl = tl;
    for (let i = 0; i < nT; i++) { const kern = i < 9, a = kern ? (i % 3 - 1) * .55 : ((i - 9) / (nT - 10) - .5) * 2, l = tl * (kern ? mix(.80 + .05 * (i % 4), .95, schnittS) : (1 - Math.abs(a) * .16 * (1 - schnittS)) * mix(.70 + rnd() * .38, .97, schnittS)), pth = [], rad = [], ph = rnd() * 6, layer = (kern ? .5 + Math.floor(i / 3) * 1.5 : i * .618 % 1 * 4.4) * (.024 + .020 * s.mane) * (1 - .35 * Math.abs(a));
      for (let q = 0; q <= 11; q++) { const u = q / 11, y = D[1] + .030 - Math.pow(u, 1.12) * l * 1.10 + trag * .070 * Math.sin(Math.min(1, u * 4.5) * 3.1416), z = a * (.018 + .040 * Math.sin(Math.min(1, u * 3) * 1.57) + Math.sin(u * 2.6) * (.034 + s.mane * .030)); let x = D[0] + .070 - Math.sin(Math.min(1, u * 3.2) * 1.57) * .070 - layer * Math.min(1, u * 3) - u * .025 + Math.sin(u * (curl ? 14 : 4) + ph) * (curl ? .025 : .012) * Math.min(1, u * 3) - (.020 + .095 * trag) * Math.sin(Math.min(1, u * 2.6) * 1.5708) * (1 - u * .35), g = 0; if (q > 0) while (field(x, y, z) < -.004 + .034 * Math.min(1, u * 3) && g++ < 90) x -= .004; pth.push([x, y, z]); rad.push((.031 + s.mane * .011) * mix(1, .6, s.foal) * .70 * [.60, .84, .98, 1.06, 1.10, 1.10, 1.02, .88, .68, .44, .22, .01][q] * (kern ? 1.55 : 1)); }
      tube(pth, rad, [.35, 0, 1], kern ? .95 : .72, 1, .08 + (i * 7 % 5) * .011, p => { const v = cl((D[1] - p[1]) / seg, 0, 2.5); return v < 1 ? [[26, 27, 0, 0], [1 - v * .5 - (v > .5 ? (v - .5) : 0) * .5, v * .5 + (v > .5 ? (v - .5) : 0) * .5, 0, 0]] : v < 2 ? [[27, 28, 0, 0], [1 - (v - 1) * .8, (v - 1) * .8, 0, 0]] : [[28, 27, 0, 0], [.85 + Math.min(.15, (v - 2) * .3), .15 - Math.min(.15, (v - 2) * .3), 0, 0]]; }); }
    // Behang
    if (s.feather > .22 && s.foal < .8) { const fe = (s.feather - .1) * (1 - s.foal), dicht = cl((s.feather - .3) / .7), w = K.lt; kanten = 4; for (const [li, J] of [K.J.F, K.J.H].entries()) for (const sg of [1, -1]) { const N = Math.round(mix(16, 46, dicht)), lx = J[3][0], bn = (li ? (sg > 0 ? 16 : 21) : (sg > 0 ? 6 : 11)) + 2;
      for (let i = 0; i < N; i++) { const an = Math.PI * (1 + (rnd() * 2 - 1) * mix(.42, .80, dicht)), hinten = .5 - .5 * Math.cos(an), dx = Math.cos(an), dz = Math.sin(an), lage = rnd(), top = K.G(mix(.20, mix(.27, .43, fe), lage * (.45 + .55 * hinten))), unten = Math.max(.012, mix(.10, .020, dicht) + rnd() * .045 + (1 - hinten) * .030), pth = [], rad = [], dr = (rnd() - .5) * .30;
        for (let q = 0; q <= 5; q++) { const u = q / 5, y = mix(top, unten, u), a = an + dr * u, cx = Math.cos(a), cz = Math.sin(a), hx = lx + (li ? -.010 : -.004) + cl((.16 - y) / .12) * .040; let r0 = .020; const z0 = sg * K.zl; while (r0 < .16 && field(hx + cx * r0, y, z0 + cz * r0) < (q ? .0035 : -.004)) r0 += .004; r0 += u * u * (.010 + .022 * fe * rnd()); pth.push([hx + cx * r0, y, z0 + cz * r0]); rad.push([.006, .0105, .0118, .0104, .0070, .0009][q] * w * (.75 + .5 * lage)); }
        tube(pth, rad, [-dz, 0, dx], .42, 3, .32 + (i % 2) * .025, (p, u) => [[bn, bn + 1, 0, 0], [1 - u * .8, u * .8, 0, 0]], p => [p[1] / K.elbow, -1, 0, 0]); } } }
    K.ears = ears; for (const k of ['P', 'R', 'at', 'H', 'G', 'X', 'Y']) delete K[k];
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), aC: new Float32Array(aC), aP: new Float32Array(aP), aR: new Float32Array(aR), si: new Uint8Array(si), sw: new Float32Array(sw), idx: pos.length / 3 < 65535 ? new Uint16Array(idx) : new Uint32Array(idx), lo: pos.length / 3 < 65535 ? new Uint16Array([...coarse, ...idx.slice(nHi)]) : new Uint32Array([...coarse, ...idx.slice(nHi)]), weit: pos.length / 3 < 65535 ? new Uint16Array(weit) : new Uint32Array(weit), K };
  }
  return { build, shapeOf };
}

const Horse3D = (() => {
  const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
  const O = { cell: typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches && Math.min(innerWidth, innerHeight) < 700 ? .032 : .028 }, local = horseBuilder(), cache = new Map(), wait = new Map(); let worker = null, tried = false, tick = 0;

  // ---------- Netze: im Hintergrund bauen, zuletzt benutzte behalten ----------
  function pack(r) { const g = new THREE.BufferGeometry(), A = (n, a, z, nn) => g.setAttribute(n, new THREE.BufferAttribute(a, z, nn)); A('position', r.pos, 3); A('normal', r.nor, 3); A('aC', r.aC, 4); A('aP', r.aP, 3); A('aR', r.aR, 4); A('skinIndex', r.si, 4); A('skinWeight', r.sw, 4); g.setIndex(new THREE.BufferAttribute(r.idx, 1)); const [lo, fe] = [r.lo, r.weit].map(ix => { const q = new THREE.BufferGeometry(); for (const n in g.attributes) q.setAttribute(n, g.attributes[n]); q.setIndex(new THREE.BufferAttribute(ix, 1)); return q; }); return { g, lo, fe, K: r.K, n: 0, used: ++tick }; }
  function store(key, r) { if (!cache.has(key)) { cache.set(key, pack(r)); if (cache.size > 44) for (const [k, e] of [...cache].sort((a, b) => a[1].used - b[1].used)) { if (cache.size <= 36) break; if (!e.n && k !== key) { e.g.dispose(); e.lo.dispose(); e.fe.dispose(); cache.delete(k); } } } const w = wait.get(key); wait.delete(key); w?.cb.forEach(f => f()); }
  function start() { tried = true; try { const w = new Worker(URL.createObjectURL(new Blob([`const M=(${horseBuilder})();onmessage=e=>{const r=M.build(e.data.s,e.data.c);postMessage({k:e.data.k,r},[r.pos,r.nor,r.aC,r.aP,r.aR,r.si,r.sw,r.idx,r.lo,r.weit].map(a=>a.buffer))}`], { type: 'text/javascript' }))); w.onmessage = e => store(e.data.k, e.data.r); w.onerror = () => { worker = null; for (const [k, q] of [...wait]) store(k, local.build(q.s, O.cell)); }; worker = w; } catch { worker = null; } }
  const keyOf = s => JSON.stringify(s), has = s => cache.has(keyOf(s));
  function prepare(shape, cb) { const k = keyOf(shape); if (cache.has(k)) return cb?.(); const q = wait.get(k); if (q) { if (cb) q.cb.push(cb); return; } if (!tried) start(); wait.set(k, { s: shape, cb: cb ? [cb] : [] }); if (worker) worker.postMessage({ k, s: shape, c: O.cell }); else setTimeout(() => wait.has(k) && store(k, local.build(shape, O.cell)), 0); }

  const FUR = `float rm(vec2 p,vec2 a,vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
uniform vec3 uBase,uPt,uMane,uSkin,uEye,uHal,uBri;uniform vec4 uSock,uFace,uG1,uG2,uG3,uG4,uBein,uHaube,uBrust,uBrL;uniform float uSeed,uBlink,uTack,uWetP,uApf,uRab,uHuf,uZaum,uZwei;uniform vec4 uHu;`;
  // uG1: points, mealy, dun, dapple | uG2: roan, tobi, leopard, blanket | uG3: sheen, curly, -, fleck
  const FURMAIN = `
   float part=vP.x,wo=part<.5?clamp((vP.z-.86)*2.2,-1.,1.):0.; ao=min(vP.z,1.); vec3 q=vR+uSeed*3.7; float lt=vC.x, ht=vC.y, hw=vC.w;
   float legI=vR.x>0.?(vR.z>0.?uSock.x:uSock.y):(vR.z>0.?uSock.z:uSock.w);
   float nz=(vn(q*9.)-.5); bool hairy=part>.5&&part<1.5;
   vec3 b=uBase; float body=smoothstep(.75,1.1,lt);
   b*=1.+(fbm(q*2.3)-.5)*.16; b=mix(b,b*vec3(1.05,.99,.92),smoothstep(.45,.75,vn(q*1.7+3.))*.5);
   // Natürliche Schattierung: Rücken satter, Flanken, Ellbogen und Bauch heller, bei manchen eine rußige Oberlinie oder zarte Äpfel
   float up=clamp(vN.y*.5+.5,0.,1.),l0=dot(b,vec3(.33)),lit=smoothstep(.10,.26,l0),tor=body*(1.-hw)*step(part,.5);
   b*=mix(1.,mix(1.13,.92,smoothstep(.15,.95,up)),tor*lit);
   float fl=smoothstep(.30,.02,length(vec2((vR.x+.30)*.80,(lt-1.12)*.50)))+.6*smoothstep(.20,.02,length(vec2(vR.x-.30,(lt-1.02)*.6))); b=mix(b,b*vec3(1.20,1.15,1.08)+.012,fl*tor*mix(.35,.62,lit));
   if(uG3.z>0.){ float so=uG3.z*smoothstep(.35,.95,up+nz*.35+(fbm(q*3.1)-.5)*.5)*smoothstep(1.15,1.75,lt)*tor; b=mix(b,b*vec3(.42,.38,.38),so*.75); b=mix(b,b*.62,uG3.z*.55*step(.5,hw)*smoothstep(.55,.95,ht+nz*.2)); }
   if(uApf>0.&&part<.5){ vec2 v=vor(q*vec3(11.4,12.8,10.2)+(vec3(vn(q*6.),vn(q*6.+7.),vn(q*6.+13.))-.5)*1.1); float ri=smoothstep(.20,.68,v.x+(v.y-.5)*.16+nz*.14),wo2=uApf*body*(1.-hw)*smoothstep(1.00,1.24,lt)*smoothstep(.84,.42,vR.x)*(.40+.60*smoothstep(.28,.60,fbm(q*1.9+5.))); b=mix(b,b*vec3(.60,.56,.54),ri*.72*wo2); b=mix(b,b*mix(1.9,1.15,lit)+mix(.006,.010,lit),(1.-ri)*.70*wo2); }
   float fur=vn(vec3(vR.x*30.+vR.y*12.,vR.y*88.,vR.z*70.))*.6+vn(vec3(vR.x*80.+vR.y*30.,vR.y*210.,vR.z*170.))*.4; b*=.945+.11*fur; b*=1.+(wo>0.?.16:.12)*wo*(1.-hw)*mix(.55,1.,lit);
   b=mix(b,b*1.13+.03,uG1.y*smoothstep(1.35,.95,lt)*smoothstep(.5,.85,lt));
   if(ht>0.) b=mix(b,mix(b,vec3(.93,.84,.70),.78),uG1.y*smoothstep(.60,.80,ht+nz*.10)*step(.5,hw));
   if(uG1.y>.3){ float er=length(vec2((ht-.331)*.62,vC.z-.038)); b=mix(b,mix(b,vec3(.88,.76,.60),.78),(uG1.y-.3)*1.1*smoothstep(.078,.046,er)*step(.5,hw)*step(.02,abs(vR.z))); b=mix(b,mix(b,vec3(.86,.72,.52),.55),(uG1.y-.3)*tor*smoothstep(.45,.05,up)); }
   b=mix(b,uPt,uG1.x*smoothstep(.74,.42,lt+nz*.16)*(1.-uG1.z*.25));
   b=mix(b,uPt,uG1.x*.75*smoothstep(.74,.98,ht+nz*.12)*step(.5,hw)*(1.-.92*uG1.y));
   if(part>3.5&&part<4.5) b=mix(b,uPt,uG1.x*.45);
   if(part<.5) b=mix(b,uMane,smoothstep(.15,.7,vP.y+nz*.3));
   if(uG1.z>0.){ float st=smoothstep(.034,.018,abs(vR.z)+nz*.012)*step(.35,vN.y)*step(1.2,lt)*step(vC.w,.4); b=mix(b,uPt,st*uG1.z*.9);
     float bar=smoothstep(.35,.7,sin(vR.y*62.+nz*6.))*smoothstep(.42,.55,lt)*smoothstep(.95,.75,lt); b=mix(b,uPt,bar*uG1.z*.34*smoothstep(.2,.6,vn(q*8.)));}
   if(uG1.w>0.){vec3 qd=q*vec3(6.8,8.0,6.)+(vec3(vn(q*5.),vn(q*5.+7.),vn(q*5.+13.))-.5)*.9; vec2 v=vor(qd); float r=smoothstep(.10,.62,v.x+(v.y-.5)*.16)*body*(1.-hw), am=.55+.45*smoothstep(.3,.6,fbm(q*2.)); b=mix(b,b*.70,r*uG1.w*am); b=mix(b,min(b*1.10+.05,1.),(1.-r)*body*uG1.w*.55*am);}
   if(uG3.w>0.){vec2 v=vor(q*36.); b=mix(b,vec3(.42,.26,.19),.75*smoothstep(.30,.16,v.x)*step(.55,v.y)*uG3.w);}
   float white=0.;
   if(uG2.x>0.){float r=vn(q*vec3(150.,85.,150.))*.55+vn(q*vec3(330.,190.,330.))*.30+vn(q*11.)*.15; float a=smoothstep(.95,1.25,lt)*(1.-hw)*(vR.x>.95?smoothstep(1.25,.95,vR.x):1.); b=mix(b,mix(b,vec3(.95,.93,.92),.50+.34*smoothstep(.36,.64,r)),uG2.x*a);}
   // Rabicano: weiße Stichelhaare an Flanke, Bauchnaht und Schweifansatz
   if(uRab>0.&&part<.5){ float r=vn(q*vec3(170.,95.,170.))*.6+vn(q*vec3(340.,190.,340.))*.4, a=smoothstep(.40,.08,length(vec2((vR.x+.20)*.85,(lt-1.02)*.95)))+.7*smoothstep(.16,.04,length(vec2(vR.x+.74,(lt-1.42)*.8)))+.5*smoothstep(1.10,.92,lt)*smoothstep(.86,.95,lt)*smoothstep(.5,.2,abs(vR.x)); b=mix(b,vec3(.90,.87,.84),clamp(a,0.,1.)*uRab*(.22+.62*smoothstep(.42,.62,r))*(1.-hw)); }
   if(uG2.y>0.){float p=fbm(q*vec3(1.75,1.0,1.5)+3.); float t=smoothstep(.485,.505,p+nz*.05+smoothstep(.8,.3,lt)*.4-hw*.5-smoothstep(.2,.0,abs(vR.x-.55))*.05); white=max(white,t*uG2.y);}
   if(uG2.z>0.){float ext=smoothstep(uG2.w+.10,uG2.w-.02,vR.x+nz*.3+(vR.y>1.2?0.:.18)); vec2 v=vor(q*vec3(7.2,7.2,6.));
     float sp=smoothstep(.36,.31,v.x+nz*.05)*step(uG2.z>1.5?.86:.22,v.y); white=max(white,ext*(1.-sp)); }
   if(uG4.x>0.){ float e=1.10+(fbm(q*vec3(2.2,1.2,1.8)+7.)-.5)*.75; white=max(white,max(smoothstep(e+.02,e-.02,lt+hw*2.),step(.5,hw)*smoothstep(.10,.16,ht+nz*.12))); }
   if(uG4.y>0.){ float f=fbm(q*vec3(2.1,1.7,.8)+11.)+nz*.05, sd=smoothstep(.30,.62,abs(vN.z))*smoothstep(.86,.98,lt)*smoothstep(1.44,1.34,lt-smoothstep(.45,.9,vR.x)*.45); white=max(white,smoothstep(.47,.49,f*sd)*(1.-step(.35,hw))); }
   if(uG4.z>0.){ float f=vn(q*vec3(9.,5.,9.))*.55+vn(q*31.)*.45, low=smoothstep(.95,.55,lt)*.55+smoothstep(-.1,-.7,vN.y)*smoothstep(1.25,.95,lt)*.55; white=max(white,smoothstep(.50,.56,f*.62+low*.62)*(1.-hw)); }
   if(uG4.w>0.) white=max(white,1.-.8*smoothstep(.70,.78,vn(q*6.))*smoothstep(1.35,1.5,lt)*(1.-hw));
   if(!hairy) {
     float fu=(ht-uFace.y)/max(uFace.z-uFace.y,.01),wd=max(uFace.x,step(.0005,uFace.x)*.007)*(.82+.50*(1.-smoothstep(.02,.065,uFace.x)*.8)*exp(-pow((ht-.30)/.13,2.))+(vn(vec3(ht*7.,uSeed,1.))-.5)*.7)*smoothstep(0.,.12,fu)*(uFace.z>.97?1.:smoothstep(0.,.14,1.-fu)),en=(vn(vec3(vR.z*24.,ht*17.,uSeed*3.))-.5)*min(wd*.55,.012)+(vn(vec3(vR.z*160.,ht*38.,uSeed))-.5)*min(wd*.2,.0022); float az=abs(vR.z+(vn(vec3(ht*5.,uSeed,4.))-.5)*.012); float fr=smoothstep(-.02,.02,vC.z);
     float strp=step(.0005,uFace.x)*smoothstep(wd+.0048,wd-.0048,az+en)*step(uFace.y,ht)*step(ht,uFace.z)*fr;
     float sn=vn(vec3(vR.z*55.+uSeed,ht*26.,uSeed*2.))-.5; float star=smoothstep(.034,.024,length(vec2(az*(1.+.35*sin(uSeed*3.)),(ht-.27)*.46))+sn*.026)*uFace.w*fr;
     white=max(white,max(strp,star)*step(.35,hw));
     white=max(white,smoothstep(.03,-.03,lt-legI+nz*.05)*step(.01,legI));
   }
   vec3 w=vec3(.975,.965,.945)*(1.+(vn(vec3(vR.x*26.,vR.y*60.,vR.z*46.))-.5)*.05);
   c=mix(b,w,white); if(!hairy){ float mx=max(c.r,max(c.g,c.b)),sat=(mx-min(c.r,min(c.g,c.b)))/max(mx,.02); c=mix(vec3(dot(c,vec3(.32,.52,.16))),c,.94-.16*smoothstep(.35,.85,sat)); }
   if(part<.5){
     float mz=smoothstep(.77,.95,ht+nz*.12-abs(vC.z+.02)*.30)*step(.5,hw),dk=smoothstep(.05,.22,dot(uBase,vec3(.33))); c=mix(c,mix(mix(uSkin,vec3(.40,.345,.33)*(.82+.30*vn(q*42.)),.72*dk),vec3(.86,.66,.64),max(white,0.)),mz*.78); // samtiges, graues Maul
     { vec2 jq=vec2((ht-.30)*.549,vC.z+.090); float jr=length(jq*vec2(1.,.90)),jx=jq.x/max(jr,.001),jy=jq.y/max(jr,.001),ja=smoothstep(.55,-.10,jx)*smoothstep(.62,.02,jy); // Kante der Ganasche: schmaler Schatten von der Kehle bis unters Ohr
       float jl=smoothstep(.096,.104,jr)*(.62*smoothstep(.113,.105,jr)+.38*smoothstep(.140,.108,jr)); c*=1.-.40*ja*jl; ao*=1.-.45*ja*jl; c*=1.+.10*ja*smoothstep(.066,.088,jr)*smoothstep(.101,.092,jr); }
     float ml=smoothstep(.0045,.001,abs(vC.z+.058-(ht-.9)*.06))*smoothstep(.80,.87,ht)*step(.5,hw); c=mix(c,c*.50,ml);
     float eyeR=length(vec2((ht-.331)*.62,vC.z-.038)); c=mix(c,mix(c*.66,uSkin,.22),smoothstep(.050,.028,eyeR)*mix(1.,.55,dot(c,vec3(.33)))*step(.5,hw)*step(.02,abs(vR.z)));
     float hz=uHu.x*(1.+.34*clamp((vR.x-(vR.x>-.05?uHu.y:uHu.z))/uHu.w,-1.,1.)); if(vR.y<hz+nz*.004){ c=mix(vec3(.27,.245,.24),vec3(.80,.71,.60),max(step(.02,legI),smoothstep(.42,.58,uSkin.g))); c*=.97+.06*vn(vec3(vR.x*160.,vR.y*16.,vR.z*160.)); c*=1.-.045*smoothstep(.2,.9,sin(vR.y/hz*22.)); }
     else if(vR.y<hz+.010) c*=.86;
     /* Halfter und Trense in Metern am Kopf: k.x vom Genick zum Maul, k.y vom Kiefer zur Stirn. Das Auge liegt um (.20, .03).
        Das Backenstück läuft gut drei Finger hinter dem Augenwinkel, das Genickstück hinter den Ohren, der Kehlriemen hinter der Ganasche, der Nasenriemen unter der Jochbeinleiste */
     if(uTack>.1&&hw>.12){ vec2 k=vec2(ht*.62,vC.z); vec2 T=vec2(.072,-.048); float bri=step(.5,uTack),gl=step(1.5,uZaum)*bri,ka=step(.5,uZaum)*bri*(1.-gl),kopf=step(.45,hw);
       float e=min(rm(k,T,vec2(-.020,.088)),rm(k,T,vec2(.122,-.215)))-mix(.0125,.0075,bri); // Genickstück und Kehlriemen
       vec2 M=bri>.5&&gl<.5?vec2(.468,-.062):vec2(mix(.405,.425,gl),-.044); e=min(e,rm(k,M,T)-mix(.0125,.0085,bri)); // Backenstück
       if(ka>.5) e=min(e,rm(k,vec2(.475,-.084),T-vec2(-.03,.014))-.0055);
       e=min(e,max(abs(k.x-(bri>.5?mix(.385,.425,gl):.405)+(k.y+.044)*.10)-mix(.0145,mix(.0105,.0165,gl),bri),.45-hw)); // Nasenriemen
       if(bri>.5) e=min(e,max(abs(k.x-.090+k.y*.14)-.0095,max(-.050-k.y,.45-hw))); // Stirnriemen
       if(e<0.){ c=mix(uHal*(.90+.18*vn(vR*vec3(150.,150.,150.))),uBri*(.94+.12*vn(vR*90.)),bri); c*=mix(.70,1.,smoothstep(0.,-.0035,e)); }
       else if(e<.006) c*=mix(.70,1.,e/.006);
       float ri=length(k-(bri>.5?vec2(.480,-.064):M)); if(gl<.5&&(bri<.5||ka>.5)&&kopf>.5&&ri<mix(.0185,.0125,bri)) c=ri<mix(.0095,.006,bri)?c*.8:mix(vec3(.80,.67,.38),vec3(.76,.78,.82),bri); }
     // Bandagen und Gamaschen liegen am Röhrbein, Glocken am Kronrand, Hufschuhe am Huf
     if(uBein.w>.5&&hw<.1&&lt<.62){ float lo=uBein.w>1.5?.19:.225,hi=vR.x>0.?.505:.585,u=(lt-lo)/(hi-lo); if(u>0.&&u<1.){ c=uBein.rgb*(.88+.22*vn(vR*vec3(130.,60.,130.))); if(uBein.w>1.5){ float r=fract(u*7.+vR.x*5.*sign(vR.z)); c*=1.-.30*smoothstep(.84,.97,r); if(u<.055||u>.945) c=vec3(.96,.95,.91); } else { c*=1.-.42*smoothstep(.36,.42,abs(fract(u*3.)-.5)); c*=.88+.20*step(.02,abs(vR.z)); } }
       if(uBein.w<1.5&&vR.y>.066&&vR.y<.118) c=uBein.rgb*(.62+.34*smoothstep(.068,.11,vR.y)); }
     if(uHuf>.5&&hw<.1&&vR.y<.088){ c=vec3(.20,.20,.22)*(.9+.25*vn(vR*90.)); if(abs(vR.y-.060)<.007) c=vec3(.42,.43,.46); if(vR.y<.014) c*=.6; }
     if(uBrust.w>.5&&hw<.5){ vec2 a=uBrL.xy,d=uBrL.zw-a,p=vR.xy-a; float t=clamp(dot(p,d)/dot(d,d),0.,1.),s=step(length(p-d*t),.013)*step(.03,abs(vR.z)),m=step(abs(vR.z),.014)*step(uBrL.z-.16,vR.x)*step(vR.y,uBrL.w+.03)*step(uBrL.w-.30,vR.y),q=step(abs(vR.y-uBrL.w),.013)*step(uBrL.z-.02,vR.x); if(max(s,max(m,q))>.5) c=uBrust.rgb*(.9+.2*vn(vR*60.)); }
     if(uHaube.w>.5&&hw>.4&&vC.z>.030&&ht>-.05){ float e=.37-abs(vR.z)*1.5-ht; if(e>0.){ c=uHaube.rgb*(.90+.20*vn(vR*170.)); if(e<.026) c=mix(uHaube.rgb,vec3(1.),.62); } }
   }
   if(uHaube.w>.5&&part>3.5&&part<4.5) c=uHaube.rgb*(.86+.24*vn(vR*150.));
   if(hairy){ vec3 lang=uZwei>0.?mix(uMane,vec3(.91,.85,.71),uZwei*(vR.x<0.?smoothstep(.016,.034,abs(vR.z)):smoothstep(.0075,.0125,abs(vR.z)))):uMane; float tob=uG2.y>0.?smoothstep(.49,.51,fbm(vR*vec3(1.75,1.,1.5)+uSeed*3.7+3.)):0.; if(uG2.z>0.&&vR.x<0.) tob=max(tob,.55); c=mix(lang,w,clamp(tob*uG2.y+(uG2.z>0.?tob*.8:0.)+uG4.w+uG4.x*step(vR.x,0.)*smoothstep(1.0,.7,vR.y),0.,1.)); float hs=vC.x>1.5?vn(vec3(vC.z*1.7,vC.w*1.6,5.))*.5+vn(vec3(vC.z*4.6,vC.w*3.,9.))*.5:vn(vec3(vR.x*95.+vR.y*5.,vR.y*5.,vR.z*95.))*.55+vn(vec3(vR.x*260.+vR.y*9.,vR.y*7.,vR.z*260.))*.45; c*=.52+.86*hs; lift=.04; soft=.22; sh=mix(sh,1.,.30); ao*=.55+.45*smoothstep(.15,.55,hs);}
   if(uG3.y>0.&&part<.5&&hw<.3){vec3 cq=vR*vec3(46.,62.,46.)+vec3(vn(vR*13.),vn(vR*13.+9.),vn(vR*13.+4.))*3.4; float cu=abs(vn(cq)-.5)*2.; c*=mix(1.,mix(.80,1.06,smoothstep(.02,.42,cu)),smoothstep(.40,.7,lt)*.55); ao*=.92+.08*cu;}
   vec3 Vw=normalize(cameraPosition-vW),H=normalize(Vw+uL); float nh=max(dot(N,H),0.),lum=dot(c,vec3(.33));
   if(part<.5||(part>3.5&&part<4.5)){ // Fell: breiter Seidenglanz, dazu Himmelslicht auf Rücken und Kruppe; feine Haare brechen das Licht
     N=bump(N,fur*.0016,1.); c*=1.-.20*uWetP; nh=max(dot(N,H),0.); float st=(.78+.42*fur)*(1.-uG3.y*.7)*(1.-.62*lum)*ao*(1.+.55*wo*(1.-hw));
     gloss=mix(vec3(1.,.95,.85),lin(c)*4.2,.62)*(pow(nh,46.)*.26+pow(nh,11.)*.185)*st+uSky*(.085*smoothstep(.15,1.,N.y))*st;
     if(vR.y<uHu.x){ gloss=vec3(.10)*pow(nh,20.); }
     if(uG3.x>0.) gloss+=vec3(1.,.86,.55)*(pow(nh,18.)*.42+pow(nh,5.)*.10)*uG3.x*(.75+.5*fur); ao=mix(ao*ao,ao,.35); }
   if(hairy){ vec3 Tn=vC.x>1.5?vec3(0.,-1.,0.):normalize(vC.xyz); float hn=vC.x>1.5?vn(vec3(vC.z*3.1,vC.w*2.,1.)):vn(vec3(vR.x*120.,vR.y*3.,vR.z*120.)); // Haarglanz als Band quer zur Strähne
     float tl=dot(Tn,H)+(hn-.5)*.30, t2=sqrt(max(0.,1.-tl*tl)); gloss=(mix(vec3(1.,.95,.88),lin(c)*4.,.45)*pow(t2,34.)*.16+uSky*.05*smoothstep(0.,1.,N.y))*(.35+1.1*hn)*(1.-.55*lum)*smoothstep(-.35,.45,dot(N,uL)+.2); }
   if(part>7.5){ c=mix(uSkin,uBase,.30)*.72; gloss=vec3(.05)*pow(nh,24.); } // Lidrand
   else if(part>5.5) { c=mix(uSkin*.35,vec3(.05,.03,.035),.7); ao=.35; }
   else if(part>4.5){ vec2 e=vC.xy; float lid=mix(.50-.30*e.x*e.x,-1.1,uBlink), ir=length(e*vec2(.92,.80)), pu=length(e*vec2(1.7,3.4)); // Auge: Iris, quer liegende Pupille, Spiegelung des Himmels
     if(e.y>lid){ c=uBase*.62; } else { c=mix(uEye*1.9+vec3(.06,.03,.01),uEye*.65,smoothstep(.25,.72,ir)); c*=.75+.5*vn(vec3(atan(e.y,e.x)*5.,ir*3.,1.)); c=mix(c,vec3(.012,.010,.016),smoothstep(1.08,.88,pu)); c=mix(c,uEye*.25,smoothstep(.70,.92,ir)); c*=mix(.42,1.,smoothstep(lid,lid-.75,e.y));
       vec3 R=reflect(-Vw,N); float fz=.05+.6*pow(1.-max(dot(N,Vw),0.),4.); gloss=uSky*2.2*smoothstep(-.05,.55,R.y)*fz+vec3(.9)*smoothstep(.13,.07,length(e-vec2(.16,.24)))+vec3(.22)*smoothstep(.10,.05,length(e-vec2(-.20,-.12))); ao=1.; } lift=.15; }
  `;
  const col = h => new THREE.Color(h);

  /* look: {shape, h: Stockmaß in m, coat, seed} */
  function create(look, shadowMat) {
    const key = keyOf(look.shape); if (!cache.has(key)) store(key, local.build(look.shape, O.cell)); const e = cache.get(key); e.n++; e.used = ++tick;
    const { K } = e, c = look.coat, V4 = (...a) => ({ value: new THREE.Vector4(...a) });
    const U = { uHu: V4(...K.huf), uBase: { value: col(c.base) }, uPt: { value: col(c.pt) }, uMane: { value: col(c.mane) }, uSkin: { value: col(c.skin) }, uEye: { value: col(c.eye) }, uSock: V4(...c.socks), uFace: V4(c.face.w, c.face.a, c.face.b, c.face.star), uG1: V4(c.points, c.mealy, c.dun, c.dapple), uG2: V4(c.roan, c.tobi, c.lp, c.blanket), uZwei: { value: c.zwei || 0 }, uG3: V4(c.sheen, c.curly, c.sooty || 0, c.fleck), uApf: { value: c.apfel || 0 }, uRab: { value: c.rab || 0 }, uG4: V4(...(c.white || [0, 0, 0, 0])), uSeed: { value: look.seed }, uBlink: { value: 0 }, uTack: { value: 0 }, uHal: { value: col('#8e2f45') }, uBri: { value: new THREE.Color(.23, .14, .11) }, uZaum: { value: 0 }, uHuf: { value: 0 }, uBein: V4(0, 0, 0, 0), uHaube: V4(0, 0, 0, 0), uBrust: V4(0, 0, 0, 0), uBrL: V4(...K.brust), uWetP: Ink.wet }, flow = { value: new THREE.Vector4() }, kehl = { value: new THREE.Vector3(...K.kehl, 0) }, lippe = { value: new THREE.Vector3(K.hd[0] * .060 - K.hf[0] * .016, K.hd[1] * .060 - K.hf[1] * .016, 0) };
    const mat = Ink.mat({ hair: true, pars: FUR, frag: FURMAIN, uniforms: { ...U, uFlow: flow, uKehl: kehl, uLippe: lippe } });
    const bones = [], mk = (par, j, z = 0) => { const b = new THREE.Bone(); b.userData.w = [j[0], j[1], z]; const p = par ? par.userData.w : [0, 0, 0]; b.position.set(j[0] - p[0], j[1] - p[1], z - p[2]); b.userData.r = b.position.clone(); if (par) par.add(b); bones.push(b); return b; }, J = K.J;
    const root = mk(null, J.root), pel = mk(root, J.pelvis); let nk = root; for (const n of J.neck) nk = mk(nk, n); const mid = bones.splice(3, 1)[0]; const hd = mk(nk, J.head);
    for (const [L, par] of [[J.F, root], [J.H, pel]]) for (const z of [1, -1]) { let b = par; for (const j of L) b = mk(b, j, z * K.zl); }
    let tb = mk(pel, J.dock); tb = mk(tb, [J.dock[0] - .10, J.dock[1] - K.tl * .36]); mk(tb, [J.dock[0] - .13, J.dock[1] - K.tl * .72]); for (const a of K.ears) mk(hd, a, a[2]); bones.push(mid);
    const mesh = new THREE.SkinnedMesh(e.lo, mat), grp = new THREE.Group(), inner = new THREE.Group(); mesh.frustumCulled = false; inner.add(root, mesh); grp.add(inner); inner.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones); mesh.bind(sk);
    const sc = look.h / K.top, h = { curl: look.shape.curl, obj: grp, inner, bones, mesh, mat, K, key, scale: sc, U, flow, kehl, lippe, sk };
    if (shadowMat) shadow(h, shadowMat);
    inner.scale.setScalar(sc); h.gw = look.gw || [0, 0, 0, 0, 0]; initPose(h);
    // Feines Netz nur aus der Nähe, ab etwa 28 Metern das Fernnetz, auch für den Schatten
    h.netz = k => { const g = [e.g, e.lo, e.fe][k], s = k === 2 ? e.fe : e.lo; h.nr = k; if (mesh.geometry !== g) mesh.geometry = g; if (h.shm && h.shm.geometry !== s) h.shm.geometry = s; };
    h.fine = on => h.netz(on ? 0 : 1);
    h.dispose = () => { mat.dispose(); h.sh?.dispose(); sk.dispose(); e.n--; grp.removeFromParent(); }; return h;
  }
  function shadow(h, make) { const m = make(h.flow), s = new THREE.SkinnedMesh(h.mesh.geometry, m); s.frustumCulled = false; s.layers.set(2); s.userData.cast = 1; h.inner.add(s); s.bind(h.sk, h.mesh.bindMatrix); h.sh = m; h.shm = s; }

  // ---------- Bewegung ----------
  // Aufsetzzeitpunkte je Bein [vorn rechts, vorn links, hinten rechts, hinten links] im Schrittzyklus, b = Anteil am Boden
  const GAIT = {
    walk: { td: [.75, .25, .50, 0], b: .62, T: v => cl(1.55 - .33 * v, 1.0, 1.5), lift: [.085, .075], kn: .95, sink: .16 },
    trot: { td: [1.0, .50, .50, 0], b: .42, T: v => cl(.80 - .028 * v, .60, .80), lift: [.17, .13], kn: 1.35, sink: .34 },
    canter: { td: [.48, .27, .27, 0], b: .31, T: () => .61, lift: [.21, .19], kn: 1.45, sink: .40 },
    gallop: { td: [.52, .38, .13, 0], b: .195, T: () => .50, lift: [.27, .25], kn: 1.6, sink: .44 },
    toelt: { td: [.75, .25, .50, 0], b: .46, T: v => cl(.74 - .035 * v, .50, .66), lift: [.235, .12], kn: 1.5, sink: .24 }, // Viertakt wie im Schritt, aber ohne Schwebephase und mit hoher Vorhand: Der Rücken bleibt ruhig
    pass: { td: [.545, .045, .50, 0], b: .235, T: v => cl(.60 - .012 * v, .44, .54), lift: [.20, .15], kn: 1.25, sink: .40 } // Rennpass: Das Beinpaar einer Seite schwingt gemeinsam, der Hinterhuf fußt einen Hauch früher, dazwischen fliegt das Pferd
  };
  const GN = Object.keys(GAIT), ang = v => Math.atan2(v[1], v[0]), sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = v => Math.hypot(v[0], v[1]), rotv = (v, a) => { const c = C(a), s = S(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  function initPose(h) {
    const J = h.K.J, seg = L => { const v = [0, 1, 2, 3].map(i => sub(L[i + 1], L[i])); return { p0: L[0], v, a: v.map(ang), l: v.map(len), co: L[4] }; };
    h.F = seg(J.F); h.H = seg(J.H); h.ph = Math.random(); h.t = Math.random() * 60; h.gait = 'idle'; h.g = { walk: 0, trot: 0, canter: 0, gallop: 0, toelt: 0, pass: 0, graze: 0 }; h.mv = 0; h.act = 0; h.rear = 0; h.relax = .4; h.tail = { z: 0, vz: 0, x: 0, vx: 0 }; h.v0 = 0; h.yaw = 0; h.err = { slide: 0, miss: 0 };
    const r = () => (Math.random() - .5) * .07; h.ft = [0, 1, 2, 3].map(i => ({ on: true, x: r(), z: 0, y: 0, u: 0, fx: 0, fz: 0, st: r() + (i > 1 ? .01 : 0), th: 0, tp: 0, k: 0, ld: 0 }));
    grazeFit(h);
  }
  /* Grasen: Der Hals zieht vom Widerrist in einem Bogen nach vorn unten, der Kopf hängt am Genick fast senkrecht.
     Gesucht wird die flachste Haltung, in der das Maul das Gras erreicht; muss der Hals dafür zu steil werden, senkt das Pferd die Vorhand. */
  const GA = [.04, -.30, -.60, -.78], GB = [-.62, -.98, -1.16, -1.24];
  function muzzle(h, n, hp, pitch = 0) { const J = h.K.J; let a = pitch, p = J.root, prev = J.root; [...J.neck, J.head].forEach((j, i) => { const d = rotv(sub(j, prev), a); p = [p[0] + d[0], p[1] + d[1]]; prev = j; if (i < 4) a += n[i]; }); const d = rotv(sub(h.K.muz, J.head), a + hp); return [p[0] + d[0], p[1] + d[1]]; }
  function grazeFit(h) { const J = h.K.J, Q = [...J.neck, J.head], rest = [0, 1, 2, 3].map(i => ang(sub(Q[i + 1], Q[i]))), hd = ang(h.K.hd); h.gz = null;
    for (const pitch of [0, -.04, -.08, -.12, -.17, -.22, -.28, -.35]) { const y = pitch * .12 - .018, at = e => { let last = pitch, n = rest.map((r, i) => { const w = mix(GA[i], GB[i], e) - r, d = w - last; last = w; return d; }); return { n, hp: mix(-1.60, -1.72, e) - hd - last, pitch, y }; }; let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, q = at(m); muzzle(h, q.n, q.hp, pitch)[1] + y > .035 ? lo = m : hi = m; } h.gz = at(hi); if (muzzle(h, h.gz.n, h.gz.hp, pitch)[1] + y < .06 && (hi < .72 || pitch < -.11)) break; } }

  // Vorderbein: Schulter, Ellbogen, Karpalgelenk; Hinterbein: Hüfte, Knie und Sprunggelenk gekoppelt
  // Weiche Grenze der Reichweite: Kurz vor der vollen Streckung gleitet Schulter oder Hüfte ein Stück mit, so ruckt kein Gelenk
  const SO = .075, reach = (D, m) => D < m - SO ? D : m - SO * Math.exp(-(D - m + SO) / SO);
  function solveFore(h, L, P, co, th, tp, kap, out) {
    const d3 = rotv(L.v[3], tp); let vx = co[0] - d3[0] - P[0], vy = co[1] - d3[1] - P[1], D = Math.hypot(vx, vy); const [a] = L.l, low = k => { const w = rotv(L.v[2], -k); return [L.v[1][0] + w[0], L.v[1][1] + w[1]]; }, e0 = len(low(0));
    let Dn = reach(D, a + e0), sl = D - Dn; out.miss = Math.max(0, sl - .15); sl = Math.min(sl, .15); out.sx = vx / D * sl; out.sy = vy / D * sl; vx -= out.sx; vy -= out.sy; D -= sl;
    if (kap > .001) { let lo = 0, hi = 2.5; const need = Math.max(.05, Math.min(a + e0, D + .012) - a); for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; len(low(m)) > need ? lo = m : hi = m; } const q = lo; kap = q * kap / Math.pow(Math.pow(q, 5) + Math.pow(kap, 5), .2) || 0; }
    const lw = low(kap), e = len(lw), ps = Math.acos(cl((a * a + D * D - e * e) / (2 * a * D), -1, 1)), tA = Math.atan2(vy, vx) - ps, ex = a * C(tA), ey = a * S(tA), dA = tA - L.a[0], dB = Math.atan2(vy - ey, vx - ex) - ang(lw), dC = dB - kap; out.r = [dA, dB, dC, tp, th]; out.sl = sl;
  }
  function solveHind(h, L, P, co, th, tp, out) {
    const d3 = rotv(L.v[3], tp); let vx = co[0] - d3[0] - P[0], vy = co[1] - d3[1] - P[1], D = Math.hypot(vx, vy); const ch = f => { const b = rotv(L.v[1], -f), c = rotv(L.v[2], f * .08); return [L.v[0][0] + b[0] + c[0], L.v[0][1] + b[1] + c[1]]; };
    let lo = -.52, hi = 1.75; const mx = len(ch(lo)); let sl = D - reach(D, mx); out.miss = Math.max(0, sl - .15); sl = Math.min(sl, .15); out.sx = vx / D * sl; out.sy = vy / D * sl; vx -= out.sx; vy -= out.sy; D -= sl;
    for (let i = 0; i < 15; i++) { const m = (lo + hi) / 2; len(ch(m)) > D ? lo = m : hi = m; } const f = (lo + hi) / 2, v = ch(f), dA = Math.atan2(vy, vx) - ang(v); out.r = [dA, dA - f, dA + f * .08, tp, th]; out.sl = sl;
  }
  const key = (K, t) => { // glatte Kurve durch Stützpunkte [[t, w], ...]
    if (t <= K[0][0]) return K[0][1]; const n = K.length - 1; if (t >= K[n][0]) return K[n][1]; let i = 0; while (t > K[i + 1][0]) i++; const m = j => j <= 0 || j >= n ? 0 : (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0]), h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * K[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * K[i + 1][1] + (u3 - u2) * h * m(i + 1); };

  /* Sprung: Zeit in Sekunden relativ zum höchsten Punkt über dem Hindernis. Der Rumpf fliegt eine Wurfparabel (g = 9,8).
     Ablauf: Vorderbeine ab, beide Hinterbeine drücken, Flug, Landung links vorn, rechts vorn, dann die Hinterhand. */
  const JP = { t0: -.60, t1: .64, fly: .30, H: .44, y1: .15, T: .61, off: [-.54, -.668, -.668, -.833], land: [.428, .30, .80, .64], plant: [-.49, -.52], push: [-.302, -.318] };
  const jumpY = t => Math.abs(t) <= JP.fly ? JP.y1 + JP.H * (1 - (t / JP.fly) ** 2) : 0;
  // Takt der Galoppsprünge so führen, dass Absprung und Landung auf die richtigen Beine fallen
  const PHJ = [[-.54, .79], [.30, 1.27], [.428, 1.48], [.64, 2.0]];
  function course(t, cues) {
    let i = 0; while (i < cues.length - 1 && t > (cues[i] + cues[i + 1]) / 2) i++; const jt = t - cues[i], n = PHJ.length - 1; let ph;
    if (jt >= PHJ[0][0] && jt <= PHJ[n][0]) { let k = 0; while (jt > PHJ[k + 1][0]) k++; const [a, b] = [PHJ[k], PHJ[k + 1]]; ph = a[1] + (b[1] - a[1]) * (jt - a[0]) / (b[0] - a[0]); }
    else { const c = jt < 0 ? i - 1 : i; if (c < 0) ph = .79 + (jt - PHJ[0][0]) / JP.T; else if (c >= cues.length - 1) ph = (jt - PHJ[n][0]) / JP.T; else { const s = cues[c] + PHJ[n][0], e = cues[c + 1] + PHJ[0][0], k = Math.max(0, Math.round((e - s) / JP.T - .79)); ph = (t - s) / (e - s) * (.79 + k); } }
    return { ph: ((ph % 1) + 1) % 1, jump: jt > -.95 && jt < 1 ? jt : null, i, jt };
  }
  const hermite = (p0, m0, p1, m1, h, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * p1 + (u3 - u2) * h * m1; };
  const JPITCH = [[-.66, 0], [-.50, .15], [-.31, .37], [-.13, .235], [0, .09], [.15, -.09], [.30, -.235], [.42, -.16], [.56, .02], [.70, .05]];
  const JNECK = [[-.70, 0], [-.52, .10], [-.32, -.10], [-.05, -.34], [.12, -.20], [.30, .16], [.46, .12], [.72, 0]], JPEL = [[-.70, 0], [-.50, .20], [-.30, -.14], [-.05, -.08], [.15, .06], [.42, .16], [.70, 0]];
  // Hufbahnen in der Luft, relativ zur Ruhelage am Rumpf: [t, x, y, Karpalbeugung, Fessel, Huf]
  const JF = [[-.46, .05, .16, 1.0, -.7, -.9], [-.30, .13, .42, 1.95, -1.2, -1.5], [-.10, .17, .56, 2.15, -1.2, -1.5], [.06, .20, .46, 1.75, -.95, -1.1], [.18, .30, .24, .8, -.4, -.4], [.30, .42, .08, .15, -.1, -.05], [.43, .44, .06, .1, -.1, -.05]];
  const JH = [[-.24, -.60, .08, 0, -1.0, -1.35], [-.08, -.46, .30, 0, -1.15, -1.5], [.08, -.26, .46, 0, -1.05, -1.3], [.24, -.02, .44, 0, -.8, -.95], [.42, .20, .26, 0, -.5, -.5], [.64, .46, .08, 0, -.15, -.1]];
  function airKey(K, t) { const pick = i => K.map(k => [k[0], k[i]]); return [1, 2, 3, 4, 5].map(i => key(pick(i), t)); }

  /* v in m/s, rückwärts negativ. opt: vz Tempo seitwärts (nach rechts), tief geht in die Knie 0..1, nick Neigung dabei, liegt Hals und Kopf gestreckt 0..1, neben Hals seitlich zum Boden, mim Ausdruck { ohr -1 zurück bis 1 gespitzt, seit Ohren zur Seite, lid, lippe, hoch Kopf, lehn, schweif }, heb Nummer des gehobenen Hufs, bend Stellung im Hals, lead 1 Rechtsgalopp oder -1 Linksgalopp, square geschlossen stehen, senk Hals senken 0..1, w Drehrate, jump Sekunden zum Scheitelpunkt oder null, T/ph erzwungener Takt */
  // Beine im Liegen, je Bein: Winkel der fünf Glieder zur Ruhehaltung, dann seitlich
  const LIEG = [[.22, 1.42, -1.62, -1.75, -2.2, 0], [.10, 1.30, -1.72, -1.85, -2.3, 0], [.62, -.62, 1.42, 1.62, 1.9, 0], [.70, -.56, 1.46, 1.66, 1.9, 0]]; O.LIEG = LIEG;
  function animate(h, dt, v = 0, opt = {}) {
    const g = h.g, sc = h.scale, K = h.K, b = h.bones, J = K.J, vm = v / sc, w = opt.w || 0, vq = (opt.vz || 0) / sc, tausch = opt.lead < 0 ? 1 : 0, jt = opt.jump ?? null, turn = Math.abs(w) * .62, spd = Math.hypot(vm, vq) + turn; h.t += dt; const t = h.t;
    const walkG = h.gait === 'trot' && h.toelt && jt === null ? 'toelt' : GN.includes(h.gait) ? h.gait : 'walk'; let gs = 0; for (const n of GN) { g[n] += ((walkG === n ? 1 : 0) - g[n]) * (dt ? Math.min(1, dt * 3.6) : 0); } if (!GN.some(n => g[n] > .001)) g[walkG] = 1; for (const n of GN) gs += g[n]; const ws = GN.map(n => g[n] / gs);
    const moving = spd > .06; h.mv += ((moving ? 1 : 0) - h.mv) * Math.min(1, dt * 5); g.graze += ((h.gait === 'graze' ? 1 : 0) - g.graze) * Math.min(1, dt * 1.7); const mv = h.mv, gz = ss(0, 1, g.graze); h.kehl.value.z = gz;
    { const n = cl(vm * w * .055, -.10, .10) * (jt === null ? 1 : 0), k = Math.min(1, dt * 4); h.neig = (h.neig || 0) + (n - (h.neig || 0)) * k; h.bieg = (h.bieg || 0) + (cl(w * .085, -.075, .075) - (h.bieg || 0)) * k; h.senk = (h.senk || 0) + ((opt.senk || 0) - (h.senk || 0)) * Math.min(1, dt * 2.6); h.inner.rotation.x = -h.neig; } // In der Kurve neigt sich das Pferd nach innen, die Hinterhand folgt dem Bogen
    h.lz ??= tausch; h.lz += cl(tausch - h.lz, -dt * 4, dt * 4); // Der Galoppwechsel braucht einen Sprung, die Beine tauschen dabei weich
    const P = { td: [0, 0, 0, 0], b: 0, T: 0, l0: 0, l1: 0, kn: 0, sink: 0 }; GN.forEach((n, i) => { const q = GAIT[n], a = ws[i]; if (!a) return; for (let k = 0; k < 4; k++) P.td[k] += (i > 1 && i < 4 ? mix(q.td[k], q.td[k ^ 1], h.lz) : q.td[k]) * a; P.b += q.b * a; P.T += q.T(spd) * a; P.l0 += q.lift[0] * a; P.l1 += q.lift[1] * a; P.kn += q.kn * a; P.sink += q.sink * a; });
    /* Gangbild der Rasse (gangwerk.js): Aktion hebt Knie und Sprunggelenk, Schwebe verkürzt die Stützphase und lässt den Rumpf federn, Raumgriff macht lange ruhige Tritte daraus, Aufrichtung hebt Hals und Vorhand */
    const [gA, gH, gS, gR, gV, gQ = 0, gT = 0, gL = 0] = h.gw, gF = 1 - ws[3] * .7; P.l0 *= 1 + (gA > 0 ? .70 : .58) * gA * gF; P.l1 *= 1 + .62 * gH * gF; P.kn *= 1 + .40 * gA * gF; P.b -= (.065 * ws[1] + .02 * ws[2]) * gS; P.T *= 1 + (gR > 0 ? .15 : .24) * gR; if (gL && ws[4]) { P.td[0] += .22 * gL * ws[4]; P.td[1] += .22 * gL * ws[4]; }
    const boost = 1 + h.act * (h.rear ? 0 : .9); P.l0 = Math.min(P.l0, .42 / boost); P.l1 = Math.min(P.l1, .34 / boost); P.T = opt.T || Math.min(P.T * (1 + h.act * .10), 1.12 * (1 - .30 * K.foal) / (Math.max(.05, spd) * P.b)); if (opt.ph !== undefined) h.ph = opt.ph; else if (moving) h.ph = (h.ph + dt / P.T) % 1; const ph = h.ph, stride = vm * P.T;
    if (O.onStep && dt) { if (jt !== null && jt > -.64 && jt < .74) { if (h.jt0 !== undefined) for (const [q, s] of [[.43, 1.3], [.49, 1.15], [.64, 1], [.69, .9]]) if (h.jt0 < q && jt >= q) O.onStep(h, s, spd); h.jt0 = jt; } else { h.jt0 = undefined; if (moving && mv > .35 && h.ph0 !== undefined) for (let k = 0; k < 4; k++) if ((ph - P.td[k] + 2) % 1 < (h.ph0 - P.td[k] + 2) % 1 - .5) O.onStep(h, k < 2 ? 1 : .88, spd); } h.ph0 = ph; }

    // Rumpf
    const [ww, wt, wc, wg, wo, wp] = ws, c1 = x => C(TAU * (ph - x)), c2 = x => C(2 * TAU * (ph - x)); let y = 0, pitch = 0, pel = 0, n1 = 0, n2 = 0, n3 = 0, hp = 0, roll = 0, dx = 0;
    y += mv * (ww * (-.010 - .008 * c2(.06)) + wt * (-.026 - .030 * boost * (1 + .85 * gS) * c2(.21)) + wc * (-.036 + .040 * (1 + .45 * gV + .30 * gS) * c1(.92)) + wg * (-.075 + .030 * c1(.88)) + wp * (-.060 - .016 * c2(.13)));
    pitch += mv * (wc * .070 * (1 + .40 * gV) * c1(.04) + (wt + wc + wo) * .028 * Math.max(0, gV) + wg * .040 * c1(.02) + wt * .008 * c2(.1)); pel += mv * (wc * .10 * c1(.98) + wg * .16 * c1(.96) + ww * .02 * c2(.0)); roll += mv * ((ww * .018 + wt * .010) * S(TAU * ph) + wp * .042 * S(TAU * (ph + .13)));
    n1 += mv * (ww * (-.13 + .062 * c2(.30)) + wo * (.16 + .018 * c2(.30)) + wt * -.03 + wc * (-.13 + .055 * c1(.06)) + wg * (-.40 + .06 * c1(.05)) + wp * -.16); hp += mv * (ww * (.06 - .03 * c2(.30)) + wt * -.04 + wc * .05 + wg * .24 + wp * .10); { const k = mv * (1 - wg * .8) * (1 - .55 * ww); n1 += k * (gV > 0 ? .13 : .34) * gV; n2 -= k * .05 * Math.max(0, gV); hp -= k * (gV > 0 ? .17 : -.10) * gV; } // Aufrichtung und Beizäumung
    const br = S(t * 1.35), id = (1 - mv) * (1 - gz); h.relax += ((opt.square ? .02 : S(t * .083 + h.ph * 9) > .05 ? .85 : .22) - h.relax) * Math.min(1, dt * (opt.square ? 3 : .5)); const rx = h.relax * id;
    n1 += -.26 * rx + br * .006 * id + S(t * .31) * .025 * id; n2 += -.05 * rx; hp += .17 * rx + S(t * .47 + 1) * .035 * id; pitch += br * .0015 * id;
    const glance = S(t * .19) * S(t * .113 + 2) * id;
    if (gz > .001) { const chew = S(t * 5.2) * .5 + .5, k = gz; pitch += h.gz.pitch * k; y += h.gz.y * k; hp += (h.gz.hp + chew * .035 + S(t * .7) * .03) * k; }
    if (opt.tief) { const k = opt.tief; y -= K.J.root[1] * .50 * k; n1 -= .34 * k; hp += .10 * k; pitch += opt.nick || 0; }
    if (opt.liegt) { const k = opt.liegt; n1 -= .62 * k; n2 -= .16 * k; hp += .80 * k; } // Im Liegen folgt der Hals der Rückenlinie, sonst steckte der Mähnenkamm im Boden
    if (h.senk > .01) { n1 -= .30 * h.senk; n2 -= .10 * h.senk; hp += .16 * h.senk; }
    const mi = h.mi || (h.mi = { ohr: 0, seit: 0, lid: 0, lippe: 0, hoch: 0, lehn: 0, schweif: 0 }), mz = opt.mim || {}; if (opt.mim || h.miAn) { h.miAn = opt.mim ? 1 : 0; for (const k in mi) { mi[k] += ((mz[k] || 0) - mi[k]) * Math.min(1, dt * 3.4); if (!opt.mim && Math.abs(mi[k]) > .01) h.miAn = 1; } n1 += .20 * mi.hoch; hp -= .22 * mi.hoch; roll += .045 * mi.lehn; }
    const hb = h.hb || (h.hb = [0, 0, 0, 0]); for (let i = 0; i < 4; i++) { hb[i] += ((opt.heb === i ? 1 : 0) - hb[i]) * Math.min(1, dt * 3); if (hb[i] < .002) hb[i] = 0; roll += (i % 2 ? 1 : -1) * -.030 * hb[i]; }
    if (h.act > 0 && !h.rear) { n1 += .14 * h.act; hp -= .26 * h.act; pitch += .035 * h.act; }
    const rr = h.rear ? ss(0, 1, h.act) : 0; if (rr > 0) { // Levade: Last auf gebeugter Hinterhand, Schwerpunkt über den Hinterhufen
      const p = .62 * rr, hipT = [J.H[0][0] - .20 * rr, J.H[0][1] - .27 * rr], hr = rotv(sub(J.H[0], J.root), p); pitch += p; dx += hipT[0] - J.root[0] - hr[0]; y += hipT[1] - J.root[1] - hr[1]; n1 -= .12 * rr; hp -= .32 * rr; }
    if (jt !== null) { const wj = ss(JP.t0 - .14, JP.t0 + .04, jt) * (1 - ss(JP.t1 - .02, JP.t1 + .14, jt)), vE = 2 * JP.H / JP.fly; const jy = jt < -JP.fly ? hermite(-.035, -.05, JP.y1, vE, JP.t0 * -1 - JP.fly, cl((jt - JP.t0) / (-JP.fly - JP.t0))) : jt > JP.fly ? hermite(JP.y1, -vE, -.015, .12, JP.t1 - JP.fly, cl((jt - JP.fly) / (JP.t1 - JP.fly))) : jumpY(jt);
      y = mix(y, jy, wj); pitch = mix(pitch, key(JPITCH, jt), wj); pel = mix(pel, key(JPEL, jt), wj); const nn = key(JNECK, jt); n1 = mix(n1, nn, wj); hp = mix(hp, -nn * .45 - .02, wj); roll *= 1 - wj; }
    h.dbg = { y, pitch };

    // Hufe: am Boden bleiben sie stehen, in der Luft folgen sie einem Bogen zum nächsten Auftritt
    const Rw = [J.root[0] + dx, J.root[1] + y], toW = (p, a = pitch) => { const d = rotv(sub(p, J.root), a); return [Rw[0] + d[0], Rw[1] + d[1]]; }, pw = toW(J.pelvis), out = h.out || (h.out = [{}, {}, {}, {}]); let swing = h.ft.filter(f => !f.on).length; h.err.slide = h.err.miss = 0;
    const heel = (th, r = K.huf?.[3] || .062) => [r - r * C(th) - .080 * S(th), -r * S(th) + .080 * C(th) - .080]; // Abrollen über die Zehe
    for (let i = 0; i < 4; i++) {
      const f = h.ft[i], fore = i < 2, L = fore ? h.F : h.H, sg = i % 2 ? -1 : 1, x0 = L.co[0], cx = (fore ? -.035 : .045) * (1 - .8 * wt * mv), zo = fore ? 0 : sg * mv * (wt * .085 + wc * .07 + wg * .12 + ww * .015 + wp * .06) * (1 + K.foal * .35), S2 = stride * P.b / 2; let p = ((ph - P.td[i]) % 1 + 1) % 1;
      const stand = gz > .5 && fore ? (i ? -.13 : .17) * (1 - h.gz.pitch * 3.4) : opt.square ? 0 : f.st, vxl = (-vm - w * sg * K.zl) * dt; if (f.on) { f.x += vxl; f.z += (w * (x0 + f.x) - vq) * dt; }
      const airborne = rr > .05 && fore, S2l = cx + S2, forced = jt !== null && jt >= JP.off[i] && jt < JP.land[i];
      let X, Y, th = 0, tp = 0, kap = 0;
      if (forced) {
        const tl = fore ? 9 : JP.plant[i - 2], te = fore ? 9 : JP.push[i - 2], stance = jt >= tl && jt < te, seg = fore ? 1 : jt < tl ? 1 : stance ? 2 : 3;
        if (f.js !== seg) { f.js = seg; f.jt = jt; f.jx = f.wx ?? x0 + f.x; f.jy = f.wy ?? L.co[1]; f.jth = f.th || 0; f.jtp = f.tp || 0; if (stance) f.x = .44; }
        const s = jt - f.jt, tL = JP.land[i];
        if (stance) { f.on = true; const u = (jt - tl) / (te - tl), o = ss(.45, 1, u); th = -.95 * o; tp = .30 * S(Math.PI * cl(u * 1.2)) - .55 * o; const q = heel(th); X = x0 + f.x + q[0]; Y = L.co[1] + q[1]; f.wy = Y; }
        else if (!fore && jt < tl) { f.on = false; const u = cl(s / Math.max(.05, tl - f.jt)), k = S(Math.PI * u); X = hermite(f.jx, -vm * .5 * (tl - f.jt), x0 + .44, -vm * .5 * (tl - f.jt), 1, u); Y = mix(f.jy, L.co[1], ss(0, .6, u)) + .13 * k; th = mix(f.jth, 0, u) - .8 * k; tp = mix(f.jtp, .05, u) - .6 * k; }
        else { f.on = false; const k = airKey(fore ? JF : JH, jt), pr = rotv([x0 + k[0] - J.root[0], L.co[1] + k[1] - J.root[1]], pitch * .9), a = ss(0, .20, s), z = ss(tL - .17, tL, jt), gx = f.jx - vm * s * Math.exp(-s * 7), gy = f.jy + .10 * S(Math.PI * cl(s / .2));
          X = mix(gx, Rw[0] + pr[0], a); Y = mix(gy, Rw[1] + pr[1] - (fore ? 0 : (opt.drop || 0) * ss(-.14, .08, jt) * (1 - ss(.20, .40, jt))), a); th = mix(f.jth, k[4], a); tp = mix(f.jtp, k[3], a); kap = k[2] * a; X = mix(X, x0 + S2l, z); Y = mix(Y, L.co[1], z); Y = Math.max(Y, L.co[1]); th *= 1 - z; tp = mix(tp, .05, z); kap *= 1 - z; }
        f.th = th; f.tp = tp; f.hx = 0; f.y = Y - L.co[1]; f.z *= 1 - Math.min(1, dt * 8); f.jump = true; if (!stance) f.x = X - x0;
      } else if (airborne) { f.on = false; f.reared = true; const a = rr, q = rotv([x0 + .16 - J.root[0], L.co[1] + .50 + sg * .03 - J.root[1]], pitch), kx = Rw[0] + q[0], ky = Rw[1] + q[1]; X = mix(x0 + f.st, kx, a); Y = mix(L.co[1], ky, ss(0, .7, a)); th = -1.3 * a + pitch * a; tp = -1.1 * a + pitch * a; kap = 1.75 * a; f.x = f.st; f.fx = f.st; f.u = .9; }
      if (f.jump && !forced) { f.jump = false; f.js = 0; f.on = true; f.step = false; f.x = S2l; f.y = 0; f.th = f.tp = 0; }
      if (f.reared && !airborne) { f.reared = false; f.on = true; f.x = f.st; }
      if (!forced && !airborne) {
        const grab = () => { f.on = false; f.u = 0; f.fx = f.x; f.fz = f.z; f.lth = f.th; f.ltp = f.tp; f.y0 = f.ly || 0; f.ex = f.x + (f.hx || 0); f.ey = L.co[1] + f.y0; };
        const weit = Math.abs(f.x - cx) > Math.abs(S2) + .17 || Math.abs(f.z) > .26; // Beim Wechsel der Gangart kann ein Huf sein Abheben verpassen, dann hebt er jetzt ab
        if (moving) { if (f.on && (p >= P.b && p < .97 || weit)) { grab(); f.step = false; } else if (f.step) { f.fx = f.x - (f.hx = 0); f.fz = f.z; f.lth = f.th; f.ltp = f.tp; f.y0 = f.ly || 0; f.u = 0; f.step = false; } }
        else if (f.on && swing === 0 && !rr && (Math.abs(f.x - stand) > (opt.square ? .03 : .085) || Math.abs(f.z) > .04)) { grab(); f.step = true; swing++; } else if (!f.on && !f.step) { grab(); f.hx = 0; f.step = true; }
        if (f.on) { const u = !moving ? .4 : p > .9 ? 0 : p / P.b, ld = moving ? S(Math.PI * cl(u)) * mv : 0, off = moving ? ss(cl(.64 + P.b * .33), 1, u) * mv : 0, rest = !moving && i > 1 && rx > .35 ? ss(.35, .7, rx) * (S(t * .06 + 2) > 0 === (i === 2) ? 1 : 0) : 0; f.rs = (f.rs || 0) + (rest - (f.rs || 0)) * Math.min(1, dt * 1.6);
          th = -.62 * off - .52 * f.rs; tp = P.sink * ld - .46 * off * 1 - .30 * f.rs; const q = heel(th); X = x0 + f.x + q[0] + f.rs * .05; Y = L.co[1] + q[1]; f.th = th; f.tp = tp; f.y = q[1]; f.hx = q[0]; }
        else { const dur = (1 - P.b) * P.T, want = p >= P.b ? (p - P.b) / (1 - P.b) : 1; f.u = f.step ? Math.min(1, f.u + dt / .42) : Math.min(Math.max(want, f.u), f.u + dt / dur * (want - f.u > .12 ? 1.9 : 1.25)); const u = f.u, late = p < P.b ? vm * P.T * p : 0;
          const tx = f.step ? stand : cx + S2 - late, tz = f.step ? 0 : (vq - w * x0) * P.T * P.b / 2; f.tz = tz; const m = f.step ? 0 : -vm * dur * .5, e0 = hermite(f.fx + (f.hx || 0), m, tx, m, 1, u), gr = (1.7 * spd + 3) * dt, e = dt && f.ex !== undefined && !f.step ? cl(e0, f.ex - gr, f.ex + gr) : e0, lift = f.step ? .055 : (fore ? P.l0 : P.l1) * boost * cl(.45 + spd * .55), bell = Math.pow(S(Math.PI * Math.pow(u, fore ? .82 : .78)), 1.25);
          if (u >= 1) { f.on = true; f.step = false; }
          X = x0 + e; f.z = mix(f.fz, tz, ss(0, 1, u)) + (fore && gT ? sg * gT * .15 * S(Math.PI * u) ** 2 * mv : 0); const y0 = (f.y0 || 0) * (1 - ss(0, .45, u)); f.ex = e; Y = L.co[1] + y0 + lift * bell; if (dt && f.ey !== undefined) Y = cl(Y, f.ey - 3.4 * dt, f.ey + 3.4 * dt); f.ey = Y; // Beim Wechsel der Gangart ändert sich das Ziel mitten im Flug, der Huf folgt dann zügig statt zu springen
          const k = f.step || !moving ? .45 : 1; f.x = e; if (f.on) { Y = L.co[1]; }
          f.y = f.on ? 0 : f.y; th = key([[0, f.lth || 0], [.28, -1.15 * k], [.62, -.55 * k], [.86, .05], [1, 0]], u); tp = key([[0, f.ltp || 0], [.26, -.95 * k], [.60, -.45 * k], [.86, .10], [1, .04]], u); f.th = th; f.tp = tp; kap = fore ? (f.step ? .5 : P.kn * Math.min(1.35, boost) * cl(.4 + spd * .6)) * Math.pow(S(Math.PI * cl(u * 1.12)), 1.1) : 0; }
      }
      if (hb[i] > 0) { const k = ss(0, 1, hb[i]); X = mix(X, x0 + (fore ? -.05 : -.34), k); Y = mix(Y, L.co[1] + (fore ? .46 : .38), k); kap = mix(kap, fore ? 1.95 : 0, k); tp = mix(tp, fore ? -1.0 : -.9, k); th = mix(th, fore ? -2.0 : -1.75, k); } // Huf geben: Die Sohle zeigt nach hinten oben
      const pr = fore ? pitch : pitch + pel, a0 = fore ? toW(J.F[0]) : (() => { const d = rotv(sub(J.H[0], J.pelvis), pr); return [pw[0] + d[0], pw[1] + d[1]]; })(), o = out[i]; fore ? solveFore(h, L, a0, [X, Y], th, tp, kap, o) : solveHind(h, L, a0, [X, Y], th, tp, o);
      h.err.slide = Math.max(h.err.slide, o.sl); h.err.miss = Math.max(h.err.miss, f.on ? o.miss : 0); f.wx = X; f.wy = Y; f.ly = Y - L.co[1];
      const B = fore ? 6 + i * 5 : 16 + (i - 2) * 5, r = o.r, q = b[B], s = rotv([o.sx, o.sy], -pr); q.position.set(q.userData.r.x + s[0], q.userData.r.y + s[1], q.userData.r.z); q.rotation.set(-(f.z + zo) / a0[1] - roll, 0, r[0] - pr); for (let k = 1; k < 5; k++) b[B + k].rotation.set(0, 0, r[k] - r[k - 1]);
    }

    /* Ruhen: Das Pferd liegt auf der Brust, die Vorderbeine untergeschlagen, die Hinterbeine zur Seite gelegt. Die Höhe über dem Boden setzt der Aufrufer mit tiefster() */
    if (opt.ruht) for (let i = 0; i < 4; i++) { const B = i < 2 ? 6 + i * 5 : 16 + (i - 2) * 5, L = LIEG[i], q = b[B]; q.position.copy(q.userData.r); q.rotation.set(L[5] - .10, 0, L[0]); for (let k = 1; k < 5; k++) b[B + k].rotation.set(0, 0, L[k] - L[k - 1]); }
    // Rumpf, Hals, Kopf, Ohren, Schweif
    b[0].position.set(Rw[0], Rw[1], 0); b[0].rotation.set(opt.ruht ? .10 : roll, 0, pitch); b[1].rotation.set((h.ft[2].rs || 0) * .035 - (h.ft[3].rs || 0) * .035, -h.bieg * mv, pel);
    const bend = cl(w * .22 + (opt.bend || 0), -.42, .42) * mv; h.yaw += (bend - h.yaw) * Math.min(1, dt * 2.5); const q = h.gz.n; b[2].rotation.set(0, glance * .10 + h.yaw * .6, n1 * .55 + q[0] * gz); b[31].rotation.set(0, glance * .10 + h.yaw * .5, n1 * .45 + q[1] * gz); b[3].rotation.set(0, glance * .10 + h.yaw * .4, n2 + q[2] * gz); b[4].rotation.set(0, glance * .10, n3 + q[3] * gz); b[5].rotation.set(0, glance * .14 + h.yaw * .3 + S(t * .4) * .10 * gz, hp); if (opt.neben) { b[2].rotation.y += opt.neben * .55; b[31].rotation.y += opt.neben * .45; b[5].rotation.y -= opt.neben * .55; }
    const flick = (a, o) => Math.pow(Math.max(0, S(t * a + o)), 24); b[29].rotation.set(0, -.25 * flick(.9, 1), .10 * S(t * .5) + .35 * flick(1.1, 4) - .28 * mv * (wg + wc * .3)); b[30].rotation.set(0, .25 * flick(.8, 3), .10 * S(t * .43 + 2) + .35 * flick(.7, 0) - .28 * mv * (wg + wc * .3));
    if (h.miAn) { const e = -.75 * Math.max(0, -mi.ohr) + .22 * Math.max(0, mi.ohr); for (const [B, s] of [[29, 1], [30, -1]]) { b[B].rotation.z = b[B].rotation.z * (1 - Math.min(1, Math.abs(mi.ohr) + mi.seit)) + e - .35 * mi.seit; b[B].rotation.x = s * .62 * mi.seit; b[B].rotation.y += s * -.55 * mi.seit; } h.lippe.value.z = mi.lippe * (.85 + .15 * S(t * 9)); h.schlag = mi.schweif; } else { b[29].rotation.x = b[30].rotation.x = 0; h.lippe.value.z = 0; h.schlag = 0; }
    h.U.uBlink.value = Math.max(h.miAn ? mi.lid * .62 : 0, flick(.77, 2) > .86 || flick(1.31, 5) > .92 ? 1 : 0);
    const T = h.tail, run = mv * (gQ * (.95 - .5 * ww) + wt * .22 + wo * .25 + wc * .55 + wp * .75 + wg * .95) + (jt !== null ? .25 : 0) + rr * .1, sway = (h.schlag || 0) * .75 * S(t * 7.5) + S(t * 1.7) * (.05 + .20 * Math.max(0, S(t * .41)) ** 2) + roll * 4, st = 42, dm = 6.5; for (let k = 0, n = Math.max(1, Math.ceil(dt / .017)), d = dt / n; k < n; k++) { T.vz += ((-run - T.z) * st - T.vz * dm - (y - (h.y0 ?? y)) / Math.max(dt, .008) * 3.2 * 0) * d; T.z += T.vz * d; T.vx += ((sway - T.x) * st * .6 - T.vx * dm) * d; T.x += T.vx * d; }
    const lagY = dt ? cl(((h.y0 ?? y) - y) / dt, -3, 3) : 0; h.lag = (h.lag || 0) + (lagY - (h.lag || 0)) * Math.min(1, dt * 9); h.y0 = y; b[26].rotation.set(T.x, 0, T.z - pitch * .5 - h.lag * .05 - .75 * (opt.tief || 0)); b[27].rotation.set(T.x * .7 + S(t * 1.7 - .8) * .04, 0, T.z * .15 + run * .28 - h.lag * .06); b[28].rotation.set(T.x * .5 + S(t * 1.7 - 1.5) * .05, 0, run * .35 - h.lag * .07);
    // Mähne: Luftwiderstand wächst mit dem Quadrat des Tempos, dazu schwingt das Haar gedämpft nach
    const M = h.mane || (h.mane = { x: 0, vx: 0, y: 0, vy: 0 }), wd = Math.min(1.35, (v / 9) ** 2 * 1.1), ax = dt ? cl((v - (h.vp ?? v)) / dt, -8, 8) : 0; h.vp = v; for (let k = 0, n = Math.max(1, Math.ceil(dt / .017)), d = dt / n; k < n; k++) { M.vx += ((wd + ax * .035 - M.x) * 70 - M.vx * 7) * d; M.x += M.vx * d; M.vy += ((h.lag * .16 - M.y) * 90 - M.vy * 8) * d; M.y += M.vy * d; }
    h.flow.value.set(M.x + S(t * 1.1) * .012, cl(M.y, -.5, .7), .012 + Math.min(1, wd) * .13 + mv * .02, h.curl ? 13 : 4);
  }
  /* Tiefster Punkt der Haut in Weltkoordinaten: [insgesamt, Rumpf, Kopf], ohne Mähne und Schweifhaar. Damit liegt ein Pferd wirklich auf dem Boden und nicht darin. */
  const vT = new THREE.Vector3(); function tiefster(h) { const m = h.mesh, g = m.geometry, A = g.attributes.aP, SI = g.attributes.skinIndex; if (!h.probe) { h.probe = []; const n = g.attributes.position.count; for (let i = 0; i < n; i++) if (!(A.getX(i) > .5 && A.getX(i) < 1.5) && i * 7 % 23 < 2) { const b = SI.getX(i); h.probe.push([i, b < 2 ? 1 : b === 5 || b > 28 && b < 31 ? 2 : 0]); } } h.obj.updateMatrixWorld(true); m.skeleton.update(); const y = [99, 99, 99]; for (const [i, t] of h.probe) { m.getVertexPosition(i, vT); vT.applyMatrix4(m.matrixWorld); if (vT.y < y[0]) y[0] = vT.y; if (t && vT.y < y[t]) y[t] = vT.y; } return y; }
  const setGait = (h, n) => { h.gait = n; for (const k of GN) h.g[k] = k === n ? 1 : 0; h.mv = GAIT[n] ? 1 : 0; };
  return Object.assign(O, { create, animate, tiefster, prepare, has, setGait, shadow, course, JP, build: local.build, GAIT });
})();
if (typeof module !== 'undefined') module.exports = { horseBuilder, Horse3D };
