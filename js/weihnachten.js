/* Weihnachtsfoto: freiwillig, einmal im Winter jedes Jahres. Deko und Kulisse stehen in weihnacht3d.js, geknipst wird mit foto.js.
   Gespeichert: S.wfT (Winter, in dem die Karte verschickt wurde), S.wfE (Einladung gezeigt), S.wfD (zuletzt gewählte Deko). Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./landpartie.js');
(G => {
  const rnd = () => Math.random(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(rnd() * a.length)];
  // p Platz am Pferd: Von Mütze und Geweih passt nur eins, genauso von Glöckchen und Tannenkranz
  D.wfDeko = { muetze: { n: 'Mütze', p: 'kopf' }, geweih: { n: 'Geweih', p: 'kopf' }, nase: { n: 'Rote Nase', p: 'nase' }, decke: { n: 'Schabracke', p: 'ruecken' }, glocken: { n: 'Glöckchen', p: 'hals' }, kranz: { n: 'Tannenkranz', p: 'hals' }, bein: { n: 'Bandagen', p: 'bein' } };
  /* Mienen, durch die das Pferd vor der Kamera wechselt: m Ausdruck, q wie gelungen das Bild wird (1 bis 3), d Dauer in Sekunden, t was man darauf sieht */
  D.wfMiene = [
    { k: 'spitz', q: 3, d: 1.5, m: { ohr: 1.15, hoch: .35 }, t: ['Ohren gespitzt und Blick in die Kamera. Besser geht es nicht!', 'Als hätte {n} das heimlich geübt.'] },
    { k: 'lieb', q: 3, d: 1.5, m: { seit: .35, lid: .25, lippe: .3, senk: .15 }, t: ['{n} schaut so sanft, dass man gleich mitlächelt.', 'Ein Bild wie aus dem Weihnachtsbuch.'] },
    { k: 'gaehn', q: 2, d: 1.2, m: { hoch: .5, lippe: 1, lid: .95 }, t: ['Mitten im Gähnen erwischt! Das lustigste Bild des Jahres.', '{n} singt offenbar gerade ein Weihnachtslied.'] },
    { k: 'doese', q: 2, d: 1.4, m: { seit: .9, lid: .9, lippe: .6, senk: .5 }, t: ['{n} träumt schon von den Möhren unterm Baum.', 'Augen zu und genießen, auch das ist Weihnachten.'] },
    { k: 'weg', q: 1, d: 1.2, m: { ohr: -.4, seit: .4, senk: .8 }, t: ['{n} hat ein Geschenk entdeckt und schnuppert lieber daran.', 'Ein bisschen verwackelt, aber mit Schwung.'] }
  ];
  const winter = () => G.s.turn % 4 === 3;
  G.wfPferde = () => G.s.horses.filter(h => !h.away && !h.guest);
  G.wfDa = () => winter() && G.s.wfT !== G.s.turn && G.wfPferde().length > 0;
  // Zum Beginn des Winters wird einmal gefragt, danach steht es unter „Heute“
  G.wfFragen = () => { const S = G.s; if (!G.wfDa() || S.wfE === S.turn) return false; S.wfE = S.turn; return true; };
  const today = G.today; G.today = () => { const T = today(); if (G.wfDa()) T.push({ p: 0, i: 'cam', t: 'Weihnachtsfoto', s: 'Mütze auf, lächeln und als Karte verschicken', a: 'wfoto', d: {} }); return T; };
  // Deko an- oder ablegen; was denselben Platz hat, weicht. set ist eine Liste von Schlüsseln
  G.wfWechsel = (set, k) => { const an = set.includes(k), p = D.wfDeko[k].p, L = set.filter(x => D.wfDeko[x].p !== p); if (!an) L.push(k); G.s.wfD = L; return L; };
  G.wfStart = () => (G.s.wfD || ['muetze', 'decke', 'glocken']).filter(k => D.wfDeko[k]);
  G.wfText = (h, i) => pick(D.wfMiene[i].t).replaceAll('{n}', h.name);
  // Als Karte verschicken: Das ganze Dorf freut sich, einmal im Jahr
  G.wfKarte = (h, q) => { const S = G.s; if (!G.wfDa()) return 'Die Karten für dieses Jahr sind schon verschickt.'; S.wfT = S.turn; const rep = 2 + q, t0 = h.trust; S.rep += rep; let n = 0; for (const N of D.npc) if (G.npcRel(N.id, 1, 'Weihnachtskarte')) n++; h.trust = cl(h.trust + 2, 0, 100); G.setJoy(h, 1); S.count.wf = (S.count.wf || 0) + 1; G.log(`Die Weihnachtskarte mit ${h.name} hängt im ganzen Dorf.`); return { rep, freunde: n, trust: Math.round(h.trust - t0) }; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
