/* Mehr Entscheidung im Training: der Schwerpunkt vor dem Start gelegentliche Zwischenfälle mittendrin und die Wahl, wann Schluss ist. Hängt sich an die Spielregeln an, ohne Grafik.
   Gespeichert in S.spk (zuletzt gewählter Schwerpunkt), S.zwN und S.schlN (Einheiten seit dem letzten Zwischenfall und seit der letzten Schlussfrage) und S.zwL (die letzten Zwischenfälle). Das Autotraining bleibt davon unberührt. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const rnd = () => Math.random(), cl = (v, a, b) => Math.max(a, Math.min(b, v));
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
  const tf = G.trainFactor; G.trainFactor = q => { const f = tf(q); return f ? Math.max(.1, f + tf([.75]) / .78 * (jetzt?.plus || 0)) * (jetzt ? jetzt.f : 1) : 0; };
  // Vorschau in der Trainingsansicht: was die Einheit mit dem gewählten Schwerpunkt bringt
  G.vorSpk = (h, k, d) => G.mitSpk(h, k, () => G.vor(h, k, d) * jetzt.f);
  const train = G.train; G.train = (h, k, hits, plus = 0) => { const P = setze(h, k); jetzt.plus = plus; const s = P.schwach, a0 = s && G.lvl(h, s); try { const o = train(h, k, hits), t0 = h.trust; if (s && !o.stats.some(x => x[0] === s)) o.stats.push([s, a0, G.lvl(h, s)]); h.trust = cl(h.trust + P.tr, 0, 100); return { ...o, base: Math.max(0, o.base + (o.f ? plus : 0)), spk: G.spk(), schwach: P.schwach, tr: Math.round(h.trust - t0) }; } finally { jetzt = null; } };

  /* Zwischenfälle: w wann möglich, t Text, schreck das Pferd erschrickt, a Möglichkeiten.
     Möglichkeit: n Text, p sichere Chance oder k Eigenschaft und e Schwierigkeit, ok und no Ergebnis [Text, Fortschritt in %, Vertrauen, Müdigkeit, Zusatz].
     Zusatz: win Trefferfenster für den Rest, g Eigenschaft, die nebenbei besser wird, rep Ansehen */
  const drauss = X => !X.halle, reit = X => !X.hand && !X.fahr, nass = ['regen', 'gewitter', 'sturm', 'matsch', 'nebel', 'mild'];
  D.zwischen = {
    fasan: { w: drauss, schreck: 1, t: 'Ein Fasan fliegt knatternd auf, und {n} macht einen Satz.', a: [{ n: 'Ruhig weitermachen', k: 'nerv', e: 38, ok: ['{n} vertraut dir und findet sofort zurück in den Takt.', 7, 2, 0, { g: ['nerv', .2] }], no: ['{n} bleibt angespannt und schielt noch lange zum Gebüsch.', -4, -1, 1, { win: .88 }] }, { n: 'Anhalten und alles zeigen', ok: ['{n} schnuppert am Gebüsch, schnaubt ab und ist wieder bei dir.', -3, 3, -1] }] },
    regen: { w: X => drauss(X) && nass.includes(X.wx), t: 'Ein Regenguss prasselt los.', a: [{ n: 'Weitermachen', k: 'nerv', e: 30, ok: ['Nass bis auf die Haut, aber stolz: {n} lässt sich nicht stören.', 8, 1, 3], no: ['{n} dreht das Hinterteil in den Wind und will nicht mehr so recht.', -5, -1, 2, { win: .9 }] }, { n: 'Kurz unterstellen', ok: ['Unter der alten Linde wartet ihr den Schauer ab und verschnauft.', -3, 2, -4] }] },
    sonne: { w: X => drauss(X) && ['hitze', 'sonne'].includes(X.wx), t: 'Die Sonne brennt, und {n} fängt an zu schwitzen.', a: [{ n: 'Schrittpause mit Wasser', ok: ['{n} trinkt in langen Zügen und schüttelt sich zufrieden.', -3, 2, -5] }, { n: 'Zügig zu Ende bringen', p: .6, ok: ['Kurz und knackig, dann geht es in den Schatten.', 7, 0, 4], no: ['Die Hitze macht {n} schlapp.', -4, -1, 6, { win: .92 }] }] },
    kinder: { w: () => 1, t: 'Zwei Kinder klettern auf den Zaun und jubeln euch zu.', a: [{ n: 'Eine Extrarunde zeigen', k: 'ext', e: 34, ok: ['{n} macht sich groß und schwebt an den beiden vorbei.', 6, 1, 1, { rep: 2 }], no: ['{n} ist vom Jubel abgelenkt.', -3, 0, 1] }, { n: 'Winken und weiterüben', ok: ['Die Kinder schauen ganz still zu. {n} bleibt bei der Sache.', 2, 0, 0, { rep: 1 }] }] },
    gurt: { w: reit, t: 'Der Sattelgurt sitzt locker.', a: [{ n: 'Absteigen und nachgurten', ok: ['Sicher ist sicher. {n} nutzt die Pause für eine kleine Dehnung.', -1, 2, -1] }, { n: 'Erst nach der Runde', p: .5, ok: ['Es hält, und ihr bleibt schön im Fluss.', 6, 0, 0], no: ['Der Sattel rutscht, und {n} legt verärgert die Ohren an.', -6, -3, 1, { win: .9 }] }] },
    eifrig: { w: X => X.fat < 45, t: '{n} kaut zufrieden ab und fühlt sich heute großartig an.', a: [{ n: 'Jetzt mehr verlangen', p: .68, ok: ['Und {n} legt noch eine Schippe drauf!', 11, 0, 3], no: ['Das war ein bisschen zu viel des Guten.', -2, -2, 3] }, { n: 'Mit einer Pause belohnen', ok: ['Am langen Zügel darf {n} sich strecken. So merkt sich ein Pferd das Schöne.', 2, 4, -3] }] },
    steif: { w: X => !X.hand, t: '{n} fühlt sich auf der linken Seite fest an.', a: [{ n: 'Hand wechseln und lösen', ok: ['Ein paar große Bögen, und {n} lässt den Hals fallen.', 3, 1, -1, { win: 1.08 }] }, { n: 'Weiter wie geplant', p: .45, ok: ['Mit jeder Runde wird es von allein besser.', 6, 0, 1], no: ['{n} wehrt sich gegen die steife Seite.', -5, -1, 2, { win: .9 }] }] },
    hund: { w: X => X.hund, t: '{hund} flitzt quer über den Platz.', a: [{ n: 'Zurückrufen', p: .7, ok: ['{hund} kommt sofort, legt sich an den Rand und schaut zu.', 4, 1, 0], no: ['{hund} hält das für ein Spiel und dreht noch zwei Runden.', -3, 0, 1] }, { n: 'Mitlaufen lassen', k: 'nerv', e: 26, ok: ['{hund} trabt brav nebenher. {n} hat einen neuen Freund.', 3, 3, 1, { g: ['nerv', .2] }], no: ['{hund} kommt den Hufen zu nah, und {n} quietscht empört.', -3, -2, 1] }] },
    rat: { w: () => 1, t: '{w} lehnt am Zaun und ruft: „Lass {n} doch mal mehr Hals!“', a: [{ n: 'Ausprobieren', p: .66, ok: ['Tatsächlich, {n} schwingt gleich viel freier.', 10, 1, 0], no: ['Heute klappt das nicht. Einen Versuch war es wert.', -2, 0, 0] }, { n: 'Beim eigenen Plan bleiben', ok: ['Du kennst {n} am besten und machst ruhig weiter.', 3, 0, 0] }] },
    stange: { w: X => X.k === 'springen' || X.k === 'spr', t: 'Vor dem nächsten Sprung liegt eine Stange schief.', a: [{ n: 'Anhalten und richten', ok: ['Alles gerade, jetzt kann {n} sauber abspringen.', -1, 1, -1, { win: 1.1 }] }, { n: 'Trotzdem springen', k: 'spr', e: 40, ok: ['{n} misst genau ab und fliegt drüber.', 9, 1, 1, { g: ['spr', .2] }], no: ['{n} zögert und kommt nicht mehr in den Rhythmus.', -5, -2, 1, { win: .9 }] }] },
    strang: { w: X => X.fahr, t: 'Ein Strang vom Geschirr hat sich verdreht.', a: [{ n: 'Anhalten und ordnen', ok: ['{n} steht wie ein Denkmal, bis alles sitzt.', -1, 2, -1, { win: 1.08 }] }, { n: 'Vorsichtig weiterfahren', p: .5, ok: ['Nach der nächsten Wendung liegt er wieder richtig.', 6, 0, 0], no: ['Der Strang scheuert, und {n} schlägt mit dem Schweif.', -6, -3, 1, { win: .9 }] }] },
    falter: { w: X => X.hand, t: 'Ein Schmetterling landet auf der Nase von {n}.', a: [{ n: 'Zeit zum Staunen lassen', ok: ['{n} hält die Luft an, bis er weiterflattert. Ein kleiner Moment, der verbindet.', -1, 4, -1] }, { n: 'Sanft weiterführen', p: .7, ok: ['{n} folgt dir höflich und vergisst den Besucher.', 6, 0, 0], no: ['{n} schaut noch lange zurück.', -3, 0, 0, { win: .92 }] }] },
    trecker: { w: drauss, schreck: 1, t: 'Hinter der Hecke springt ein Traktor an.', a: [{ n: 'Hinhören lassen', ok: ['Nach einer Weile spielen nur noch die Ohren mit.', -2, 2, 0, { g: ['nerv', .2] }] }, { n: 'Mit einer Übung ablenken', k: 'gang', e: 32, ok: ['{n} hat keine Zeit für Traktoren und konzentriert sich ganz auf dich.', 7, 1, 1], no: ['{n} hört mit einem Ohr immer noch zur Hecke.', -3, 0, 0, { win: .92 }] }] }
  };
  // Trifft es diese Einheit? Rückgabe: Zwischenfall mit Text und Möglichkeiten oder null. Selten, etwa jede zwölfte Einheit, und nie kurz hintereinander
  G.zwStart = (h, k) => { const S = G.s; S.zwN = (S.zwN ?? 0) + 1; const erz = G.zwErz; if (!erz && (S.zwN < 6 || rnd() > .14)) return null;
    const HL = S.pets.filter(p => p.k === 'dog'), hund = HL[Math.floor(rnd() * HL.length)], hand = G.isHand(h), X = { k, hand, halle: !!G.hallFor(h, k), fahr: !hand && (k === 'fahren' || k === 'zug'), wx: G.wx().k, fat: G.fat(h), hund }, L = Object.keys(D.zwischen).filter(z => D.zwischen[z].w(X) && !(S.zwL || []).includes(z)), z = erz || L[Math.floor(rnd() * L.length)]; if (!z) return null;
    S.zwN = 0; S.zwL = [...(S.zwL || []), z].slice(-10); const N = D.npc[Math.floor(rnd() * D.npc.length)].name, txt = t => t.replaceAll('{n}', h.name).replaceAll('{hund}', hund?.n || 'Der Hofhund').replaceAll('{w}', N), E = D.zwischen[z];
    return { z, at: 3 + Math.floor(rnd() * 4), schreck: E.schreck, text: txt(E.t), txt, a: E.a.map((a, i) => ({ ...a, i, p: a.p || (a.k ? cl(.62 + (G.lvl(h, a.k) - a.e) * .010 + (h.trust - 50) * .005, .2, .95) : 1) })) }; };
  // Entscheidung: wirkt sofort auf Vertrauen und Müdigkeit, der Fortschritt zählt am Ende mit
  G.zwDo = (h, Z, i) => { const a = Z.a[i] || Z.a[0], good = rnd() < a.p, [t, f, tr, fa, x = {}] = good ? a.ok : a.no, t0 = h.trust, f0 = G.fat(h); h.trust = cl(h.trust + tr, 0, 100); h.fat = cl(f0 + fa, 0, 100); if (x.g) G.gain(h, x.g[0], 0, x.g[1]); if (x.rep) G.s.rep += x.rep; const d = Math.round(h.trust - t0), T = [];
    if (f) T.push(G.wert('Fortschritt', f, 100, ' %')); if (d) T.push(G.wert('Vertrauen', d, t0)); if (fa) T.push([fa < 0 ? 'verschnauft' : 'strengt an', G.wertTon('Müdigkeit', fa, f0)]); if (x.rep) T.push(G.wert('Ansehen', x.rep)); return { good, text: Z.txt(t), f: f / 100, win: x.win || 1, T }; };

  /* Guter Schluss, etwa jede zehnte Einheit: Nach dem letzten Takt hörst du zufrieden auf (kleiner sicherer Zuschlag und Vertrauen) oder wagst eine Zusatzrunde mit vier Takten.
     Ob das Pferd noch mag, hängt von Müdigkeit, Vertrauen und Tagesform ab. Man liest es am Text: Hat es genug, bringt die Runde kaum etwas und kostet Vertrauen. */
  const LUST = [
    { k: .38, win: .60, last: 8, t: ['{n} ist verschwitzt und lässt den Kopf hängen.', '{n} schaut immer wieder zum Stall.', '{n} geht hinter der Hand und seufzt.'] },
    { k: .75, win: .84, last: 6, t: ['{n} schnaubt ab und wird langsam müde.', '{n} macht noch mit, aber die Tritte werden kürzer.', '{n} kaut ruhig und wartet, was du vorhast.'] },
    { k: 1, win: 1.05, last: 4, t: ['{n} spitzt die Ohren und ist noch voll bei der Sache.', '{n} tänzelt und hat sichtlich Lust auf mehr.', '{n} schwingt durch den ganzen Körper.'] }];
  G.schluss = (h, hits, plus = 0) => { const S = G.s, b = G.score(hits).base + plus; S.schlN = (S.schlN ?? 0) + 1; if (b < .45 || !G.schlErz && (S.schlN < 5 || rnd() > .18)) return null; S.schlN = 0; const x = rnd() * .5 + (1 - Math.min(100, G.fat(h) + 9) / 100) * .7 + h.trust / 100 * .3, l = x > .97 ? 2 : x > .74 ? 1 : 0, L = LUST[l]; return { l, k: L.k, win: L.win, last: L.last, base: b, text: L.t[Math.floor(rnd() * L.t.length)].replaceAll('{n}', h.name) }; };
  G.schlussGut = h => { const t0 = h.trust; h.trust = cl(h.trust + 2, 0, 100); return { plus: .08, tr: Math.round(h.trust - t0), t: 'Mit einem schönen Schluss' }; };
  G.rundePt = (X, q) => (q >= 1 ? .075 : q >= .7 ? .048 : q > .3 ? .010 : -.02) * (q > .3 ? X.k : 1);
  G.rundeEnde = (h, X, q) => { const n = q.filter(v => v >= .7).length, t0 = h.trust, ok = n >= 2; h.fat = cl(G.fat(h) + X.last, 0, 100); h.trust = cl(h.trust + (ok ? n === 4 && X.l ? 1 : 0 : -3) - (X.l ? 0 : 2), 0, 100); return { plus: q.reduce((a, v) => a + G.rundePt(X, v), 0) - (ok ? 0 : .04), tr: Math.round(h.trust - t0), ok, t: !X.l && ok ? `${h.name} hatte eigentlich genug` : n === 4 ? 'Die Zusatzrunde war ein Traum' : ok ? 'Die Zusatzrunde hat sich gelohnt' : 'Die Zusatzrunde war zu viel' }; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
