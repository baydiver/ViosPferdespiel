/* Baut ein Pferd aus Körperformen (glatt verschmolzene Kapseln), rechnet daraus ein Netz,
   hängt es an ein Skelett und malt Fell, Abzeichen und Mähne im Shader. */
const Horse3D = (() => {
  const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const B = { root: 0, neck: 1, neck2: 2, head: 3, FL: 4, FR: 7, HL: 10, HR: 14, tail: 18, tail2: 19 };

  // s: {bulk, legs, arch, dish, mane, feather, curl, stand} je 0..1, foal 0..1
  function skeletonShape(s) {
    const f = s.foal, bk = s.bulk, L = mix(mix(.93, 1.10, s.legs) - bk * .05, 1.2, f), len = mix(mix(1.0, 1.05, bk), .74, f);
    const o = (L - 1) * .87, br = mix(mix(.93, 1.13, bk), .74, f), lt = mix(mix(.80, 1.40, bk), .84, f), nt = mix(mix(.86, 1.3, bk), .72, f);
    const X = x => x * len, up = f * -.05, P = [];
    const add = (bone, a, b, ra, rb, zs, k) => P.push({ bone, a, b, ra, rb, zs, k });
    const cy = 1.22 + o;
    // Rumpf
    add('root', [X(.42), cy + .03, 0], [X(.02), cy - .02, 0], .315 * br, .325 * br, .84 + bk * .08, .08);
    add('root', [X(.02), cy - .01, 0], [X(-.42), cy + .07, 0], .32 * br, .27 * br, .88 + bk * .06, .1);
    add('root', [X(-.45), cy + .09, 0], [X(-.64), cy + .05, 0], .265 * br, .22 * br, .9 + bk * .1, .1);
    add('root', [X(.30), cy + .27 * br, 0], [X(.12), cy + .24 * br, 0], .085, .06, .7, .14);
    add('root', [X(.62), cy + .02, 0], [X(.56), cy + .16, 0], .2 * br, .2 * br, .95, .1);
    add('root', [X(.60), cy - .1, .09], [X(.52), cy + .05, .11], .13 * br, .14 * br, 1, .08);
    // Hals
    const nl = mix(.80, .60, f) * mix(1, .93, bk), na = mix(.78, 1.0, s.arch) + f * .08;
    const N0 = [X(.52), cy + .15], P0 = [N0[0] + Math.cos(na) * nl, N0[1] + Math.sin(na) * nl];
    const nm = [(N0[0] + P0[0]) / 2 - .035 - s.arch * .02, (N0[1] + P0[1]) / 2 + .03 + s.arch * .045];
    add('neck', [N0[0] - .06, N0[1] - .02, 0], [nm[0], nm[1], 0], .245 * nt * br, .165 * nt, .62, .12);
    add('neck2', [nm[0], nm[1], 0], [P0[0], P0[1] - .02, 0], .165 * nt, .102 * nt, .64, .06);
    // Kopf
    const hs = mix(mix(.93, 1.08, bk), .86, f), ha = -mix(.92, 1.12, s.arch), hd = [Math.cos(ha), Math.sin(ha)], hf = [-hd[1], hd[0]];
    const H = (t, q, z = 0) => [P0[0] + (hd[0] * t + hf[0] * q) * hs, P0[1] + (hd[1] * t + hf[1] * q) * hs, z];
    const dsh = mix(.012, -.026, s.dish);
    add('head', H(.03, .0), H(.19, .012), .1 * hs, .1 * hs, .74, .05);
    add('head', H(.17, -.055), H(.27, -.045), .108 * hs, .085 * hs, .56, .04);
    add('head', H(.18, .02), H(.37, dsh), .082 * hs, .062 * hs, .74, .04);
    add('head', H(.37, dsh), H(.54, .0), .062 * hs, .058 * hs, .76, .04);
    add('head', H(.545, .0), H(.585, -.018), .062 * hs, .055 * hs, .86, .03);
    add('head', H(.4, -.05), H(.55, -.058), .045 * hs, .034 * hs, .8, .03);
    // Vorderbein
    const zl = mix(.155, .20, bk) * mix(1, .72, f), G = y => y * L;
    const fx = X(.47);
    add('F0', [X(.47), cy + .02, zl * .8], [fx, G(.86), zl], .16 * br, .108 * lt, .8, .08);
    add('F0', [fx, G(.86), zl], [fx + .01, G(.50), zl], .104 * lt, .056 * lt, .85, .05);
    add('F1', [fx + .012, G(.51), zl], [fx + .012, G(.46), zl], .060 * lt, .055 * lt, .95, .03);
    add('F1', [fx + .01, G(.46), zl], [fx - .005, G(.19), zl], .043 * lt, .040 * lt, .9, .03);
    add('F2', [fx - .005, G(.17), zl], [fx + .045, G(.085), zl], .051 * lt, .043 * lt, .95, .025);
    add('F2', [fx + .055, .065, zl], [fx + .075, .0, zl], .055 * lt, .073 * lt, 1, .012);
    // Hinterbein
    const hx = X(-.56);
    add('H0', [hx, cy + .04, zl * .75], [X(-.44), G(.93), zl], .24 * br, .15 * br, .72, .09);
    add('H0', [hx - .1, cy - .02, zl * .8], [hx - .06, G(.86), zl], .17 * br, .115 * br, .75, .08);
    add('H1', [X(-.47), G(.9), zl], [X(-.6) - .07, G(.60), zl], .125 * br, .062 * lt, .75, .06);
    add('H2', [X(-.6) - .095, G(.62), zl], [X(-.6) - .075, G(.52), zl], .046 * lt, .058 * lt, .9, .035);
    add('H2', [X(-.6) - .075, G(.52), zl], [X(-.6) - .055, G(.20), zl], .049 * lt, .042 * lt, .9, .03);
    add('H3', [X(-.6) - .055, G(.18), zl], [X(-.6) - .005, G(.085), zl], .053 * lt, .044 * lt, .95, .025);
    add('H3', [X(-.6) + .003, .065, zl], [X(-.6) + .022, .0, zl], .055 * lt, .072 * lt, 1, .012);
    // Schweifrübe
    const dock = [X(-.64) - .19 * br, cy + .15 * br];
    add('root', [X(-.62), cy + .16 * br, 0], [dock[0], dock[1], 0], .09, .045, .9, .08);
    const J = { neck: [N0[0], N0[1]], neck2: nm, head: P0, F0: [X(.5), cy - .12], F1: [fx + .01, G(.49)], F2: [fx - .005, G(.17)],
      H0: [hx, cy], H1: [X(-.45), G(.92)], H2: [X(-.6) - .08, G(.58)], H3: [X(-.6) - .055, G(.18)], tail: dock };
    return { P, J, H, hd, hf, hs, P0, N0, nm, zl, L, dock, elbow: G(.86), top: cy + .36 * br, lt, nt, legX: [fx, X(-.6) - .055], G };
  }
  function pd(p, x, y, z) {
    const a = p.a, b = p.b, zs = p.zs, bx = b[0] - a[0], by = b[1] - a[1], bz = (b[2] - a[2]) / zs, px = x - a[0], py = y - a[1], pz = (z - a[2]) / zs;
    let t = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9); t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t;
    return (Math.sqrt(dx * dx + dy * dy + dz * dz) - p.ra - (p.rb - p.ra) * t);
  }
  function field(P, x, y, z) {
    z = Math.abs(z); let d = 1e3;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], e = pd(p, x, y, z), k = p.k * 1.6, h = k - Math.abs(d - e);
      d = d < e ? d : e; if (h > 0) d -= h * h / (4 * k);
    }
    return y < 0.001 ? Math.max(d, .001 - y) : d;
  }
  const boneId = (b, z) => typeof B[b] === 'number' && b.length > 2 ? B[b] : b === 'root' ? 0 : b[0] === 'F' ? (z >= 0 ? B.FL : B.FR) + +b[1] : (z >= 0 ? B.HL : B.HR) + +b[1];

  function build(s) {
    const K = skeletonShape(s), P = K.P, c = .029;
    let x0 = 9, x1 = -9, y1 = 0, z1 = 0;
    for (const p of P) for (const [q, r] of [[p.a, p.ra], [p.b, p.rb]]) { x0 = Math.min(x0, q[0] - r); x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r); z1 = Math.max(z1, q[2] + r * p.zs); }
    x0 -= .1; x1 += .1; y1 += .1; z1 += .1; const y0 = -.05;
    const nx = Math.ceil((x1 - x0) / c), ny = Math.ceil((y1 - y0) / c), hz = Math.ceil(z1 / c), nz = hz * 2 + 1;
    const F = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k);
    for (let k = 0; k <= hz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const v = field(P, x0 + i * c, y0 + j * c, k * c); F[I(i, j, hz + k)] = v; F[I(i, j, hz - k)] = v;
    }
    const pos = [], nor = [], aC = [], aP = [], si = [], sw = [], idx = [], vmap = new Int32Array(F.length).fill(-1);
    const near = (x, y, z) => { // Gewichte aus der Nähe zu den Körperteilen
      const w = {}, az = Math.abs(z);
      for (const p of P) { const b = boneId(p.bone, z), v = Math.exp(-Math.max(-.05, pd(p, x, y, az)) / .035); if (!(w[b] > v)) w[b] = v; }
      const e = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4); let t = 0; e.forEach(q => t += q[1]);
      while (e.length < 4) e.push([0, 0]); return [e.map(q => +q[0]), e.map(q => q[1] / t)];
    };
    const coat = (x, y, z, hw) => { const dx = x - K.P0[0], dy = y - K.P0[1];
      return [x > K.N0[0] + .12 && y > K.elbow * 1.15 ? 2 : y / K.elbow, (dx * K.hd[0] + dy * K.hd[1]) / (.62 * K.hs), (dx * K.hf[0] + dy * K.hf[1]) / K.hs, hw]; };
    const push = (p, n, part, line, skin, cc) => { pos.push(...p); nor.push(...n); aP.push(part, line); si.push(...skin[0]); sw.push(...skin[1]); aC.push(...cc); return pos.length / 3 - 1; };
    const off = []; for (let q = 0; q < 8; q++) off.push([q & 1, q >> 1 & 1, q >> 2 & 1]);
    const E = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const d = a ^ b; if (d === 1 || d === 2 || d === 4) E.push([a, b]); }
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0; const g = []; for (let q = 0; q < 8; q++) { const o = off[q], v = F[I(i + o[0], j + o[1], k + o[2])]; g.push(v); if (v < 0) m |= 1 << q; }
      if (m === 0 || m === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of E) if ((g[a] < 0) !== (g[b] < 0)) { const t = g[a] / (g[a] - g[b]), A = off[a], C = off[b]; sx += mix(A[0], C[0], t); sy += mix(A[1], C[1], t); sz += mix(A[2], C[2], t); n++; }
      const x = x0 + (i + sx / n) * c, y = y0 + (j + sy / n) * c, z = (k - hz + sz / n) * c, e = .012;
      let gx = field(P, x + e, y, z) - field(P, x - e, y, z), gy = field(P, x, y + e, z) - field(P, x, y - e, z), gz = field(P, x, y, z + e) - field(P, x, y, z - e);
      const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
      const skin = near(x, y, z); let hw = 0; skin[0].forEach((b, q) => { if (b === B.head) hw += skin[1][q]; });
      vmap[I(i, j, k)] = push([x, y, z], [gx, gy, gz], 0, .3, skin, coat(x, y, z, hw));
    }
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const v = F[I(i, j, k)] < 0;
      const quad = (a, b, d, e, fl) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; fl ? idx.push(a, b, d, a, d, e) : idx.push(a, d, b, a, e, d); };
      if (v !== F[I(i + 1, j, k)] < 0) quad(vmap[I(i, j - 1, k - 1)], vmap[I(i, j, k - 1)], vmap[I(i, j, k)], vmap[I(i, j - 1, k)], v);
      if (v !== F[I(i, j + 1, k)] < 0) quad(vmap[I(i - 1, j, k - 1)], vmap[I(i - 1, j, k)], vmap[I(i, j, k)], vmap[I(i, j, k - 1)], v);
      if (v !== F[I(i, j, k + 1)] < 0) quad(vmap[I(i - 1, j - 1, k)], vmap[I(i, j - 1, k)], vmap[I(i, j, k)], vmap[I(i - 1, j, k)], v);
    }
    // Strähnen, Ohren usw.: flache, spitz zulaufende Schläuche
    const V = (a, b, t) => a.map((q, i) => q + b[i] * t), norm = a => { const l = Math.hypot(...a) || 1; return a.map(q => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    function tube(path, rad, wide, flat, part, line, skinOf, cc) {
      const S = 6, base = [];
      path.forEach((p, i) => {
        const T = norm(V(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)], -1)); let W = norm(V(wide, T, -(wide[0] * T[0] + wide[1] * T[1] + wide[2] * T[2]))), U = cross(T, W);
        const sk = skinOf(p, i / (path.length - 1));
        for (let q = 0; q < S; q++) { const a = q / S * 6.2832, ca = Math.cos(a), sa = Math.sin(a); base.push(push(V(V(p, W, ca * rad[i]), U, sa * rad[i] * flat), norm(V(V([0, 0, 0], W, ca * flat), U, sa)), part, line, sk, cc ? cc(p) : [2, -1, 0, 0])); }
      });
      for (let i = 0; i < path.length - 1; i++) for (let q = 0; q < S; q++) { const a = base[i * S + q], b = base[i * S + (q + 1) % S], d = base[(i + 1) * S + q], e = base[(i + 1) * S + (q + 1) % S]; idx.push(a, b, d, b, e, d); }
    }
    function ball(p, r, part, line) { const g = new THREE.SphereGeometry(1, 12, 8), a = g.attributes.position, b0 = pos.length / 3; for (let i = 0; i < a.count; i++) { const n = [a.getX(i), a.getY(i), a.getZ(i)], ex = r.ax; const q = [p[0] + (ex[0] * n[0] * r.a + r.ay[0] * n[1] * r.b), p[1] + (ex[1] * n[0] * r.a + r.ay[1] * n[1] * r.b), p[2] + n[2] * r.c]; push(q, n, part, line, [[3, 0, 0, 0], [1, 0, 0, 0]], [2, -1, 0, 1]); } for (const i of g.index.array) idx.push(b0 + i); }
    const surfZ = (x, y) => { let z = .3; while (z > 0 && field(P, x, y, z) > 0) z -= .003; return z; };
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const headSkin = () => [[3, 0, 0, 0], [1, 0, 0, 0]];
    // Augen, Nüstern, Maul, Ohren
    for (const sg of [1, -1]) {
      const e = K.H(.205, .038), ez = surfZ(e[0], e[1]); const R = (a, b, c) => ({ a: a * K.hs, b: b * K.hs, c, ax: K.hd, ay: K.hf });
      const big = 1 + s.foal * .25;
      ball([e[0], e[1], sg * (ez - .006)], R(.034 * big, .023 * big, .016), 5, .75);
      const g = K.H(.196, .049); ball([g[0], g[1], sg * (ez + .010)], R(.0075, .0065, .004), 7, .75);
      const n = K.H(.575, .018); ball([n[0], n[1], sg * (surfZ(n[0], n[1]) - .004)], R(.013, .02, .010), 6, .62);
      const ea = K.H(-.005, .035), z = sg * .058 * K.hs, el = .165 * K.hs * mix(1, .85, s.bulk) * (1 + s.foal * .2);
      const pth = [0, .18, .4, .65, .85, 1].map(t => [ea[0] + t * el * .12 - t * t * .01, ea[1] - .03 + t * el * 1.1, z + sg * (Math.sin(t * 2.6) * .016)]);
      tube(pth, [.030, .038, .040, .030, .016, .002].map(r => r * K.hs), [.75, 0, .66 * sg], .5, 4, .45, headSkin, () => [2, -.1, 0, 0]);
    }
    // Mähne
    const crest = t => { // t 0 = Genick, 1 = Widerrist
      const a = K.P0, b = K.nm, d = [K.N0[0] - .16, K.N0[1] + .1]; const q = t < .5 ? [mix(a[0], b[0], t * 2), mix(a[1], b[1], t * 2)] : [mix(b[0], d[0], t * 2 - 1), mix(b[1], d[1], t * 2 - 1)];
      let y = q[1], x = q[0], n = 0; const ux = -.62, uy = .78; while (field(P, x, y, 0) < -.012 && n++ < 200) { x += ux * .004; y += uy * .004; } return [x, y, 0];
    };
    const mlen = mix(.10, .62, s.mane) * mix(1, .3, s.foal), curl = s.curl ? 1 : 0;
    const nM = s.stand ? 22 : 17;
    for (let i = 0; i < nM; i++) {
      const t = i / (nM - 1), r = crest(t), l = s.stand ? .1 + .02 * Math.sin(t * 3.1) : mlen * (.75 + .35 * Math.sin(t * 2.6 + .4)) * (.85 + rnd() * .3), pth = [], rad = [], w0 = (s.stand ? .035 : .048 + s.mane * .018) * (1 - s.foal * .35), ph = rnd() * 6;
      if (s.stand || s.foal > .75) { for (let q = 0; q <= 4; q++) { const u = q / 4; pth.push([r[0] - u * l * .55, r[1] - .02 + u * l * .85, 0]); rad.push(w0 * [1, 1.05, .95, .7, .12][q]); } tube(pth, rad, [.75, .6, 0], .5, 1, .1 + (i % 2) * .05, p => near(p[0], p[1], .02)); continue; }
      const side = i % 6 === 5 ? -1 : 1, N = 7;
      for (let q = 0; q <= N; q++) { const u = q / N; let x = r[0] + .02 - u * l * .16 + Math.sin(u * (curl ? 13 : 4.5) + ph) * (curl ? .022 : .012) * u * 1.6, y = r[1] + .022 * Math.sin(Math.min(1, u * 5) * 1.57) - Math.max(0, u - .06) * l, z = .015 + Math.min(1, u * 4) * .02; let g = 0; while (field(P, x, y, z) < .012 + .012 * u && g++ < 90) z += .004; pth.push([x, y, z * side]); rad.push(w0 * [.7, 1, 1.05, 1, .9, .72, .45, .04][q]); }
      const sk = near(r[0], r[1], .01); tube(pth, rad, [1, .15, 0], .34, 1, .08 + (i % 3) * .045, (p, u) => u < .5 ? near(p[0], p[1], p[2] * .8) : near(mix(p[0], r[0], .3), mix(p[1], r[1], .5), p[2]));
    }
    // Schopf
    if (!s.stand || 1) for (let i = 0; i < 4; i++) { const zz = (i - 1.5) * .022, l = mix(.10, .30, s.mane) * mix(1, .4, s.foal) * K.hs, pth = [], rad = []; for (let q = 0; q <= 5; q++) { const u = q / 5, h = K.H(-.045 + u * l + .02, .10 + .02 * Math.sin(u * 3)); let x = h[0], y = h[1], g = 0; while (field(P, x, y, zz * (1 + u)) > .016 && g++ < 60) { x -= K.hf[0] * .004; y -= K.hf[1] * .004; } if (u < .12) y -= .01; pth.push([x, y, zz * (1 + u * .9)]); rad.push([.02, .028, .028, .024, .016, .002][q]); } tube(pth, rad, [0, 0, 1], .4, 1, .09 + (i % 2) * .05, headSkin); }
    // Schweif
    const tl = mix(.62, 1.12, Math.max(s.mane, .35)) * mix(1, .42, s.foal), nT = 11, D = K.dock;
    for (let i = 0; i < nT; i++) { const a = (i / (nT - 1) - .5) * 2, l = tl * (1 - Math.abs(a) * .22) * (.9 + rnd() * .15), pth = [], rad = [], ph = rnd() * 6; const layer = i % 2 ? .03 : 0;
      for (let q = 0; q <= 8; q++) { const u = q / 8, dn = Math.max(0, u - .08); pth.push([D[0] + .07 - Math.sin(Math.min(1, u * 2.6) * 1.57) * (.17 + layer) - u * .05 + Math.sin(u * (curl ? 14 : 5) + ph) * (curl ? .025 : .014), D[1] + .02 + Math.sin(Math.min(1, u * 5) * 3.14) * .03 - dn * l * 1.12, a * (.02 + Math.sin(u * 2.7) * (.075 + s.mane * .03))]); rad.push((.036 + s.mane * .014) * mix(1, .6, s.foal) * [.9, 1, 1.1, 1.2, 1.2, 1.05, .8, .5, .03][q]); }
      tube(pth, rad, [.35, 0, 1], .5, 1, .08 + (i % 3) * .045, (p, u) => { const w = cl((u - .25) * 2.2); return [[0, B.tail, B.tail2, 0], [u < .08 ? .5 : 0, (1 - w) * (u < .08 ? .5 : 1), w, 0]]; }); }
    // Behang
    if (s.feather > .22 && s.foal < .8) for (const [li, lx] of K.legX.entries()) for (const sg of [1, -1]) { const N = 9, fe = (s.feather - .1) * (1 - s.foal); for (let i = 0; i < N; i++) { const an = Math.PI * (.32 + 1.36 * i / (N - 1)), dx = Math.cos(an), dz = Math.sin(an) , w = K.lt, top = K.G(mix(.2, .40, fe)), pth = [], rad = []; const out = .042 * w; for (let q = 0; q <= 4; q++) { const u = q / 4, y = mix(top, .025 + (1 - fe) * .07, u), r = out + u * u * (.05 + .05 * fe) * w * .9; pth.push([lx + dx * r + u * .03, y, sg * K.zl + dz * r]); rad.push([.012, .024, .03, .026, .003][q] * w); }
      const bn = li ? (sg > 0 ? B.HL : B.HR) + 2 : (sg > 0 ? B.FL : B.FR) + 1; tube(pth, rad, [-dz, 0, dx], .5, 3, .34 + (i % 2) * .03, (p, u) => [[bn, bn + 1, 0, 0], [1 - u, u, 0, 0]], p => [p[1] / K.elbow, -1, 0, 0]); } }
    const g = new THREE.BufferGeometry(), at = (n, a, z, T = Float32Array) => g.setAttribute(n, new THREE.BufferAttribute(new T(a), z));
    at('position', pos, 3); at('normal', nor, 3); at('aC', aC, 4); at('aP', aP, 2); at('skinIndex', si, 4, Uint16Array); at('skinWeight', sw, 4); g.setIndex(idx);
    return { g, K };
  }

  const FUR = `uniform vec3 uBase,uPt,uMane,uSkin,uEye;uniform vec4 uSock,uFace,uG1,uG2,uG3;uniform float uSeed;`;
  // uG1: points, mealy, dun, dapple | uG2: roan, tobi, leopard, blanket | uG3: sheen, curly, shadeVar, fleck
  const FURMAIN = `
   float part=vP.x; id=vP.y; vec3 q=vR+uSeed*3.7; float lt=vC.x, ht=vC.y, hw=vC.w;
   float legI=vR.x>0.?(vR.z>0.?uSock.x:uSock.y):(vR.z>0.?uSock.z:uSock.w);
   float nz=(vn(q*9.)-.5); bool hairy=part>.5&&part<1.5;
   vec3 b=uBase; float body=smoothstep(.75,1.1,lt);
   b*=1.+(fbm(q*2.3)-.5)*.16;
   b=mix(b,b*1.13+.03,uG1.y*smoothstep(1.35,.95,lt)*smoothstep(.5,.85,lt)); 
   if(ht>0.) b=mix(b,mix(b,vec3(.96,.9,.8),.6),uG1.y*smoothstep(.72,.92,ht)*step(.5,hw));
   b=mix(b,uPt,uG1.x*smoothstep(.74,.42,lt+nz*.16)*(1.-uG1.z*.25));
   b=mix(b,uPt,uG1.x*.75*smoothstep(.74,.98,ht+nz*.12)*step(.5,hw));
   if(part>3.5&&part<4.5) b=mix(b,uPt,uG1.x*smoothstep(.0,1.,.45));
   if(uG1.z>0.){ float st=smoothstep(.034,.018,abs(vR.z)+nz*.012)*step(.35,vN.y)*step(1.2,lt)*step(vC.w,.4); b=mix(b,uPt,st*uG1.z*.9);
     float bar=smoothstep(.35,.7,sin(vR.y*62.+nz*6.))*smoothstep(.42,.55,lt)*smoothstep(.95,.75,lt); b=mix(b,uPt,bar*uG1.z*.55);}
   if(uG1.w>0.){vec2 v=vor(q*vec3(9.,9.,7.)); float r=smoothstep(.16,.46,v.x)*body*(1.-hw); b=mix(b,b*.70,r*uG1.w); b=mix(b,min(b*1.12+.05,1.),(1.-r)*body*uG1.w*.6);}
   if(uG3.w>0.){float v=vor(q*22.).x; b=mix(b,vec3(.42,.24,.16),smoothstep(.28,.18,v)*step(.55,vor(q*22.).y)*uG3.w);}
   float white=0.;
   if(uG2.x>0.){float r=vn(q*vec3(48.,30.,48.))*.65+vn(q*110.)*.35; float a=smoothstep(.95,1.25,lt)*(1.-hw)*(vR.x>.95?smoothstep(1.25,.95,vR.x):1.); b=mix(b,mix(b,vec3(.95,.93,.92),.42+.5*smoothstep(.42,.62,r)),uG2.x*a);}
   if(uG2.y>0.){float p=fbm(q*vec3(1.75,1.0,1.5)+3.); float t=smoothstep(.485,.505,p+nz*.05+smoothstep(.8,.3,lt)*.4-hw*.5-smoothstep(.2,.0,abs(vR.x-.55))*.05); white=max(white,t*uG2.y);}
   vec3 spotC=b;
   if(uG2.z>0.){float ext=smoothstep(uG2.w+.10,uG2.w-.02,vR.x+nz*.3+(vR.y>1.2?0.:.18)); vec2 v=vor(q*vec3(7.2,7.2,6.)); 
     float sp=smoothstep(.36,.31,v.x+nz*.05)*step(uG2.z>1.5?.86:.22,v.y); white=max(white,ext*(1.-sp)); }
   if(!hairy) {
     float wd=uFace.x*(1.+(vn(vec3(ht*7.,uSeed,1.))-.5)*.5); float az=abs(vR.z+(vn(vec3(ht*5.,uSeed,4.))-.5)*.012); float fr=smoothstep(-.02,.02,vC.z);
     float strp=smoothstep(wd+.004,wd-.004,az)*step(uFace.y,ht)*step(ht,uFace.z)*fr;
     float star=smoothstep(.034,.029,length(vec2(az,(ht-.26)*.6))+nz*.012)*uFace.w*fr;
     white=max(white,max(strp,star)*step(.35,hw));
     white=max(white,smoothstep(.03,-.03,lt-legI+nz*.05)*step(.01,legI));
   }
   vec3 w=vec3(.975,.965,.945); 
   c=mix(b,w,white);
   if(part<.5){ // Maulhaut
     float mz=smoothstep(.86,1.02,ht+nz*.1)*step(.5,hw); c=mix(c,mix(uSkin,vec3(.86,.66,.64),max(white,0.)),mz*.62);
     float ml=smoothstep(.006,.003,abs(vC.z+.036-(ht-.9)*.05))*step(.84,ht)*step(.5,hw); c=mix(c,c*.35,ml);
     if(vR.y<.072+nz*.006){ c=mix(vec3(.27,.23,.23),vec3(.80,.70,.58),step(.02,legI)); id=.36; c*=1.-.12*smoothstep(.3,.8,sin(vR.y*300.)); }
   }
   if(hairy){ float tob=uG2.y>0.?smoothstep(.49,.51,fbm(vR*vec3(1.75,1.,1.5)+uSeed*3.7+3.)):0.; if(uG2.z>0.&&vR.x<0.) tob=max(tob,.55); c=mix(uMane,w,tob*uG2.y+(uG2.z>0.?tob*.8:0.)); c*=1.+.10*sin(vR.x*90.+vR.y*22.+vP.y*70.); lift=.06;}
   if(uG3.y>0.&&part<.5&&hw<.3){float cu=sin(vR.x*70.+sin(vR.y*55.)*2.4+nz*5.); c*=1.-.13*smoothstep(.35,.9,cu)*smoothstep(.45,.7,lt);}
   if(part>4.5){ c=part<5.5?uEye:part<6.5?c*.0+vec3(.2,.15,.17):vec3(1.); lift=.5; }
   if(uG3.x>0.&&part<1.5){ vec3 V=normalize(cameraPosition-vW); float s=pow(max(dot(N,normalize(V+uL)),0.),14.); float s2=pow(max(dot(N,normalize(V+vec3(0.,1.2,0.))),0.),6.); c=mix(c,vec3(1.,.95,.80),(smoothstep(.25,.6,s)*.55+s2*.22)*uG3.x); }
  `;
  const cache = new Map();
  const col = h => new THREE.Color(h);
  /* look: {shape:{...}, h: Stockmaß in m, coat:{base,pt,mane,skin,eye,points,mealy,dun,dapple,roan,tobi,lp,blanket,sheen,curly,fleck,socks[4],face:{w,a,b,star}}, seed} */
  function create(look, shadowCol) {
    const key = JSON.stringify(look.shape); let e = cache.get(key);
    if (!e) { e = build(look.shape); e.n = 0; cache.set(key, e); } e.n++;
    const { K } = e, c = look.coat, V4 = (...a) => ({ value: new THREE.Vector4(...a) });
    const mat = Ink.mat({ pars: FUR, frag: FURMAIN, uniforms: { uBase: { value: col(c.base) }, uPt: { value: col(c.pt) }, uMane: { value: col(c.mane) }, uSkin: { value: col(c.skin) }, uEye: { value: col(c.eye) }, uSock: V4(...c.socks), uFace: V4(c.face.w, c.face.a, c.face.b, c.face.star), uG1: V4(c.points, c.mealy, c.dun, c.dapple), uG2: V4(c.roan, c.tobi, c.lp, c.blanket), uG3: V4(c.sheen, c.curly, 0, c.fleck), uSeed: { value: look.seed } } });
    const bones = [], mk = (par, j, z = 0) => { const b = new THREE.Bone(); b.userData.w = [j[0], j[1], z]; const p = par ? par.userData.w : [0, 0, 0]; b.position.set(j[0] - p[0], j[1] - p[1], z - p[2]); if (par) par.add(b); bones.push(b); return b; };
    const J = K.J, root = mk(null, [0, K.L * .87 + .3]), nk = mk(root, J.neck), n2 = mk(nk, J.neck2); mk(n2, J.head);
    for (const z of [1, -1]) { const a = mk(root, J.F0, z * K.zl), b = mk(a, J.F1, z * K.zl); mk(b, J.F2, z * K.zl); }
    for (const z of [1, -1]) { const a = mk(root, J.H0, z * K.zl), b = mk(a, J.H1, z * K.zl), d = mk(b, J.H2, z * K.zl); mk(d, J.H3, z * K.zl); }
    const t = mk(root, J.tail); mk(t, [J.tail[0] - .12, J.tail[1] - .3]);
    const mesh = new THREE.SkinnedMesh(e.g, mat), grp = new THREE.Group(), inner = new THREE.Group(); mesh.frustumCulled = false;
    inner.add(root); inner.add(mesh); grp.add(inner); inner.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones); mesh.bind(sk);
    if (shadowCol) { const sm = new THREE.SkinnedMesh(e.g, Ink.shadowMat(shadowCol)); sm.frustumCulled = false; inner.add(sm); sm.bind(sk, mesh.bindMatrix); }
    const sc = look.h / K.top; inner.scale.setScalar(sc);
    return { obj: grp, inner, bones, K, key, scale: sc, rootY: root.position.y, ph: Math.random(), t: Math.random() * 50, pose: { graze: 0 }, gait: 'idle', g: { idle: 1, walk: 0, trot: 0, canter: 0, graze: 0 }, jump: -1, act: 0,
      dispose() { mat.dispose(); if (--e.n <= 0) { e.g.dispose(); cache.delete(key); } grp.removeFromParent(); } };
  }
  const S = Math.sin, C = Math.cos, TAU = 6.2832;
  const GA = { walk: { st: 1.75, a: .36, kn: .75, ph: [.0, .5, .75, .25] }, trot: { st: 2.7, a: .48, kn: 1.15, ph: [0, .5, .5, 0] }, canter: { st: 4.1, a: .66, kn: 1.25, ph: [.12, 0, .62, .5] } };
  // speed in m/s, jump 0..1 = Flugphase, act = Figur (Dressur) 0..1
  function animate(h, dt, speed = 0) {
    const g = h.g; h.t += dt; for (const k in g) g[k] += ((h.gait === k ? 1 : 0) - g[k]) * Math.min(1, dt * (k === 'graze' || h.gait === 'graze' ? 2 : 5));
    const b = h.bones, sc = h.scale, main = g.canter > .5 ? 'canter' : g.trot > .4 ? 'trot' : 'walk';
    h.ph = (h.ph + dt * speed / (GA[main].st * sc * (main === 'canter' ? 1.15 : 1))) % 1;
    const t = h.t, br = S(t * 1.5) * .5 + .5; for (const q of b) q.rotation.set(0, 0, 0);
    let bob = 0, pitch = 0, nk = 0, n2 = 0, hd = 0;
    for (const k of ['walk', 'trot', 'canter']) { const w = g[k]; if (w < .01) continue; const G = GA[k], boost = 1 + h.act * .9;
      G.ph.forEach((p, i) => { const f = (h.ph + p) % 1 * TAU, front = i < 2, base = front ? 4 + i * 3 : 10 + (i - 2) * 4, sw = C(f) * G.a * w * (h.act ? 1 - h.act * .35 : 1), lift = Math.max(0, S(f + Math.PI + .3)) * w * G.kn * boost;
        if (front) { b[base].rotation.z += sw + lift * .38; b[base + 1].rotation.z -= lift * 1.25; b[base + 2].rotation.z -= lift * .75 - Math.max(0, S(f)) * .22 * w; }
        else { b[base].rotation.z += sw * .82 + lift * .34; b[base + 1].rotation.z -= lift * .62; b[base + 2].rotation.z += lift * .72; b[base + 3].rotation.z -= lift * .8 - Math.max(0, S(f)) * .2 * w; } });
      if (k === 'walk') { bob += S(h.ph * TAU * 2) * .012 * w; nk += S(h.ph * TAU * 2 + .8) * .05 * w; }
      if (k === 'trot') { bob += Math.abs(S(h.ph * TAU)) * .055 * w * boost; nk += .06 * w; hd -= .1 * w; }
      if (k === 'canter') { bob += S(h.ph * TAU + .6) * .07 * w; pitch += S(h.ph * TAU + 2.2) * .075 * w; nk += (S(h.ph * TAU + .2) * .1 - .22) * w; hd += .16 * w; } }
    const id = g.idle; nk += (S(t * .37) * .05 + br * .012) * id; hd += S(t * .53 + 1) * .07 * id; b[1].rotation.y += S(t * .23) * .22 * id; b[3].rotation.y += S(t * .31 + 2) * .14 * id;
    if (id > .1) { const w = id * cl(S(t * .11) * 3); b[14].rotation.z += .1 * w; b[15].rotation.z -= .28 * w; b[16].rotation.z += .42 * w; b[17].rotation.z -= .55 * w; }
    const gz = g.graze; if (gz > .01) { const lg = cl((h.K.L - .9) * 1.2, 0, .3); nk -= (1.22 + lg) * gz; n2 -= .62 * gz; hd += (.98 + S(t * 2.6) * .05) * gz; b[1].rotation.y += S(t * .4) * .12 * gz; b[4].rotation.z += .16 * gz; b[7].rotation.z -= .16 * gz; }
    if (h.act > 0 && h.rear) { pitch += .75 * h.act; for (const i of [4, 7]) { b[i].rotation.z += (.75 + (i > 4 ? .25 : 0)) * h.act; b[i + 1].rotation.z -= 1.5 * h.act; b[i + 2].rotation.z -= .5 * h.act; } for (const i of [10, 14]) b[i].rotation.z -= .55 * h.act; n2 -= .1 * h.act; hd -= .3 * h.act; }
    else if (h.act > 0) { nk += .16 * h.act; hd -= .3 * h.act; }
    let y = 0; if (h.jump >= 0) { const u = h.jump, a = S(u * Math.PI); y = a * (h.jumpH || 1); pitch += C(u * Math.PI) * .42; for (const i of [4, 7]) { b[i].rotation.z = mix(b[i].rotation.z, 1.05, a); b[i + 1].rotation.z = mix(b[i + 1].rotation.z, -1.9, a); } for (const i of [10, 14]) { const q = S(cl(u * 1.25 - .25) * Math.PI); b[i].rotation.z = mix(b[i].rotation.z, -.5 + q * .5, a); b[i + 2].rotation.z = mix(b[i + 2].rotation.z, .9, q); b[i + 1].rotation.z = mix(b[i + 1].rotation.z, -.5, q); } nk -= .25 * a; }
    b[1].rotation.z += nk; b[2].rotation.z += n2 + br * .01; b[3].rotation.z += hd;
    const run = g.canter * .75 + g.trot * .35 + (h.jump >= 0 ? .4 : 0); b[18].rotation.z += -run * .7 ; b[18].rotation.x += S(t * 1.9) * (.05 + .16 * Math.max(0, S(t * .45))); b[19].rotation.z += -run * .25 + S(t * 3 + 1) * .05; b[19].rotation.x += S(t * 1.9 - .7) * .12;
    b[0].position.y = h.rootY + bob - (h.rear ? h.act * .02 : 0); b[0].rotation.z = pitch; h.inner.position.y = y;
  }
  return { create, animate, build };
})();
