/* Deko für den Hof: hübsche Dinge ohne Einfluss auf Pferde und Turniere. Man stellt sie frei auf, dreht und färbt sie, so oft man mag.
   Gespeichert in S.schmuck { n nächste Nummer, l [{ i, k Art, x, z, r Achteldrehung, c Farbe }], v { Art: Stück im Schuppen }, p { alte Dekostücke: { x, z, r } } }.
   Die Modelle stehen in deko3d.js. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') { globalThis.Game = require('./hofplan.js'); }
(G => {
  // Farben: b Blüten, l Lack, s Stoff
  D.dekoFarben = {
    b: [['bunt', 'Bunt', '#d8455a'], ['rot', 'Rot', '#c93848'], ['rosa', 'Rosa', '#ec86b0'], ['gelb', 'Gelb', '#f2c230'], ['weiss', 'Weiß', '#fbf8f1'], ['lila', 'Lila', '#8d63c4'], ['blau', 'Blau', '#4f7fd0']],
    l: [['holz', 'Holz', '#a5703f'], ['weiss', 'Weiß', '#f3efe6'], ['gruen', 'Grün', '#4f7a5f'], ['blau', 'Blau', '#4f79a5'], ['rot', 'Rot', '#b4433f'], ['gelb', 'Gelb', '#dfae3a'], ['grau', 'Anthrazit', '#4d5258']],
    s: [['rot', 'Rot', '#c8485a'], ['blau', 'Blau', '#4a7fb0'], ['gruen', 'Grün', '#5f9a68'], ['gelb', 'Gelb', '#e6b43c'], ['rosa', 'Rosa', '#e58fb0'], ['sand', 'Sand', '#cdb58c'], ['grau', 'Grau', '#7d848c']]
  };
  D.dekoGruppen = { pflanzen: 'Pflanzen', sitzen: 'Sitzen und Ausruhen', licht: 'Licht und Feuer', schmuck: 'Schönes für den Hof', selbst: 'Selbst gebastelt' };
  /* n Name, g Gruppe, c Preis in Taler, m halbe Breite und Tiefe, h Höhe, f Farbauswahl, flach: man läuft darüber, sitz: Höhe, auf der Katzen gern liegen, t Text */
  D.schmuck = {
    kuebel: { n: 'Pflanzkübel', g: 'pflanzen', c: 60, m: [.34, .34], h: .9, f: 'b' }, kasten: { n: 'Blumenkasten', g: 'pflanzen', c: 90, m: [.66, .27], h: .75, f: 'b' }, trog: { n: 'Bepflanzter Steintrog', g: 'pflanzen', c: 160, m: [.80, .34], h: .85, f: 'b' },
    kugel: { n: 'Buchskugel im Topf', g: 'pflanzen', c: 80, m: [.34, .34], h: 1.1 }, kegel: { n: 'Buchskegel im Topf', g: 'pflanzen', c: 80, m: [.34, .34], h: 1.5 }, hecke: { n: 'Stück Hecke', g: 'pflanzen', c: 70, m: [1.0, .32], h: 1.1, t: 'Mehrere aneinander ergeben eine lange Hecke.' },
    lavendel: { n: 'Lavendelbeet', g: 'pflanzen', c: 110, m: [.95, .42], h: .6 }, sonnenblumen: { n: 'Sonnenblumen', g: 'pflanzen', c: 90, m: [.75, .40], h: 1.9, t: 'Wachsen im Frühling und blühen im Sommer.' }, hochbeet: { n: 'Hochbeet mit Gemüse', g: 'pflanzen', c: 140, m: [.88, .46], h: 1.0 },
    rosenbogen: { n: 'Rosenbogen', g: 'pflanzen', c: 320, m: [.90, .36], h: 2.4, f: 'b' }, apfelbaum: { n: 'Apfelbaum', g: 'pflanzen', c: 260, m: [.75, .75], h: 3.4, t: 'Blüht im Frühling und trägt im Herbst.' },
    sitzbank: { n: 'Gartenbank', g: 'sitzen', c: 150, m: [.86, .36], h: .95, f: 'l', sitz: .47 }, picknick: { n: 'Picknicktisch', g: 'sitzen', c: 240, m: [.95, .85], h: .8, f: 'l', sitz: .77 }, schirm: { n: 'Sitzgruppe mit Sonnenschirm', g: 'sitzen', c: 290, m: [1.15, 1.15], h: 2.4, f: 's' },
    strandkorb: { n: 'Strandkorb', g: 'sitzen', c: 650, m: [.68, .52], h: 1.65, f: 's', sitz: .52 }, schaukel: { n: 'Hollywoodschaukel', g: 'sitzen', c: 480, m: [1.12, .75], h: 1.9, f: 's' }, matte: { n: 'Hängematte', g: 'sitzen', c: 300, m: [1.75, .45], h: 1.5, f: 's' }, pavillon: { n: 'Pavillon', g: 'sitzen', c: 2400, m: [2.1, 2.1], h: 3.4, f: 'l' },
    laterne: { n: 'Hoflaterne', g: 'licht', c: 180, m: [.22, .22], h: 2.7 }, kette: { n: 'Lichterkette', g: 'licht', c: 160, m: [2.0, .15], h: 2.4 }, feuer: { n: 'Feuerschale mit Hockern', g: 'licht', c: 220, m: [1.25, 1.25], h: 1.0 },
    kannen: { n: 'Milchkannen', g: 'schmuck', c: 70, m: [.48, .30], h: .75 }, rad: { n: 'Altes Wagenrad', g: 'schmuck', c: 90, m: [.58, .32], h: 1.1, f: 'b' }, fass: { n: 'Regentonne', g: 'schmuck', c: 80, m: [.36, .36], h: .95 }, traenke: { n: 'Vogeltränke', g: 'schmuck', c: 130, m: [.36, .36], h: 1.0 }, post: { n: 'Briefkasten', g: 'schmuck', c: 90, m: [.20, .30], h: 1.3, f: 'l' },
    fahrrad: { n: 'Hollandrad mit Blumenkorb', g: 'schmuck', c: 260, m: [.95, .32], h: 1.15, f: 'l' }, mauer: { n: 'Stück Natursteinmauer', g: 'schmuck', c: 120, m: [1.0, .24], h: .7, t: 'Mehrere aneinander ergeben eine lange Mauer.' }, platten: { n: 'Trittsteine', g: 'schmuck', c: 50, m: [1.0, .36], h: .05, flach: 1, t: 'Mehrere hintereinander ergeben einen Weg.' }, traktor: { n: 'Oldtimer-Traktor', g: 'schmuck', c: 3800, m: [1.45, .85], h: 1.7, f: 'l' },
    palette: { n: 'Bank aus Paletten', g: 'selbst', c: 35, m: [.66, .46], h: .85, f: 's', sitz: .44 }, karre: { n: 'Schubkarre voller Blumen', g: 'selbst', c: 45, m: [.85, .36], h: .8, f: 'b' }, stiefel: { n: 'Blumen in Gummistiefeln', g: 'selbst', c: 20, m: [.42, .22], h: .7, f: 'b' }, hufherz: { n: 'Herz aus Hufeisen', g: 'selbst', c: 25, m: [.40, .12], h: 1.6 },
    hotel: { n: 'Insektenhotel', g: 'selbst', c: 40, m: [.42, .20], h: 1.5 }, vogelhaus: { n: 'Vogelhäuschen', g: 'selbst', c: 30, m: [.22, .22], h: 2.0, f: 'l' }, schilder: { n: 'Wegweiser', g: 'selbst', c: 35, m: [.45, .20], h: 2.0 }, scheuche: { n: 'Vogelscheuche', g: 'selbst', c: 35, m: [.70, .22], h: 1.9, f: 's' },
    holzpferd: { n: 'Holzpferd', g: 'selbst', c: 90, m: [.95, .36], h: 1.6, f: 'l' }, strohpferd: { n: 'Pferd aus Stroh', g: 'selbst', c: 55, m: [1.25, .50], h: 2.0 }, kuerbis: { n: 'Kürbisse auf Stroh', g: 'selbst', c: 40, m: [.70, .52], h: .8, sitz: .42 }
  };
  // Die schon immer kaufbaren Stücke behalten ihren Platz, bis man sie versetzt. Die Blumenbeete gehören fest zum Stall
  D.dekoAlt = { bank: { o: [-20.9, .2], m: [1.6, 1.5], h: 2.2 }, brunnen: { o: [-5.9, -9.6], m: [1.0, .95], h: 2.4 }, fahnen: { o: [-14.4, -7.4], m: [2.3, .35], h: 5.5 }, teich: { o: [17.6, -7.5], m: [2.9, 1.9], h: .4 }, denkmal: { o: [-4.6, -11.8], m: [1.05, .60], h: 2.6 } };
  const MAX = 80, W2 = Math.SQRT1_2, KOSI = [[1, 0], [W2, W2], [0, 1], [-W2, W2], [-1, 0], [-W2, -W2], [0, -1], [W2, -W2]], RAND = [-88, 114, -44, 20.8];
  const lager = () => { const s = G.s.schmuck ||= { n: 1, l: [], v: {}, p: {} }; s.l ||= []; s.v ||= {}; s.p ||= {}; s.n ||= 1; return s; }, lies = () => G.s.schmuck || { l: [], v: {}, p: {} };
  const art = k => Object.hasOwn(D.schmuck, k) ? D.schmuck[k] : Object.hasOwn(D.dekoAlt, k) ? D.dekoAlt[k] : null, gut = q => q && Object.hasOwn(D.schmuck, q.k) && Number.isFinite(q.x) && Number.isFinite(q.z) && KOSI[q.r];
  G.DEKOMAX = MAX; G.dekoFarbe0 = k => D.schmuck[k]?.f ? D.dekoFarben[D.schmuck[k].f][0][0] : ''; G.dekoKraft = k => D.schmuck[k]?.g === 'selbst' ? 1 : 0; G.dekoVorrat = k => lies().v?.[k] || 0;
  // Alles, was gerade steht. Nummern der alten Stücke sind ihre Namen
  G.dekoTeile = () => { const s = lies(), P = s.p || {}; return [...Object.keys(D.dekoAlt).filter(k => G.s.deco.includes(k)).map(k => ({ i: k, k, alt: 1, n: D.deco[k].name, x: P[k]?.x ?? D.dekoAlt[k].o[0], z: P[k]?.z ?? D.dekoAlt[k].o[1], r: P[k]?.r || 0, eigen: !!P[k] })), ...(s.l || []).filter(gut).map(q => ({ ...q, n: D.schmuck[q.k]?.n || '' })).filter(q => q.n)]; };
  /* Gedrehte Rechtecke: Überschneiden sie sich um mehr als den Spielraum s? */
  const ecken = (x, z, m, r) => { const [c, n] = KOSI[r]; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [x + a * m[0] * c + b * m[1] * n, z - a * m[0] * n + b * m[1] * c]); };
  const trifft = (A, B, s) => { for (const E of [A, B]) for (const [i, j] of [[0, 1], [1, 2]]) { const ax = E[i][0] - E[j][0], az = E[i][1] - E[j][1], l = Math.hypot(ax, az), p = Q => { const d = Q.map(q => (q[0] * ax + q[1] * az) / l); return [Math.min(...d), Math.max(...d)]; }, a = p(A), b = p(B); if (a[1] - s <= b[0] || b[1] - s <= a[0]) return false; } return true; };
  const eck = R => [[R[1], R[3]], [R[1], R[2]], [R[0], R[2]], [R[0], R[3]]];
  // Was im Weg steht: Gebäude, Weiden, Strohlager und Kutschen, dazu die übrige Deko
  const hart = () => [...G.hofTeile().map(b => b.R), ...Object.values(D.land).map(l => l.r), [-14.6, -10.6, -7.3, -2.7], ...(['wagen', 'pony', 'hochzeit', 'mara'].some(k => G.s.out?.[k]) ? [[-19.6, -10.5, 3.6, 6.6]] : []), ...(G.s.out?.schlitten ? [[-20.2, -17, -6, -3.4]] : [])].map(eck);
  const platz = (k, i) => { const H = hart(), F = !!art(k)?.flach, N = G.dekoTeile().filter(q => q.i !== i && !!art(q.k).flach === F).map(q => ecken(q.x, q.z, art(q.k).m, q.r)); return (x, z, r) => { const E = ecken(x, z, art(k).m, r); return E.every(([a, b]) => a > RAND[0] && a < RAND[1] && b > RAND[2] && b < RAND[3]) && !H.some(h => trifft(E, h, .02)) && !N.some(q => trifft(E, q, .06)); }; };
  G.dekoFrei = (k, x, z, r = 0, i) => platz(k, i)(x, z, ((r % 8) + 8) % 8);
  const rd = v => +v.toFixed(2);
  // Genau hier oder auf dem nächsten freien Fleck, sonst null
  G.dekoNah = (k, x, z, r = 0, i, weit = 45) => { const p = platz(k, i); x = rd(x); z = rd(z); r = ((r % 8) + 8) % 8; if (p(x, z, r)) return [x, z]; for (let s = .25; s < weit; s += s < 3 ? .25 : s < 12 ? .6 : 1.5) for (let j = 0; j < 20; j++) { const X = rd(x + Math.cos(j * .314159) * s), Z = rd(z + Math.sin(j * .314159) * s); if (p(X, Z, r)) return [X, Z]; } return null; };
  const farbe = (k, c) => { const F = D.dekoFarben[D.schmuck[k]?.f]; return F ? (F.some(f => f[0] === c) ? c : F[0][0]) : ''; };
  // Warum es gerade nicht geht, sonst leer
  G.dekoCheck = k => { const B = Object.hasOwn(D.schmuck, k) && D.schmuck[k]; if (!B) return 'Das gibt es nicht.'; if (lies().l.length >= MAX) return `Mehr als ${MAX} Stücke passen nicht auf den Hof. Räum erst etwas in den Schuppen.`; if (G.dekoVorrat(k)) return ''; if (G.s.money < B.c) return 'Dafür reichen deine Taler nicht.'; if (G.dekoKraft(k) > G.s.kraft) return 'Zum Basteln brauchst du noch 1 Kraft.'; return ''; };
  G.dekoNeu = (k, x, z, r = 0, c = '') => { const e = G.dekoCheck(k); if (e) return e; const p = G.dekoNah(k, x, z, r); if (!p) return 'Hier ist kein Platz mehr.'; const s = lager(), B = D.schmuck[k]; if (s.v[k]) { if (!--s.v[k]) delete s.v[k]; } else { G.pay(B.c, 'Ausbau'); G.s.kraft -= G.dekoKraft(k); } const q = { i: s.n++, k, x: p[0], z: p[1], r: ((r % 8) + 8) % 8, c: farbe(k, c) }; s.l.push(q); return { ok: true, q }; };
  G.dekoSetz = (i, x, z, r) => { const q = G.dekoTeile().find(q => q.i === i); if (!q) return 'Das steht nicht mehr hier.'; r = (((r ?? q.r) % 8) + 8) % 8; const p = G.dekoNah(q.k, x, z, r, i); if (!p) return 'Hier ist kein Platz mehr.'; const n = { x: p[0], z: p[1], r }; if (q.alt) lager().p[i] = n; else Object.assign(lager().l.find(q => q.i === i), n); return { ok: true, x: n.x, z: n.z }; };
  G.dekoFaerben = (i, c) => { const q = lies().l.find(q => q.i === i); if (!q || !D.schmuck[q.k]?.f) return 'Das lässt sich nicht färben.'; q.c = farbe(q.k, c); return { ok: true }; };
  // In den Schuppen räumen: kostet nichts und lässt sich jederzeit wieder aufstellen
  G.dekoWeg = i => { const s = lager(), n = s.l.findIndex(q => q.i === i); if (n < 0) return 'Dieses Stück bleibt auf dem Hof, du kannst es aber versetzen.'; const [q] = s.l.splice(n, 1); s.v[q.k] = (s.v[q.k] || 0) + 1; return { ok: true }; };
  // Steht nach einem Umbau etwas im Weg, rückt es auf den nächsten freien Fleck oder wandert in den Schuppen
  G.dekoOrdnen = () => { const s = G.s.schmuck; if (!s?.l?.length && !Object.keys(s?.p || {}).length) return 0; const H = hart(); let n = 0; for (const q of G.dekoTeile()) { if (q.alt && !q.eigen) continue; const E = ecken(q.x, q.z, art(q.k).m, q.r); if (!H.some(h => trifft(E, h, .02))) continue; n++; if (typeof G.dekoSetz(q.i, q.x, q.z) === 'string') { if (q.alt) delete s.p[q.i]; else G.dekoWeg(q.i); } } return n; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
