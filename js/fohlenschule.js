/* Fohlenschule bis drei Jahre: Halfter, Führen, Hufe geben, Anhänger. Je Jahreszeit eine Stunde mit sechs Momenten, das Tempo bestimmst du.
   Das Fohlen zeigt seinen Mut (0 ängstlich, 1 unsicher, 2 neugierig). Zu schnell macht Angst, Loben und Warten schafft Mut.
   Gespeichert in h.schule { Lektion: geschaffte Schritte 0..5 }, h.schT (letzte Stunde), h.schM (Mut zum nächsten Mal). Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./pflege.js');
(G => {
  const rnd = () => Math.random(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(rnd() * a.length)], T = (t, h) => t.replaceAll('{n}', h.name), N = 5;
  D.schule = {
    halfter: { n: 'Halfter', s: ['Am Halfter schnuppern lassen', 'Die Nase hineinstecken', 'Den Riemen hinter die Ohren legen', 'Zuschnallen', 'Damit stehen bleiben'], f: 'lässt sich jetzt brav aufhalftern', w: 'Vertrauen +4' },
    fuehren: { n: 'Führen', s: ['Zwei Schritte mitgehen', 'Eine kleine Strecke gehen', 'Anhalten und stehen', 'Wieder antreten', 'Neben dir hergehen'], f: 'geht jetzt höflich am Strick', w: 'Bodenarbeit bringt 10 % mehr' },
    hufe: { n: 'Hufe geben', s: ['Am Bein entlangstreichen', 'Einen Huf kurz anheben', 'Den Huf länger halten', 'Sanft auf den Huf klopfen', 'Auch hinten anheben'], f: 'gibt jetzt alle vier Hufe', w: 'Hufpflege gelingt öfter' },
    haenger: { n: 'Anhänger', s: ['Den Anhänger beschnuppern', 'Einen Huf auf die Rampe setzen', 'Die Rampe hinaufgehen', 'Hineingehen', 'Drinnen ruhig stehen'], f: 'steigt jetzt gelassen in den Anhänger', w: 'reist entspannt zu Turnieren' }
  };
  const KEYS = Object.keys(D.schule), MUT = [['{n} reißt den Kopf hoch und will weg.', '{n} drückt sich rückwärts, die Ohren liegen hinten.'], ['{n} zögert und schaut zu dir.', '{n} macht einen langen Hals, die Füße bleiben stehen.'], ['{n} spitzt die Ohren und ist neugierig.', '{n} kommt dir einen Schritt entgegen.']];
  G.schStand = (h, k) => h.schule?.[k] || 0; G.schFertig = (h, k) => G.schStand(h, k) >= N; G.schAlle = h => KEYS.every(k => G.schFertig(h, k)); G.schDran = h => KEYS.find(k => !G.schFertig(h, k));
  G.schCheck = h => h.guest ? 'Leihpferde gehen nicht zur Schule.' : h.away ? `${h.name} ist bis ${G.until(h.away.until)} verliehen.` : !G.isHand(h) ? 'Aus der Schule heraus' : G.isIll(h) ? 'Erst wieder gesund werden' : G.schAlle(h) ? 'Alles gelernt' : h.schT === G.s.turn ? 'Für diese Jahreszeit genug gelernt' : G.s.kraft < 1 ? 'Du hast keine Kraft mehr' : '';
  G.schText = X => T(pick(MUT[X.mut]), X.h);
  G.schStart = h => { const w = G.schCheck(h); if (w) return w; G.s.kraft--; h.schT = G.s.turn; h.schule ||= {}; const X = { h, k: G.schDran(h), n: 6, mut: h.schM ?? (h.trust >= 60 && rnd() < .5 ? 2 : 1), t0: h.trust, neu: 0, fertig: false }; X.text = G.schText(X); return X; };
  G.schP = X => cl([.22, .60, .95][X.mut] + (G.pot(X.h, 'nerv') - 50) * .005 + (X.h.trust - 50) * .003, .1, .98);
  // was: 0 weiter, 1 loben und warten, 2 für heute genug
  G.schTun = (X, was) => { const h = X.h, L = D.schule[X.k], tr = d => { h.trust = cl(h.trust + d, 0, 100); }; X.n--;
    if (was === 2) { const gut = X.mut === 2; if (gut) { tr(2); h.schM = 2; } else h.schM = 1; X.fertig = true; return { art: 'ende', gut, text: T(gut ? 'Aufhören, wenn es am schönsten ist: Das merkt sich {n}. Beim nächsten Mal geht es mutig los.' : 'Genug für heute. {n} darf zurück zu den anderen.', h) }; }
    if (was === 1) { X.mut = Math.min(2, X.mut + 1); tr(1); const o = { art: 'lob', gut: true, text: T(pick(['Du kraulst {n} am Hals. Der Kopf sinkt, die Ohren spielen.', 'Ruhige Stimme, sanfte Hand. {n} schnaubt ab.', 'Ihr steht einfach da. {n} atmet tief aus.']), h) }; ende(X); return o; }
    if (rnd() < G.schP(X)) { h.schule[X.k] = G.schStand(h, X.k) + 1; X.neu++; tr(1); if (rnd() < .55) X.mut = Math.max(0, X.mut - 1); const o = { art: 'weiter', gut: true, text: T(pick(['Geschafft! {n} schnaubt zufrieden.', 'Ganz ruhig, ganz selbstverständlich. Gut gemacht!', '{n} schaut stolz zu dir.']), h) }; if (G.schFertig(h, X.k)) { X.fertig = o.ganz = true; h.schM = 2; if (X.k === 'halfter') tr(4); o.text = `${h.name} ${L.f}.`; o.wirkt = L.w; if (G.schAlle(h)) { G.gain(h, 'nerv', 0, .6); o.alle = true; G.s.count.schule = (G.s.count.schule || 0) + 1; G.log(`${h.name} hat die Fohlenschule abgeschlossen.`); } } else ende(X); return o; }
    X.mut = 0; tr(-2); const o = { art: 'schreck', gut: false, text: T(pick(['Das war zu schnell. {n} springt zurück.', '{n} erschrickt und reißt sich los. Ein Schritt weniger wäre mehr gewesen.']), h) }; ende(X); return o; };
  function ende(X) { if (X.n < 1) { X.fertig = true; X.h.schM = Math.max(1, X.mut); } }
  // Was die Schule später bringt
  const eff = G.eff; G.eff = (h, k) => { const o = eff(h, k); if (G.isHand(h) && G.schFertig(h, 'fuehren')) { o.e *= 1.1; o.L.push(['Geht gut am Strick', 10]); } return o; };
  const showA = G.showA; G.showA = (h, d) => showA(h, d) + (G.schFertig(h, 'haenger') ? .8 : 0);
  const huStart = G.huStart; G.huStart = h => { const X = huStart(h); if (typeof X !== 'string' && G.schFertig(h, 'hufe')) X.brav = .12; return X; };
  const value = G.value; G.value = h => { const v = value(h); return G.schAlle(h) ? Math.round(v * 1.04 / 10) * 10 : v; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
