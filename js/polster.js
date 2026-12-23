/* Sicherheitsnetz: Niemand verliert das Spiel an Schulden. Wer schlecht wirtschaftet, kommt nur langsamer voran.
   1. Der Unterhalt wächst nie über ein Drittel dessen, was der Hof zuletzt eingenommen hat.
   2. Fehlt am Ende der Jahreszeit Geld, springt die Genossenschaft ein, ohne Zinsen und bis 3.000 Taler. Dafür gibt es eine Frist von einem Jahr. Solange etwas offen
      ist, wird weder gebaut noch Land gekauft. Wer am Zahltag nicht zahlen kann, gibt ein Pferd ab oder baut ein Gebäude eine Stufe zurück; beides wird angerechnet.
   3. Kredite und Reparaturen richten sich nach den Einnahmen.
   Gespeichert in S.stund (offener Betrag) und S.frist (Zahltag), hängt sich an die Spielregeln an. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const NICHT = ['Kredit', 'Rückbau', 'Gestundet', 'Genossenschaft', 'Nachbarschaftshilfe', 'Ziele', 'Langzeitwünsche'], MAXS = 3000, HAND = 100;
  // Einnahmen je Jahreszeit im Schnitt des letzten Jahres
  G.einnahmen = () => { const F = G.s.fin.slice(1, 5), b = G.income(); if (!F.length) return b; return Math.max(b, F.reduce((a, f) => a + Object.entries(f.i || {}).reduce((x, [k, v]) => x + (v > 0 && !NICHT.includes(k) ? v : 0), 0), 0) / F.length); };
  const up = G.upkeep; G.upkeep = () => Math.min(up(), Math.max(40, Math.round(G.einnahmen() * .33)));
  G.loanMax = () => Math.max(1000, Math.round((1000 + G.einnahmen() * 2.5) / 500) * 500);
  G.repMax = c => Math.max(40, Math.min(c, Math.round(G.einnahmen() * .45 / 5) * 5));
  // --- Genossenschaft: offener Betrag, Frist und Zahltag
  const FRIST = 4, ANTEIL = .85; const zahl = v => v.toLocaleString('de-DE');
  G.schuld = () => { const S = G.s; if (S.stund > 0) S.frist ??= S.turn + FRIST; else delete S.frist; return S.stund || 0; };
  G.zahltag = () => G.schuld() > 0 && G.s.turn >= G.s.frist;
  G.tilge = v => { const S = G.s, r = Math.min(v, G.schuld(), Math.max(0, S.money)); if (r < 1) return 'Dafür reichen deine Taler nicht.'; S.stund -= r; G.pay(r, 'Genossenschaft'); G.schuld(); return { ok: true, r, rest: S.stund }; };
  // Was man abgeben kann: Pferde zu 85 % vom Marktwert (zwei bleiben immer, Lieblinge kommen zuletzt) und Gebäude um eine Stufe
  G.pfandPferde = () => { const own = G.s.horses.filter(h => !h.guest); if (own.length < 3) return []; const L = own.filter(h => !G.sellCheck(h)), F = L.filter(h => !h.fav); return (F.length ? F : L).map(h => ({ h, v: Math.round(G.value(h) * ANTEIL) })).sort((a, b) => a.v - b.v); };
  G.pfandBauten = () => [...Object.keys(D.build).filter(k => G.s.build[k] && !G.shrinkWhy(k)).map(k => ({ k, n: D.build[k].name, l: G.s.build[k], v: G.shrinkBack(k) })), ...G.hallen().map(x => ({ k: x.k, halle: 1, n: D.hallen[x.k].n, l: x.l, v: G.hallBack(x.k) }))].filter(b => b.v > 0).sort((a, b) => a.v - b.v);
  const verrechne = () => { const S = G.s, r = Math.min(S.stund, Math.max(0, S.money)); S.stund -= r; if (r) G.pay(r, 'Genossenschaft'); if (S.stund) S.frist = S.turn + FRIST; G.schuld(); return { ok: true, rest: S.stund }; };
  G.pfandPferd = id => { const x = G.pfandPferde().find(x => x.h.id === id); if (!x) return 'Dieses Pferd geht gerade nicht.'; const e = G.sell(x.h, x.v); return typeof e === 'string' ? e : { ...verrechne(), n: x.h.name, v: x.v }; };
  G.pfandBau = (k, halle) => { const x = G.pfandBauten().find(x => x.k === k && !!x.halle === !!halle); if (!x) return 'Das geht gerade nicht.'; const e = halle ? G.hallDown(k) : G.shrink(k); return typeof e === 'string' ? e : { ...verrechne(), n: x.n, v: x.v }; };
  G.aufschub = () => { G.s.frist = G.s.turn + FRIST; return { ok: true }; };
  // Wer weiterspielt, ohne zu entscheiden, für den entscheidet die Genossenschaft: das kleinste, was reicht, Gebäude zuerst
  const zwang = () => { const s = G.schuld(), B = G.pfandBauten(), P = G.pfandPferde(), b = B.find(x => x.v >= s) || (P.some(x => x.v >= s) ? null : B[B.length - 1]), p = b ? null : P.find(x => x.v >= s) || P[P.length - 1]; const r = b ? G.pfandBau(b.k, b.halle) : p ? G.pfandPferd(p.h.id) : G.aufschub(); return r.n ? `Die Genossenschaft hat entschieden: ${b ? `${r.n} wurde eine Stufe zurückgebaut` : `${r.n} hat ein neues Zuhause`}.${r.rest ? ` Offen sind noch ${zahl(r.rest)} Taler.` : ' Damit ist alles bezahlt.'}` : 'Die Genossenschaft gibt dir noch ein Jahr.'; };
  // Erst zurückzahlen, dann bauen
  const erst = () => G.schuld() > 0 ? `Erst die Genossenschaft: ${zahl(G.s.stund)} Taler sind noch offen.` : ''; for (const f of ['upgrade', 'buyLand', 'landKauf', 'meisterBau']) { const alt = G[f]; if (alt) G[f] = (...a) => erst() || alt(...a); } const hc = G.hallCheck; G.hallCheck = k => hc(k) || erst();
  const next = G.next; G.next = () => { const vorab = G.zahltag() ? zwang() : '', ev = next(), S = G.s; S.stund ||= 0; G.schuld(); if (vorab) ev.push({ k: 'bad', t: vorab });
    if (S.money < 0) { const f = HAND - S.money, neu = Math.min(f, Math.max(0, MAXS - S.stund)), war = S.stund > 0; S.stund += neu; if (!war) S.frist = S.turn + FRIST; G.pay(-f, 'Gestundet'); ev.push({ k: 'bad', t: `Das Geld hat nicht gereicht. Die Genossenschaft übernimmt ${zahl(f)} Taler${war ? `, offen sind jetzt ${zahl(S.stund)}` : ''}. Zahltag ist ${G.when(S.frist)}. Schaffst du es bis dahin nicht, musst du ein Pferd oder ein Gebäude abgeben.` }); }
    if (G.zahltag()) { if (S.money >= S.stund) { const r = G.tilge(S.stund); ev.push({ k: 'good', t: `Zahltag: Die letzten ${zahl(r.r)} Taler an die Genossenschaft sind bezahlt. Der Hof steht wieder auf eigenen Beinen.` }); } else ev.push({ k: 'zahltag' }); }
    return ev; };
  const today = G.today; G.today = () => { const T = today(), s = G.schuld(); if (!s) return T; const n = G.s.frist - G.s.turn, p = n <= 1 ? 2 : 1, i = T.findIndex(x => x.p < p); T.splice(i < 0 ? T.length : i, 0, { p, i: 'geld', t: n < 1 ? 'Zahltag bei der Genossenschaft' : `${zahl(s)} Taler an die Genossenschaft`, s: n < 1 ? 'Entscheide, was du abgibst' : `Zahltag ist ${G.when(G.s.frist)}`, a: 'open', d: { v: 'hof', s: 'kasse' } }); return T; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
