/* Pferdemodell: Körperformen (glatt verschmolzene Kapseln) werden zu einem Netz, das an einem
   Skelett hängt. Die Beine werden vom Huf her gelöst (inverse Kinematik): Ein aufgesetzter Huf
   bleibt am Boden stehen, der Körper bewegt sich darüber hinweg.
   Koordinaten: x nach vorn, y nach oben, z zur rechten Seite des Pferdes. */

// Eigenständige Funktion ohne THREE, damit sie auch in einem Worker laufen kann.
function horseBuilder() {
  const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // Knochen: 0 Rumpf, 1 Becken, 2-4 und 31 Hals, 5 Kopf, 6-10 vorn rechts, 11-15 vorn links, 16-20 hinten rechts, 21-25 hinten links, 26-28 Schweif, 29/30 Ohren
  const F = i => 100 + i, H_ = i => 200 + i, boneId = (c, z) => c < 100 ? c : c < 200 ? (z >= 0 ? 6 : 11) + c - 100 : (z >= 0 ? 16 : 21) + c - 200;

  // s: {bulk, legs, arch, dish, mane, feather, curl, stand} je 0..1, foal 0..1
  function shapeOf(s) {
    const f = s.foal, bk = s.bulk, L = mix(mix(.92, 1.11, s.legs) - bk * .055, 1.17, f), len = mix(mix(.975, 1.06, bk), .76, f);
    const o = (L - 1) * .9, br = mix(mix(.89, 1.18, bk), .73, f), wd = mix(mix(.85, 1.22, bk), .80, f), lt = mix(mix(.80, 1.56, bk), .82, f), nt = mix(mix(.80, 1.46, bk), .70, f);
    const X = x => x * len, G = y => y * L, P = [], cy = 1.215 + o;
    const add = (bone, a, b, ra, rb, zs, k) => P.push({ bone, a, b, ra, rb, zs, k });
    const Y = y => cy + (y - 1.215) * br; // Rumpfhöhe, skaliert um die Körpermitte
    // Rumpf: Brustkorb, Bauch, Lende, Widerrist
    add(0, [X(.36), Y(1.215), 0], [X(.06), Y(1.206), 0], .330 * br, .322 * br, .80 * wd, .06);
    add(0, [X(.06), Y(1.206), 0], [X(-.28), Y(1.252), 0], .318 * br, .276 * br, .99 * wd, .06);
    add(0, [X(-.26), Y(1.275), 0], [X(-.44), Y(1.300), 0], .255 * br, .235 * br, .93 * wd, .06);
    add(0, [X(.38), Y(1.500), 0], [X(.10), Y(1.465), 0], .090 * br, .058 * br, .66, .14);
    add(0, [X(.535), Y(1.27), 0], [X(.575), Y(1.11), 0], .175 * br, .142 * br, .98 * wd, .10);
    add(0, [X(.585), Y(1.09), .085 * wd], [X(.44), Y(1.0), .085 * wd], .090 * br, .092 * br, .95, .05);
    add(F(0), [X(.375), Y(1.345), .150 * wd], [X(.415), Y(1.06), .150 * wd], .066 * br, .052 * br, .62, .022); // Trizeps
    add(0, [X(.545), Y(1.165), .112 * wd], [X(.575), Y(1.085), .112 * wd], .078 * br, .070 * br, .80, .018); // Buggelenk
    // Becken und Kruppe
    add(1, [X(-.44), Y(1.318), 0], [X(-.605), Y(1.305), 0], .228 * br, .214 * br, 1.0 * wd, .06);
    add(1, [X(-.46), Y(1.375), .085 * wd], [X(-.685), Y(1.250), .10 * wd], .152 * br, .148 * br, .95 * wd, .05);
    const dock = [X(-.66) - .165 * br, Y(1.405)];
    add(1, [X(-.62), Y(1.420), 0], [dock[0] + .01, dock[1], 0], .095, .044, .9, .08);
    /* Hals: Die Wirbelsäule tritt tief in der Brust aus und schwingt S-förmig nach oben. Vor dem Widerrist liegt
       die Oberlinie leicht hohl, zum Genick hin wölbt sie sich. Am Ansatz ist der Hals tief, an der Kehle schmal. */
    const nl = mix(.90, .67, f) * mix(1.03, .93, bk), na = mix(.80, .99, s.arch) + f * .10;
    const N0 = [X(.46), Y(1.27)], P0 = [N0[0] + Math.cos(na) * nl, N0[1] + Math.sin(na) * nl], dir = [Math.cos(na), Math.sin(na)], up = [-dir[1], dir[0]], hump = .022 + s.arch * .050 + bk * .008 - f * .015, swan = .030 + s.arch * .012;
    const at = (t, q, z = 0) => { const c = q + Math.sin(cl(t) * Math.PI) * hump - Math.sin(cl(t) * 2 * Math.PI) * swan; return [N0[0] + dir[0] * nl * t + up[0] * c, N0[1] + dir[1] * nl * t + up[1] * c, z]; };
    const NR = [[0, .285 * br], [.20, .232 * mix(br, nt, .5)], [.40, .190 * nt], [.60, .160 * nt], [.80, .134 * nt], [.99, .110 * nt]];
    for (let i = 0; i < 5; i++) add(i < 2 ? 2 : i < 3 ? 3 : 4, at(NR[i][0], i ? 0 : -.01), at(NR[i + 1][0], i > 3 ? -.012 : 0), NR[i][1], NR[i + 1][1], mix(.50, .60, i / 4), i ? .05 : .10);
    add(3, at(.24, .150 * nt), at(.72, .088 * nt), .058 * nt, .050 * nt, .70, .08); // Kammlinie
    add(4, at(.70, .090 * nt), at(.98, .040), .050 * nt, .046 * nt, .70, .07);
    add(3, at(.88, -.070 * nt, .030), at(.16, -.150 * nt, .082 * nt), .044 * nt, .068 * nt, .80, .022); // Kopf-Arm-Muskel über der Drosselrinne
    // Kopf
    const hs = mix(mix(.95, 1.07, bk), .84, f), ha = -mix(.90, 1.10, s.arch), hd = [Math.cos(ha), Math.sin(ha)], hf = [-hd[1], hd[0]];
    const H = (t, q, z = 0) => [P0[0] + (hd[0] * t + hf[0] * q) * hs, P0[1] + (hd[1] * t + hf[1] * q) * hs, z * hs];
    const dsh = mix(.010, -.024, s.dish), hh = q => q * hs;
    add(5, H(.015, .0), H(.17, .018), hh(.092), hh(.092), .78, .05);
    add(5, H(.145, -.066), H(.250, -.050), hh(.104), hh(.080), .60, .014); // Ganasche
    add(5, H(.17, .024), H(.36, .006 + dsh), hh(.076), hh(.056), .74, .04);
    add(5, H(.36, .006 + dsh), H(.535, .008), hh(.056), hh(.049), .78, .035);
    add(5, H(.535, .006), H(.590, -.012), hh(.054), hh(.047), .92, .03);
    add(5, H(.30, -.052), H(.52, -.052), hh(.048), hh(.034), .66, .035);
    add(5, H(.545, -.050), H(.575, -.052), hh(.034), hh(.030), .9, .02);
    add(5, H(.160, .054, .054), H(.225, .047, .052), hh(.032), hh(.025), .8, .022); // Augenbogen
    add(5, H(.27, -.006, .044), H(.44, -.012, .034), hh(.022), hh(.013), .8, .016); // Jochbeinleiste
    // Vorderbein
    const zl = mix(.150, .195, bk) * mix(1, .72, f) , g = (x, y) => [X(.47) + (x - .47) * mix(1, .85, f), G(y), zl];
    add(F(0), [X(.36), Y(1.43), .115 * wd], [X(.58), Y(1.17), .135 * wd], .105 * br, .118 * br, .58, .035);
    add(F(0), [X(.39), Y(1.20), .150 * wd], [g(.430, 0)[0], G(.97), zl], .136 * br, .096 * mix(lt, br, .5), .58, .040);
    add(F(1), g(.436, .955), g(.462, .74), .090 * lt, .070 * lt, .80, .05);
    add(F(1), g(.462, .74), g(.470, .55), .070 * lt, .048 * lt, .84, .03);
    add(F(1), g(.476, .535), g(.478, .495), .053 * lt, .055 * lt, .94, .02);
    add(F(2), g(.478, .495), g(.474, .445), .055 * lt, .046 * lt, .92, .02);
    add(F(2), g(.470, .45), g(.462, .215), .036 * lt, .034 * lt, .84, .02);
    add(F(2), g(.444, .44), g(.435, .215), .021 * lt, .023 * lt, .80, .025);
    add(F(3), g(.454, .200), g(.452, .180), .046 * lt, .046 * lt, .92, .025);
    add(F(3), g(.456, .175), g(.500, .098), .040 * lt, .041 * lt, .98, .02);
    add(F(4), [g(.510, 0)[0], .080, zl], [g(.510, 0)[0] + .020, .0, zl], .051 * lt, .077 * lt, 1, .010);
    // Hinterbein
    const h = (x, y) => [X(-.60) + (x + .60) * mix(1, .85, f), G(y), zl];
    add(H_(0), [X(-.55), Y(1.27), .115 * wd], [h(-.445, 0)[0], G(1.0), zl * 1.02], .205 * br, .130 * br, .64, .030);
    add(H_(0), [X(-.705), Y(1.23), .100 * wd], [h(-.645, 0)[0], G(.92), zl], .132 * br, .092 * br, .86, .022);
    add(H_(1), h(-.445, .955), h(-.62, .70), .116 * mix(lt, br, .4), .062 * lt, .74, .035);
    add(H_(1), h(-.60, .84), h(-.738, .665), .032 * lt, .026 * lt, .7, .04);
    add(H_(2), h(-.704, .655), h(-.697, .565), .053 * lt, .052 * lt, .80, .025);
    add(H_(2), h(-.738, .655), h(-.728, .60), .031 * lt, .028 * lt, .75, .02);
    add(H_(2), h(-.697, .555), h(-.676, .215), .042 * lt, .037 * lt, .82, .02);
    add(H_(2), h(-.726, .55), h(-.700, .215), .022 * lt, .023 * lt, .78, .025);
    add(H_(3), h(-.672, .200), h(-.668, .180), .049 * lt, .049 * lt, .92, .025);
    add(H_(3), h(-.664, .175), h(-.622, .098), .042 * lt, .042 * lt, .98, .02);
    add(H_(4), [h(-.612, 0)[0], .080, zl], [h(-.612, 0)[0] + .020, .0, zl], .051 * lt, .075 * lt, 1, .010);
    const p2 = a => [a[0], a[1]], J = {
      root: [0, cy], pelvis: [X(-.40), Y(1.33)], neck: [p2(at(0, 0)), p2(at(.24, 0)), p2(at(.49, 0)), p2(at(.75, 0))], head: p2(H(.01, -.01)), dock,
      F: [[X(.41), Y(1.45)], [g(.403, 0)[0], G(.935)], p2(g(.475, .49)), p2(g(.454, .19)), [g(.510, 0)[0], .080]],
      H: [[X(-.54), Y(1.28)], p2(h(-.425, .97)), p2(h(-.706, .605)), p2(h(-.668, .19)), [h(-.612, 0)[0], .080]]
    };
    let top = cy + .37 * br;
    return { P, J, hd, hf, hs, P0, N0, zl, L, elbow: G(.90), top, lt, nt, br, wd, muz: p2(H(.60, -.045)), bit: p2(H(.50, -.045)), seat: [X(.06), Y(1.49)], half: .31 * br * .88 * wd, foal: f, na, nl, at, H, G, X, Y };
  }

  function build(s, c = .025) {
    const K = shapeOf(s), P = K.P, n = P.length, Q = new Float64Array(n * 12); // schnelle, flache Ablage
    P.forEach((p, i) => { const zi = 1 / p.zs, b = [p.b[0] - p.a[0], p.b[1] - p.a[1], (p.b[2] - p.a[2]) * zi]; Q.set([p.a[0], p.a[1], p.a[2], b[0], b[1], b[2], 1 / (b[0] ** 2 + b[1] ** 2 + b[2] ** 2 + 1e-9), p.ra, p.rb - p.ra, zi, p.k * 1.6, 0], i * 12); });
    const pd = (j, x, y, z) => { const px = x - Q[j], py = y - Q[j + 1], pz = (z - Q[j + 2]) * Q[j + 9]; let t = (px * Q[j + 3] + py * Q[j + 4] + pz * Q[j + 5]) * Q[j + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - Q[j + 3] * t, dy = py - Q[j + 4] * t, dz = pz - Q[j + 5] * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - Q[j + 7] - Q[j + 8] * t; };
    const field = (x, y, z) => { if (z < 0) z = -z; let d = 1e3; for (let j = 0; j < n * 12; j += 12) { const e = pd(j, x, y, z), k = Q[j + 10], h = k - Math.abs(d - e); if (e < d) d = e; if (h > 0) d -= h * h / (4 * k); } return y < .001 && d < .001 - y ? .001 - y : d; };
    { // Rumpfbreite als Raster und Umfang des Halsansatzes: Danach liegen Sattel und Geschirr genau auf der Haut
      const wz = (x, y) => { let a = 0, b = .6; if (field(x, y, 0) > 0) return 0; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; field(x, y, m) < 0 ? a = m : b = m; } return a; }, S = K.skin = { x: K.X(-.62), dx: .05, nx: 27, y: K.Y(.80), dy: .035, ny: 24, z: [] }; for (let j = 0; j < S.ny; j++) for (let i = 0; i < S.nx; i++) S.z.push(+wz(S.x + i * S.dx, S.y + j * S.dy).toFixed(4));
      const c = K.at(.20, 0), a = .50, ux = -Math.sin(a), uy = Math.cos(a), go = q => { let d = .05; while (d < .6 && field(c[0] + ux * d * q, c[1] + uy * d * q, 0) < 0) d += .006; return d; }, hi = go(1), lo = go(-1); let w = 0; for (let k = -4; k <= 4; k++) { const d = (hi - lo) / 2 + k * (hi + lo) / 10; w = Math.max(w, wz(c[0] + ux * d, c[1] + uy * d)); } K.kumt = { x: c[0] + ux * (hi - lo) / 2, y: c[1] + uy * (hi - lo) / 2, a, r: (hi + lo) / 2, w }; }
    let x0 = 9, x1 = -9, y1 = 0, z1 = 0;
    for (const p of P) for (const [q, r] of [[p.a, p.ra], [p.b, p.rb]]) { x0 = Math.min(x0, q[0] - r); x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r); z1 = Math.max(z1, q[2] + r * p.zs); }
    x0 -= .08; x1 += .08; y1 += .08; z1 += .08; const y0 = -.05, nx = Math.ceil((x1 - x0) / c), ny = Math.ceil((y1 - y0) / c), hz = Math.ceil(z1 / c), nz = hz * 2 + 1, Fd = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k), B = 4, lim = c * B * .87 * 1.9;
    for (let k = 0; k <= hz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const d = field(x0 + (i + 1.5) * c, y0 + (j + 1.5) * c, (k + 1.5) * c), far = Math.abs(d) > lim;
      for (let kk = k; kk < Math.min(k + B, hz + 1); kk++) for (let jj = j; jj < Math.min(j + B, ny); jj++) for (let ii = i; ii < Math.min(i + B, nx); ii++) { const v = far ? d : field(x0 + ii * c, y0 + jj * c, kk * c); Fd[I(ii, jj, hz + kk)] = v; Fd[I(ii, jj, hz - kk)] = v; }
    }
    const pos = [], nor = [], aC = [], aP = [], aR = [], si = [], sw = [], idx = [], vmap = new Int32Array(Fd.length).fill(-1), W = new Float64Array(32), nc = Math.cos(K.na), ns = Math.sin(K.na), sst = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const near = (x, y, z) => { // Hautgewichte aus der Nähe zu den Körperteilen
      W.fill(0); const az = Math.abs(z), leg = cl(az / .07) ** 1.5;
      for (let i = 0; i < n; i++) { const code = P[i].bone, b = boneId(code, z); let v = Math.exp(-Math.max(-.05, pd(i * 12, x, y, az)) / .034); if (code >= 100 && code % 100 === 0) v *= leg; if (v > W[b]) W[b] = v; }
      const N = W[2] + W[3] + W[4]; if (N > 1e-6) { // Der Hals biegt sich gleichmäßig über vier Gelenke, der Widerrist bleibt am Rumpf
        const g = W[0] + N, dx = x - K.N0[0], dy = y - K.N0[1], t0 = (dx * nc + dy * ns) / K.nl, t = t0 - .44 * (dy * nc - dx * ns) * cl(1.1 - t0), a = sst(.05, .36, t), b = sst(.22, .54, t), c = sst(.44, .74, t), d = sst(.68, .94, t); W[0] = g * (1 - a); W[2] = g * (a - b); W[31] = g * (b - c); W[3] = g * (c - d); W[4] = g * d; }
      const e = []; for (let q = 0; q < 4; q++) { let m = 0; for (let b = 1; b < 32; b++) if (W[b] > W[m]) m = b; e.push([m, W[m]]); W[m] = 0; } const t = e.reduce((a, q) => a + q[1], 0) || 1; return [e.map(q => q[0]), e.map(q => q[1] / t)];
    };
    const coat = (x, y, hw) => { const dx = x - K.P0[0], dy = y - K.P0[1]; return [x > K.N0[0] + .16 && y > K.elbow * 1.13 ? 2 : y / K.elbow, (dx * K.hd[0] + dy * K.hd[1]) / (.62 * K.hs), (dx * K.hf[0] + dy * K.hf[1]) / K.hs, hw]; };
    let root = [0, 0, 0, -1];
    const push = (p, m, part, line, skin, cc, ao = 1) => { pos.push(p[0], p[1], p[2]); nor.push(m[0], m[1], m[2]); aP.push(part, line, ao); si.push(...skin[0]); sw.push(...skin[1]); aC.push(...cc); aR.push(...root); return pos.length / 3 - 1; };
    const ea = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3], eb = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7], g8 = new Float64Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0; for (let q = 0; q < 8; q++) { const v = Fd[I(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; g8[q] = v; if (v < 0) m |= 1 << q; } if (m === 0 || m === 255) continue;
      let sx = 0, sy = 0, sz = 0, cnt = 0; for (let e = 0; e < 12; e++) { const a = ea[e], b = eb[e]; if ((g8[a] < 0) === (g8[b] < 0)) continue; const t = g8[a] / (g8[a] - g8[b]); sx += mix(a & 1, b & 1, t); sy += mix(a >> 1 & 1, b >> 1 & 1, t); sz += mix(a >> 2, b >> 2, t); cnt++; }
      let x = x0 + (i + sx / cnt) * c, y = y0 + (j + sy / cnt) * c, z = (k - hz + sz / cnt) * c; const e = .010;
      const a = field(x + e, y - e, z - e), b = field(x - e, y - e, z + e), d = field(x - e, y + e, z - e), f = field(x + e, y + e, z + e); let gx = a - b - d + f, gy = -a - b + d + f, gz = -a + b - d + f; const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
      if (y > .004) { const q = cl(field(x, y, z), -.4 * c, .4 * c); x -= gx * q; y -= gy * q; z -= gz * q; } // Punkt genau auf die Oberfläche ziehen
      const ao = cl(.5 * cl(field(x + gx * .05, y + gy * .05, z + gz * .05) / .05) + .5 * cl(field(x + gx * .16, y + gy * .16, z + gz * .16) / .16)); // Verschattung in Falten
      const skin = near(x, y, z); let hw = 0; skin[0].forEach((b, q) => { if (b === 5) hw += skin[1][q]; }); const tk = ((x - K.N0[0]) * nc + (y - K.N0[1]) * ns) / K.nl; let cr = 0; if (tk > .10 && tk < 1.02 && gy * nc - gx * ns > .1) { const zc = Math.abs(z), top = field(x - ns * .05, y + nc * .05, 0); cr = cl(1.7 - zc / .034) * cl(top / .02) * cl((tk - .14) / .07); } vmap[I(i, j, k)] = push([x, y, z], [gx, gy, gz], 0, cr, skin, coat(x, y, hw), ao);
    }
    const quad = (a, b, d, e, fl) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; fl ? idx.push(a, b, d, a, d, e) : idx.push(a, d, b, a, e, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const v = Fd[I(i, j, k)] < 0;
      if (v !== Fd[I(i + 1, j, k)] < 0) quad(vmap[I(i, j - 1, k - 1)], vmap[I(i, j, k - 1)], vmap[I(i, j, k)], vmap[I(i, j - 1, k)], v);
      if (v !== Fd[I(i, j + 1, k)] < 0) quad(vmap[I(i - 1, j, k - 1)], vmap[I(i - 1, j, k)], vmap[I(i, j, k)], vmap[I(i, j, k - 1)], v);
      if (v !== Fd[I(i, j, k + 1)] < 0) quad(vmap[I(i - 1, j - 1, k)], vmap[I(i, j - 1, k)], vmap[I(i, j, k)], vmap[I(i - 1, j, k)], v); }

    // Strähnen und Ohren: flache, spitz zulaufende Schläuche
    const V = (a, b, t) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t], norm = a => { const l = Math.hypot(...a) || 1; return a.map(q => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    function tube(path, rad, wide, flat, part, line, skinOf, cc) { const S = 6, base = [], N = path.length - 1;
      path.forEach((p, i) => { const T = norm(V(path[Math.min(i + 1, N)], path[Math.max(i - 1, 0)], -1)), w = typeof wide === 'function' ? wide(i / N) : wide, Wd = norm(V(w, T, -(w[0] * T[0] + w[1] * T[1] + w[2] * T[2]))), U = cross(T, Wd), sk = skinOf(p, i / N); if (part === 1 && root[3] >= 0) root = [root[0], root[1], root[2], i / N];
        for (let q = 0; q < S; q++) { const a = q / S * 6.2832, ca = Math.cos(a), sa = Math.sin(a); base.push(push(V(V(p, Wd, ca * rad[i]), U, sa * rad[i] * flat), norm(V(V([0, 0, 0], Wd, ca * flat), U, sa)), part, line, sk, cc ? cc(p) : [2, -1, 0, 0], .8 + .2 * i / N)); } });
      for (let i = 0; i < N; i++) for (let q = 0; q < S; q++) { const a = base[i * S + q], b = base[i * S + (q + 1) % S], d = base[(i + 1) * S + q], e = base[(i + 1) * S + (q + 1) % S]; idx.push(a, b, d, b, e, d); } }
    function ball(p, a, b, cz, part, line) { const U = 12, R = 8, b0 = pos.length / 3; for (let v = 0; v <= R; v++) for (let u = 0; u <= U; u++) { const th = v / R * Math.PI, ph = u / U * 6.2832, m = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; push([p[0] + K.hd[0] * m[0] * a + K.hf[0] * m[1] * b, p[1] + K.hd[1] * m[0] * a + K.hf[1] * m[1] * b, p[2] + m[2] * cz], m, part, line, [[5, 0, 0, 0], [1, 0, 0, 0]], [m[0], m[1], m[2] * (p[2] < 0 ? -1 : 1), 1]); }
      for (let v = 0; v < R; v++) for (let u = 0; u < U; u++) { const q = b0 + v * (U + 1) + u; idx.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); } }
    const surfZ = (x, y) => { let z = .3; while (z > 0 && field(x, y, z) > 0) z -= .002; return z; }, headSkin = () => [[5, 0, 0, 0], [1, 0, 0, 0]];
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, hs = K.hs, ears = [];
    for (const sg of [1, -1]) {
      const big = 1.10 + s.foal * .20, e = K.H(.205, .036), ez = surfZ(e[0], e[1]), er = .0315 * hs * big, eh = .0225 * hs * big; ball([e[0], e[1], sg * (ez - .0085)], er, eh, .0170, 5, 0);
      const arc = (f, n) => Array.from({ length: n }, (_, i) => f(i / (n - 1))), skn = (p, t) => coat(p[0], p[1], 1), loc = (a, b, lift) => { const x = e[0] + K.hd[0] * a + K.hf[0] * b, y = e[1] + K.hd[1] * a + K.hf[1] * b; return [x, y, sg * (Math.max(surfZ(x, y), ez - .0085 + .0170 * Math.sqrt(Math.max(0, 1 - (a / er) ** 2 - (b / eh) ** 2))) + lift)]; };
      tube(arc(t => { const a = Math.PI * (1.04 - 1.08 * t); return loc(Math.cos(a) * er * 1.06, Math.sin(a) * eh * .80 + .0010, .0010); }, 9), [.002, .0052, .0068, .0076, .0078, .0074, .0064, .0048, .002].map(q => q * hs * 1.12), [0, 0, 1], .72, 8, 0, headSkin, skn);
      tube(arc(t => { const a = Math.PI * (1 + t); return loc(Math.cos(a) * er * 1.02, Math.sin(a) * eh * .82, -.0008); }, 8), [.002, .0040, .0048, .0052, .0052, .0046, .0036, .002].map(q => q * hs * 1.12), [0, 0, 1], .7, 8, 0, headSkin, skn);
      const no = K.H(.572, .016), nq = (a, b) => { const x = no[0] + K.hd[0] * a + K.hf[0] * b, y = no[1] + K.hd[1] * a + K.hf[1] * b; return [x, y, sg * surfZ(x, y)]; }; { const p = nq(0, 0); ball([p[0], p[1], p[2] - sg * .0050], .0125 * hs, .0190 * hs, .0080, 6, 0); }
      tube(arc(t => { const a = t * 5.3 - .9, p = nq(Math.cos(a) * .0150 * hs, Math.sin(a) * .0215 * hs); p[2] += sg * .0012; return p; }, 12), [.001, .0035, .0052, .0060, .0062, .0062, .0060, .0056, .0050, .0044, .0032, .001].map(q => q * hs), [0, 0, 1], .8, 0, 0, headSkin, skn);
      const ea = K.H(-.022, .040), z = sg * .050 * hs, el = .158 * hs * mix(1, .85, s.bulk) * (1 + s.foal * .15); ears.push([ea[0], ea[1], z]);
      const pth = [0, .12, .3, .5, .72, .88, 1].map(t => [ea[0] - .008 + t * el * .20 - t * t * .012, ea[1] - .022 + t * el * 1.04, z + sg * (Math.sin(t * 2.7) * .020 + .004)]); const eb = sg > 0 ? 29 : 30;
      tube(pth, [.024, .031, .037, .036, .026, .013, .002].map(r => r * hs), [.82, 0, .57 * sg], .46, 4, .42, () => [[eb, 5, 0, 0], [1, 0, 0, 0]], () => [2, -.1, 0, 0]);
    }
    // Mähne: jede Strähne hängt an ihrem Ansatz am Mähnenkamm (aR), im Shader wirken Schwerkraft und Fahrtwind
    const crest = t => { const p = K.at(mix(1.0, .19, t), .03); let x = p[0], y = p[1], g = 0; const ux = -Math.sin(.85), uy = Math.cos(.85); while (field(x, y, 0) < -.010 && g++ < 200) { x += ux * .004; y += uy * .004; } return [x, y, 0]; };
    const mlen = mix(.11, .60, s.mane) * mix(1, .3, s.foal), curl = s.curl ? 1 : 0, nM = s.stand ? 30 : 86;
    for (let i = 0; i < nM; i++) { const t = 1 - Math.pow(1 - i / (nM - 1), 1.25), r = crest(t), l = s.stand ? .095 + .02 * Math.sin(t * 3.1) : mlen * (.72 + .36 * Math.sin(t * 2.6 + .4)) * (.62 + rnd() * .52) * (1 - .70 * cl((t - .68) / .32) ** 1.4) * mix(.55, 1, cl(t / .16)), pth = [], rad = [], w0 = (s.stand ? .032 : (.017 + s.mane * .006) * (1 + .5 * t * t)) * (1 - s.foal * .35), ph = rnd() * 6;
      if (s.stand || s.foal > .75) { root = [0, 0, 0, -1]; for (let q = 0; q <= 4; q++) { const u = q / 4; pth.push([r[0] - u * l * .55, r[1] - .02 + u * l * .85, 0]); rad.push(w0 * [1, 1.05, .95, .7, .12][q]); } tube(pth, rad, [.75, .6, 0], .5, 1, .1 + (i % 2) * .04, p => near(r[0], r[1], 0)); continue; }
      const c0 = crest(Math.max(0, t - .05)), c1 = crest(Math.min(1, t + .05)), fi = Math.atan2(c0[1] - c1[1], c0[0] - c1[0]), ux = -Math.sin(fi), uy = Math.cos(fi), wide = b => { let z = 0; while (field(r[0] - ux * b, r[1] - uy * b, z) < 0 && z < .4) z += .003; return z; }; let dp = .06; while (field(r[0] - ux * dp, r[1] - uy * dp, 0) < 0 && dp < .52) dp += .008;
      const R = dp / 2, Wm = Math.max(.03, wide(R)), ex = cl(Math.log(Math.max(.01, wide(R * .35)) / Wm) / Math.log(.5775), .35, 1.5), zat = (x, y) => { let z = 0; while (field(x, y, z) < 0 && z < .4) z += .004; return z; }; let wk = 1; for (let q = 1; q <= 7; q++) { const d = l * q / 7, a = -d * Math.sin(fi), b = d * Math.cos(fi), Ra = Math.max(R - a * .13, .05), qq = 1 - cl(b / Ra), hm = Wm * Ra / R * Math.pow(Math.max(1e-4, 1 - qq * qq), ex); wk = Math.max(wk, zat(r[0], r[1] - d) / Math.max(.02, hm)); } const Wk = Wm * Math.min(wk, 2.2), sk = near(r[0], r[1], 0), S = 4, N = 9, base = [];
      for (let q = 0; q <= N; q++) { const u = q / N, rd = w0 * [.70, 1, 1.05, 1.02, .95, .84, .70, .52, .30, .02][q]; root = [r[0], r[1], 0, u]; for (let e = 0; e < S; e++) { const a = e / S * 6.2832, ca = Math.cos(a), sa = Math.sin(a); base.push(push([ca * rd, sa * rd * .30, 0], [ca * .3, sa, 0], 1, ex, sk, [R, Wk, fi, u * l], .74 + .26 * Math.min(1, u * 2.2))); } }
      for (let q = 0; q < N; q++) for (let e = 0; e < S; e++) { const a = base[q * S + e], b = base[q * S + (e + 1) % S], d = base[(q + 1) * S + e], f = base[(q + 1) * S + (e + 1) % S]; idx.push(a, d, b, b, d, f); } }
    root = [0, 0, 0, -1];
    for (let i = 0; i < 5; i++) { const zz = (i - 2) * .018, l = mix(.10, .29, s.mane) * mix(1, .4, s.foal) * hs, pth = [], rad = []; for (let q = 0; q <= 5; q++) { const u = q / 5, h = K.H(-.045 + u * l + .02, .10 + .02 * Math.sin(u * 3)); let x = h[0], y = h[1], g = 0; while (field(x, y, zz * (1 + u)) > .014 && g++ < 60) { x -= K.hf[0] * .004; y -= K.hf[1] * .004; } if (u < .12) y -= .01; pth.push([x, y, zz * (1 + u * .9)]); rad.push([.018, .024, .025, .021, .014, .002][q]); } tube(pth, rad, [0, 0, 1], .4, 1, .09 + (i % 2) * .04, headSkin); }
    // Schweif
    const tl = mix(.66, 1.10, Math.max(s.mane, .4)) * mix(1, .42, s.foal), nT = 30, D = K.J.dock, seg = tl * .36; K.tl = tl;
    for (let i = 0; i < nT; i++) { const a = (i / (nT - 1) - .5) * 2, l = tl * (1 - Math.abs(a) * .20) * (.78 + rnd() * .28), pth = [], rad = [], ph = rnd() * 6, layer = i % 3 * .018;
      for (let q = 0; q <= 9; q++) { const u = q / 9, dn = Math.max(0, u - .07), y = D[1] + .012 + Math.sin(Math.min(1, u * 5) * 3.14) * .024 - dn * l * 1.10, z = a * (.016 + Math.sin(u * 2.6) * (.066 + s.mane * .03)); let x = D[0] + .075 - Math.sin(Math.min(1, u * 2.4) * 1.57) * (.135 + layer) - u * .02 + Math.sin(u * (curl ? 14 : 4) + ph) * (curl ? .025 : .010), g = 0; if (q > 0) while (field(x, y, z) < .034 && g++ < 60) x -= .005; pth.push([x, y, z]); rad.push((.031 + s.mane * .011) * mix(1, .6, s.foal) * .74 * [.16, .50, .86, 1.10, 1.24, 1.2, 1.02, .74, .40, .02][q]); }
      tube(pth, rad, [.35, 0, 1], .5, 1, .08 + (i * 7 % 5) * .011, p => { const v = cl((D[1] - p[1]) / seg, 0, 2.5); return v < 1 ? [[26, 27, 0, 0], [1 - v * .5 - (v > .5 ? (v - .5) : 0) * .5, v * .5 + (v > .5 ? (v - .5) : 0) * .5, 0, 0]] : v < 2 ? [[27, 28, 0, 0], [1 - (v - 1) * .8, (v - 1) * .8, 0, 0]] : [[28, 27, 0, 0], [.85 + Math.min(.15, (v - 2) * .3), .15 - Math.min(.15, (v - 2) * .3), 0, 0]]; }); }
    // Behang
    if (s.feather > .22 && s.foal < .8) for (const [li, J] of [K.J.F, K.J.H].entries()) for (const sg of [1, -1]) { const N = 10, fe = (s.feather - .1) * (1 - s.foal), lx = J[3][0]; for (let i = 0; i < N; i++) { const an = Math.PI * (.30 + 1.40 * i / (N - 1)), dx = Math.cos(an), dz = Math.sin(an), w = K.lt, top = K.G(mix(.21, .40, fe)), pth = [], rad = []; for (let q = 0; q <= 4; q++) { const u = q / 4, y = mix(top, .028 + (1 - fe) * .07, u), r = .038 * w + u * u * (.045 + .05 * fe) * w * .9; pth.push([lx + dx * r + u * .035, y, sg * K.zl + dz * r]); rad.push([.012, .022, .027, .024, .003][q] * w); }
      const bn = (li ? (sg > 0 ? 16 : 21) : (sg > 0 ? 6 : 11)) + 2; tube(pth, rad, [-dz, 0, dx], .5, 3, .32 + (i % 2) * .025, (p, u) => [[bn, bn + 1, 0, 0], [1 - u, u, 0, 0]], p => [p[1] / K.elbow, -1, 0, 0]); } }
    K.ears = ears; for (const k of ['P', 'at', 'H', 'G', 'X', 'Y']) delete K[k];
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), aC: new Float32Array(aC), aP: new Float32Array(aP), aR: new Float32Array(aR), si: new Uint8Array(si), sw: new Float32Array(sw), idx: pos.length / 3 < 65535 ? new Uint16Array(idx) : new Uint32Array(idx), K };
  }
  return { build, shapeOf };
}

const Horse3D = (() => {
  const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
  const O = { cell: typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches && Math.min(innerWidth, innerHeight) < 700 ? .032 : .028 }, local = horseBuilder(), cache = new Map(), wait = new Map(); let worker = null, tried = false, tick = 0;

  // ---------- Netze: im Hintergrund bauen, zuletzt benutzte behalten ----------
  function pack(r) { const g = new THREE.BufferGeometry(), A = (n, a, z, nn) => g.setAttribute(n, new THREE.BufferAttribute(a, z, nn)); A('position', r.pos, 3); A('normal', r.nor, 3); A('aC', r.aC, 4); A('aP', r.aP, 3); A('aR', r.aR, 4); A('skinIndex', r.si, 4); A('skinWeight', r.sw, 4); g.setIndex(new THREE.BufferAttribute(r.idx, 1)); return { g, K: r.K, n: 0, used: ++tick }; }
  function store(key, r) { if (!cache.has(key)) { cache.set(key, pack(r)); if (cache.size > 44) for (const [k, e] of [...cache].sort((a, b) => a[1].used - b[1].used)) { if (cache.size <= 36) break; if (!e.n && k !== key) { e.g.dispose(); cache.delete(k); } } } const w = wait.get(key); wait.delete(key); w?.cb.forEach(f => f()); }
  function start() { tried = true; try { const w = new Worker(URL.createObjectURL(new Blob([`const M=(${horseBuilder})();onmessage=e=>{const r=M.build(e.data.s,e.data.c);postMessage({k:e.data.k,r},[r.pos,r.nor,r.aC,r.aP,r.aR,r.si,r.sw,r.idx].map(a=>a.buffer))}`], { type: 'text/javascript' }))); w.onmessage = e => store(e.data.k, e.data.r); w.onerror = () => { worker = null; for (const [k, q] of [...wait]) store(k, local.build(q.s, O.cell)); }; worker = w; } catch { worker = null; } }
  const keyOf = s => JSON.stringify(s), has = s => cache.has(keyOf(s));
  function prepare(shape, cb) { const k = keyOf(shape); if (cache.has(k)) return cb?.(); const q = wait.get(k); if (q) { if (cb) q.cb.push(cb); return; } if (!tried) start(); wait.set(k, { s: shape, cb: cb ? [cb] : [] }); if (worker) worker.postMessage({ k, s: shape, c: O.cell }); else setTimeout(() => wait.has(k) && store(k, local.build(shape, O.cell)), 0); }

  const FUR = `uniform vec3 uBase,uPt,uMane,uSkin,uEye;uniform vec4 uSock,uFace,uG1,uG2,uG3,uG4;uniform float uSeed,uBlink,uTack;`;
  // uG1: points, mealy, dun, dapple | uG2: roan, tobi, leopard, blanket | uG3: sheen, curly, -, fleck
  const FURMAIN = `
   float part=vP.x; ao=vP.z; vec3 q=vR+uSeed*3.7; float lt=vC.x, ht=vC.y, hw=vC.w;
   float legI=vR.x>0.?(vR.z>0.?uSock.x:uSock.y):(vR.z>0.?uSock.z:uSock.w);
   float nz=(vn(q*9.)-.5); bool hairy=part>.5&&part<1.5;
   vec3 b=uBase; float body=smoothstep(.75,1.1,lt);
   b*=1.+(fbm(q*2.3)-.5)*.13;
   float fur=vn(vec3(vR.x*30.+vR.y*12.,vR.y*88.,vR.z*70.))*.6+vn(vec3(vR.x*80.+vR.y*30.,vR.y*210.,vR.z*170.))*.4; b*=.88+.24*fur;
   b=mix(b,b*1.13+.03,uG1.y*smoothstep(1.35,.95,lt)*smoothstep(.5,.85,lt));
   if(ht>0.) b=mix(b,mix(b,vec3(.96,.9,.8),.6),uG1.y*smoothstep(.72,.92,ht)*step(.5,hw));
   b=mix(b,uPt,uG1.x*smoothstep(.74,.42,lt+nz*.16)*(1.-uG1.z*.25));
   b=mix(b,uPt,uG1.x*.75*smoothstep(.74,.98,ht+nz*.12)*step(.5,hw));
   if(part>3.5&&part<4.5) b=mix(b,uPt,uG1.x*.45);
   if(part<.5) b=mix(b,uMane,smoothstep(.15,.7,vP.y+nz*.3));
   if(uG1.z>0.){ float st=smoothstep(.034,.018,abs(vR.z)+nz*.012)*step(.35,vN.y)*step(1.2,lt)*step(vC.w,.4); b=mix(b,uPt,st*uG1.z*.9);
     float bar=smoothstep(.35,.7,sin(vR.y*62.+nz*6.))*smoothstep(.42,.55,lt)*smoothstep(.95,.75,lt); b=mix(b,uPt,bar*uG1.z*.55);}
   if(uG1.w>0.){vec3 qd=q*vec3(8.,9.5,7.)+(vec3(vn(q*5.),vn(q*5.+7.),vn(q*5.+13.))-.5)*.9; vec2 v=vor(qd); float r=smoothstep(.10,.62,v.x+(v.y-.5)*.16)*body*(1.-hw), am=.55+.45*smoothstep(.3,.6,fbm(q*2.)); b=mix(b,b*.66,r*uG1.w*am); b=mix(b,min(b*1.10+.05,1.),(1.-r)*body*uG1.w*.55*am);}
   if(uG3.w>0.){vec2 v=vor(q*22.); b=mix(b,vec3(.42,.24,.16),smoothstep(.28,.18,v.x)*step(.55,v.y)*uG3.w);}
   float white=0.;
   if(uG2.x>0.){float r=vn(q*vec3(48.,30.,48.))*.65+vn(q*110.)*.35; float a=smoothstep(.95,1.25,lt)*(1.-hw)*(vR.x>.95?smoothstep(1.25,.95,vR.x):1.); b=mix(b,mix(b,vec3(.95,.93,.92),.42+.5*smoothstep(.42,.62,r)),uG2.x*a);}
   if(uG2.y>0.){float p=fbm(q*vec3(1.75,1.0,1.5)+3.); float t=smoothstep(.485,.505,p+nz*.05+smoothstep(.8,.3,lt)*.4-hw*.5-smoothstep(.2,.0,abs(vR.x-.55))*.05); white=max(white,t*uG2.y);}
   if(uG2.z>0.){float ext=smoothstep(uG2.w+.10,uG2.w-.02,vR.x+nz*.3+(vR.y>1.2?0.:.18)); vec2 v=vor(q*vec3(7.2,7.2,6.));
     float sp=smoothstep(.36,.31,v.x+nz*.05)*step(uG2.z>1.5?.86:.22,v.y); white=max(white,ext*(1.-sp)); }
   if(uG4.x>0.){ float e=1.10+(fbm(q*vec3(2.2,1.2,1.8)+7.)-.5)*.75; white=max(white,max(smoothstep(e+.02,e-.02,lt+hw*2.),step(.5,hw)*smoothstep(.10,.16,ht+nz*.12))); }
   if(uG4.y>0.){ float f=fbm(q*vec3(2.1,1.7,.8)+11.)+nz*.05, sd=smoothstep(.30,.62,abs(vN.z))*smoothstep(.86,.98,lt)*smoothstep(1.44,1.34,lt-smoothstep(.45,.9,vR.x)*.45); white=max(white,smoothstep(.47,.49,f*sd)*(1.-step(.35,hw))); }
   if(uG4.z>0.){ float f=vn(q*vec3(9.,5.,9.))*.55+vn(q*31.)*.45, low=smoothstep(.95,.55,lt)*.55+smoothstep(-.1,-.7,vN.y)*smoothstep(1.25,.95,lt)*.55; white=max(white,smoothstep(.50,.56,f*.62+low*.62)*(1.-hw)); }
   if(uG4.w>0.) white=max(white,1.-.8*smoothstep(.70,.78,vn(q*6.))*smoothstep(1.35,1.5,lt)*(1.-hw));
   if(!hairy) {
     float wd=uFace.x*(1.+(vn(vec3(ht*7.,uSeed,1.))-.5)*.5); float az=abs(vR.z+(vn(vec3(ht*5.,uSeed,4.))-.5)*.012); float fr=smoothstep(-.02,.02,vC.z);
     float strp=smoothstep(wd+.004,wd-.004,az)*step(uFace.y,ht)*step(ht,uFace.z)*fr;
     float star=smoothstep(.034,.029,length(vec2(az,(ht-.26)*.6))+nz*.012)*uFace.w*fr;
     white=max(white,max(strp,star)*step(.35,hw));
     white=max(white,smoothstep(.03,-.03,lt-legI+nz*.05)*step(.01,legI));
   }
   vec3 w=vec3(.975,.965,.945)*(1.+(vn(vec3(vR.x*26.,vR.y*60.,vR.z*46.))-.5)*.05);
   c=mix(b,w,white); if(!hairy) c=mix(vec3(dot(c,vec3(.32,.52,.16))),c,.90);
   if(part<.5){
     float mz=smoothstep(.86,1.02,ht+nz*.1)*step(.5,hw); c=mix(c,mix(uSkin,vec3(.86,.66,.64),max(white,0.)),mz*.62);
     float ml=smoothstep(.0045,.001,abs(vC.z+.034-(ht-.9)*.05))*smoothstep(.80,.87,ht)*step(.5,hw); c=mix(c,c*.50,ml);
     float eyeR=length(vec2((ht-.331)*.62,vC.z-.038)); c=mix(c,mix(c*.66,uSkin,.22),smoothstep(.050,.028,eyeR)*mix(1.,.55,dot(c,vec3(.33)))*step(.5,hw)*step(.02,abs(vR.z)));
     if(vR.y<.070+nz*.005){ c=mix(vec3(.25,.22,.22),vec3(.80,.70,.58),step(.02,legI)); c*=1.-.12*smoothstep(.3,.8,sin(vR.y*300.)); }
     else if(vR.y<.080) c*=.86;
     if(uTack>.5&&hw>.45){ float nb=step(abs(ht-.62),.022),bb=step(abs(ht-.10+vC.z*.4),.020)*step(-.04,vC.z),ck=step(abs(vC.z+.010+(ht-.62)*.06),.010)*step(.08,ht)*step(ht,.86); if(max(nb,max(bb,ck))>.5) c=vec3(.23,.14,.11); }
   }
   if(hairy){ float tob=uG2.y>0.?smoothstep(.49,.51,fbm(vR*vec3(1.75,1.,1.5)+uSeed*3.7+3.)):0.; if(uG2.z>0.&&vR.x<0.) tob=max(tob,.55); c=mix(uMane,w,clamp(tob*uG2.y+(uG2.z>0.?tob*.8:0.)+uG4.w+uG4.x*step(vR.x,0.)*smoothstep(1.0,.7,vR.y),0.,1.)); float hs=vn(vec3(vR.x*95.+vR.y*5.,vR.y*5.,vR.z*95.))*.55+vn(vec3(vR.x*260.+vR.y*9.,vR.y*7.,vR.z*260.))*.45; c*=.52+.86*hs; lift=.04; soft=.22; sh=mix(sh,1.,.30); ao*=.55+.45*smoothstep(.15,.55,hs);}
   if(uG3.y>0.&&part<.5&&hw<.3){float cu=sin(vR.x*70.+sin(vR.y*55.)*2.4+nz*5.); c*=1.-.13*smoothstep(.35,.9,cu)*smoothstep(.45,.7,lt);}
   vec3 Vw=normalize(cameraPosition-vW),H=normalize(Vw+uL); float nh=max(dot(N,H),0.),lum=dot(c,vec3(.33));
   if(part<.5||(part>3.5&&part<4.5)){ // Fell: breiter Seidenglanz, dazu Himmelslicht auf Rücken und Kruppe; feine Haare brechen das Licht
     N=bump(N,fur*.0016,1.); nh=max(dot(N,H),0.); float st=(.55+.9*fur)*(1.-uG3.y*.7)*(1.-.62*lum)*ao;
     gloss=mix(vec3(1.,.96,.88),lin(c)*3.5,.40)*(pow(nh,30.)*.17+pow(nh,8.)*.060)*st+uSky*(.085*smoothstep(.15,1.,N.y))*st;
     if(vR.y<.072){ gloss=vec3(.10)*pow(nh,20.); }
     if(uG3.x>0.) gloss+=vec3(1.,.86,.55)*(pow(nh,18.)*.55+pow(nh,5.)*.12)*uG3.x*(.6+.8*fur); ao=mix(ao*ao,ao,.35); }
   if(hairy){ vec3 Tn=vC.x>1.5?vec3(0.,-1.,0.):normalize(vC.xyz); float hn=vn(vec3(vR.x*120.,vR.y*3.,vR.z*120.)); // Haarglanz als Band quer zur Strähne
     float tl=dot(Tn,H)+(hn-.5)*.30, t2=sqrt(max(0.,1.-tl*tl)); gloss=(mix(vec3(1.,.95,.88),lin(c)*4.,.45)*pow(t2,34.)*.16+uSky*.05*smoothstep(0.,1.,N.y))*(.35+1.1*hn)*(1.-.55*lum)*smoothstep(-.35,.45,dot(N,uL)+.2); }
   if(part>7.5){ c=mix(uSkin,uBase,.30)*.72; gloss=vec3(.05)*pow(nh,24.); } // Lidrand
   else if(part>5.5) { c=mix(uSkin*.35,vec3(.05,.03,.035),.7); ao=.35; }
   else if(part>4.5){ vec2 e=vC.xy; float lid=mix(.62,-1.1,uBlink), ir=length(e*vec2(.92,.80)), pu=length(e*vec2(1.7,3.4)); // Auge: Iris, quer liegende Pupille, Spiegelung des Himmels
     if(e.y>lid){ c=uBase*.62; } else { c=mix(uEye*1.9+vec3(.06,.03,.01),uEye*.65,smoothstep(.25,.72,ir)); c*=.75+.5*vn(vec3(atan(e.y,e.x)*5.,ir*3.,1.)); c=mix(c,vec3(.012,.010,.016),smoothstep(1.08,.88,pu)); c=mix(c,uEye*.25,smoothstep(.70,.92,ir)); c*=mix(.42,1.,smoothstep(lid,lid-.75,e.y));
       vec3 R=reflect(-Vw,N); float fz=.05+.6*pow(1.-max(dot(N,Vw),0.),4.); gloss=uSky*2.2*smoothstep(-.05,.55,R.y)*fz+vec3(.9)*smoothstep(.13,.07,length(e-vec2(.16,.24)))+vec3(.22)*smoothstep(.10,.05,length(e-vec2(-.20,-.12))); ao=1.; } lift=.15; }
  `;
  const col = h => new THREE.Color(h);

  /* look: {shape, h: Stockmaß in m, coat, seed} */
  function create(look, shadowMat) {
    const key = keyOf(look.shape); if (!cache.has(key)) store(key, local.build(look.shape, O.cell)); const e = cache.get(key); e.n++; e.used = ++tick;
    const { K } = e, c = look.coat, V4 = (...a) => ({ value: new THREE.Vector4(...a) });
    const U = { uBase: { value: col(c.base) }, uPt: { value: col(c.pt) }, uMane: { value: col(c.mane) }, uSkin: { value: col(c.skin) }, uEye: { value: col(c.eye) }, uSock: V4(...c.socks), uFace: V4(c.face.w, c.face.a, c.face.b, c.face.star), uG1: V4(c.points, c.mealy, c.dun, c.dapple), uG2: V4(c.roan, c.tobi, c.lp, c.blanket), uG3: V4(c.sheen, c.curly, 0, c.fleck), uG4: V4(...(c.white || [0, 0, 0, 0])), uSeed: { value: look.seed }, uBlink: { value: 0 }, uTack: { value: 0 } }, flow = { value: new THREE.Vector4() };
    const mat = Ink.mat({ hair: true, pars: FUR, frag: FURMAIN, uniforms: { ...U, uFlow: flow } });
    const bones = [], mk = (par, j, z = 0) => { const b = new THREE.Bone(); b.userData.w = [j[0], j[1], z]; const p = par ? par.userData.w : [0, 0, 0]; b.position.set(j[0] - p[0], j[1] - p[1], z - p[2]); b.userData.r = b.position.clone(); if (par) par.add(b); bones.push(b); return b; }, J = K.J;
    const root = mk(null, J.root), pel = mk(root, J.pelvis); let nk = root; for (const n of J.neck) nk = mk(nk, n); const mid = bones.splice(3, 1)[0]; const hd = mk(nk, J.head);
    for (const [L, par] of [[J.F, root], [J.H, pel]]) for (const z of [1, -1]) { let b = par; for (const j of L) b = mk(b, j, z * K.zl); }
    let tb = mk(pel, J.dock); tb = mk(tb, [J.dock[0] - .10, J.dock[1] - K.tl * .36]); mk(tb, [J.dock[0] - .13, J.dock[1] - K.tl * .72]); for (const a of K.ears) mk(hd, a, a[2]); bones.push(mid);
    const mesh = new THREE.SkinnedMesh(e.g, mat), grp = new THREE.Group(), inner = new THREE.Group(); mesh.frustumCulled = false; inner.add(root, mesh); grp.add(inner); inner.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones); mesh.bind(sk);
    const sc = look.h / K.top, h = { curl: look.shape.curl, obj: grp, inner, bones, mesh, mat, K, key, scale: sc, U, flow, sk };
    if (shadowMat) shadow(h, shadowMat);
    inner.scale.setScalar(sc); initPose(h);
    h.dispose = () => { mat.dispose(); h.sh?.dispose(); sk.dispose(); e.n--; grp.removeFromParent(); }; return h;
  }
  function shadow(h, make) { const m = make(h.flow), s = new THREE.SkinnedMesh(h.mesh.geometry, m); s.frustumCulled = false; s.layers.set(2); s.userData.cast = 1; h.inner.add(s); s.bind(h.sk, h.mesh.bindMatrix); h.sh = m; }

  // ---------- Bewegung ----------
  // Aufsetzzeitpunkte je Bein [vorn rechts, vorn links, hinten rechts, hinten links] im Schrittzyklus, b = Anteil am Boden
  const GAIT = {
    walk: { td: [.75, .25, .50, 0], b: .62, T: v => cl(1.55 - .33 * v, 1.0, 1.5), lift: [.085, .075], kn: .95, sink: .16 },
    trot: { td: [1.0, .50, .50, 0], b: .42, T: v => cl(.80 - .028 * v, .60, .80), lift: [.17, .13], kn: 1.35, sink: .34 },
    canter: { td: [.48, .27, .27, 0], b: .31, T: () => .61, lift: [.21, .19], kn: 1.45, sink: .40 },
    gallop: { td: [.52, .38, .13, 0], b: .235, T: () => .50, lift: [.27, .25], kn: 1.6, sink: .44 }
  };
  const GN = Object.keys(GAIT), ang = v => Math.atan2(v[1], v[0]), sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = v => Math.hypot(v[0], v[1]), rotv = (v, a) => { const c = C(a), s = S(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  function initPose(h) {
    const J = h.K.J, seg = L => { const v = [0, 1, 2, 3].map(i => sub(L[i + 1], L[i])); return { p0: L[0], v, a: v.map(ang), l: v.map(len), co: L[4] }; };
    h.F = seg(J.F); h.H = seg(J.H); h.ph = Math.random(); h.t = Math.random() * 60; h.gait = 'idle'; h.g = { walk: 0, trot: 0, canter: 0, gallop: 0, graze: 0 }; h.mv = 0; h.act = 0; h.rear = 0; h.relax = .4; h.tail = { z: 0, vz: 0, x: 0, vx: 0 }; h.v0 = 0; h.yaw = 0; h.err = { slide: 0, miss: 0 };
    const r = () => (Math.random() - .5) * .07; h.ft = [0, 1, 2, 3].map(i => ({ on: true, x: r(), z: 0, y: 0, u: 0, fx: 0, fz: 0, st: r() + (i > 1 ? .01 : 0), th: 0, tp: 0, k: 0, ld: 0 }));
    grazeFit(h);
  }
  /* Grasen: Der Hals streckt sich vom Widerrist nach vorn unten, das meiste biegt sich am Halsansatz und am Genick.
     Gesucht wird die flachste Haltung, in der das Maul das Gras erreicht; wer zu kurz ist, senkt die Vorhand. */
  const GA = [-.08, -.38, -.62, -.74], GB = [-.80, -1.08, -1.24, -1.30];
  function muzzle(h, n, hp, pitch = 0) { const J = h.K.J; let a = pitch, p = J.root, prev = J.root; [...J.neck, J.head].forEach((j, i) => { const d = rotv(sub(j, prev), a); p = [p[0] + d[0], p[1] + d[1]]; prev = j; if (i < 4) a += n[i]; }); const d = rotv(sub(h.K.muz, J.head), a + hp); return [p[0] + d[0], p[1] + d[1]]; }
  function grazeFit(h) { const J = h.K.J, Q = [...J.neck, J.head], rest = [0, 1, 2, 3].map(i => ang(sub(Q[i + 1], Q[i]))), hd = ang(h.K.hd); h.gz = null;
    for (const pitch of [0, -.04, -.08, -.12, -.17, -.22, -.28, -.35]) { const y = pitch * .12 - .018, at = e => { let last = pitch, n = rest.map((r, i) => { const w = mix(GA[i], GB[i], e) - r, d = w - last; last = w; return d; }); return { n, hp: mix(-1.40, -1.48, e) - hd - last, pitch, y }; }; let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, q = at(m); muzzle(h, q.n, q.hp, pitch)[1] + y > .035 ? lo = m : hi = m; } h.gz = at(hi); if (muzzle(h, h.gz.n, h.gz.hp, pitch)[1] + y < .06) break; } }

  // Vorderbein: Schulter, Ellbogen, Karpalgelenk; Hinterbein: Hüfte, Knie und Sprunggelenk gekoppelt
  // Weiche Grenze der Reichweite: Kurz vor der vollen Streckung gleitet Schulter oder Hüfte ein Stück mit, so ruckt kein Gelenk
  const SO = .075, reach = (D, m) => D < m - SO ? D : m - SO * Math.exp(-(D - m + SO) / SO);
  function solveFore(h, L, P, co, th, tp, kap, out) {
    const d3 = rotv(L.v[3], tp); let vx = co[0] - d3[0] - P[0], vy = co[1] - d3[1] - P[1], D = Math.hypot(vx, vy); const [a, b, c] = L.l, low = k => { const w = rotv(L.v[2], -k); return [L.v[1][0] + w[0], L.v[1][1] + w[1]]; }, e0 = len(low(0));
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

  /* v in m/s. opt: w Drehrate, jump Sekunden zum Scheitelpunkt oder null, T/ph erzwungener Takt */
  function animate(h, dt, v = 0, opt = {}) {
    const g = h.g, sc = h.scale, K = h.K, b = h.bones, J = K.J, vm = v / sc, w = opt.w || 0, jt = opt.jump ?? null, turn = Math.abs(w) * .62, spd = Math.abs(vm) + turn; h.t += dt; const t = h.t;
    const walkG = GN.includes(h.gait) ? h.gait : 'walk'; let gs = 0; for (const n of GN) { g[n] += ((walkG === n ? 1 : 0) - g[n]) * (dt ? Math.min(1, dt * 4.5) : 0); } if (!GN.some(n => g[n] > .001)) g[walkG] = 1; for (const n of GN) gs += g[n]; const ws = GN.map(n => g[n] / gs);
    const moving = spd > .06; h.mv += ((moving ? 1 : 0) - h.mv) * Math.min(1, dt * 5); g.graze += ((h.gait === 'graze' ? 1 : 0) - g.graze) * Math.min(1, dt * 1.7); const mv = h.mv, gz = ss(0, 1, g.graze);
    const P = { td: [0, 0, 0, 0], b: 0, T: 0, l0: 0, l1: 0, kn: 0, sink: 0 }; GN.forEach((n, i) => { const q = GAIT[n], a = ws[i]; if (!a) return; for (let k = 0; k < 4; k++) P.td[k] += q.td[k] * a; P.b += q.b * a; P.T += q.T(spd) * a; P.l0 += q.lift[0] * a; P.l1 += q.lift[1] * a; P.kn += q.kn * a; P.sink += q.sink * a; });
    const boost = 1 + h.act * (h.rear ? 0 : .9); P.T = opt.T || Math.min(P.T * (1 + h.act * .10), 1.12 * (1 - .30 * K.foal) / (Math.max(.05, spd) * P.b)); if (opt.ph !== undefined) h.ph = opt.ph; else if (moving) h.ph = (h.ph + dt / P.T) % 1; const ph = h.ph, stride = vm * P.T;

    // Rumpf
    const [ww, wt, wc, wg] = ws, c1 = x => C(TAU * (ph - x)), c2 = x => C(2 * TAU * (ph - x)); let y = 0, pitch = 0, pel = 0, n1 = 0, n2 = 0, n3 = 0, hp = 0, roll = 0, dx = 0;
    y += mv * (ww * (-.010 - .008 * c2(.06)) + wt * (-.026 - .030 * boost * c2(.21)) + wc * (-.036 + .040 * c1(.92)) + wg * (-.075 + .030 * c1(.88)));
    pitch += mv * (wc * .070 * c1(.04) + wg * .040 * c1(.02) + wt * .008 * c2(.1)); pel += mv * (wc * .10 * c1(.98) + wg * .16 * c1(.96) + ww * .02 * c2(.0)); roll += mv * (ww * .018 + wt * .010) * S(TAU * ph);
    n1 += mv * (ww * (-.13 + .035 * c2(.30)) + wt * -.03 + wc * (-.13 + .055 * c1(.06)) + wg * (-.40 + .06 * c1(.05))); hp += mv * (ww * (.06 - .03 * c2(.30)) + wt * -.04 + wc * .05 + wg * .24);
    const br = S(t * 1.35), id = (1 - mv) * (1 - gz); h.relax += ((S(t * .083 + h.ph * 9) > .05 ? .85 : .22) - h.relax) * Math.min(1, dt * .5); const rx = h.relax * id;
    n1 += -.26 * rx + br * .006 * id + S(t * .31) * .025 * id; n2 += -.05 * rx; hp += .17 * rx + S(t * .47 + 1) * .035 * id; pitch += br * .0015 * id;
    const glance = S(t * .19) * S(t * .113 + 2) * id;
    if (gz > .001) { const chew = S(t * 5.2) * .5 + .5, k = gz; pitch += h.gz.pitch * k; y += h.gz.y * k; hp += (h.gz.hp + chew * .035 + S(t * .7) * .03) * k; }
    if (h.act > 0 && !h.rear) { n1 += .14 * h.act; hp -= .26 * h.act; pitch += .035 * h.act; }
    const rr = h.rear ? ss(0, 1, h.act) : 0; if (rr > 0) { // Levade: Last auf gebeugter Hinterhand, Schwerpunkt über den Hinterhufen
      const p = .62 * rr, hipT = [J.H[0][0] - .20 * rr, J.H[0][1] - .27 * rr], hr = rotv(sub(J.H[0], J.root), p); pitch += p; dx += hipT[0] - J.root[0] - hr[0]; y += hipT[1] - J.root[1] - hr[1]; n1 -= .12 * rr; hp -= .32 * rr; }
    if (jt !== null) { const wj = ss(JP.t0 - .14, JP.t0 + .04, jt) * (1 - ss(JP.t1 - .02, JP.t1 + .14, jt)), vE = 2 * JP.H / JP.fly; const jy = jt < -JP.fly ? hermite(-.035, -.05, JP.y1, vE, JP.t0 * -1 - JP.fly, cl((jt - JP.t0) / (-JP.fly - JP.t0))) : jt > JP.fly ? hermite(JP.y1, -vE, -.015, .12, JP.t1 - JP.fly, cl((jt - JP.fly) / (JP.t1 - JP.fly))) : jumpY(jt);
      y = mix(y, jy, wj); pitch = mix(pitch, key(JPITCH, jt), wj); pel = mix(pel, key(JPEL, jt), wj); const nn = key(JNECK, jt); n1 = mix(n1, nn, wj); hp = mix(hp, -nn * .45 - .02, wj); roll *= 1 - wj; }
    h.dbg = { y, pitch };

    // Hufe: am Boden bleiben sie stehen, in der Luft folgen sie einem Bogen zum nächsten Auftritt
    const Rw = [J.root[0] + dx, J.root[1] + y], toW = (p, a = pitch) => { const d = rotv(sub(p, J.root), a); return [Rw[0] + d[0], Rw[1] + d[1]]; }, pw = toW(J.pelvis), out = h.out || (h.out = [{}, {}, {}, {}]); let swing = h.ft.filter(f => !f.on).length; h.err.slide = h.err.miss = 0;
    const heel = (th, r = .062) => [r - r * C(th) - .080 * S(th), -r * S(th) + .080 * C(th) - .080]; // Abrollen über die Zehe
    for (let i = 0; i < 4; i++) {
      const f = h.ft[i], fore = i < 2, L = fore ? h.F : h.H, sg = i % 2 ? -1 : 1, x0 = L.co[0], cx = (fore ? -.035 : .045) * (1 - .8 * wt * mv), zo = fore ? 0 : sg * mv * (wt * .085 + wc * .07 + wg * .12 + ww * .015) * (1 + K.foal * .35), S2 = stride * P.b / 2; let p = ((ph - P.td[i]) % 1 + 1) % 1;
      const stand = gz > .5 && fore ? (i ? -.13 : .17) * (1 - h.gz.pitch * 3.4) : f.st, lx = -w * dt, vxl = (-vm - w * sg * K.zl) * dt; if (f.on) { f.x += vxl; f.z += w * (x0 + f.x) * dt; }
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
        const grab = () => { f.on = false; f.u = 0; f.fx = f.x; f.fz = f.z; f.lth = f.th; f.ltp = f.tp; f.y0 = f.ly || 0; };
        if (moving) { if (f.on && p >= P.b && p < .97) { grab(); f.step = false; } else if (f.step) { f.fx = f.x - (f.hx = 0); f.fz = f.z; f.lth = f.th; f.ltp = f.tp; f.y0 = f.ly || 0; f.u = 0; f.step = false; } }
        else if (f.on && swing === 0 && !rr && (Math.abs(f.x - stand) > .085 || Math.abs(f.z) > .04)) { grab(); f.step = true; swing++; } else if (!f.on && !f.step) { grab(); f.hx = 0; f.step = true; }
        if (f.on) { const u = !moving ? .4 : p > .9 ? 0 : p / P.b, ld = moving ? S(Math.PI * cl(u)) * mv : 0, off = moving ? ss(cl(.52 + P.b * .45), 1, u) * mv : 0, rest = !moving && i > 1 && rx > .35 ? ss(.35, .7, rx) * (S(t * .06 + 2) > 0 === (i === 2) ? 1 : 0) : 0; f.rs = (f.rs || 0) + (rest - (f.rs || 0)) * Math.min(1, dt * 1.6);
          th = -.62 * off - .52 * f.rs; tp = P.sink * ld - .46 * off * 1 - .30 * f.rs; const q = heel(th); X = x0 + f.x + q[0] + f.rs * .05; Y = L.co[1] + q[1]; f.th = th; f.tp = tp; f.y = q[1]; f.hx = q[0]; }
        else { const dur = (1 - P.b) * P.T, want = p >= P.b ? (p - P.b) / (1 - P.b) : 1; f.u = f.step ? Math.min(1, f.u + dt / .42) : Math.min(Math.max(want, f.u), f.u + dt / dur * (want - f.u > .12 ? 1.9 : 1.25)); const u = f.u, late = p < P.b ? vm * P.T * p : 0;
          const tx = f.step ? stand : cx + S2 - late, tz = f.step ? 0 : w * x0 * -P.T * P.b / 2; f.tz = tz; const m = f.step ? 0 : -vm * dur * .5, e = hermite(f.fx + (f.hx || 0), m, tx, m, 1, u), lift = f.step ? .055 : (fore ? P.l0 : P.l1) * boost * cl(.45 + spd * .55), bell = Math.pow(S(Math.PI * Math.pow(u, fore ? .82 : .78)), 1.25);
          if (u >= 1) { f.on = true; f.step = false; }
          X = x0 + e; f.z = mix(f.fz, tz, ss(0, 1, u)); const y0 = (f.y0 || 0) * (1 - ss(0, .45, u)); Y = L.co[1] + y0 + lift * bell; const k = f.step || !moving ? .45 : 1; f.x = e; if (f.on) { Y = L.co[1]; }
          f.y = f.on ? 0 : f.y; th = key([[0, f.lth || 0], [.28, -1.15 * k], [.62, -.55 * k], [.86, .05], [1, 0]], u); tp = key([[0, f.ltp || 0], [.26, -.95 * k], [.60, -.45 * k], [.86, .10], [1, .04]], u); f.th = th; f.tp = tp; kap = fore ? (f.step ? .5 : P.kn * Math.min(1.35, boost) * cl(.4 + spd * .6)) * Math.pow(S(Math.PI * cl(u * 1.12)), 1.1) : 0; }
      }
      const pr = fore ? pitch : pitch + pel, a0 = fore ? toW(J.F[0]) : (() => { const d = rotv(sub(J.H[0], J.pelvis), pr); return [pw[0] + d[0], pw[1] + d[1]]; })(), o = out[i]; fore ? solveFore(h, L, a0, [X, Y], th, tp, kap, o) : solveHind(h, L, a0, [X, Y], th, tp, o);
      h.err.slide = Math.max(h.err.slide, o.sl); h.err.miss = Math.max(h.err.miss, f.on ? o.miss : 0); f.wx = X; f.wy = Y; f.ly = Y - L.co[1];
      const B = fore ? 6 + i * 5 : 16 + (i - 2) * 5, r = o.r, q = b[B], s = rotv([o.sx, o.sy], -pr); q.position.set(q.userData.r.x + s[0], q.userData.r.y + s[1], q.userData.r.z); q.rotation.set(-(f.z + zo) / a0[1] - roll, 0, r[0] - pr); for (let k = 1; k < 5; k++) b[B + k].rotation.set(0, 0, r[k] - r[k - 1]);
    }

    // Rumpf, Hals, Kopf, Ohren, Schweif
    b[0].position.set(Rw[0], Rw[1], 0); b[0].rotation.set(roll, 0, pitch); b[1].rotation.set((h.ft[2].rs || 0) * .035 - (h.ft[3].rs || 0) * .035, 0, pel);
    const bend = cl(w * .22, -.3, .3) * mv; h.yaw += (bend - h.yaw) * Math.min(1, dt * 2.5); const q = h.gz.n; b[2].rotation.set(0, glance * .10 + h.yaw * .6, n1 * .55 + q[0] * gz); b[31].rotation.set(0, glance * .10 + h.yaw * .5, n1 * .45 + q[1] * gz); b[3].rotation.set(0, glance * .10 + h.yaw * .4, n2 + q[2] * gz); b[4].rotation.set(0, glance * .10, n3 + q[3] * gz); b[5].rotation.set(0, glance * .14 + h.yaw * .3 + S(t * .4) * .10 * gz, hp);
    const flick = (a, o) => Math.pow(Math.max(0, S(t * a + o)), 24); b[29].rotation.set(0, -.25 * flick(.9, 1), .10 * S(t * .5) + .35 * flick(1.1, 4) - .28 * mv * (wg + wc * .3)); b[30].rotation.set(0, .25 * flick(.8, 3), .10 * S(t * .43 + 2) + .35 * flick(.7, 0) - .28 * mv * (wg + wc * .3));
    h.U.uBlink.value = flick(.77, 2) > .5 || flick(1.31, 5) > .72 ? 1 : 0;
    const T = h.tail, run = mv * (wt * .22 + wc * .55 + wg * .95) + (jt !== null ? .25 : 0) + rr * .1, sway = S(t * 1.7) * (.05 + .20 * Math.max(0, S(t * .41)) ** 2) + roll * 4, st = 42, dm = 6.5; for (let k = 0, n = Math.max(1, Math.ceil(dt / .017)), d = dt / n; k < n; k++) { T.vz += ((-run - T.z) * st - T.vz * dm - (y - (h.y0 ?? y)) / Math.max(dt, .008) * 3.2 * 0) * d; T.z += T.vz * d; T.vx += ((sway - T.x) * st * .6 - T.vx * dm) * d; T.x += T.vx * d; }
    const lagY = dt ? cl(((h.y0 ?? y) - y) / dt, -3, 3) : 0; h.lag = (h.lag || 0) + (lagY - (h.lag || 0)) * Math.min(1, dt * 9); h.y0 = y; b[26].rotation.set(T.x, 0, T.z - pitch * .5 - h.lag * .05); b[27].rotation.set(T.x * .7 + S(t * 1.7 - .8) * .04, 0, T.z * .15 + run * .28 - h.lag * .06); b[28].rotation.set(T.x * .5 + S(t * 1.7 - 1.5) * .05, 0, run * .35 - h.lag * .07);
    // Mähne: Luftwiderstand wächst mit dem Quadrat des Tempos, dazu schwingt das Haar gedämpft nach
    const M = h.mane || (h.mane = { x: 0, vx: 0, y: 0, vy: 0 }), wd = Math.min(1.35, (v / 9) ** 2 * 1.1), ax = dt ? cl((v - (h.vp ?? v)) / dt, -8, 8) : 0; h.vp = v; for (let k = 0, n = Math.max(1, Math.ceil(dt / .017)), d = dt / n; k < n; k++) { M.vx += ((wd + ax * .035 - M.x) * 70 - M.vx * 7) * d; M.x += M.vx * d; M.vy += ((h.lag * .16 - M.y) * 90 - M.vy * 8) * d; M.y += M.vy * d; }
    h.flow.value.set(M.x + S(t * 1.1) * .012, cl(M.y, -.5, .7), .012 + Math.min(1, wd) * .13 + mv * .02, h.curl ? 13 : 4);
  }
  const setGait = (h, n) => { h.gait = n; for (const k of GN) h.g[k] = k === n ? 1 : 0; h.mv = GAIT[n] ? 1 : 0; };
  return Object.assign(O, { create, animate, prepare, has, setGait, shadow, course, JP, build: local.build, GAIT });
})();
if (typeof module !== 'undefined') module.exports = { horseBuilder, Horse3D };
