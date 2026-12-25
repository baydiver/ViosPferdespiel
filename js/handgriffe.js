/* Andere Handgriffe je Disziplin: Dressur im Takt mittippen, Springen halten und loslassen, Fahren wischen, Rennen die Kraft einteilen.
   Jeder Handgriff liefert zu jedem der Takte einer Übung eine Güte von 0 bis 1, genau wie das Tippen im Kreis. Alles Weitere (Fortschritt, Turnier, Serien) bleibt gleich.
   Reine Regeln ohne Grafik; die Anzeige steht in ui.js, Kamera und Bewegung in world.js und platz.js.
   Gemeinsam: o.c Zeitpunkte, o.win() Zeitfenster [perfekt, gut, knapp], o.mark(q, Text) meldet den nächsten Takt.
   down/up(t) Finger auf und ab, wisch(richtung, t), tick(t) je Bild, ring(t) für den Kreis, pause() bei einer Unterbrechung */
const Handgriff = (() => {
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), nah = (d, w) => d < w[0] ? 1 : d < w[1] ? .75 : d < w[2] ? .45 : 0, stufe = q => q >= .84 ? 1 : q >= .58 ? .75 : q >= .30 ? .45 : 0, WORT = { 1: 'Perfekt!', .75: 'Gut!', .45: 'Knapp', 0: 'Daneben' };
  const HILFE = { takt: 'Tippe im gleichmäßigen Takt mit, immer wenn der Kreis sich schließt.', sprung: 'Halte gedrückt und sammle Schwung. Lass los, sobald der Kreis sich schließt.', lenk: 'Wische nach links oder rechts, sobald der Kreis sich schließt.', rennen: 'Tippe im Takt, das spart Kraft. Halte gedrückt für einen Sprint.' };
  const PULS = .70; // Sekunden je Schlag in der Dressur

  /* Dressur: ein gleichmäßiger Puls über die ganze Prüfung. Bewertet wird, wie regelmäßig getippt wird; wer immer eine Spur zu früh oder zu spät ist, dem folgt der Takt ein Stück.
     Bei gut ausgebildeten Pferden verschwindet der Kreis für einzelne Aufgaben: Dann heißt es, den Takt selbst zu halten */
  function takt(o) { const { c } = o, n = c.length, B = [], still = new Set(), extra = Array(n).fill(0); for (let t = c[0] - 3 * PULS; t <= c[n - 1] + .01; t += PULS) B.push({ t, i: t < c[0] - PULS * 1.5 ? -1 : c.findIndex(x => t <= x + .02), q: null }); let k = 0, ab = 0;
    for (let m = Math.round(cl((o.lv || 0) - .18) * 5), i = 2; m > 0 && i < n - 1; i++) if (!still.has(i - 1) && Math.random() < m / Math.max(1, (n - 1 - i) / 1.5)) { still.add(i); m--; }
    const w = () => { const [a, b, d] = o.win(); return [Math.min(a * .82, .10), Math.min(b * .74, .17), Math.min(d * .66, .26)]; }, dran = t => B.find(b => b.t > t - .02) || B.at(-1);
    return { art: 'takt', beats: B, still, down(t) { let b = null; for (const x of B) if (x.q === null && Math.abs(t - ab - x.t) < PULS / 2 && (!b || Math.abs(t - ab - x.t) < Math.abs(t - ab - b.t))) b = x; if (!b) { if (k < n) extra[k]++; return null; } const d = t - ab - b.t; b.q = nah(Math.abs(d), w()); if (b.q) ab = cl(ab + .22 * d, -.07, .07); return b.i < 0 ? { q: b.q, ein: 1 } : { q: b.q }; }, up() { }, wisch() { },
      tick(t) { while (k < n && t > c[k] + w()[2] + .02) { const L = B.filter(b => b.i === k), q = stufe(L.reduce((a, b) => a + (b.q || 0), 0) / Math.max(1, L.length) - .15 * extra[k]); k++; o.mark(q, { 1: 'Perfekt im Takt!', .75: 'Schöner Takt', .45: 'Etwas unruhig', 0: 'Aus dem Takt' }[q]); } },
      ring(t) { const b = dran(t); return { u: b.t - t, lead: PULS * .98, zeig: !still.has(b.i), text: b.i < 0 ? 'Einzählen' : still.has(b.i) ? 'Takt halten!' : null }; }, pause(t) { for (const b of B) if (b.q === null && b.t > t - .3 && b.t < t + 1.1) b.q = .8; } }; } // nach einer Unterbrechung findet man erst wieder in den Takt

  /* Springen: drücken und halten sammelt Schwung, loslassen ist der Absprung. Zählt der Moment, dazu genug Schwung */
  const VOLL = .50; function sprung(o) { const { c } = o, n = c.length; let k = 0, von = null, alt = false; const zeig = (q, t) => { k++; o.mark(q, t || WORT[q]); };
    return { art: 'sprung', down(t) { von = t; alt = false; }, haelt: () => von !== null, kraft: t => von === null ? 0 : cl((t - von) / VOLL), up(t) { if (von === null) return; const v = cl((t - von) / VOLL); von = null; if (k >= n || alt) return; const w = o.win(), d = Math.abs(t - c[k]); if (t < c[k] - .80) return; let q = nah(d, w), s = null; if (q > .5 && v < .9) { q = .45; s = 'Zu wenig Schwung'; } else if (!q) s = t < c[k] ? 'Zu früh' : 'Zu spät'; zeig(q, s); }, wisch() { },
      tick(t) { if (k < n && t > c[k] + o.win()[2] + .02) { const h = von !== null; if (h) alt = true; zeig(0, h ? 'Zu lange gehalten' : 'Verpasst'); } }, ring: t => k < n ? { u: c[k] - t, zeig: true, text: null } : null, pause() { von = null; } }; }

  /* Fahren: Vor jeder Kurve zeigt ein Pfeil die Richtung. o.c ist hier der Beginn der Kurve, o.dir 1 links, -1 rechts */
  function lenk(o) { const { c, dir } = o, n = c.length; let k = 0; const w = () => { const [a, b, d] = o.win(); return [a * 1.55, b * 1.45, d * 1.45]; };
    return { art: 'lenk', down() { }, up() { }, wisch(r, t) { if (k >= n || t < c[k] - 1.05) return; const q = r === dir[k] ? nah(Math.abs(t - c[k]), w()) : 0; k++; o.mark(q, r !== dir[k - 1] ? 'Falsche Richtung' : q ? WORT[q] : t < c[k - 1] ? 'Zu früh' : 'Zu spät'); }, tick(t) { if (k < n && t > c[k] + w()[2] + .02) { k++; o.mark(0, 'Kurve verpasst'); } },
      ring: t => k < n ? { u: c[k] - t, zeig: true, dir: dir[k], text: dir[k] > 0 ? 'Links' : 'Rechts' } : null, dran: () => dir[k] || 0, pause() { } }; }

  /* Rennen: Im Takt tippen hält das Pferd locker und spart Kraft. Halten ist ein Sprint, der kostet Kraft. Zwei Lücken im Feld lohnen einen Zwischensprint,
     den Beginn des Schlusssprints bestimmst du. Vorrat = Ausdauer, Wirkung = Schnelligkeit */
  function rennen(o) { const { c } = o, n = c.length, voll = 3.1 + .062 * cl(o.ausd, 0, 110), anf = i => i ? c[i - 1] : c[0] - 1.6, Z = c.map((_, i) => i >= n - 4 ? 2 : 0), sp = Array(n).fill(0); { const a = 1 + Math.floor(Math.random() * 2), b = a + 2 + Math.floor(Math.random() * Math.max(1, n - 6 - a - 1)); Z[a] = 1; if (b < n - 4) Z[b] = 1; }
    let k = 0, kraft = voll, von = null, los = false, leer = -9, t0 = null; const WART = .20, setz = (an, t) => { if (los !== an) { los = an; o.sprint?.(an, an ? 1.20 + .0046 * cl(o.tempo, 0, 110) : 1, t); } };
    const takt1 = v => { const d = Math.abs(v - c[k]); if (v < c[k] - .75) return false; let q = nah(d, o.win()); if (q >= .75) kraft = Math.min(voll, kraft + (q >= 1 ? .42 : .26)); if (Z[k] === 2 && k >= n - 3) q = Math.min(q, k === n - 1 ? .45 : .75); k++; o.mark(q, WORT[q]); return true; };
    const G = { art: 'rennen', Z, voll, kraft: () => kraft / voll, laeuft: () => los, matt: t => t - leer < 1.2, zone: t => { const i = c.findIndex(x => t < x); return i < 0 ? n - 1 : i; }, weg: t => cl((t - anf(0)) / (c[n - 1] - anf(0))), ort: i => [cl((anf(i) - anf(0)) / (c[n - 1] - anf(0))), cl((c[i] - anf(0)) / (c[n - 1] - anf(0)))],
      down(t) { von = t; }, up(t) { const kurz = von !== null && t - von < WART + .06, v = von; von = null; setz(false, t); if (kurz && k < n && Z[k] !== 1) takt1(v); }, wisch() { },
      tick(t) { const dt = t0 === null ? 0 : cl(t - t0, 0, .1); t0 = t; if (t < anf(0)) return; if (von !== null && t - von > WART && kraft > 0 && t - leer > .8 && t < c[n - 1]) { if (!los && k < n && Z[k] !== 1 && Math.abs(von - c[k]) < o.win()[2]) takt1(von); setz(true, t); } /* auf den Takt gedrückt und gleich weitergesprintet: Der Takt zählt mit */ if (los) { kraft -= dt; const i = G.zone(t); sp[i] += dt; if (kraft <= 0) { kraft = 0; leer = t; setz(false, t); von = null; } } else kraft = Math.min(voll, kraft + dt * .05);
        while (k < n && t > c[k] + (Z[k] === 1 || sp[k] > .3 ? 0 : o.win()[2] + .02)) { const i = k++, f = sp[i] / (c[i] - anf(i)), platt = kraft <= 0 || t - leer < c[i] - anf(i); let q, s; if (Z[i] === 1) [q, s] = f > .55 ? [1, 'Lücke genutzt!'] : f > .32 ? [.75, 'Vorbeigezogen'] : f > .12 ? [.45, 'Fast durch'] : [.2, 'Lücke verpasst']; else if (Z[i] === 2) [q, s] = f > .55 ? [1, i === n - 1 ? 'Ins Ziel geflogen!' : 'Schlusssprint!'] : f > .28 ? [.75, 'Schlusssprint'] : platt ? [.2, 'Die Luft ist raus'] : f > .1 ? [.45, 'Kurz gezogen'] : [0, 'Verpasst']; else [q, s] = f > .45 ? [.45, 'Kraft sparen!'] : f > .1 ? [.75, 'Kurz gezogen'] : [0, 'Verpasst']; if (i === n - 1 && kraft / voll > .45 && f < .5) s = 'Da war noch Kraft übrig'; o.mark(q, s); if (q >= 1) o.lohn?.(.004 + .00022 * cl(o.tempo, 0, 110)); } },
      ring(t) { if (k >= n) return null; const z = Z[k]; return { u: c[k] - t, zeig: !los && z !== 1, text: z === 1 ? 'Lücke! Halten!' : los ? 'Sprint!' : z === 2 && kraft / voll > .25 ? 'Schlusssprint?' : null, eilt: z === 1 }; }, pause(t) { von = null; setz(false, t); } }; return G; }

  const ART = { dressur: 'takt', springen: 'sprung', fahren: 'lenk', rennen: 'rennen' };
  return { ART, HILFE, PULS, neu: (art, o) => ({ takt, sprung, lenk, rennen })[art](o) };
})();
if (typeof module !== 'undefined') module.exports = Handgriff;
