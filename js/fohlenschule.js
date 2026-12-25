/* Fohlenschule bis drei Jahre: vier Grundlektionen (Halfter, Führen, Hufe geben, Anhänger) und drei freiwillige (Putzen, Mutprobe, Vorstellen).
   Je Jahreszeit eine Stunde mit sechs Momenten. Was geübt wird und wie schnell, bestimmst du.
   Das Fohlen zeigt seinen Mut (0 ängstlich, 1 unsicher, 2 neugierig). Zu schnell macht Angst, Loben und Warten schafft Mut.
   Gespeichert in h.schule { Lektion: geschaffte Schritte 0..5 }, h.schT (letzte Stunde), h.schM (Mut zum nächsten Mal). Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./pflege.js');
(G => {
  const rnd = () => Math.random(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(rnd() * a.length)], T = (t, h) => t.replaceAll('{n}', h.name), N = 5;
  D.schule = {
    halfter: { n: 'Halfter', s: ['Am Halfter schnuppern lassen', 'Die Nase hineinstecken', 'Den Riemen hinter die Ohren legen', 'Zuschnallen', 'Damit stehen bleiben'], f: 'lässt sich jetzt brav aufhalftern', w: 'Vertrauen +4' },
    fuehren: { n: 'Führen', s: ['Zwei Schritte mitgehen', 'Eine kleine Strecke gehen', 'Anhalten und stehen', 'Wieder antreten', 'Neben dir hergehen'], f: 'geht jetzt höflich am Strick', w: 'Bodenarbeit bringt 10 % mehr' },
    hufe: { n: 'Hufe geben', s: ['Am Bein entlangstreichen', 'Einen Huf kurz anheben', 'Den Huf länger halten', 'Sanft auf den Huf klopfen', 'Auch hinten anheben'], f: 'gibt jetzt alle vier Hufe', w: 'Hufpflege gelingt öfter' },
    haenger: { n: 'Anhänger', s: ['Den Anhänger beschnuppern', 'Einen Huf auf die Rampe setzen', 'Die Rampe hinaufgehen', 'Hineingehen', 'Drinnen ruhig stehen'], f: 'steigt jetzt gelassen in den Anhänger', w: 'reist entspannt zu Turnieren' },
    putzen: { n: 'Putzen', kuer: 1, s: ['Die Bürste beschnuppern', 'Den Hals bürsten', 'Den Rücken bürsten', 'Die Beine abstreichen', 'Mähne und Schweif kämmen'], f: 'genießt jetzt das Putzen', w: 'Kraulzeit bringt mehr Vertrauen' },
    mut: { n: 'Mutprobe', kuer: 1, nach: 'fuehren', s: ['Über bunte Stangen steigen', 'Eine Plane anschauen', 'Über die Plane gehen', 'Neben dem Regenschirm stehen', 'Durch den Flattervorhang gehen'], f: 'lässt sich so schnell nicht mehr erschrecken', w: 'bleibt unterwegs öfter gelassen' },
    zeigen: { n: 'Vorstellen', kuer: 1, nach: 'fuehren', s: ['Gerade hinstellen', 'Sich ansehen lassen', 'Ein Stück antraben', 'Zwei Schritte zurücktreten', 'Aufgestellt stehen'], f: 'zeigt sich jetzt wie auf der Schau', w: 'besser bei Fohlenschau und Körung' }
  };
  // Was aufeinander aufbaut: Ohne Halfter kein Führen, Festhalten oder Putzen, ohne Führen kein Anhänger, keine Mutprobe und kein Vorstellen
  D.schule.fuehren.nach = D.schule.hufe.nach = D.schule.putzen.nach = 'halfter'; D.schule.haenger.nach = 'fuehren';
  D.hand.nerv.nach = D.hand.ext.nach = 'halfter'; D.hand.ausd.nach = D.hand.gang.nach = D.hand.zug.nach = 'fuehren';
  const KEYS = Object.keys(D.schule).filter(k => !D.schule[k].kuer), ALLE = Object.keys(D.schule), MUT = [['{n} reißt den Kopf hoch und will weg.', '{n} drückt sich rückwärts, die Ohren liegen hinten.'], ['{n} zögert und schaut zu dir.', '{n} macht einen langen Hals, die Füße bleiben stehen.'], ['{n} spitzt die Ohren und ist neugierig.', '{n} kommt dir einen Schritt entgegen.']];
  G.schStand = (h, k) => h.schule?.[k] || 0; G.schFertig = (h, k) => G.schStand(h, k) >= N; G.schAlle = h => KEYS.every(k => G.schFertig(h, k)); G.schDran = h => ALLE.find(k => !G.schFertig(h, k));
  // Warum eine Lektion noch warten muss
  G.schZu = (h, k) => G.schFertig(h, k) ? 'Gelernt' : D.schule[k].nach && !G.schFertig(h, D.schule[k].nach) ? `Erst ${D.schule[D.schule[k].nach].n}` : '';
  /* Bodenarbeit am Strick braucht dieselben Grundlagen. Zugekaufte Jungpferde bringen sie mit. Rückgabe: was noch fehlt, sonst leer */
  const kennt = (h, l) => G.schFertig(h, l) || !h.schule && !h.dam || !G.isHand(h);
  G.handZu = (h, k) => { const l = D.hand[k].nach; return l && !kennt(h, l) ? `Erst ${D.schule[l].n} in der Fohlenschule` : ''; };
  const handKeys = G.handKeys; G.handKeys = h => handKeys(h).filter(k => !G.handZu(h, k));
  const trainCheck = G.trainCheck; G.trainCheck = (h, auto) => trainCheck(h, auto) || (G.isHand(h) && !G.handKeys(h).length ? `${h.name} lernt zuerst in der Fohlenschule, ein Halfter zu tragen.` : '');
  G.schCheck = h => h.guest ? 'Leihpferde gehen nicht zur Schule.' : h.away ? `${h.name} ist bis ${G.until(h.away.until)} verliehen.` : !G.isHand(h) ? 'Aus der Schule heraus' : G.isIll(h) ? 'Erst wieder gesund werden' : !G.schDran(h) ? 'Alles gelernt' : h.schT === G.s.turn ? 'Für diese Jahreszeit genug gelernt' : G.s.kraft < 1 ? 'Du hast keine Kraft mehr' : '';
  G.schText = X => T(pick(MUT[X.mut]), X.h);
  G.schStart = (h, k, dabei = {}) => { const w = G.schCheck(h) || k && G.schZu(h, k); if (w) return w; G.s.kraft--; h.schT = G.s.turn; h.schule ||= {}; const X = { h, k: k || G.schDran(h), n: 6, bon: 0, hilf: null, einmal: [], ...dabei, mut: h.schM ?? (h.trust >= 60 && rnd() < .5 ? 2 : 1), t0: h.trust, neu: 0, fertig: false }; X.text = G.schText(X); G.schHilf(X); return X; };
  /* Zu jedem Moment eine besondere Möglichkeit, passend zur Lage: Mutter oder Freund vormachen lassen, beschnuppern, herumalbern, zwei Schritte wagen.
     p Chance, mut neuer Mut bei Erfolg, bon macht den nächsten Schritt leichter, einmal nur einmal je Stunde */
  D.schHilf = {
    mutter: { n: 'Die Mutter vormachen lassen', s: 'nimmt alle Angst', einmal: 1, w: X => X.mutter && X.mut < 2, p: 1, mut: 2, bon: .1, ok: ['Die Mutter macht es ganz gelassen vor. {n} drängelt schon nach.', 1] },
    freund: { n: 'Einen Freund zuschauen lassen', s: 'zu zweit ist es leichter', einmal: 1, w: X => !X.mutter && X.mut < 2 && G.s.horses.some(h => h !== X.h && !h.away), p: 1, mut: 2, bon: 0, ok: ['Ein Schnauben von nebenan, und {n} fühlt sich gleich größer.', 1] },
    schnuppern: { n: 'Erst beschnuppern lassen', s: 'macht den nächsten Schritt leichter', w: X => X.mut < 2, p: .85, mut: 1, bon: .22, ok: ['{n} schnuppert, prustet und stupst. Jetzt ist es nicht mehr fremd.', 1], no: ['{n} schnuppert kurz und niest dir auf die Jacke.', 0] },
    singen: { n: 'Leise ein Lied summen', s: 'beruhigt', w: X => X.mut < 2, p: .9, mut: 1, bon: .1, ok: ['Schief, aber schön. Die Ohren von {n} drehen sich zu dir.', 2], no: ['{n} legt die Ohren an. Vielleicht ein anderes Lied.', 0] },
    spiel: { n: 'Kurz herumalbern', s: 'macht Spaß oder wild', w: X => X.mut > 0, p: .74, mut: 2, bon: .06, ok: ['{n} hüpft einmal im Kreis und kommt strahlend zurück.', 3], no: ['Vor lauter Übermut hat {n} vergessen, worum es ging.', 0, 1] },
    zwei: { n: 'Zwei Schritte auf einmal wagen', s: 'gewagt', w: X => X.mut === 2 && G.schStand(X.h, X.k) <= N - 2, p: X => G.schP(X) * .72, zwei: 1, ok: ['Zwei auf einmal! {n} wächst ein ganzes Stück.', 3], no: ['Das war zu viel auf einmal. {n} springt zurück.', -3, 0] }
  };
  G.schHilf = X => { const L = Object.keys(D.schHilf).filter(k => D.schHilf[k].w(X) && !X.einmal.includes(k) && k !== X.hilfL); X.hilf = L.includes('zwei') && rnd() < .55 ? 'zwei' : L.includes('mutter') && X.mut === 0 ? 'mutter' : pick(L) || 'spiel'; return X.hilf; };
  G.schP = X => cl([.22, .60, .95][X.mut] + (G.pot(X.h, 'nerv') - 50) * .005 + (X.h.trust - 50) * .003 + (X.bon || 0), .1, .98);
  // was: 0 weiter, 1 loben und warten, 2 für heute genug, 3 die besondere Möglichkeit (X.hilf)
  G.schTun = (X, was) => { const h = X.h, L = D.schule[X.k], tr = d => { h.trust = cl(h.trust + d, 0, 100); }; X.n--;
    if (was === 2) { const gut = X.mut === 2; if (gut) { tr(2); h.schM = 2; } else h.schM = 1; X.fertig = true; return { art: 'ende', gut, text: T(gut ? 'Aufhören, wenn es am schönsten ist: Das merkt sich {n}. Beim nächsten Mal geht es mutig los.' : 'Genug für heute. {n} darf zurück zu den anderen.', h) }; }
    if (was === 1) { X.mut = Math.min(2, X.mut + 1); tr(1); const o = { art: 'lob', gut: true, text: T(pick(['Du kraulst {n} am Hals. Der Kopf sinkt, die Ohren spielen.', 'Ruhige Stimme, sanfte Hand. {n} schnaubt ab.', 'Ihr steht einfach da. {n} atmet tief aus.']), h) }; ende(X); return o; }
    let plus = 1; if (was === 3) { const k = X.hilf, H = D.schHilf[k], p = typeof H.p === 'function' ? H.p(X) : H.p, gut = rnd() < p, q = gut ? H.ok : H.no; X.hilfL = k; if (H.einmal) X.einmal.push(k); if (!H.zwei || !gut) { tr(q[1]); if (gut) { X.mut = Math.max(X.mut, H.mut === 1 ? Math.min(2, X.mut + 1) : H.mut); X.bon = H.bon; } else if (q[2] !== undefined) X.mut = Math.min(X.mut, q[2]); const o = { art: H.zwei ? 'schreck' : gut ? 'hilf' : 'lob', hilf: k, gut, text: T(q[0], h) }; ende(X); G.schHilf(X); return o; } plus = 2; tr(2); }
    if (plus > 1 || rnd() < G.schP(X)) return schritt(X, plus, plus > 1 ? D.schHilf.zwei.ok[0] : '');
    X.mut = 0; X.bon = 0; tr(-2); const o = { art: 'schreck', gut: false, text: T(pick(['Das war zu schnell. {n} springt zurück.', '{n} erschrickt und reißt sich los. Ein Schritt weniger wäre mehr gewesen.']), h) }; ende(X); G.schHilf(X); return o; };
  // Ein Schritt ist geschafft
  function schritt(X, plus, satz) { const h = X.h, L = D.schule[X.k], tr = d => { h.trust = cl(h.trust + d, 0, 100); }; h.schule[X.k] = Math.min(N, G.schStand(h, X.k) + plus); X.bon = 0; X.neu += plus; tr(1); if (rnd() < (X.mut > 1 ? .55 : .30)) X.mut = Math.max(0, X.mut - 1); const o = { art: 'weiter', gut: true, text: T(satz || pick(['Geschafft! {n} schnaubt zufrieden.', 'Ganz ruhig, ganz selbstverständlich. Gut gemacht!', '{n} schaut stolz zu dir.', 'Als wäre es nie anders gewesen.', '{n} schüttelt sich und wartet, was als Nächstes kommt.']), h) }; if (G.schFertig(h, X.k)) { X.fertig = o.ganz = true; h.schM = 2; if (X.k === 'halfter') tr(4); o.text = `${h.name} ${L.f}.`; o.wirkt = L.w; if (!L.kuer && G.schAlle(h)) { G.gain(h, 'nerv', 0, .6); o.alle = true; G.s.count.schule = (G.s.count.schule || 0) + 1; G.log(`${h.name} hat die Fohlenschule abgeschlossen.`); } } else ende(X); G.schHilf(X); return o; }

  /* ---------- Handgriffe: In jeder Stunde wechseln sich verschiedene Aufgaben ab, dazwischen darf man wie gewohnt entscheiden ----------
     frage Entscheidung, moment Augenblick abpassen, gehen im richtigen Tempo mitnehmen, streichen in Ruhe über den Körper, takt gleichmäßig bürsten, zeichen das richtige Signal wählen */
  D.schArt = { halfter: ['moment', 'streichen', 'zeichen'], fuehren: ['gehen', 'zeichen', 'moment', 'gehen'], hufe: ['streichen', 'moment', 'zeichen'], haenger: ['gehen', 'moment', 'zeichen'], putzen: ['takt', 'streichen', 'takt', 'zeichen'], mut: ['moment', 'gehen', 'zeichen'], zeigen: ['gehen', 'zeichen', 'moment'] };
  // Reihenfolge für eine Stunde: nie zweimal dasselbe hintereinander, etwa jedes dritte Mal eine freie Entscheidung
  G.schPlan = k => { const A = D.schArt[k], R = []; let q = Math.floor(rnd() * A.length); for (let i = 0; i < 8; i++) { let a = i % 3 === 2 ? 'frage' : A[q++ % A.length]; if (a === R.at(-1)) a = a === 'frage' ? A[q++ % A.length] : 'frage'; R.push(a); } return R; };
  /* Körpersprache und Umgang, wie es in der Fohlenerziehung gelehrt wird. o Antworten, die erste ist richtig; w warum. k nur in dieser Lektion */
  D.schZeichen = [
    { f: '{n} soll stehen bleiben. Was tust du?', o: ['Selbst anhalten und ausatmen', 'Kräftig am Strick ziehen'], w: 'Pferde lesen den Körper: Bleibst du stehen, bleibt auch {n} stehen.' },
    { f: 'Wo gehst du, wenn du {n} führst?', o: ['Neben der Schulter', 'Zwei Meter voraus', 'Hinter der Kruppe'], w: 'Neben der Schulter sieht {n} dich gut, und du bist nicht im Weg.' },
    { f: 'Wie hältst du den Strick?', o: ['In Schlaufen in der Hand', 'Um die Hand gewickelt'], w: 'Nie um die Hand wickeln: Zieht ein Pferd los, kommt man sonst nicht frei.' },
    { f: '{n} weicht vor deiner Hand zurück. Was nun?', o: ['Hand sinken lassen und warten', 'Schnell nachfassen'], w: 'Wer den Druck wegnimmt, sobald das Fohlen nachdenkt, gewinnt sein Vertrauen.' },
    { f: 'Wo fasst du {n} zuerst an?', o: ['An der Schulter', 'Mitten auf der Stirn', 'Am Hinterbein'], w: 'Direkt vor der Stirn sieht ein Pferd schlecht. Die Schulter ist ein höflicher Anfang.' },
    { f: 'Die Ohren von {n} drehen sich zu dir. Was heißt das?', o: ['Es hört dir zu', 'Es ist böse'], w: 'Ein Ohr bei dir ist Aufmerksamkeit. Böse wären flach angelegte Ohren.' },
    { f: '{n} leckt und kaut. Was bedeutet das?', o: ['Die Anspannung lässt nach', 'Es hat Hunger'], w: 'Lecken und Kauen zeigt oft, dass sich ein Pferd nach einer Anspannung wieder löst.' },
    { f: 'Wann lobst du?', o: ['Sofort, im selben Moment', 'Später im Stall'], w: 'Pferde verknüpfen nur, was fast gleichzeitig geschieht. Nach wenigen Sekunden ist der Zusammenhang weg.' },
    { f: 'Wie lange darf eine Stunde für ein Fohlen dauern?', o: ['Wenige Minuten', 'Eine ganze Stunde'], w: 'Fohlen können sich nur kurz konzentrieren. Lieber kurz und fröhlich.' },
    { k: 'hufe', f: 'Wo stellst du dich hin, wenn {n} den Vorderhuf geben soll?', o: ['Neben die Schulter, Blick nach hinten', 'Direkt vor das Bein'], w: 'So stehst du sicher und kannst das Bein gut abstützen.' },
    { k: 'hufe', f: '{n} zieht den Huf weg. Was nun?', o: ['Ruhig mitgehen, dann absetzen', 'Festhalten, so fest es geht'], w: 'Mitgehen und selbst absetzen: So lernt {n}, dass nichts Schlimmes geschieht.' },
    { k: 'haenger', f: '{n} bleibt vor der Rampe stehen. Was hilft?', o: ['Schauen und schnuppern lassen', 'Von hinten schieben'], w: 'Dunkle Räume wirken auf Pferde wie Höhlen. Wer schauen darf, geht eher hinein.' },
    { k: 'haenger', f: 'Was macht die Rampe freundlicher?', o: ['Stroh und Licht', 'Lautes Klopfen'], w: 'Stroh riecht nach Zuhause, und im Hellen sieht man, wohin man tritt.' },
    { k: 'putzen', f: 'Womit putzt du den Kopf?', o: ['Mit einer weichen Bürste', 'Mit dem harten Striegel'], w: 'Am Kopf liegt der Knochen direkt unter der Haut, dort ist Weiches gefragt.' },
    { k: 'putzen', f: 'In welche Richtung bürstest du?', o: ['Mit dem Haarstrich', 'Gegen den Haarstrich'], w: 'Mit dem Strich glättet sich das Fell und der Staub fällt heraus.' },
    { k: 'halfter', f: 'Wie locker sitzt ein Halfter richtig?', o: ['Zwei Finger passen darunter', 'Ganz eng am Kopf'], w: 'So drückt nichts, und {n} kann trotzdem nicht hinausschlüpfen.' },
    { k: 'halfter', f: 'Darf {n} das Halfter auf der Weide anbehalten?', o: ['Lieber nicht', 'Ja, immer'], w: 'Ein Halfter kann hängen bleiben. Und Fohlen wachsen schnell hinaus.' },
    { k: 'zeigen', f: 'Wie steht {n} beim Vorstellen richtig?', o: ['Alle vier Beine gut sichtbar', 'Die Beine dicht nebeneinander'], w: 'Offen aufgestellt sehen die Richter jedes Bein.' },
    { k: 'mut', f: 'Eine Plane flattert, {n} schnaubt. Was tust du?', o: ['Ruhig stehen und hinsehen', 'Schnell wegrennen'], w: 'Läufst du weg, bestätigst du die Gefahr. Bleibst du ruhig, ist alles halb so wild.' },
    { k: 'mut', f: 'Wie näherst du dich etwas Unheimlichem?', o: ['Im Bogen, mit Pausen', 'Geradewegs und schnell'], w: 'Bögen und Pausen lassen Zeit zum Nachdenken, das machen Pferde untereinander genauso.' }
  ];
  G.schZeichen = X => { const L = D.schZeichen.map((z, i) => [z, i]).filter(([z, i]) => (!z.k || z.k === X.k) && !(G.s.schZ || []).includes(i)), eig = L.filter(x => x[0].k), [z, i] = pick(eig.length && rnd() < .6 ? eig : L.length ? L : [[D.schZeichen[0], 0]]); G.s.schZ = [i, ...(G.s.schZ || [])].slice(0, 12); const O = z.o.map((t, j) => [t, j === 0]).sort(() => rnd() - .5); return { f: T(z.f, X.h), o: O, w: T(z.w, X.h) }; };
  const HTEXT = { moment: ['Genau im richtigen Augenblick. {n} macht mit, als wäre es die eigene Idee.', 'Beinahe. {n} schaut dich fragend an.', 'Das kam zu plötzlich. {n} macht einen Satz.'], gehen: ['Schritt für Schritt, ganz im Tempo von {n}.', 'Ihr kommt an, wenn auch mit ein paar Pausen im Kopf.', '{n} stemmt die Hufe in den Boden. Das ging zu schnell.'], streichen: ['Lang und ruhig. {n} atmet tief aus.', 'Ein bisschen hastig, aber {n} lässt es zu.', 'Zu schnell und zu wild. {n} weicht aus.'], takt: ['Wie ein Wiegenlied. {n} schließt fast die Augen.', 'Mal schnell, mal langsam. {n} weiß nicht recht.', 'Das Geschrubbe gefällt {n} gar nicht.'], zeichen: ['', '', ''] };
  // Ergebnis eines Handgriffs, q von 0 bis 1: ab .65 ein Schritt weiter, darunter wächst wenigstens der Mut, ganz schlecht macht Angst
  G.schHand = (X, art, q, satz) => { const h = X.h, tr = d => { h.trust = cl(h.trust + d, 0, 100); }, t = satz || T(HTEXT[art][q >= .65 ? 0 : q >= .3 ? 1 : 2], h); X.n--; if (q >= .65) { X.mut = Math.min(2, X.mut + (q > .92 ? 1 : 0)); return schritt(X, 1, t); } if (q >= .3) { X.mut = Math.min(2, X.mut + 1); X.bon = .12; tr(1); ende(X); return { art: 'lob', gut: true, text: t }; } X.mut = Math.max(0, X.mut - 1); X.bon = 0; tr(-1); ende(X); return { art: 'schreck', gut: false, text: t }; };
  function ende(X) { if (X.n < 1) { X.fertig = true; X.h.schM = Math.max(1, X.mut); } }
  // Was die Schule später bringt
  const eff = G.eff; G.eff = (h, k) => { const o = eff(h, k); if (G.isHand(h) && G.schFertig(h, 'fuehren')) { o.e *= 1.1; o.L.push(['Geht gut am Strick', 10]); } return o; };
  const showA = G.showA; G.showA = (h, d) => showA(h, d) + (G.schFertig(h, 'haenger') ? .8 : 0) + (['schau', 'fohlen'].includes(d) && G.schFertig(h, 'zeigen') ? 1.6 : 0);
  const koMarks = G.koMarks; G.koMarks = h => { const L = koMarks(h); return G.schFertig(h, 'zeigen') ? L.map(([n, w, v, ...r]) => [n, w, v + .12, ...r]) : L; };
  const groom = G.groom; G.groom = h => { const r = groom(h); if (typeof r !== 'string' && G.schFertig(h, 'putzen')) { h.trust = cl(h.trust + 2, 0, 100); r.d += 2; } return r; };
  for (const f of ['tripStart', 'erlStart']) { const alt = G[f]; if (alt) G[f] = h => { const X = alt(h); if (typeof X !== 'string' && G.schFertig(h, 'mut')) for (const s of X.stops) for (const a of s.a) if (a.k === 'nerv' && a.no) a.p = Math.min(.97, a.p + .08); return X; }; }
  const huStart = G.huStart; G.huStart = h => { const X = huStart(h); if (typeof X !== 'string' && G.schFertig(h, 'hufe')) X.brav = .12; return X; };
  const value = G.value; G.value = h => { const v = value(h); return G.schAlle(h) ? Math.round(v * 1.04 / 10) * 10 : v; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
