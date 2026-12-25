/* Unterbringung: Box, Paddock-Box oder Offenstall, für jedes Pferd wählbar. Zum Stall kommen beliebig viele weitere Einheiten dazu, jede kostet einen festen Prozentsatz mehr als die vorige.
   Die Box ist der Maßstab. Paddock-Boxen und Offenställe tun Körper und Seele gut, haben aber ihren Preis: Auslauf kostet Bauland, die Herde braucht Weide und im Winter dickes Fell.
   Gespeichert in S.platz { box, pad, offen } (weitere Einheiten) und h.unt (Wunsch je Pferd). Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') { globalThis.Game = require('./game.js'); for (const f of ['grossweiden', 'hallen', 'bauland', 'generationen']) require(`./${f}.js`); }
(G => {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), rd = (v, n) => Math.round(v / n) * n, PLUS = 1.15;
  // z Plätze je Einheit, c Preis der ersten, land halbe Parzellen Bauland, ha Weide je Einheit, fat Erholung, tr Vertrauen, ill Krankheitsrisiko, fut Futter und Pflege
  D.unter = {
    box: { n: 'Box', bau: 'Boxentrakt', z: 8, c: 17000, land: 2, need: () => G.s.build.stall < D.build.stall.cost.length ? 'Zuerst den Stall voll ausbauen.' : '', t: 'Trocken, ruhig und jedes Pferd bekommt genau sein Futter.', plus: ['Ruhe und eigenes Futter'], minus: [], fat: 0, tr: 0, ill: 1, fut: 1 },
    pad: { n: 'Paddock-Box', bau: 'Paddock-Boxen', z: 4, c: 4200, land: 1, need: () => G.s.build.stall < 1 ? 'Zuerst den Stall einmal ausbauen.' : '', t: 'Eine Box mit eigenem Auslauf: frische Luft, Sonne und Nachbarn zum Beschnuppern.', plus: ['erholt sich schneller', 'zufriedener', 'seltener krank'], minus: ['etwas mehr Arbeit'], fat: 4, tr: 1, ill: .9, fut: 1.06 },
    offen: { n: 'Offenstall', bau: 'Offenstall', z: 6, c: 3400, land: 0, ha: 2, need: () => '', t: 'Leben in der Herde, Tag und Nacht in Bewegung, mit trockenem Unterstand.', plus: ['erholt sich am besten', 'gesunde Lunge', 'günstiger im Futter', 'halbe Arbeit'], minus: ['im Winter dickes Fell: Training −6 %'], fat: 6, tr: 1, ill: .85, fut: .9 }
  };
  const ART = ['box', 'pad', 'offen'], stall = l => [6, 10, 16, 24][l]; D.unterArt = ART; G.platz = () => G.s.platz ||= { box: 0, pad: 0, offen: 0 };
  const zahl = k => G.s.platz?.[k] || 0; G.plaetze = k => zahl(k) * D.unter[k].z + (k === 'box' ? stall(G.s.build.stall) : 0); G.slots = () => ART.reduce((a, k) => a + G.plaetze(k), 0);
  G.unterPreis = k => rd(D.unter[k].c * Math.pow(PLUS, zahl(k)), 50); G.unterPlus = Math.round((PLUS - 1) * 100);
  const weide = () => G.eigen().reduce((a, k) => a + G.ha(k), 0);
  G.unterWhy = k => { const U = D.unter[k], n = U.need(); if (n) return n; if (U.ha && weide() + .2 < U.ha * (zahl(k) + 1)) return `Dafür brauchst du ${U.ha * (zahl(k) + 1)} Hektar Weide, du hast ${String(Math.round(weide() * 10) / 10).replace('.', ',')}.`; if (U.land > G.landFrei()) return `Dafür fehlt Bauland: ${G.parz(U.land)} Parzelle.`; return G.s.money < G.unterPreis(k) ? 'Dafür reichen deine Taler nicht.' : ''; };
  G.unterBau = k => { const e = G.unterWhy(k); if (e) return e; const c = G.unterPreis(k); G.pay(c, 'Ausbau'); G.platz()[k]++; G.log(`${D.unter[k].bau} gebaut, ${D.unter[k].z} neue Plätze.`); return { ok: true, c }; };
  G.unterZurueck = k => zahl(k) ? rd(D.unter[k].c * Math.pow(PLUS, zahl(k) - 1) * .4, 10) : 0;
  G.unterAb = k => { if (!zahl(k)) return 'Hier lässt sich nichts zurückbauen.'; if (G.boxes() > G.slots() - D.unter[k].z + 1e-9) return 'Dafür hast du zu viele Pferde.'; const v = G.unterZurueck(k); G.pay(-v, 'Rückbau'); G.platz()[k]--; return { ok: true, v }; };
  const landExtra = G.landExtra; G.landExtra = () => (landExtra?.() || 0) + ART.reduce((a, k) => a + zahl(k) * D.unter[k].land, 0);
  const shrinkWhy = G.shrinkWhy; G.shrinkWhy = k => { const l = G.s.build.stall; if (k !== 'stall' || !l) return shrinkWhy(k); if (zahl('box')) return 'Zuerst die weiteren Boxentrakte zurückbauen.'; const e = shrinkWhy(k); return e && e !== 'Dafür hast du zu viele Pferde.' ? e : G.boxes() > G.slots() - stall(l) + stall(l - 1) + 1e-9 ? 'Dafür hast du zu viele Pferde.' : ''; };

  // ---------- Wer wohnt wo? Erst die Wünsche, dann füllen sich Boxen, Paddock-Boxen und Offenstall der Reihe nach ----------
  let sig = '', wo = new Map();
  const verteilt = () => { const S = G.s, k = `${S.turn},${S.build.stall},${ART.map(zahl)},${S.horses.map(h => h.id + (h.unt || '')).join()}`; if (k === sig && wo.S === S) return wo; sig = k; wo = new Map(); wo.S = S; const frei = Object.fromEntries(ART.map(a => [a, G.plaetze(a)])), setz = (h, a) => { const r = G.room(h); if (frei[a] + 1e-9 < r) return false; frei[a] -= r; wo.set(h.id, a); return true; }; const rest = S.horses.filter(h => !(D.unter[h.unt] && setz(h, h.unt))); for (const h of rest) if (!ART.some(a => setz(h, a))) wo.set(h.id, 'box'); wo.frei = frei; return wo; };
  G.wohnt = h => verteilt().get(h.id) || 'box'; G.unterFrei = k => Math.max(0, verteilt().frei[k]);
  G.setUnter = (h, k) => { if (!D.unter[k]) { delete h.unt; return { ok: true }; } if (G.wohnt(h) !== k && G.unterFrei(k) + 1e-9 < G.room(h)) { const t = G.s.horses.find(x => x !== h && !x.unt && G.wohnt(x) === k && G.room(x) >= G.room(h)); if (!t) return G.plaetze(k) ? 'Hier ist gerade alles belegt.' : 'Das gibt es auf deinem Hof noch nicht.'; } h.unt = k; return { ok: true }; };

  // ---------- Was zu wem passt ----------
  const ROBUST = ['islaender', 'shetty', 'fjord', 'haflinger', 'exmoor', 'highland', 'konik', 'duelmen', 'camargue', 'criollo', 'mustang', 'tinker', 'noriker', 'schwarzwald', 'connemara', 'welsha', 'welshcob', 'curly', 'sueddt', 'freiberger', 'comtois', 'ardenner', 'shire', 'clyde', 'belgier', 'percheron', 'suffolk', 'cream', 'sorraia', 'rocky', 'quarter', 'paint', 'appaloosa'], FEIN = ['vollblut', 'araber', 'achal', 'marwari', 'saddlebred', 'paso', 'shagya', 'berber', 'hackney', 'orlow'], teil = (h, L) => L.reduce((a, k) => a + (h.comp?.[k] || 0), 0);
  G.robust = h => teil(h, ROBUST) >= .6 ? 1 : teil(h, FEIN) >= .5 ? -1 : 0;
  G.unterPasst = (h, k) => { const r = G.robust(h); return k === 'offen' ? r > 0 ? 'Das ist genau das Richtige für ein so robustes Pferd.' : r < 0 ? 'Feines Fell: Im Winter braucht es hier eine Winterdecke.' : 'Kommt gut damit zurecht.' : k === 'pad' ? r < 0 ? 'Ideal: Auslauf und trotzdem ein warmes Zuhause.' : 'Tut jedem Pferd gut.' : r > 0 ? 'Geht, aber draußen in der Herde wäre es glücklicher.' : 'Bewährt, vor allem für Sportpferde.'; };
  // Alle auf einmal passend verteilen: Robuste in den Offenstall, Feine und Sportpferde in Paddock-Boxen
  G.unterAuto = () => { const S = G.s, H = S.horses.filter(h => !h.guest), punkt = { offen: h => G.robust(h) * 10 + (G.isPony(h) ? 3 : 0) + (G.age(h) < G.YOUNG * 2 ? 2 : 0), pad: h => -G.robust(h) * 4 + G.value(h) / 1500 }; for (const h of S.horses) delete h.unt; for (const k of ['offen', 'pad']) { let f = G.plaetze(k); for (const h of H.filter(h => !h.unt && (k === 'pad' || G.robust(h) >= 0)).sort((a, b) => punkt[k](b) - punkt[k](a))) if (f + 1e-9 >= G.room(h)) { h.unt = k; f -= G.room(h); } } return Object.fromEntries(ART.map(k => [k, S.horses.filter(h => G.wohnt(h) === k).length])); };

  // ---------- Wirkung ----------
  const friert = h => G.s.turn % 4 === 3 && G.robust(h) < 0 && !G.has(h, 'winter');
  const frail = G.krank || (() => 1); G.krank = h => { const k = G.wohnt(h); return frail(h) * (k === 'offen' && friert(h) ? 1.3 : D.unter[k].ill); };
  const feedCost = G.feedCost; G.feedCost = h => Math.round(feedCost(h) * D.unter[G.wohnt(h)].fut);
  const eff = G.eff; G.eff = (h, k) => { const o = eff(h, k); if (G.s.turn % 4 === 3 && G.wohnt(h) === 'offen' && !G.has(h, 'winter')) { o.e *= .94; o.L.push(['Dickes Winterfell', -6]); } return o; };
  const cared = G.cared; G.cared = () => cared() + Math.round(G.home().filter(h => G.wohnt(h) === 'offen').length / 2);
  G.teamMax = () => 6 + zahl('box') + Math.floor((zahl('pad') + zahl('offen')) / 2);
  const next = G.next; G.next = () => { const W = new Map(G.home().map(h => [h.id, G.wohnt(h)])), ev = next(); for (const h of G.s.horses) { const U = D.unter[W.get(h.id)]; if (!U?.fat && !U?.tr) continue; h.fat = Math.max(0, G.fat(h) - U.fat); h.trust = cl(h.trust + U.tr + (U === D.unter.offen && G.robust(h) > 0 ? 1 : 0), 0, 100); } return ev; };
  const invested = G.invested; G.invested = () => invested() + ART.reduce((a, k) => a + Array.from({ length: zahl(k) }, (_, i) => D.unter[k].c * Math.pow(PLUS, i)).reduce((x, y) => x + y, 0), 0) * .6; // Unterhalt für die neuen Gebäude
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
