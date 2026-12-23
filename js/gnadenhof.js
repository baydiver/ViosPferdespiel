/* Gnadenhof: Ab 18 Jahren darf ein Pferd in den Ruhestand, mit 25 zieht es von selbst um. Freizeitpferde dürfen jederzeit. Niemand stirbt: Alle leben dort
   weiter, schicken Post und freuen sich über Besuch. Gespeichert in S.retired, hängt sich an die Spielregeln an. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)]; G.GNADE = 72; G.HOCH = 88;
  G.gnadeCheck = h => h.unfit || G.age(h) >= G.GNADE ? G.sellCheck(h) : 'Der Gnadenhof nimmt Pferde ab 18 Jahren und Freizeitpferde.';
  G.gnadeRep = h => 4 + Math.min(8, Math.floor(h.wins.length / 3)) + (h.prem ? 2 : 0);
  G.gnade = (h, auto) => { const e = auto ? '' : G.gnadeCheck(h); if (e) return e; const S = G.s, W = h.wins, siege = W.filter(w => w.p === 1), top = siege.sort((a, b) => b.t - a.t)[0], rep = G.gnadeRep(h), kids = Object.values(S.book).filter(b => b.s === h.id || b.d === h.id).length;
    const r = { n: h.name, b: G.breedName(h), w: W.length, s: siege.length, t: S.turn, born: h.born, sex: h.sex, f: kids, l: Gen.look(h, G.age(h)), ...(top ? { top: [top.d, top.t] } : {}), ...(h.prem ? { prem: 1 } : {}) };
    G.leave(h); S.rep += rep; S.retired = [...(S.retired || []).slice(-59), r]; G.log(`${h.name} ist auf den Gnadenhof gezogen.`); return { ok: true, r, rep }; };
  // Alter auf dem Gnadenhof: ab 30 zählt niemand mehr mit
  G.gnadeAlter = r => r.born === undefined ? '' : (a => a > 30 ? 'hochbetagt und zufrieden' : `${a} Jahre alt`)(Math.floor((G.s.turn - r.born) / 4));
  const POST = ['{n} hat sich mit einem Esel angefreundet. Die beiden teilen sich jetzt jeden Apfel.', '{n} döst am liebsten unter der alten Linde und lässt sich von niemandem stören.', '{n} hat den Trick mit dem Riegel gelernt. Der Haferkasten hat jetzt zwei Schlösser.', '{n} steht jeden Morgen am Zaun und begrüßt den Postboten.',
    '{n} hat im Bach gebadet und sich danach ausgiebig gewälzt.', 'Eine Schulklasse war da. {n} hat sich eine Stunde lang bürsten lassen.', '{n} ist heute übermütig über die Wiese galoppiert, einfach so.', '{n} hat ein Schaf adoptiert. Das Schaf ist einverstanden.', '{n} bekommt jeden Abend warmes Mash und schmatzt sehr laut.', '{n} hat das neue Fohlen vom Nachbarhof über den Zaun beschnuppert.',
    '{n} passt auf die Hühner auf und nimmt die Aufgabe sehr ernst.', '{n} hat die Mütze vom Hofbesitzer geklaut und stolz herumgetragen.', 'Im ersten Schnee ist {n} herumgesprungen wie mit drei.', '{n} hat den sonnigsten Platz der Weide gefunden und gibt ihn nicht mehr her.'],
    ZWEI = ['{n} und {m} kraulen sich gegenseitig den Mähnenkamm und haben die Welt vergessen.', '{n} und {m} sind unzertrennlich und grasen immer Seite an Seite.', '{n} wartet am Tor, bis auch {m} zum Fressen kommt.'], HUND = ['{n} liegt am Ofen und schnarcht zufrieden.', '{n} hat den besten Platz auf der Bank vor dem Haus.', '{n} begleitet jeden Rundgang über den Hof, nur etwas langsamer als früher.'];
  const wer = () => (G.s.retired || []).filter(r => !r.rip || r.l); G.gnadeWer = wer;
  G.gnadeText = r => { const L = wer().filter(x => x !== r && !x.l?.pet && x.n !== r.n), z = r.l?.pet ? HUND : L.length && rnd() < .35 ? ZWEI : POST; return pick(z).replaceAll('{n}', r.n).replaceAll('{m}', L.length ? pick(L).n : ''); };
  // Besuch: einmal je Jahreszeit, kostet nichts
  G.gnadeBesuch = () => { const S = G.s, L = wer(); if (!L.length) return 'Auf dem Gnadenhof wohnt noch niemand von dir.'; if (S.besuch === S.turn) return 'Du warst in dieser Jahreszeit schon zu Besuch.'; S.besuch = S.turn; S.rep++; return { ok: true, L: L.slice().sort(() => rnd() - .5).slice(0, 2).map(r => ({ r, t: G.gnadeText(r) })) }; };
  const next = G.next; G.next = () => { const ev = next(), L = wer().filter(r => r.t < G.s.turn - 1); if (L.length && rnd() < .28) ev.push({ k: 'good', t: `Post vom Gnadenhof: ${G.gnadeText(pick(L))}` }); return ev; };
  const today = G.today; G.today = () => { const T = today(), L = G.s.horses.filter(h => !h.guest && !h.away && G.age(h) >= G.HOCH && !G.gnadeCheck(h)); for (const h of L.slice(0, 2)) T.push({ p: 0, i: 'stall', t: `${h.name} ist ${Math.floor(G.age(h) / 4)} Jahre alt`, s: 'Vielleicht Zeit für den Gnadenhof?', a: 'tohorse', d: { id: h.id, s: 'handel' } }); return T; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
