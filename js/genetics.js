/* Vererbung: Farbgene nach Mendel, Körperbau und Talente als Wertepaare. */
if (typeof require !== 'undefined' && typeof D === 'undefined') globalThis.D = require('./data.js');
const Gen = (() => {
  const rnd = Math.random, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), pick = a => a[Math.floor(rnd() * a.length)];
  const gauss = s => (rnd() + rnd() + rnd() + rnd() - 2) * s * 1.7;
  const KE = Object.keys(D.loci), SK = D.stats.map(s => s[0]);
  const avg = p => (p[0] + p[1]) / 2;

  function fresh(bid, boost = 0) { // neues Pferd einer Rasse
    const b = D.breed[bid], g = {}, q = {}, st = {};
    for (const l of KE) { const f = b.genes[l] ?? (l === 'P' ? .5 : l === 'Fl' ? .1 : 0); g[l] = [rnd() < f ? 1 : 0, rnd() < f ? 1 : 0]; }
    D.shape.forEach((k, i) => { const m = b.shape[i], s = k === 'h' ? m * .022 : k === 'stand' ? 0 : ['sock', 'face', 'shade'].includes(k) ? .2 : .07, lim = v => k === 'h' ? v : cl(v); q[k] = [lim(m + gauss(s)), lim(m + gauss(s))]; });
    SK.forEach((k, i) => st[k] = [0, 0].map(() => cl(b.stats[i] * .88 + boost + gauss(7), 5, 99)));
    return { g, q, st, breed: bid, comp: { [bid]: 1 }, gen: 0, ...marks() };
  }
  const marks = () => ({ seed: +(rnd() * 97 + .5).toFixed(2), mk: [rnd(), rnd(), rnd(), rnd(), rnd(), rnd()].map(v => +v.toFixed(3)) });

  function gamete(p) { const o = { g: {}, q: {}, st: {} }; for (const l of KE) o.g[l] = pick(p.g[l]); for (const k in p.q) o.q[k] = pick(p.q[k]); for (const k of SK) o.st[k] = pick(p.st[k]); return o; }
  // care 0..1: Zuchtberatung verbessert die Chance auf die bessere Anlage; inb: Inzucht 0..1
  function cross(sire, dam, care = 0, inb = 0) {
    const a = gamete(sire), b = gamete(dam), f = { g: {}, q: {}, st: {} };
    for (const l of KE) f.g[l] = [a.g[l], b.g[l]];
    for (const k of D.shape) { const s = k === 'h' ? 2 : k === 'stand' ? 0 : .035; f.q[k] = [a.q[k], b.q[k]].map(v => k === 'h' ? cl(v + gauss(s), 80, 195) : cl(v + gauss(s))); }
    const mixed = sire.breed !== dam.breed;
    for (const k of SK) f.st[k] = [[a, sire], [b, dam]].map(([gm, p]) => { let v = gm.st[k]; if (rnd() < care * .5) v = Math.max(...p.st[k]); return cl(v + gauss(4.5) + 1.2 + (mixed ? 1.3 : 0) - inb * 14, 5, 99.5); });
    return Object.assign(f, marks(), lineage(sire, dam));
  }
  function lineage(s, d) {
    const comp = {}; for (const p of [s, d]) for (const k in p.comp) comp[k] = (comp[k] || 0) + p.comp[k] / 2;
    const gen = Math.max(s.gen, d.gen) + 1; let breed = 'mix';
    const cu = x => x.breed.startsWith('own'), pure = x => D.breed[x.breed];
    if (s.breed === d.breed && s.breed !== 'mix') breed = s.breed;
    else if (cu(s) && !cu(d) && related(s, d) || cu(d) && !cu(s) && related(s, d)) breed = cu(s) ? s.breed : d.breed;
    else if (pure(s) && pure(d)) { const c = D.crosses.find(c => c.a === s.breed && c.b === d.breed || c.b === s.breed && c.a === d.breed); if (c) breed = c.id; }
    return { comp, gen, breed };
  }
  // Fremdblut in eine eigene Rasse: erlaubt, wenn alle Ursprungsrassen des Partners schon enthalten sind
  const related = (a, b) => { const [c, o] = a.breed.startsWith('own') ? [a, b] : [b, a]; return Object.keys(o.comp).every(k => c.comp[k] > .04); };

  const n = (g, l) => g[l][0] + g[l][1];
  function color(g) {
    const E = n(g, 'E') > 0, A = n(g, 'A') > 0, cr = n(g, 'Cr'), d = n(g, 'D') > 0, ch = n(g, 'Ch') > 0, z = n(g, 'Z') > 0 && E, i = !E ? 0 : A ? 1 : 2;
    let base;
    if (cr === 2) base = ['Cremello', 'Perlino', 'Smoky Cream'][i];
    else if (ch) base = cr ? 'Ivory-Champagner' : ['Gold-Champagner', 'Amber-Champagner', 'Classic-Champagner'][i];
    else if (cr && d) base = ['Dunalino', 'Dunskin', 'Rauchfalbe'][i];
    else if (cr) base = ['Palomino', 'Buckskin', 'Rauchrappe'][i];
    else if (d) base = z ? 'Silberfalbe' : ['Rotfalbe', 'Braunfalbe', 'Mausfalbe'][i];
    else if (z) base = A ? 'Silberbrauner' : 'Silberrappe';
    else base = !E && n(g, 'Fl') === 2 ? 'Lichtfuchs' : ['Fuchs', 'Brauner', 'Rappe'][i];
    const pat = [], lp = n(g, 'Lp');
    if (n(g, 'G')) pat.push('Schimmel'); if (n(g, 'Rn')) pat.push('Stichelhaar'); if (n(g, 'To')) pat.push('Schecke');
    if (lp) pat.push(lp === 2 && n(g, 'P') ? 'Weißtiger' : n(g, 'P') ? 'Volltiger' : 'Schabrackentiger');
    const tr = []; if (n(g, 'Cu')) tr.push('Locken'); if (n(g, 'Sh') === 2) tr.push('Metallglanz'); if (n(g, 'Bl') === 2) tr.push('Blaue Augen');
    return { base, pat, tr };
  }
  function colorName(g) { const c = color(g); return [c.base, ...c.pat].join(', '); }
  const stand = h => avg(h.q.stand) > .45;
  const features = h => { const c = color(h.g); return [c.base, ...c.pat, ...c.tr, ...(stand(h) ? ['Stehmähne'] : [])]; };

  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), mixc = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const PAL = { // Fell, Langhaar, Beine/Maul, Punkte?
    Fuchs: ['#b0602f', '#9c4f26', '#8a4524', 0], Lichtfuchs: ['#c07b3e', '#f3e3bd', '#a5642f', 0], Brauner: ['#84482a', '#2a2020', '#2a2020', 1], Rappe: ['#322d31', '#232025', '#262228', 0],
    Palomino: ['#e2b05f', '#fdf3dc', '#d19c4c', 0], Buckskin: ['#d9b06d', '#2e2422', '#2e2422', 1], Rauchrappe: ['#46393a', '#2e2628', '#352b2d', 0], Cremello: ['#f6e8cb', '#fffaf0', '#f0dcb8', 0], Perlino: ['#f3e2c0', '#ecc793', '#e6bf8c', .6], 'Smoky Cream': ['#eedcc0', '#e0c39b', '#dcbd98', .4],
    Rotfalbe: ['#d9955f', '#a85630', '#a4532e', .7], Braunfalbe: ['#d3b083', '#3a2b26', '#3a2b26', 1], Mausfalbe: ['#a39c97', '#2f2a2c', '#2f2a2c', 1], Dunalino: ['#ecc98c', '#fbf0d8', '#cf9a54', .5], Dunskin: ['#e2c794', '#473630', '#473630', 1], Rauchfalbe: ['#b9aa99', '#40352f', '#40352f', 1],
    'Gold-Champagner': ['#dba94e', '#faeccb', '#c9953f', 0], 'Amber-Champagner': ['#cfa568', '#7a5a43', '#7a5a43', .9], 'Classic-Champagner': ['#a08a74', '#75604f', '#7a6552', .5], 'Ivory-Champagner': ['#efdcb6', '#fff7e6', '#e2c594', .3], Silberbrauner: ['#93542f', '#ddd0bd', '#6d5347', .8], Silberrappe: ['#5a4238', '#d9cfc4', '#4d3a33', 0], Silberfalbe: ['#bba58e', '#e3dacd', '#7d6a5c', .8]
  };
  // Aussehen für das 3D-Modell; age in Saisons
  function look(h, age = 20) {
    const c = color(h.g), q = {}, f = cl(1 - age / 8); for (const k of D.shape) q[k] = avg(h.q[k]);
    let [base, mane, pt, points] = PAL[c.base]; const has = p => c.pat.includes(p), dark = (q.shade - .5) * .5;
    base = dark < 0 ? mixc(base, '#1d1517', -dark) : mixc(base, '#ffe9c4', dark * .7);
    let mealy = q.mealy, dapple = 0, fleck = 0, skin = ['Cremello', 'Perlino', 'Smoky Cream', 'Ivory-Champagner', 'Gold-Champagner'].includes(c.base) ? '#d9a596' : '#4b3d40';
    if (f > .3) { base = mixc(base, '#d8b98c', .18 * f); mane = mixc(mane, '#7a614e', .3 * f); }
    if (has('Schimmel')) { const p = cl((age - 1) / 30 * (.7 + h.mk[4] * .8)), G = '#a9a9b2'; base = p < .5 ? mixc(base, G, p * 1.7) : mixc(mixc(base, G, .85), '#f5f4f2', cl((p - .5) * 2.1)); pt = p < .5 ? mixc(pt, '#6c6c76', p) : mixc('#6c6c76', '#dddde0', (p - .5) * 2); mane = p < .4 ? mixc(mane, '#7b7b85', p * 1.5) : mixc('#7b7b85', '#f7f6f3', cl((p - .4) * 1.9)); dapple = cl(1 - Math.abs(p - .42) * 2.6); if (h.mk[5] > .6) fleck = cl((p - .6) * 2); points = Math.max(points * (1 - p * .6), .35 * (1 - p)); }
    const s = q.sock, sv = i => { const v = s * 1.25 - h.mk[i] * .72; return v < .06 ? 0 : +cl(.13 + v * .62, 0, .72).toFixed(2); };
    let socks = [0, 1, 2, 3].map(sv); if (has('Schecke')) socks = socks.map((v, i) => Math.max(v, .5 + h.mk[i] * .25));
    const fv = q.face * 1.2 - h.mk[4] * .7, face = { w: 0, a: .12, b: .9, star: 0 };
    if (fv > .02) face.star = 1; if (fv > .22) { face.w = .012 + (fv - .22) * .05; face.a = .2; face.b = .5 + h.mk[5] * .5; } if (fv > .5) { face.w = .034 + (fv - .5) * .04; face.a = .05; face.b = 1.05; }
    const lp = h.g.Lp[0] + h.g.Lp[1], r2 = v => Math.round(v * 50) / 50;
    const coat = { base, pt, mane, skin, eye: n(h.g, 'Bl') === 2 || c.base === 'Cremello' ? '#6fa3c8' : '#2c1b16', points, mealy, dun: n(h.g, 'D') ? 1 : 0, dapple, roan: has('Stichelhaar') ? 1 : 0, tobi: has('Schecke') ? 1 : 0, lp, blanket: lp ? (n(h.g, 'P') ? 9 : -.12 + h.mk[4] * .35) : 0, sheen: c.tr.includes('Metallglanz') ? 1 : 0, curly: c.tr.includes('Locken') ? 1 : 0, fleck, socks, face };
    return { shape: { bulk: r2(q.bulk), legs: r2(q.legs), arch: r2(q.arch), dish: r2(q.dish), mane: r2(q.mane), feather: r2(q.fea), curl: coat.curly, stand: q.stand > .45 ? 1 : 0, foal: Math.round(f * 8) / 8 }, h: q.h / 100 * (.62 + .38 * Math.pow(1 - f, .75)), coat, seed: h.seed };
  }
  // Farbvorschau: exakte Wahrscheinlichkeiten je Merkmal aus Stichprobe
  function forecast(sire, dam, N = 500) { const m = {}, p = {}; for (let i = 0; i < N; i++) { const g = {}; for (const l of KE) g[l] = [pick(sire.g[l]), pick(dam.g[l])]; const c = color(g); m[c.base] = (m[c.base] || 0) + 1 / N; for (const x of [...c.pat, ...c.tr]) p[x] = (p[x] || 0) + 1 / N; } const s = o => Object.entries(o).sort((a, b) => b[1] - a[1]); return { base: s(m), extra: s(p) }; }
  return { fresh, cross, lineage, color, colorName, features, look, forecast, avg, stand, gauss, pick, cl, rnd, SK, KE };
})();
if (typeof module !== 'undefined') module.exports = Gen;
