/* Vererbung: Farbgene nach Mendel, Körperbau und Talente als Wertepaare. */
if (typeof require !== 'undefined' && typeof D === 'undefined') globalThis.D = require('./data.js');
const Gen = (() => {
  const rnd = Math.random, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), pick = a => a[Math.floor(rnd() * a.length)];
  const gauss = s => (rnd() + rnd() + rnd() + rnd() - 2) * s * 1.7;
  const KE = Object.keys(D.loci), SK = D.stats.map(s => s[0]);
  const avg = p => (p[0] + p[1]) / 2, LETHAL = ['Fr', 'Wf', 'Ca'], r3 = v => Math.round(v * 1000) / 1000;
  const TS = [.2, .38, .62, .8], TB = .85, SICHTBAR = .4; // Grenzen der fünf Farbtöne, Gewicht der Einzelanlage gegenüber der Rasse, ab wann Ruß und Äpfel auffallen

  // Körperbau und Leistung hängen zusammen: Masse zieht, lange leichte Beine springen und rennen
  const fitOf = q => { const b = q.bulk, l = q.legs, x = Math.max(0, b - .5), y = Math.max(0, b - .6); return { tempo: 1 - .55 * y + .10 * (l - .5), ausd: 1 - .28 * y, spr: 1 - .62 * x + .10 * (l - .5), gang: 1 - .10 * y + .04 * (q.arch - .5), nerv: 1, ext: 1, zug: .78 + .36 * b + .06 * (q.h - 155) / 25 }; };
  const body = h => Object.fromEntries(D.shape.map(k => [k, avg(h.q[k])])), fit = h => fitOf(body(h));
  const shapeOf = comp => { const q = {}; D.shape.forEach((k, i) => q[k] = Object.entries(comp).reduce((a, [b, w]) => a + D.breed[b].shape[i] * w, 0)); return q; };

  /* Gene einer Rasse auswürfeln, ohne Fehlfarben, die das Zuchtbuch nicht einträgt (D.farbNie). oft: Gene, bei denen seltene Varianten häufiger fallen;
     was es in der Rasse gar nicht gibt, kommt auch dann nicht vor */
  const GRUND = ['E', 'A', 'Cr', 'D', 'Ch', 'Z', 'Fl', 'Mu', 'Prl'], MUST = { Rabicano: ['Rb'], 'Feiner Aalstrich': ['Nd'], Schimmel: ['G'], Stichelhaar: ['Rn'], Schecke: ['To'], Rahmenschecke: ['Fr'], 'Splash-Schecke': ['Sp'], Sabino: ['Sb'], Sabinoweiß: ['Sb'], Volltiger: ['Lp', 'P'], Schabrackentiger: ['Lp', 'P'], Weißtiger: ['Lp', 'P'] };
  function gene(bid, oft) { const b = D.breed[bid], nie = D.farbNie[bid]; let g; for (let v = 0; v < 60; v++) { g = {}; for (const l of KE) { let f = b.genes[l] ?? (l === 'P' ? .5 : l === 'Fl' ? .1 : 0); if (oft?.includes(l) && f > 0 && f < 1) f = cl(f, l === 'E' ? .4 : .35, l === 'E' ? .6 : .65); g[l] = [rnd() < f ? 1 : 0, rnd() < f ? 1 : 0]; } for (const l in D.kette) g[l] = g[l].map((v, i) => g[D.kette[l]][i] ? 0 : v); for (const l of LETHAL) if (n(g, l) === 2) g[l] = [1, 0]; /* reinerbig nicht lebensfähig */ if (!nie || !nie(l => n(g, l))) break; } return g; }
  const zeigt = g => { const c = color(g); return [c.base, ...c.pat]; };
  // Ein Tier in Wunschfarbe. Wer eine Grundfarbe sucht, will sie auch sehen: Schimmel und fast weiße Tiger verdecken sie und scheiden dann aus, wenn die Rasse es zulässt
  function geneIn(bid, farbe) { const oft = MUST[farbe] || GRUND, frei = !MUST[farbe] && (D.breed[bid].genes.G || 0) < .95; let g, da = null; for (let i = 0; i < 400; i++) { g = gene(bid, i < 40 ? null : oft); const z = zeigt(g); if (!z.includes(farbe)) continue; if (!frei || !z.some(x => x === 'Schimmel' || x === 'Weißtiger' || x === 'Sabinoweiß')) return g; da ||= g; } return da || g; }
  /* Farben und Zeichnungen einer Rasse: [Name, Anteil]. Der Anteil ist 0, wenn die Farbe erlaubt ist, aber in einer Stichprobe nicht vorkam */
  const farbMemo = {}; function farben(bid) { if (farbMemo[bid]) return farbMemo[bid]; const m = {}, N = 700; for (let i = 0; i < N; i++) { const g = gene(bid), h = { g, x: nuNeu(bid), q: { shade: schattNeu(bid) } }; const z = zeigt(g); for (const c of z.concat(nuancen(h, z[0]))) m[c] = (m[c] || 0) + 1 / N; } const da = Object.keys(D.breed[bid].genes).filter(l => D.breed[bid].genes[l] >= .005); for (let i = 0; i < 500; i++) for (const c of zeigt(gene(bid, i % 2 ? GRUND.filter(l => da.includes(l)) : da))) m[c] ??= 0; return farbMemo[bid] = Object.entries(m).sort((a, b) => b[1] - a[1]); }

  // Farbton, Ruß und Äpfel auswürfeln; der mittlere Farbton der Rasse steht in shape
  const SI = D.shape.indexOf('shade'), schattNeu = bid => { const m = D.breed[bid].shape[SI]; return [0, 0].map(() => cl(m + gauss(.2))); }, nuNeu = bid => ({ ton: [0, 0].map(() => r3(cl(.5 + gauss(.26)))), russ: [0, 0].map(() => r3(cl(.45 + gauss(.27)))), apf: [0, 0].map(() => r3(cl((bid === 'rocky' ? .6 : .45) + gauss(.27)))) });
  // Sucht jemand einen bestimmten Farbton, Sooty oder Äpfel: passende Grundfarbe und Anlage dazu
  function nuWunsch(bid, farbe) {
    const ti = ['Fuchs', 'Brauner', 'Rappe'].find(b => D.ton[b].includes(farbe)), da = farben(bid), hat = c => (da.find(e => e[0] === c) || [0, 0])[1] > 0;
    if (ti) { const i = D.ton[ti].indexOf(farbe), G = [0, ...TS, 1]; return { g: geneIn(bid, ti === 'Fuchs' && hat('Lichtfuchs') && (!hat('Fuchs') || rnd() < .5) ? 'Lichtfuchs' : ti), t: G[i] + (G[i + 1] - G[i]) * (.2 + rnd() * .6) }; }
    let g; for (let v = 0; v < 60; v++) { g = gene(bid); if (nuancen({ g, x: { ton: [.5, .5], russ: [1, 1], apf: [1, 1] }, q: { shade: [.5, .5] } }).includes(farbe)) break; } return { g, k: farbe === 'Sooty' ? 'russ' : 'apf' };
  }

  function fresh(bid, boost = 0, farbe = '') { // neues Pferd einer Rasse, auf Wunsch in einer bestimmten Farbe
    const nu = farbe && (D.toene.includes(farbe) || /^(Sooty|Äpfelung)$/.test(farbe)) ? nuWunsch(bid, farbe) : null, b = D.breed[bid], g = nu ? nu.g : farbe ? geneIn(bid, farbe) : gene(bid), q = {}, st = {};
    D.shape.forEach((k, i) => { const m = b.shape[i], s = k === 'h' ? m * .022 : k === 'stand' ? 0 : k === 'sock' && !m || k === 'face' && m <= .05 ? .03 : ['sock', 'face', 'shade'].includes(k) ? .2 : .07, lim = v => k === 'h' ? v : cl(v); q[k] = [lim(m + gauss(s)), lim(m + gauss(s))]; });
    const bf = fitOf(shapeOf({ [bid]: 1 })); SK.forEach((k, i) => st[k] = [0, 0].map(() => cl((b.stats[i] * .88 + boost + gauss(7)) / bf[k], 5, 99)));
    const x = {}; for (const k of D.xkeys) x[k] = [0, 0].map(() => +cl((k === 'ekz' ? D.ekz[bid] ?? .34 : .5) + gauss(.16)).toFixed(3));
    Object.assign(x, nuNeu(bid)); if (nu?.k) x[nu.k] = [0, 0].map(() => r3(cl(.86 + gauss(.06)))); if (nu?.t !== undefined) { const t = .5 + (nu.t - avg(q.shade)) / TB, u = cl(t); x.ton = [r3(u), r3(u)]; q.shade = q.shade.map(v => cl(v + (t - u) * TB)); }
    return { g, q, st, x, breed: bid, comp: { [bid]: 1 }, gen: 0, ...marks() };
  }
  const marks = () => ({ seed: +(rnd() * 97 + .5).toFixed(2), mk: [rnd(), rnd(), rnd(), rnd(), rnd(), rnd()].map(v => +v.toFixed(3)) });

  function gamete(p) { const o = { g: {}, q: {}, st: {}, x: {} }; for (const k of D.xkeys) o.x[k] = pick(p.x?.[k] || [.5, .5]); const ch = {}; for (const l of KE) { const k = D.kette[l] || l, i = ch[k] ??= rnd() < .5 ? 0 : 1; o.g[l] = (p.g[l] || [0, 0])[i]; } for (const k of D.nkeys) o.x[k] = pick(nu(p, k)); for (const k in p.q) o.q[k] = pick(p.q[k]); for (const k of SK) o.st[k] = pick(p.st[k]); return o; }
  // care 0..1: Zuchtberatung verbessert die Chance auf die bessere Anlage; inb: Inzucht 0..1
  function cross(sire, dam, care = 0, inb = 0) {
    const a = gamete(sire), b = gamete(dam), f = { g: {}, q: {}, st: {}, x: {} };
    for (const l of KE) f.g[l] = [a.g[l], b.g[l]]; for (const k of D.xkeys) f.x[k] = [a.x[k], b.x[k]].map(v => +cl(v + gauss(.045) - (k === 'fund' ? inb * .12 : 0)).toFixed(3)); for (const k of D.nkeys) f.x[k] = [a.x[k], b.x[k]].map(v => r3(cl(v + gauss(.045))));
    const mum = (avg(dam.q.h) - avg(sire.q.h)) * .05; // Die Mutter bestimmt die Größe stärker: kleine Stuten bekommen kleinere Fohlen
    for (const k of D.shape) { const s = k === 'h' ? 2 : k === 'stand' ? 0 : .035; f.q[k] = [a.q[k], b.q[k]].map(v => k === 'h' ? cl(v + mum + gauss(s), 80, 195) : cl(v + gauss(s))); }
    const mixed = sire.breed !== dam.breed;
    /* Rückkehr zur Mitte: Je außergewöhnlicher eine Anlage schon ist, desto eher liegt das Fohlen etwas darunter. So geht es über viele Generationen voran,
       das eine perfekte Pferd gibt es aber nicht. */
    const mitte = v => v > 68 ? Math.pow((v - 68) / 10, 1.6) * 1.05 : 0;
    for (const k of SK) f.st[k] = [[a, sire], [b, dam]].map(([gm, p]) => { let v = gm.st[k]; if (rnd() < care * .5) v = Math.max(...p.st[k]); return cl(v + gauss(4.5) + 1.2 + (mixed ? 1.3 : 0) - inb * 14 - mitte(v), 5, 99.5); });
    return Object.assign(f, marks(), lineage(sire, dam));
  }
  /* Anerkannte Kreuzungen: Es zählt allein das Blut. anteil() liefert die Prozente beider Seiten oder null, wenn eine Rasse dabei ist, die dort nicht
     zugelassen ist. Spuren unter einem halben Prozent zählen nicht. */
  const anteil = (c, comp) => { const v = [0, 0, 0]; for (const k in comp) { if (comp[k] < .005) continue; const i = c.A.includes(k) ? 0 : c.B.includes(k) ? 1 : c.X.includes(k) ? 2 : 3; if (i > 2) return null; v[i] += comp[k] * 100; } return v[0] > 0 && v[1] > 0 ? v : null; };
  const imBuch = (c, comp) => { const v = anteil(c, comp), e = .01; return !!v && v[0] >= c.pa[0] - e && v[0] <= c.pa[1] + e && v[1] >= c.pb[0] - e && v[1] <= c.pb[1] + e && v[2] <= c.px + e; };
  const crossOf = (comp, eltern = []) => (D.crosses.find(c => eltern.includes(c.id) && imBuch(c, comp)) || D.crosses.find(c => imBuch(c, comp)))?.id || 'mix';
  function lineage(s, d) {
    const comp = {}; for (const p of [s, d]) for (const k in p.comp) comp[k] = (comp[k] || 0) + p.comp[k] / 2;
    const gen = Math.max(s.gen, d.gen) + 1; let breed = 'mix';
    const cu = x => x.breed.startsWith('own');
    if (s.breed === d.breed && s.breed !== 'mix') breed = s.breed;
    else if (cu(s) && !cu(d) && related(s, d) || cu(d) && !cu(s) && related(s, d)) breed = cu(s) ? s.breed : d.breed;
    else breed = crossOf(comp, [s.breed, d.breed]);
    return { comp, gen, breed };
  }
  // Fremdblut in eine eigene Rasse: erlaubt, wenn alle Ursprungsrassen des Partners schon enthalten sind
  const related = (a, b) => { const [c, o] = a.breed.startsWith('own') ? [a, b] : [b, a]; return Object.keys(o.comp).every(k => c.comp[k] > .04); };

  const n = (g, l) => g[l] ? g[l][0] + g[l][1] : 0;
  /* Schattierung. Ältere Spielstände kannten die drei Anlagen noch nicht: nuAlt leitet sie aus den Zufallswerten ab, die damals das Fell bestimmten, so behält jedes Pferd sein Aussehen */
  const nuAlt = h => { const M = h.mk || [], d = ((M[1] ?? .5) - .5) * .3, p = v => [r3(cl(v + d)), r3(cl(v - d))]; return { ton: p((h.seed || 0) * 7.31 % 1), russ: p((M[2] ?? .3) - .05), apf: p((M[3] ?? .3) * .8) }; };
  const nu = (h, k) => h.x?.[k] || nuAlt(h)[k], tonOf = h => cl(avg(h.q.shade) + (avg(nu(h, 'ton')) - .5) * TB), tonI = t => TS.filter(x => t >= x).length;
  const DOPPELT = ['Cremello', 'Perlino', 'Smoky Cream', 'Cream-Pearl', 'Ivory-Champagner'], weiss = (g, b) => n(g, 'G') || DOPPELT.includes(b);
  // Sichtbare Stärke 0..1. Ruß legt schwarzes Haar über helleres Fell, am Rappen sieht man ihn nicht. Silber und Ruß begünstigen Äpfel, am Falben bleiben sie zart
  const russOf = (h, b = color(h.g).base) => { return weiss(h.g, b) || /[Rr]appe|Smoky/.test(b) ? 0 : cl((avg(nu(h, 'russ')) - .5) * 2.2); };
  const apfelOf = (h, b = color(h.g).base) => weiss(h.g, b) ? 0 : cl((avg(nu(h, 'apf')) - .55) * 2.6 + russOf(h, b) * .12 + (n(h.g, 'Z') && n(h.g, 'E') ? .12 : 0)) * (n(h.g, 'D') ? .55 : 1);
  const nuancen = (h, b = color(h.g).base) => { const i = tonI(tonOf(h)), t = D.ton[b]?.[i]; return [...(t ? [t] : []), ...(apfelOf(h, b) >= SICHTBAR ? ['Äpfelung'] : []), ...(i && russOf(h, b) >= SICHTBAR ? ['Sooty'] : [])]; };
  function color(g) {
    const E = n(g, 'E') > 0, A = n(g, 'A') > 0, cr = n(g, 'Cr'), d = n(g, 'D') > 0, ch = n(g, 'Ch') > 0, prl = n(g, 'Prl'), z = n(g, 'Z') > 0 && E, i = !E ? 0 : A ? 1 : 2;
    let base;
    if (cr === 2) base = ['Cremello', 'Perlino', 'Smoky Cream'][i];
    else if (cr && prl) base = 'Cream-Pearl';
    else if (prl === 2) base = ['Pearl-Fuchs', 'Pearl-Brauner', 'Pearl-Rappe'][i];
    else if (ch) base = cr ? 'Ivory-Champagner' : ['Gold-Champagner', 'Amber-Champagner', 'Classic-Champagner'][i];
    else if (cr && z && !d) base = A ? 'Silberbuckskin' : 'Silber-Rauchrappe';
    else if (cr && d) base = ['Dunalino', 'Dunskin', 'Rauchfalbe'][i];
    else if (cr) base = ['Palomino', 'Buckskin', 'Rauchrappe'][i];
    else if (d) base = z ? 'Silberfalbe' : ['Rotfalbe', 'Braunfalbe', 'Mausfalbe'][i];
    else if (z) base = A ? 'Silberbrauner' : 'Silberrappe';
    else base = !E && n(g, 'Mu') === 2 ? 'Mushroom' : !E && n(g, 'Fl') === 2 ? 'Lichtfuchs' : ['Fuchs', 'Brauner', 'Rappe'][i];
    const pat = [], lp = n(g, 'Lp');
    if (n(g, 'G')) pat.push('Schimmel'); if (n(g, 'Rn')) pat.push('Stichelhaar'); if (n(g, 'To')) pat.push('Schecke');
    if (n(g, 'Sp') === 2) pat.push('Splash-Schecke'); if (n(g, 'Sb')) pat.push(n(g, 'Sb') === 2 ? 'Sabinoweiß' : 'Sabino'); if (n(g, 'Fr')) pat.push('Rahmenschecke');
    if (lp) pat.push(lp === 2 && n(g, 'P') ? 'Weißtiger' : n(g, 'P') ? 'Volltiger' : 'Schabrackentiger');
    if (n(g, 'Rb')) pat.push('Rabicano'); if (n(g, 'Nd') === 2 && base !== 'Rappe' && base !== 'Rauchrappe') pat.push('Feiner Aalstrich');
    const tr = []; if (n(g, 'Cu')) tr.push('Locken'); if (n(g, 'Sh') === 2) tr.push('Metallglanz'); if (n(g, 'Bl') === 2 || n(g, 'Sp') === 2) tr.push('Blaue Augen');
    return { base, pat, tr };
  }
  // Name der Farbe. Mit dem ganzen Pferd statt nur den Genen auch mit Farbton: Dunkelfuchs, heller Palomino
  const tonName = (b, i) => { const t = D.ton[b]?.[i]; return t ? t + (b === 'Lichtfuchs' ? ' mit hellem Langhaar' : '') : D.ton[b] || i === 2 || DOPPELT.includes(b) || b === 'Rauchrappe' ? D.farbe(b) : ['Sehr dunkler ', 'Dunkler ', '', 'Heller ', 'Sehr heller '][i] + D.farbe(b); };
  function colorName(x) { const g = x.g || x, c = color(g); return [(x.g ? tonName(c.base, tonI(tonOf(x))) : D.farbe(c.base)) + (n(g, 'D') && !/falbe|Dun/.test(c.base) ? ' mit Aalstrich' : ''), ...(c.pat.includes('Schecke') && c.pat.includes('Rahmenschecke') ? [...c.pat.filter(p => !/^(Schecke|Rahmenschecke)$/.test(p)), 'Tovero-Schecke'] : c.pat.map(D.farbe))].join(', '); }
  const stand = h => avg(h.q.stand) > .45;
  const features = h => { const c = color(h.g); return [c.base, ...c.pat, ...c.tr, ...(stand(h) ? ['Stehmähne'] : []), ...nuancen(h, c.base)]; };
  const farbText = h => [colorName(h), ...color(h.g).tr, ...nuancen(h).filter(x => !D.toene.includes(x)).map(D.farbe)].join(', ');

  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), mixc = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const PAL = { // Fell, Langhaar, Beine/Maul, Punkte. An echten Fotos und am gerenderten Bild abgeglichen
    Fuchs: ['#8c4e2c', '#7d4528', '#6f3e26', 0], Lichtfuchs: ['#9d6134', '#e6d5b2', '#ae8259', .35], Mushroom: ['#806f65', '#d8cbb6', '#75604f', 0], Brauner: ['#6e3d25', '#201a1b', '#221a19', 1], Rappe: ['#201e1e', '#1b1919', '#1c1a1a', 0],
    Palomino: ['#ae8a5d', '#efe3cb', '#c4ab86', .45], Buckskin: ['#a08460', '#241c1b', '#2a2020', 1], Rauchrappe: ['#382d2a', '#241e1e', '#2d2523', 0], Cremello: ['#d5d1cc', '#f1e9d9', '#d3bd9b', 0], Perlino: ['#d6c9b5', '#d2ae82', '#c7a47c', .6], 'Smoky Cream': ['#cdbfab', '#bfa27d', '#b79b78', .4],
    Rotfalbe: ['#a47b5e', '#7a4128', '#77422b', .7], Braunfalbe: ['#9d8568', '#2c2220', '#2f2422', 1], Mausfalbe: ['#8d8780', '#292423', '#2c2726', 1], Dunalino: ['#b8a07a', '#ecdfc5', '#a57f4e', .5], Dunskin: ['#ac997d', '#372a26', '#372a26', 1], Rauchfalbe: ['#968d83', '#312825', '#322926', 1],
    'Gold-Champagner': ['#af8c56', '#e9d8b5', '#a37c46', 0], 'Amber-Champagner': ['#987d5e', '#5f4735', '#604938', .9], 'Classic-Champagner': ['#736862', '#594a3e', '#5d4e42', .5], 'Ivory-Champagner': ['#d5c9b0', '#f0e6cf', '#c4a97f', .3], Silberbrauner: ['#6b422c', '#cfc1ac', '#54413a', .8], Silberrappe: ['#3e302b', '#cdc2b3', '#3a2d29', 0], Silberfalbe: ['#8d8179', '#d3c8b6', '#645449', .8],
    'Pearl-Fuchs': ['#c9a57d', '#d9c19c', '#b8926a', 0], 'Pearl-Brauner': ['#bb9a78', '#8b6b52', '#8a6a53', .7], 'Pearl-Rappe': ['#9d8a79', '#897464', '#85705f', .3], 'Cream-Pearl': ['#dacab0', '#e7d8bc', '#c9ae8b', .35],
    Silberbuckskin: ['#a08a6b', '#dad0bc', '#6d5948', .7], 'Silber-Rauchrappe': ['#4b3d35', '#cfc4b3', '#463933', 0]
  };
  // Von sehr dunkel bis sehr hell; was hier fehlt, wird aus der Grundfarbe abgeleitet
  const RAMPE = {
    Fuchs: ['#38201a', '#5b3122', '#8c4e2c', '#a76038', '#bd8452'], Lichtfuchs: ['#40251c', '#683a25', '#9d6134', '#b57a45', '#c99f6c'], Brauner: ['#291c19', '#48291d', '#6e3d25', '#8d5330', '#ab743f'], Rappe: ['#181616', '#1d1b1b', '#211e1e', '#2a2221', '#43302a'],
    Palomino: ['#835a33', '#98714a', '#ae8a5d', '#c6a877', '#dcc8a2'], Buckskin: ['#6a5034', '#866b48', '#a08460', '#b69c74', '#cbb48c'], Mausfalbe: ['#625d5a', '#787370', '#8d8780', '#a29b91', '#b6ada0'], Braunfalbe: ['#74593f', '#897053', '#9d8568', '#b09a7c', '#c4b092'], Rotfalbe: ['#855a42', '#956a4f', '#a47b5e', '#b69074', '#c9a98c']
  };
  const rampe = (L, t) => { const u = cl(t) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(u)); return mixc(L[i], L[i + 1], u - i); };
  // Aussehen für das 3D-Modell; age in Jahreszeiten
  // Ramskopf: gewölbtes Nasenprofil, vor allem beim Kladruber
  const ram = h => Math.round(Math.min(1, share(h, ['kladruber']) + share(h, ['berber', 'lusitano']) * .45 + share(h, ['sorraia']) * .75) * 4) / 4;
  function look(h, age = 20) {
    const c = color(h.g), q = {}, f = cl(1 - age / 8); for (const k of D.shape) q[k] = avg(h.q[k]);
    let [base, mane, pt, points] = PAL[c.base]; const has = p => c.pat.includes(p), ton = tonOf(h), sooty = russOf(h), apfel = apfelOf(h) * (1 - f), L = RAMPE[c.base], w = DOPPELT.includes(c.base) ? .35 : 1;
    base = L ? rampe(L, ton) : ton < .5 ? mixc(base, '#2a1a12', (.5 - ton) * .85 * w) : mixc(base, '#f0dfc2', (ton - .5) * .75 * w);
    if (c.base === 'Fuchs') { mane = mixc(base, '#3d2015', .2); pt = mixc(base, '#3a2018', .34); } else if (c.base === 'Lichtfuchs') pt = mixc(base, '#c4a078', .34); else if (c.base === 'Rappe') { mane = mixc(mane, '#3a2a22', cl((ton - .7) * 2)); pt = mixc(pt, base, .4); }
    if (sooty && /Palomino|Lichtfuchs|Dunalino/.test(c.base)) mane = mixc(mane, '#8f7b60', sooty * .38); // dunkle Haare im hellen Langhaar
    if (n(h.g, 'Z') && n(h.g, 'E') && !c.base.startsWith('Silber') && n(h.g, 'Cr') < 2) mane = mixc(mane, '#ddd0bd', .75); // Silber hellt nur schwarzes Langhaar auf
    const sp = n(h.g, 'Sp'), sb = n(h.g, 'Sb'), fr = n(h.g, 'Fr') > 0, GG = n(h.g, 'G') === 2;
    let mealy = q.mealy * (/Fuchs|fuchs/.test(c.base) ? .6 : 1), dapple = 0, fleck = 0, skin = sb === 2 ? '#dba89c' : ['Cremello', 'Perlino', 'Smoky Cream', 'Ivory-Champagner', 'Gold-Champagner', 'Cream-Pearl'].includes(c.base) ? '#d9a596' : c.base.startsWith('Pearl') ? '#b08a7e' : '#4b3d40';
    if (f > .3) { base = mixc(base, '#b89a78', .20 * f); mane = mixc(mane, '#7a614e', .3 * f); if (points && !has('Schimmel')) pt = mixc(pt, '#a38c74', .62 * f); } // Braune Fohlen haben erst helle Beine, die mit dem Fellwechsel schwarz werden
    if (has('Schimmel')) { const p = cl((age - 1) / 30 * (.7 + h.mk[4] * .8) * (GG ? 1.3 : 1)), G = '#9a9aa0'; base = p < .5 ? mixc(base, G, p * 1.7) : mixc(mixc(base, G, .85), '#e9e7e2', cl((p - .5) * 2.1)); pt = p < .5 ? mixc(pt, '#6c6c76', p) : mixc('#6c6c76', '#dddde0', (p - .5) * 2); mane = p < .4 ? mixc(mane, '#7b7b85', p * 1.5) : mixc('#7b7b85', '#f7f6f3', cl((p - .4) * 1.9)); dapple = cl(1 - Math.abs(p - .42) * 2.6); if (!GG && h.mk[5] > .7) fleck = cl((p - .6) * 1.6); points = Math.max(points * (1 - p * .6), .35 * (1 - p)); }
    const s = q.sock + (n(h.g, 'E') ? 0 : .05) + sp * .3 + (sb === 1 ? .5 : 0), sv = i => { const v = s * 1.25 - h.mk[i] * .72; return v < .06 ? 0 : +cl(.13 + v * .62, 0, .72).toFixed(2); };
    let socks = [0, 1, 2, 3].map(sv); if (has('Schecke')) socks = socks.map((v, i) => Math.max(v, .5 + h.mk[i] * .25));
    if (fr && !sp && !sb && !has('Schecke')) socks = socks.map((v, i) => h.mk[i] > .8 ? Math.min(v, .25) : 0);
    const fv = q.face * 1.2 - h.mk[4] * .7 + sp * .35 + (sb === 1 ? .4 : 0) + (fr ? .7 : 0), face = { w: 0, a: .12, b: .9, star: 0 };
    if (fv > .02) face.star = 1; if (fv > .22) { face.w = .012 + (fv - .22) * .05; face.a = .2; face.b = .5 + h.mk[5] * .5; } if (fv > .5) { face.w = .034 + (fv - .5) * .04; face.a = .05; face.b = 1.05; }
    const lp = h.g.Lp[0] + h.g.Lp[1], r2 = v => Math.round(v * 50) / 50;
    const coat = { base, pt, mane, skin, eye: c.tr.includes('Blaue Augen') || n(h.g, 'Cr') === 2 ? '#6fa3c8' : c.base.includes('Champagner') ? '#8a5c26' : c.base === 'Cream-Pearl' ? '#86a79f' : '#2c1b16', points, mealy, dun: n(h.g, 'D') ? 1 : has('Schimmel') || /^(Rappe|Rauchrappe)$/.test(c.base) ? 0 : [0, .16, .5][n(h.g, 'Nd')], ...(has('Rabicano') ? { rab: +(.5 + h.mk[0] * .5).toFixed(2) } : {}), ...(n(h.g, 'D') && q.stand > .45 && !has('Schimmel') ? { zwei: 1 } : {}), dapple, roan: has('Stichelhaar') ? 1 : 0, tobi: has('Schecke') ? 1 : 0, lp, blanket: lp ? (n(h.g, 'P') ? 9 : -.12 + h.mk[4] * .35) : 0, sooty: +sooty.toFixed(2), apfel: +apfel.toFixed(2), sheen: c.tr.includes('Metallglanz') ? 1 : 0, curly: c.tr.includes('Locken') ? 1 : 0, fleck, socks, face, white: [sp === 2 ? 1 : 0, fr ? 1 : 0, sb === 1 ? 1 : 0, sb === 2 ? 1 : 0] };
    return { ...(n(h.g, 'Ga') === 2 && f < .9 ? { toelt: 1 } : {}), ...(avg(h.q.h) < 92 ? { mini: 1 } : {}), shape: { bulk: r2(q.bulk), legs: r2(q.legs), arch: r2(q.arch), dish: r2(q.dish), mane: r2(q.mane), feather: r2(q.fea), curl: coat.curly, stand: q.stand > .45 ? 1 : 0, foal: Math.round(f * 8) / 8, ...(ram(h) ? { ram: ram(h) } : {}), ...(h.comp?.marwari >= .25 ? { ohr: Math.round(h.comp.marwari * 4) / 4 } : {}) }, h: q.h / 100 * (.62 + .38 * Math.pow(1 - f, .75)), coat, seed: h.seed };
  }
  // Farbvorschau: exakte Wahrscheinlichkeiten nach Mendel, kein Schätzen aus Stichproben
  const GRP = [['E', 'A', 'Cr', 'Prl', 'D', 'Ch', 'Z', 'Fl', 'Mu'], ['D', 'Nd'], ['Rb'], ['G'], ['Rn'], ['To'], ['Lp', 'P'], ['Sb'], ['Fr'], ['Cu'], ['Sh'], ['Sp', 'Bl']], ZERO = Object.fromEntries(KE.map(l => [l, [0, 0]]));
  function forecast(sire, dam) {
    const m = {}, p = {}, dist = l => { const a = avg(sire.g[l]), b = avg(dam.g[l]); return [[(1 - a) * (1 - b), [0, 0]], [a * (1 - b) + b * (1 - a), [1, 0]], [a * b, [1, 1]]].filter(e => e[0] > 0); };
    // Zwei Anlagen auf demselben Chromosom wandern gemeinsam
    const paar = l => { const k = D.kette[l], M = {}, a = p => [0, 1].map(i => [(p.g[k] || [0, 0])[i], (p.g[l] || [0, 0])[i]]); for (const x of a(sire)) for (const y of a(dam)) { const key = (x[0] + y[0]) + '' + (x[1] + y[1]); (M[key] ||= [0, { [k]: [x[0], y[0]], [l]: [x[1], y[1]] }])[0] += .25; } return Object.values(M); };
    GRP.forEach((L, gi) => { let C = [[1, {}]]; for (const l of L) { if (Object.values(D.kette).includes(l) && L.some(k => D.kette[k] === l)) continue; const d = D.kette[l] ? paar(l) : dist(l).map(([v, x]) => [v, { [l]: x }]); C = C.flatMap(([w, g]) => d.map(([v, x]) => [w * v, { ...g, ...x }])); } for (const [w, g] of C) { const c = color({ ...ZERO, ...g }); if (!gi) m[c.base] = (m[c.base] || 0) + w; else for (const x of L[0] === 'D' ? c.pat.filter(y => y === 'Feiner Aalstrich') : [...c.pat, ...c.tr]) p[x] = (p[x] || 0) + w; } });
    
    // Farbton, Ruß und Äpfel: Mittelwert der vier möglichen Anlagen der Eltern plus etwas Streuung
    const vier = f => f(sire).flatMap(x => f(dam).map(y => (x + y) / 2)), ueber = (z, sd) => { const t = 1 / (1 + .3275911 * Math.abs(z / sd) / Math.SQRT2), e = 1 - t * (.254829592 + t * (-.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z / sd / sd / 2); return z < 0 ? (1 + e) / 2 : (1 - e) / 2; };
    const T4 = vier(h => h.q.shade), T5 = vier(h => nu(h, 'ton')), ab = g => T4.reduce((a, x) => a + T5.reduce((b, y) => b + ueber(g - x - (y - .5) * TB, .037), 0), 0) / 16, P = [1, ...TS.map(ab), 0], ton = D.tonN.map((t, i) => [t, P[i] - P[i + 1]]).filter(e => e[1] >= .005);
    const mit = l => 1 - (1 - avg(sire.g[l])) * (1 - avg(dam.g[l])), fa = mit('D'), si = mit('Z') * mit('E');
    if (p['Feiner Aalstrich']) p['Feiner Aalstrich'] *= Math.max(0, 1 - ((m.Rappe || 0) + (m.Rauchrappe || 0)) / (1 - fa)); // am Rappen sieht man ihn nicht
    const frei = 1 - (p.Schimmel || 0), hell = Object.entries(m).reduce((a, [b, w]) => a + (/[Rr]appe|Smoky/.test(b) || DOPPELT.includes(b) ? 0 : w), 0), dop = DOPPELT.reduce((a, b) => a + (m[b] || 0), 0), an = (k, g) => vier(h => nu(h, k)).reduce((a, x) => a + ueber(g - x, .031), 0) / 4;
    const pa = [[fa, .55], [1 - fa, 1]].reduce((a, [w, k]) => a + [[si, .12], [1 - si, 0]].reduce((b, [v, z]) => b + w * v * an('apf', .55 + (SICHTBAR / k - z) / 2.6), 0), 0) * frei * (1 - dop), pr = an('russ', .5 + SICHTBAR / 2.2) * frei * hell; if (pa >= .005) p['Äpfelung'] = pa; if (pr >= .005) p.Sooty = pr;
    const s = o => Object.entries(o).sort((a, b) => b[1] - a[1]); return { base: s(m), ton, extra: s(p), notes: [...notes(sire.g, dam.g), ...bodyNotes(sire, dam)] };
  }
  const bodyNotes = (s, d) => { const m = k => (avg(s.x?.[k] || [.5, .5]) + avg(d.x?.[k] || [.5, .5])) / 2, N = []; if (m('fund') >= .60) N.push('Beide Seiten bringen gute Beine mit: Ein korrektes Fundament ist wahrscheinlich.'); else if (m('fund') <= .41) N.push('Beinfehlstellungen liegen in der Linie. Ein Partner mit korrektem Fundament wäre besser.'); if (m('typ') >= .60) N.push('Viel Ausdruck in der Abstammung.'); if (m('ekz') >= .60) N.push('Erhöhtes Risiko für Sommerekzem.'); return N; };
  // Was die Eltern sicher weitergeben oder sicher nicht können
  function notes(a, b) {
    const N = [], x = (l, f) => f(n(a, l), n(b, l)), both = l => x(l, (p, q) => p && q), none = l => x(l, (p, q) => !p && !q), pure = l => x(l, (p, q) => p === 2 || q === 2);
    if (none('E')) N.push('Beide Eltern haben kein schwarzes Pigment (ee). Brauner und Rappe sind ausgeschlossen.'); else if (pure('E')) N.push('Ein Elternteil vererbt sicher schwarzes Pigment (EE). Ein Fuchs ist ausgeschlossen.');
    if (none('A') && !none('E')) N.push('Keiner trägt Agouti. Ein Brauner ist ausgeschlossen.');
    if (none('G')) N.push('Kein Elternteil ist Schimmel. Ein Schimmelfohlen ist ausgeschlossen.'); else if (pure('G')) N.push('Ein Elternteil ist reinerbiger Schimmel. Jedes Fohlen wird weiß.'); else if (both('G')) N.push('Beide Schimmel sind mischerbig (Gg). Mit 25 % bleibt das Fohlen farbig, denn die Farbe steckt unter dem Weiß.');
    if (both('Prl')) N.push('Beide tragen Pearl: Jedes vierte Fohlen zeigt die seltene Aufhellung.'); else if (x('Prl', (p, q) => p || q) && x('Cr', (p, q) => p || q)) N.push('Pearl und Cream liegen auf demselben Gen. Treffen sie sich im Fohlen, wird es fast so hell wie mit zwei Cream-Genen.');
    if (x('Cr', (p, q) => p === 2 && q === 2)) N.push('Beide sind doppelt aufgehellt. Das Fohlen wird sicher ebenso cremeweiß.');
    if (x('Sb', (p, q) => p === 2 && q === 2)) N.push('Beide sind reinerbig Sabinoweiß. Das Fohlen wird sicher weiß geboren.');
    // Erbkrankheiten und Körpermerkmale
    if (x('Ps', (p, q) => p || q)) { const f = 1 - (1 - n(a, 'Ps') / 2) * (1 - n(b, 'Ps') / 2); N.push(`PSSM1 wird dominant vererbt: ${Math.round(f * 100)} % der Fohlen sind betroffen.`); } for (const [l, t] of [['Wf', 'WFFS'], ['Ca', 'CA'], ['Fr', 'Rahmenscheckung']]) if (x(l, (p, q) => (p > 0) !== (q > 0))) N.push(`Ein Elternteil trägt ${t}. Die Hälfte der Fohlen wird Träger, krank wird keines.`);
    if (x('Z', (p, q) => p && q)) N.push(`Beide tragen Silber: ${x('Z', (p, q) => p * q * 25)} % der Fohlen haben zwei Kopien und damit Augenfehler.`);
    return N;
  }
  // Raritäten: passt die Genkombination?
  const fitsNeed = (v, w) => w === '1+' ? v > 0 : v === w, rares = h => D.rare.filter(r => Object.entries(r.need).every(([l, w]) => fitsNeed(n(h.g, l), w)));
  // Zwei Träger derselben schweren Erbkrankheit: liefert den Genort oder ''
  const lethal = (s, d) => LETHAL.find(l => n(s.g, l) > 0 && n(d.g, l) > 0) || '';
  /* Merkmale, die Käufer kennen und bezahlen oder fürchten: [Schlüssel, Name, Prozent auf den Wert, Erklärung].
     Farben kommen aus D.rarity, der Rest aus Körperbau, Gentests und Reinerbigkeit. */
  const share = (h, L) => L.reduce((a, b) => a + (h.comp[b] || 0), 0);
  function traits(h, age = 20) {
    const T = [], add = (k, name, pct, t) => T.push({ k, name, pct, t }), x = k => h.x ? avg(h.x[k]) : .5, g = l => n(h.g, l), fu = x('fund'), ty = x('typ'), ha = x('hart');
    if (fu >= .74) add('fund', 'Sehr korrektes Fundament', 14, 'Gerade, trockene Beine: lange belastbar.'); else if (fu >= .64) add('fund', 'Korrektes Fundament', 7, 'Gut gestellte Beine.'); else if (fu <= .26) add('fund', 'Deutliche Beinfehlstellung', -22, 'Schließt die Körung aus und belastet die Gelenke.'); else if (fu <= .36) add('fund', 'Leichte Beinfehlstellung', -10, 'Kostet Noten bei Körung und Schau.');
    if (ty >= .74) add('typ', 'Außergewöhnlicher Ausdruck', 13, 'Ein Pferd, nach dem sich alle umdrehen.'); else if (ty >= .64) add('typ', 'Viel Rassetyp', 6, 'Verkörpert seine Rasse besonders gut.'); else if (ty <= .32) add('typ', 'Wenig Ausdruck', -7, 'Unscheinbar, das drückt die Nachfrage.');
    if (ha >= .66) add('hart', 'Harte Hufe, robust', 6, 'Selten krank, gut für lange Strecken.'); else if (ha <= .34) add('hart', 'Weiche Hufe', -7, 'Braucht mehr Pflege, scheitert öfter an der Tierarztkontrolle.');
    if (x('ekz') >= .70) add('ekz', 'Sommerekzem', -20, 'Juckreiz durch Mückenstiche: im Sommer 1 Energie weniger. Die Neigung ist erblich.');
    if (share(h, ['islaender', 'rocky']) >= .5) { if (g('Ga') === 2) add('Ga', 'Gangvererber (AA)', 10, 'Gibt die Anlage für Tölt und Pass sicher weiter.'); else if (!g('Ga')) add('Ga', 'Kein Gangpferd (CC)', -14, 'Ohne DMRT3-Variante fehlt die Anlage zum Tölt.'); }
    if (g('Ms') === 2 && share(h, ['vollblut', 'quarter', 'appaloosa']) >= .5) add('Ms', 'Sprintertyp (CC)', 7, 'Schnell auf kurzen Strecken.'); if (!g('Ms') && share(h, ['vollblut', 'araber', 'achal']) >= .5) add('Ms', 'Stehertyp (TT)', 5, 'Ausdauernd auf langen Strecken.');
    if (g('Wf')) add('Wf', 'WFFS-Träger', -9, 'Selbst gesund. Darf nicht mit einem anderen Träger gepaart werden.'); if (g('Ca')) add('Ca', 'CA-Träger', -9, 'Selbst gesund. Darf nicht mit einem anderen Träger gepaart werden.');
    if (g('Ps')) add('Ps', g('Ps') === 2 ? 'PSSM1, reinerbig' : 'PSSM1', g('Ps') === 2 ? -20 : -11, 'Muskelstoffwechsel gestört: weniger Ausdauer und Zugkraft. Wird dominant vererbt.');
    if (g('Z') === 2) add('Z', 'Augenfehler (Silber doppelt)', -14, 'Zwei Silbergene führen zu Fehlbildungen am Auge (MCOA).'); if (g('Lp') === 2) add('Lp', 'Nachtblind (Tigerung doppelt)', -6, 'Zwei Tigergene bedeuten Nachtblindheit, vererben die Tigerung aber sicher.');
    if (g('G') && age > 48) add('G', 'Melanomrisiko', -4, 'Ältere Schimmel bekommen häufig Hauttumore.'); if (g('To') === 2) add('To', 'Vererbt sicher Schecken', 6, 'Reinerbig für Tobiano: Jedes Fohlen wird gescheckt.');
    for (const r of rares(h)) add('rare', `Rarität: ${r.n}`, r.pct, r.t);
    for (const f of features(h)) { const v = D.rarity[f]; if (v > 1) add('c' + f, f, Math.round((v - 1) * 100), 'Gefragte Farbe oder Zeichnung.'); }
    return T.sort((a, b) => b.pct - a.pct);
  }
  return { nuAlt, nu, tonOf, tonI, russOf, apfelOf, nuancen, farbText, fresh, farben, LETHAL, rares, fitsNeed, traits, share, fit, fitOf, shapeOf, body, n, lethal, cross, lineage, anteil, crossOf, color, colorName, features, look, forecast, avg, stand, gauss, pick, cl, rnd, SK, KE };
})();
if (typeof module !== 'undefined') module.exports = Gen;
