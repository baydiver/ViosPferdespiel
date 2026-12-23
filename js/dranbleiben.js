/* Dranbleiben: Was ein Pferd länger als ein Jahr nicht übt, lässt langsam nach. Kondition geht schneller verloren als Gelerntes, ganz vergessen wird nichts,
   und Zurückholen geht leichter als neu lernen. Die Spitzenform über 85 % hält nur, wer selbst trainiert, startet oder den Gasttrainer holt.
   Gespeichert in h.ueb (wann zuletzt geübt), h.eig (wann zuletzt selbst geübt) und h.rost (früherer Höchststand), hängt sich an die Spielregeln an. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const SK = Gen.SK, DIRS = D.dirs, KEYS = [...SK, ...DIRS], KOND = ['tempo', 'ausd', 'spr', 'zug'], FREI = 4, BASIS = .25, SPITZE = .85; G.UEBFREI = FREI;
  // Verlust je Jahreszeit und der Anteil vom Höchststand, der immer bleibt
  const weg = k => KOND.includes(k) ? .94 : .965, rest = k => KOND.includes(k) ? .35 : .50;
  const get = (h, k) => G.isDir(k) ? h.edu?.[k] || 0 : h.tr[k], set = (h, k, v) => { if (G.isDir(k)) (h.edu ||= {})[k] = v; else h.tr[k] = v; };
  const neu = h => { h.ueb = Object.fromEntries(KEYS.map(k => [k, G.s.turn])); h.eig = { ...h.ueb }; };
  // Selbst geübt: zählt für die Spitzenform. Eine Disziplin übt ihre Hauptwerte mit
  const eigen = (h, k) => { if (!h.ueb) neu(h); h.eig ||= { ...h.ueb }; for (const s of [k, ...(D.disc[k] ? G.isDir(k) ? G.teile(k) : Object.keys(D.disc[k].w) : [])]) if (KEYS.includes(s)) h.eig[s] = G.s.turn; if (!G.isDir(k)) for (const x of DIRS) if (D.disc[x].w[k] > .4) h.eig[x] = G.s.turn; };
  const hoch = (h, k) => G.isDir(k) ? get(h, k) / G.eduCap(h, k) : get(h, k);
  G.geuebt = (h, k) => { if (!KEYS.includes(k)) return; if (!h.ueb) neu(h); h.ueb[k] = G.s.turn; };
  const zaehlt = h => !h.guest && !h.unfit && !G.isHand(h);
  // Seit wie vielen Jahreszeiten nicht geübt; ab FREI wird es Zeit, darüber lässt es nach. Nur was über dem Grundstand liegt, kann verloren gehen
  G.uebPause = (h, k) => zaehlt(h) && h.ueb && get(h, k) > Math.max(BASIS, (h.rost?.[k] || 0) * rest(k)) + .005 ? G.s.turn - (h.ueb[k] ?? G.s.turn) : 0;
  G.uebStand = (h, k) => { const p = G.uebPause(h, k); return p > FREI ? 2 : p === FREI ? 1 : 0; };
  G.uebSpitze = (h, k) => zaehlt(h) && h.eig && hoch(h, k) > SPITZE + .01 && G.s.turn - (h.eig[k] ?? G.s.turn) >= FREI;
  G.uebHoch = (h, k) => { const r = h.rost?.[k] || 0; return r > get(h, k) + .02 ? r : 0; };
  // Was für dieses Pferd wichtig ist: sein Ziel und die Disziplin, in der es am weitesten ausgebildet ist
  const wichtig = h => { const W = {}, add = (d, f) => { const X = D.disc[d]; for (const k in X.w) W[k] = Math.max(W[k] || 0, X.w[k] * f); for (const k in X.n || {}) W[k] = Math.max(W[k] || 0, X.n[k] * .3 * f); if (G.isDir(d)) W[d] = Math.max(W[d] || 0, .5 * f); }; add(G.ziel(h), 1); const b = G.bestDir(h); if (G.edu(h, b) >= .3) add(b, .8); return W; };
  G.uebFaellig = h => { if (!zaehlt(h)) return []; const W = wichtig(h); return Object.keys(W).filter(k => G.uebStand(h, k)).sort((a, b) => W[b] - W[a]); };
  G.uebSelbst = h => { if (!zaehlt(h)) return []; const W = wichtig(h); return Object.keys(W).filter(k => !G.uebStand(h, k) && G.uebSpitze(h, k)).sort((a, b) => W[b] - W[a]); };

  // Wo geübt wird: jede Trainingseinheit, Führanlage, Aquatrainer, Ausritte, Turniere, Kutschfahrten und der Gasttrainer
  const gain = G.gain; G.gain = (h, k, ...a) => { G.geuebt(h, k); return gain(h, k, ...a); };
  const vor = G.vor; G.vor = (h, ...a) => { const u = h.ueb; if (u) h.ueb = { ...u }; const v = vor(h, ...a); if (u) h.ueb = u; else delete h.ueb; return v; };
  const result = G.result; G.result = X => { const o = result(X); for (const k in D.disc[X.d].w) G.geuebt(X.h, k); G.geuebt(X.h, X.d); eigen(X.h, X.d); return o; };
  const train = G.train; G.train = (h, k, q) => { const o = train(h, k, q); if (o.f > 0) eigen(h, o.k); return o; };
  const tripEnd = G.tripEnd; if (tripEnd) G.tripEnd = X => { eigen(X.h, 'ausd'); return tripEnd(X); };
  if (G.gastLos) { const los = G.gastLos; G.gastLos = ids => { const o = los(ids), k = G.gast()?.k; if (o.ok) for (const e of o.L) { G.geuebt(e.h, k); eigen(e.h, k); if (G.isDir(k)) for (const s in D.disc[k].w) G.geuebt(e.h, s); } return o; }; }
  // Was ein Pferd schon einmal konnte, kommt schneller zurück
  const eff = G.eff; G.eff = (h, k) => { const o = eff(h, k); if (G.uebHoch(h, k)) { o.e *= 1.5; o.L.push(['Weiß noch, wie es geht', 50]); } return o; };
  // Das Autotraining frischt zuerst auf, was sonst nachlässt
  const autoStat = G.autoStat; G.autoStat = h => { if (!G.isHand(h) && (!h.plan || ['auto', 'ziel'].includes(h.plan))) { const F = G.uebFaellig(h); if (F.length) { const W = wichtig(h), sum = k => (G.isDir(k) ? [k, ...Object.keys(D.disc[k].w)] : [k]).reduce((a, s) => a + (F.includes(s) ? W[s] : 0), 0); return [...DIRS.filter(d => W[d]), ...F.filter(k => !G.isDir(k))].sort((a, b) => sum(b) - sum(a))[0]; } } return autoStat(h); };

  const next = G.next; G.next = () => {
    // Krankheit, Verleih, die Zeit vor der Geburt und ein Fohlen bei Fuß zählen nicht als Pause
    const S = G.s; for (const h of S.horses) if (h.ueb && !G.isHand(h) && (h.away || G.isIll(h) || h.preg && h.preg.due - S.turn <= 1 || G.nursing(h))) for (const k of KEYS) { h.ueb[k]++; if (h.eig) h.eig[k]++; }
    for (const [k, t] of G.rides()) if (t.T) for (const h of t.T) G.geuebt(h, 'fahren');
    const ev = next(), L = []; for (const h of S.horses) {
      if (h.guest) continue; if (!h.ueb || G.isHand(h)) { neu(h); continue; } if (h.unfit) continue; h.eig ||= Object.fromEntries(KEYS.map(k => [k, S.turn]));
      const F = G.uebFaellig(h), start = [];
      for (const k of KEYS) { const v = get(h, k); if (h.rost?.[k] && v >= h.rost[k] - .01) delete h.rost[k]; const p = G.uebPause(h, k); if (p <= FREI) { if (S.turn - (h.eig[k] ?? S.turn) > FREI && hoch(h, k) > SPITZE) { const m = G.isDir(k) ? SPITZE * G.eduCap(h, k) : SPITZE; h.rost ||= {}; h.rost[k] = +Math.max(h.rost[k] || 0, v).toFixed(4); set(h, k, +Math.max(m, v * .98).toFixed(4)); } continue; } h.rost ||= {}; h.rost[k] = +Math.max(h.rost[k] || 0, v).toFixed(4); set(h, k, +Math.max(BASIS, h.rost[k] * rest(k), v * weg(k)).toFixed(4)); if (p === FREI + 1 && F.includes(k)) start.push(k); }
      if (h.rost && !Object.keys(h.rost).length) delete h.rost; if (start.length && h.plan !== 'none' && !h.away) L.push([h, start]);
    }
    if (L.length) { const nm = k => G.isDir(k) ? k === 'fahren' ? 'Fahren' : D.disc[k].name : D.stats.find(s => s[0] === k)[1]; ev.push({ k: 'bad', t: `Ein Jahr nicht geübt, das lässt jetzt nach: ${L.slice(0, 4).map(([h, s]) => `${h.name} (${s.slice(0, 3).map(nm).join(', ')})`).join(', ')}${L.length > 4 ? ` und ${L.length - 4} weitere` : ''}.` }); }
    return ev;
  };
  const today = G.today; G.today = () => { const T = today(), L = G.s.horses.filter(h => !h.away && h.plan !== 'none' && !G.trainCheck(h, true) && (G.uebFaellig(h).length || G.uebSelbst(h).length)).sort((a, b) => G.value(b) - G.value(a)), nm = L.slice(0, 3).map(h => h.name).join(', ') + (L.length > 3 ? ` und ${L.length - 3} weitere` : ''); if (L.length) { const x = { p: 1, i: 'train', t: L.length === 1 ? `${L[0].name} braucht Auffrischung` : `${L.length} Pferde brauchen Auffrischung`, s: L.length === 1 ? 'Lange nicht geübt, sonst lässt es nach' : nm, a: L.length === 1 ? 'tohorse' : 'open', d: L.length === 1 ? { id: L[0].id, s: 'training' } : { v: 'stall' } }, i = T.findIndex(t => t.p < 1); T.splice(i < 0 ? T.length : i, 0, x); } return T; };
  const why = G.valueWhy; G.valueWhy = h => { const L = why(h); if (G.uebFaellig(h).some(k => G.uebStand(h, k) === 2)) L.push(['Lange nicht trainiert, das Können lässt nach', -1]); return L; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
