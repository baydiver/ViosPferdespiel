/* Wunschfohlen: sucht unter deinen Stuten, Leihstuten und allen Hengsten die Paarungen, die am ehesten das gewünschte Fohlen bringen. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  // c Grundfarbe, x Zeichnung oder Merkmal, d Stärke, b Rasse oder Kreuzung; leer heißt egal
  G.wish = () => G.s.wish ||= { c: '', x: '', d: '', b: '' };
  G.wishOn = () => Object.values(G.wish()).some(Boolean);
  G.setWish = (k, v) => { G.wish()[k] = v || ''; };
  const get = (L, n) => (L.find(e => e[0] === n) || [0, 0])[1], HELL = ['Schimmel', 'Weißtiger', 'Sabinoweiß']; // überdecken die Grundfarbe
  G.wishChance = (m, s, w = G.wish()) => { const gang = D.disc[w.d]?.gang; if (!w.c && !w.x && !gang) return 1; const f = Gen.forecast(s, m), isl = h => h.comp.islaender || 0; let p = gang ? Gen.n(m.g, 'Ga') * Gen.n(s.g, 'Ga') / 4 * (gang > 1 && (isl(m) + isl(s)) / 2 < .75 ? 0 : 1) : 1; /* Tölt braucht das Gang-Gen von beiden Eltern, Rennpass dazu Isländerblut */ if (w.c) p *= get(f.base, w.c); if (w.x) p *= get(f.extra, w.x); if (w.c) for (const h of HELL) if (h !== w.x) p *= 1 - get(f.extra, h); return p; };
  // Was die Eltern in einer Sparte im Mittel mitgeben
  G.wishSkill = (m, s, d) => { let v = 0; const W = D.disc[d].w; for (const k in W) v += W[k] * (G.pot(m, k) + G.pot(s, k)) / 2; return v - G.inbreeding(m, s) * 14; };
  G.wishPairs = (max = 6) => {
    const S = G.s, w = G.wish(), adult = h => G.age(h) >= G.ADULT && !h.away, M = [...S.horses.filter(h => h.sex === 's' && adult(h) && G.age(h) <= 84).map(h => ({ h, why: G.canBreed(h) })), ...S.lease.map((o, i) => ({ h: o.h, o, i, why: '' }))];
    const H = [...S.horses.filter(h => h.sex === 'h' && adult(h)).map(h => ({ h, id: 'o' + h.id, why: G.canBreed(h) || (h.en < 1 ? 'ist erschöpft' : '') })), ...S.stud.map((o, i) => ({ h: o.h, o, id: 's' + i, why: '' }))], R = [];
    for (const m of M) for (const s of H) { if (w.b && Gen.lineage(s.h, m.h).breed !== w.b) continue; const p = G.wishChance(m.h, s.h, w); if (p < .004) continue; if (G.lethal(m.h, s.h) || G.fitSize(m.h, s.h).stop) continue; const inb = G.inbreeding(m.h, s.h), v = w.d ? G.wishSkill(m.h, s.h, w.d) : 0, cost = (m.o?.price || 0) + (s.o?.price || 0); R.push({ m, s, p, v, inb, cost, sc: (w.c || w.x || D.disc[w.d]?.gang ? p * 100 : 0) + v * (w.c || w.x ? .5 : 1) - inb * 60 - cost * .004 - (m.why || s.why ? 25 : 0) }); }
    R.sort((a, b) => b.sc - a.sc); const n = {}, out = []; for (const r of R) { const k = r.m.h.id; if ((n[k] = (n[k] || 0) + 1) > 2) continue; out.push(r); if (out.length >= max) break; } return out; }; // je Stute höchstens zwei Vorschläge
  G.wishHit = h => { const w = G.wish(); if (!G.wishOn()) return false; const c = Gen.color(h.g), A = [...c.pat, ...c.tr]; return (!w.c || c.base === w.c && !HELL.some(k => k !== w.x && A.includes(k))) && (!w.x || A.includes(w.x)) && (!w.b || h.breed === w.b) && (!w.d || G.suit(h).slice(0, 2).some(e => e[0] === w.d)); };
  G.wishText = () => { const w = G.wish(), b = w.b && (D.breed[w.b] || D.crosses.find(c => c.id === w.b) || G.s.custom.find(c => c.id === w.b)); return [w.c && D.farbe(w.c), w.x && D.farbe(w.x), b && b.name, w.d && `stark in ${D.disc[w.d].kurz || D.disc[w.d].name}`].filter(Boolean).join(', '); };
  // Ein erfüllter Wunsch macht dich ein wenig bekannter
  G.wishBorn = h => { if (h.wish !== undefined || !G.wishHit(h)) { h.wish ??= 0; return false; } h.wish = 1; G.s.rep += 3; G.s.count.wish = (G.s.count.wish || 0) + 1; G.log(`${h.name || 'Ein Fohlen'} ist genau das Wunschfohlen: ${G.wishText()}.`); return true; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
