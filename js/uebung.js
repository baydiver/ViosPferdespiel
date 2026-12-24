/* Mehr Entscheidung im Training: der Schwerpunkt vor dem Start. Hängt sich an die Spielregeln an, ohne Grafik.
   Gespeichert in S.spk (zuletzt gewählter Schwerpunkt). Das Autotraining bleibt davon unberührt. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // f Fortschritt, last Anstrengung und Verletzungsrisiko, tr Vertrauen, win Größe des Trefferfensters
  D.spk = {
    aus: { n: 'Normal', t: 'Von allem etwas, wie immer.', f: 1, last: 1, tr: 0, win: 1 },
    locker: { n: 'Locker', t: 'Schont das Pferd und schafft Vertrauen. Bringt etwas weniger Fortschritt.', f: .82, last: .55, tr: 2, win: 1.18 },
    hart: { n: 'Fordernd', t: 'Bringt frischen Pferden viel, strengt aber an. Müde Pferde lernen so kaum mehr.', f: 1.25, last: 1.45, tr: -1, win: .90 },
    schwach: { n: 'Schwäche', t: 'Der schwächste Wert bekommt die meiste Übung.', f: .97, last: 1.05, tr: 0, win: 1 }
  };
  let jetzt = null; // gilt nur während einer Übung oder Vorschau, die der Spieler selbst wählt
  G.spk = () => D.spk[G.s.spk] ? G.s.spk : 'aus'; G.setSpk = k => { if (D.spk[k]) G.s.spk = k; };
  const alt = G.last; G.last = h => (alt ? alt(h) : 1) * (jetzt ? jetzt.last : 1);
  // Der schwächste Wert unter denen, die für die Übung zählen; bei Einzelübungen unter denen der besten Disziplin
  G.schwach = (h, k) => { const L = (G.isDir(k) ? G.teile(k) : G.isHand(h) ? G.handKeys(h) : G.teile(G.ziel(h))).filter(s => s !== k); return L.sort((a, b) => G.lvl(h, a) - G.lvl(h, b))[0]; };
  // Anteil eines Wertes an der Übung, dazu bei Einzelübungen der Zuschlag für den schwächsten Wert
  G.anteil = (h, k, s) => !jetzt?.schwach ? 1 : G.isDir(k) ? s === jetzt.schwach ? 3.2 : .6 : .72; G.neben = (h, k) => jetzt?.schwach && !G.isDir(k) ? [jetzt.schwach, .42] : null;
  const setze = (h, k, w = G.spk()) => { const P = D.spk[w]; jetzt = { ...P, f: w === 'hart' && G.fat(h) > 45 ? 1.06 : P.f, schwach: w === 'schwach' ? G.schwach(h, k) : null }; return jetzt; };
  G.spkWin = () => D.spk[G.spk()].win;
  G.mitSpk = (h, k, f) => { setze(h, k); try { return f(); } finally { jetzt = null; } };
  const tf = G.trainFactor; G.trainFactor = q => tf(q) * (jetzt ? jetzt.f : 1);
  // Vorschau in der Trainingsansicht: was die Einheit mit dem gewählten Schwerpunkt bringt
  G.vorSpk = (h, k, d) => G.mitSpk(h, k, () => G.vor(h, k, d) * jetzt.f);
  const train = G.train; G.train = (h, k, hits) => { const P = setze(h, k); const s = P.schwach, a0 = s && G.lvl(h, s); try { const o = train(h, k, hits), t0 = h.trust; if (s && !o.stats.some(x => x[0] === s)) o.stats.push([s, a0, G.lvl(h, s)]); h.trust = cl(h.trust + P.tr, 0, 100); return { ...o, spk: G.spk(), schwach: P.schwach, tr: Math.round(h.trust - t0) }; } finally { jetzt = null; } };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
