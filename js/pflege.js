/* Pflege mit Gefühl am Putzplatz: Regeln ohne Grafik, die Szene steht in putzplatz.js.
   Kraulen: h.krl gefundene Lieblingsstelle, h.krv schon probierte Stellen. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const rnd = () => Math.random(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(rnd() * a.length)], hash = (h, n) => { const x = Math.sin((h.seed || 1) * 91.7 + n * 157.3) * 24634.6345; return x - Math.floor(x); }, T = (t, h) => t.replaceAll('{n}', h.name);
  D.zone = { stirn: 'Stirn', ohren: 'Hinter den Ohren', ganasche: 'Ganasche', nase: 'Nase', maehne: 'Mähnenkamm', hals: 'Hals', widerrist: 'Widerrist', schulter: 'Schulter', brust: 'Brust', ruecken: 'Rücken', bauch: 'Bauch', flanke: 'Flanke', kruppe: 'Kruppe', schweif: 'Schweifrübe', keule: 'Hinterhand', vorarm: 'Vorarm' };
  // Nachbarstellen: Dort merkt man schon, dass man nah dran ist
  const NAH = { stirn: ['ohren', 'ganasche', 'nase'], ohren: ['stirn', 'maehne', 'ganasche'], ganasche: ['stirn', 'hals', 'ohren', 'nase'], maehne: ['ohren', 'hals', 'widerrist'], widerrist: ['maehne', 'ruecken', 'schulter', 'hals'], schulter: ['widerrist', 'brust', 'hals', 'vorarm'], brust: ['schulter', 'vorarm', 'bauch'], ruecken: ['widerrist', 'kruppe'], bauch: ['brust', 'flanke'], kruppe: ['ruecken', 'schweif', 'keule'], schweif: ['kruppe', 'keule'], keule: ['kruppe', 'schweif', 'flanke'] };
  // Am häufigsten mögen Pferde den Widerrist, dort kraulen sie sich auch gegenseitig
  const LIEB = [['widerrist', 26], ['maehne', 16], ['brust', 13], ['kruppe', 11], ['schweif', 10], ['ohren', 9], ['stirn', 8], ['bauch', 7]];
  G.krLieb = h => { let z = hash(h, 1) * LIEB.reduce((a, l) => a + l[1], 0); for (const [k, w] of LIEB) if ((z -= w) < 0) return k; return 'widerrist'; };
  // Kitzlig sind fast alle an der Flanke, dazu jedes Pferd an einer eigenen Stelle
  G.krNicht = h => { const L = ['bauch', 'ohren', 'stirn', 'schweif', 'nase', 'ruecken'].filter(k => k !== G.krLieb(h) && !NAH[G.krLieb(h)].includes(k)); return ['flanke', L[Math.floor(hash(h, 2) * L.length)]]; };
  const KT = [
    ['Die Ohren klappen nach hinten. Hier ist {n} kitzlig.', '{n} schlägt mit dem Schweif und tritt zur Seite.'],
    ['{n} schaut freundlich, was du da machst.', 'Die Ohren spielen, mehr passiert nicht.', '{n} hält still und wartet.'],
    ['Die Ohren fallen zur Seite, die Lippe wird locker. Du bist nah dran!', '{n} lehnt sich ein bisschen gegen deine Hand. Hier in der Nähe muss es sein.'],
    ['Die Oberlippe wird lang und länger, die Augen fallen zu. Das ist die Lieblingsstelle!']];
  const TRY = 6;
  G.krStart = h => { const r = G.groom(h); if (typeof r === 'string') return r; return { h, d: r.d, t0: h.trust - r.d, n: TRY, v: [], fertig: false }; };
  G.kraul = (X, k) => { const h = X.h, l = G.krLieb(h), s = k === l ? 3 : G.krNicht(h).includes(k) ? 0 : NAH[l].includes(k) ? 2 : 1; X.n--; X.v.push([k, s]); h.krv = [...new Set([...(h.krv || []), k])]; if (s === 0) h.trust = cl(h.trust - 1, 0, 100); if (s === 3) { h.krl = l; h.trust = cl(h.trust + 6, 0, 100); G.setJoy(h, 1); } X.fertig = s === 3 || X.n < 1; return { s, text: T(pick(KT[s]), h) }; };
  // Ist die Stelle bekannt, geht es ohne Suche: jede Jahreszeit ein kleines Glück
  G.krGleich = h => { const r = G.groom(h); if (typeof r === 'string') return r; h.trust = cl(h.trust + 3, 0, 100); h.fat = Math.max(0, G.fat(h) - 3); return { d: r.d + 3 }; };

  /* Massage: drei verspannte Stellen, die zum letzten Training passen. Wer weiß, was die Übung beansprucht, findet sie schneller. */
  const MZ = ['ohren', 'maehne', 'hals', 'widerrist', 'schulter', 'vorarm', 'brust', 'ruecken', 'kruppe', 'keule'], LAST = { dressur: ['ruecken', 'maehne', 'ohren', 'kruppe'], gang: ['ruecken', 'schulter', 'kruppe'], nerv: ['ohren', 'hals', 'ruecken'], ext: ['hals', 'widerrist', 'ruecken'], springen: ['schulter', 'vorarm', 'kruppe', 'ruecken'], spr: ['schulter', 'vorarm', 'kruppe'], fahren: ['brust', 'schulter', 'keule'], zug: ['brust', 'keule', 'schulter'], tempo: ['keule', 'kruppe', 'vorarm'], ausd: ['ruecken', 'hals', 'keule'], distanz: ['ruecken', 'hals', 'keule'], rennen: ['keule', 'kruppe', 'vorarm'] };
  const MN = { ...NAH, vorarm: ['schulter', 'brust'], hals: ['maehne', 'ganasche', 'schulter', 'widerrist'] };
  G.maStart = h => { const w = G.careCheck(h, 'massage'); if (w) return `${h.name}: ${w}`; const S = G.s, C = D.care.massage; G.pay(C.c, 'Beschäftigung und Erholung'); if (h.care?.t !== S.turn) h.care = { t: S.turn, k: [] }; h.care.k.push('massage'); h.careT = S.turn; const top = Object.entries(h.mono || {}).sort((a, b) => b[1] - a[1])[0], k = top && top[1] >= .5 && LAST[top[0]] ? top[0] : null, fest = []; while (fest.length < 3) { const z = pick(k && rnd() < .8 ? LAST[k] : MZ); if (!fest.includes(z)) fest.push(z); }
    return { h, k, fest, gut: [], n: 7, t0: h.trust, f0: G.fat(h), fertig: false }; };
  G.mass = (X, k) => { const h = X.h, da = X.gut.includes(k), s = da ? 1 : X.fest.includes(k) ? 3 : X.fest.some(z => !X.gut.includes(z) && (MN[z] || []).includes(k)) ? 2 : 1; if (!da) X.n--; if (s === 3) X.gut.push(k); X.fertig = X.gut.length === 3 || X.n < 1; return { s, text: T(da ? 'Hier ist schon alles locker.' : s === 3 ? pick(['Hier sitzt es fest! Unter deinen Händen wird der Muskel weich, {n} gähnt.', 'Erwischt! {n} kaut, streckt den Hals und atmet tief aus.']) : s === 2 ? pick(['Ein bisschen hart. Der Knoten sitzt gleich nebenan.', '{n} wendet dir ein Ohr zu. Nah dran.']) : pick(['Weich und locker, hier ist alles gut.', '{n} döst. Hier zwickt nichts.']), h) }; };
  G.maEnd = X => { const h = X.h, S = G.s, n = X.gut.length, tier = ['nix', 'nix', 'gut', 'top'][n], [tr, fa, jo] = n === 1 ? [1, -13, 0] : D.care.massage.e[tier]; h.trust = cl(h.trust + tr, 0, 100); h.fat = cl(G.fat(h) + fa, 0, 100); if (jo) G.setJoy(h, jo); S.count.care = (S.count.care || 0) + 1; const o = { tier: n === 1 ? 'gut' : tier, k: 'massage', n: D.care.massage.n, text: T(['Diesmal war nichts zu finden. Entspannt hat es {n} trotzdem.', 'Eine Verspannung ist gelöst. Das hilft schon ein gutes Stück.', 'Zwei Knoten sind weg, {n} geht spürbar freier.', 'Alle drei Knoten sind gelöst. {n} schüttelt sich und wirkt wie neu.'][n], h), trust: Math.round(h.trust - X.t0), fat: Math.round(G.fat(h) - X.f0), joy: jo };
    if (n === 3 && G.isIll(h)) { h.sick.until--; o.more = h.sick.until <= S.turn ? `${h.name} ist dadurch schon wieder gesund.` : `Die Pause verkürzt sich: fit ${G.when(h.sick.until)}.`; if (h.sick.until <= S.turn) h.sick = null; } return o; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
