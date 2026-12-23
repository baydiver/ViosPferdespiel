/* Sicherheitsnetz: Niemand verliert das Spiel an Schulden. Wer schlecht wirtschaftet, kommt nur langsamer voran.
   1. Der Unterhalt wächst nie über ein Drittel dessen, was der Hof zuletzt eingenommen hat.
   2. Fehlt am Ende der Jahreszeit Geld, stundet die Genossenschaft den Rest ohne Zinsen, höchstens 3.000 Taler. Zurückgezahlt wird nur aus Überschüssen.
   3. Kredite und Reparaturen richten sich nach den Einnahmen.
   Gespeichert in S.stund, hängt sich an die Spielregeln an. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const NICHT = ['Kredit', 'Rückbau', 'Gestundet', 'Nachbarschaftshilfe', 'Ziele', 'Langzeitwünsche'], MAXS = 3000, HAND = 100;
  // Einnahmen je Jahreszeit im Schnitt des letzten Jahres
  G.einnahmen = () => { const F = G.s.fin.slice(1, 5), b = G.income(); if (!F.length) return b; return Math.max(b, F.reduce((a, f) => a + Object.entries(f.i || {}).reduce((x, [k, v]) => x + (v > 0 && !NICHT.includes(k) ? v : 0), 0), 0) / F.length); };
  const up = G.upkeep; G.upkeepVoll = up; G.upkeep = () => Math.min(up(), Math.max(40, Math.round(G.einnahmen() * .33)));
  G.loanMax = () => Math.max(1000, Math.round((1000 + G.einnahmen() * 2.5) / 500) * 500);
  G.repMax = c => Math.max(40, Math.min(c, Math.round(G.einnahmen() * .45 / 5) * 5));
  const next = G.next; G.next = () => { const ev = next(), S = G.s; S.stund ||= 0;
    if (S.money < 0) { const f = HAND - S.money, neu = Math.min(f, Math.max(0, MAXS - S.stund)); S.stund += neu; G.pay(-f, 'Gestundet'); ev.push({ k: 'inq', t: `Eine magere Jahreszeit. Die Genossenschaft hilft mit ${f} Talern aus, ohne Zinsen. Zurückgezahlt wird erst, wenn wieder etwas übrig ist.` }); }
    else if (S.stund > 0 && S.money > 600) { const r = Math.min(S.stund, Math.round((S.money - 400) * .25)); S.stund -= r; G.pay(r, 'Gestundetes zurückgezahlt'); if (!S.stund) ev.push({ k: 'good', t: 'Alles Gestundete ist zurückgezahlt. Der Hof steht wieder auf eigenen Beinen.' }); }
    return ev; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
