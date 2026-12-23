/* Langzeitwünsche: Nachbarn suchen ein besonderes Pferd und lassen dir drei bis fünf Jahre Zeit. Du nimmst an oder lehnst ab, höchstens drei auf einmal.
   Jeder Wunsch ist vorher an Beispielpferden der Rasse geprüft und damit erreichbar. Je schwieriger, desto höher die Belohnung.
   Gespeichert in S.lang { a: Angebote, m: angenommen, n: erfüllt }, hängt sich an die Spielregeln an. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const SK = Gen.SK, rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v)), rd = (v, s = 50) => Math.round(v / s) * s; G.LANGMAX = 3;
  const L = () => G.s.lang ||= { a: [], m: [], n: 0 }; G.lang = L;
  // Stärke ohne Müdigkeit, damit ein müder Tag niemanden um die Belohnung bringt
  const kraft = (h, d) => { const f = h.fat; h.fat = 0; const v = G.showA(h, d); h.fat = f; return v; };
  // Beispielpferde einer Rasse, auf den Stand lv trainiert
  const probe = (b, lv, n = 120) => Array.from({ length: n }, () => { const h = G.mk(Gen.fresh(b), { age: 28, trust: 65 }); for (const k of SK) h.tr[k] = lv; for (const d of D.dirs) h.edu[d] = G.eduCap(h, d) * lv; return h; });
  const TXT = { sport: ['Ich suche kein Pferd von der Stange. Es soll im Turnier zeigen, was in ihm steckt.', 'Mein altes Turnierpferd geht bald in Rente. Der Nachfolger darf ruhig noch etwas dauern.', 'Meine Tochter will hoch hinaus. Dafür braucht sie den richtigen Partner.'], farbe: ['Seit meiner Kindheit träume ich von genau diesem Pferd.', 'So eines stand früher auf dem Hof meiner Großeltern. Das hätte ich gern noch einmal.', 'Ich weiß, das ist speziell. Aber du hast ein Händchen für Farben.'], zucht: ['Ich möchte einen Nachkommen aus deiner Zucht. Deine Pferde haben einen Ruf.', 'Für meine eigene Zucht brauche ich etwas Besonderes, und ich kann warten.'] };

  function neu() { const S = G.s, used = [...L().a, ...L().m], N = pick(D.npc.filter(n => !used.some(o => o.npc === n.id))), b = N.breeds[0] === '*' || rnd() < .3 ? pick(D.breeds).id : pick(N.breeds), reif = cl(S.rep / 900, 0, 1), lv = .50 + .38 * reif; if (used.some(o => o.c[0].b === b)) return null;
    let P = probe(b, lv), s = .4, art = 'sport'; const C = [{ k: 'b', b }], anz = 1 + (rnd() < .65 ? 1 : 0) + (rnd() < .25 + .35 * reif ? 1 : 0), will = [];
    const pool = ['f', 'd', 'e', 's', 'ko'].map(k => [k, rnd() * { f: 1.5, d: 1.7, e: .7, s: .5, ko: .6 }[k]]).sort((a, b) => b[1] - a[1]).map(x => x[0]); for (const k of pool) { if (will.length >= anz) break; will.push(k); } if (!will.some(k => ['d', 'e', 'ko'].includes(k))) will.push(rnd() < .7 ? 'd' : 'e'); if (will.length < 2 && !will.includes('d')) will.push('f'); // mindestens ein Punkt braucht Zeit, einfach kaufen genügt nie
    if (will.includes('f')) { // Farbe oder Muster, das in der Rasse vorkommt, aber nicht die Regel ist
      const F = {}; for (const h of P) for (const f of new Set(Gen.features(h))) F[f] = (F[f] || 0) + 1; const O = Object.entries(F).map(([f, n]) => [f, n / P.length]).filter(([, p]) => p >= .05 && p <= .55); if (O.length) { const [f, p] = pick(O); C.push({ k: 'f', f }); s += -Math.log2(p) * .55; art = 'farbe'; const Q = P.filter(h => Gen.features(h).includes(f)); if (Q.length >= 5) P = Q; } else will.push('d'); }
    if (will.includes('d')) { const d = pick(G.breedSuit(b).slice(0, 2))[0], A = P.map(h => kraft(h, d)).sort((a, b) => a - b), q = .30 + .40 * rnd() * (.5 + .5 * reif), top = reif > .75 && rnd() < .35, min = top ? Math.floor(A[Math.floor(.95 * (A.length - 1))] * 1.04) : Math.max(25, Math.floor(A[Math.floor(q * (A.length - 1))])); C.push({ k: 'd', d, min }); s += (top ? 3.1 : .7 + q * 1.5) + lv * .8; // Spitzenwunsch: nur mit guter Zucht zu schaffen
      const Q = P.filter(h => kraft(h, d) >= min); if (Q.length) P = Q; if (art !== 'farbe' || rnd() < .5) art = 'sport'; }
    if (will.includes('s') || will.includes('ko')) { C.push({ k: 's', s: pick(['s', 'h']) }); s += .45; } if (will.includes('ko')) { C.push({ k: 'ko' }); s += .8; } if (will.includes('e')) { C.push({ k: 'e' }); s += .9; art = 'zucht'; }
    const V = P.map(h => G.value(h)).sort((a, b) => a - b)[P.length >> 1], stufe = cl(Math.round(s), 1, 5);
    return { id: ++S.lang.i || (S.lang.i = 1), npc: N.id, c: C, st: stufe, v: V, geld: rd((V * (1.45 + .13 * stufe) + 700 + 420 * Math.pow(s, 1.35)) * (1 + 1.2 * cl(S.rep / 2500, 0, 1)), 50), rep: 6 + 4 * stufe, jz: cl(Math.round(11 + s * 1.9), 12, 20), t: pick(TXT[art]), bis: S.turn + 4 }; }
  G.langNeu = neu;
  const ok = { b: (h, c) => h.breed === c.b, f: (h, c) => Gen.features(h).includes(c.f), d: (h, c) => !G.isHand(h) && !h.unfit && kraft(h, c.d) >= c.min, s: (h, c) => h.sex === c.s, ko: h => (h.ko?.r || 0) >= 1, e: h => !!(h.sire && h.dam) };
  G.langCheck = (o, h) => o.c.map(c => !!ok[c.k](h, c));
  G.langFit = o => G.s.horses.filter(h => !G.sellCheck(h) && G.langCheck(o, h).every(Boolean));
  // Das eigene Pferd, das dem Wunsch am nächsten kommt; die Rasse zählt doppelt
  G.langNah = o => { const E = G.s.horses.filter(h => !h.guest).map(h => { const L = G.langCheck(o, h); return { h, L, n: L.filter(Boolean).length + (L[0] ? 1 : 0) }; }).sort((a, b) => b.n - a.n)[0]; return E?.n ? E : null; };
  G.langC = c => c.k === 'b' ? `Rasse ${D.breed[c.b].name}` : c.k === 'f' ? `${D.baseColors.includes(c.f) ? 'Farbe' : 'Merkmal'} ${c.f}` : c.k === 'd' ? `${c.d === 'fahren' ? 'Fahren' : D.disc[c.d].name} mindestens ${c.min}` : c.k === 's' ? (c.s === 's' ? 'Stute' : 'Hengst') : c.k === 'ko' ? 'gekört oder im Stutbuch' : 'bei dir geboren';
  G.langAnz = o => rd(o.geld * .12, 10);
  G.langJa = i => { const X = L(), k = X.a.findIndex(o => o.id === i), o = X.a[k]; if (!o) return 'Diesen Wunsch gibt es nicht mehr.'; if (X.m.length >= G.LANGMAX) return `Mehr als ${G.LANGMAX} Langzeitwünsche auf einmal sind zu viel.`; X.a.splice(k, 1); o.bis = G.s.turn + o.jz; o.anz = G.langAnz(o); G.pay(-o.anz, 'Langzeitwünsche'); X.m.push(o); G.npcRel(o.npc, 2, 'Langzeitwunsch angenommen'); G.log(`Langzeitwunsch von ${D.npcBy[o.npc].name} angenommen.`); return { ok: true, o }; };
  G.langNein = i => { const X = L(); X.a = X.a.filter(o => o.id !== i); };
  const weg = (o, grund) => { const X = L(); X.m = X.m.filter(x => x !== o); G.pay(o.anz, 'Langzeitwünsche'); G.npcRel(o.npc, -5, grund); };
  G.langAb = i => { const o = L().m.find(o => o.id === i); if (!o) return 'Diesen Wunsch gibt es nicht mehr.'; weg(o, 'Langzeitwunsch abgesagt'); return { ok: true, o }; };
  G.langRest = (o, h) => Math.max(o.geld - o.anz, rd(G.value(h) * 1.3));
  G.langGib = (i, id) => { const X = L(), S = G.s, o = X.m.find(o => o.id === i), h = G.find(id); if (!o || !h) return 'Das geht gerade nicht.'; const e = G.sellCheck(h); if (e) return e; if (!G.langCheck(o, h).every(Boolean)) return `${h.name} erfüllt noch nicht alle Punkte.`; const q = { npc: o.npc, price: G.langRest(o, h) }; S.orders.push(q); const r = G.deliver(q, h); if (typeof r === 'string') { S.orders = S.orders.filter(x => x !== q); return r; } X.m = X.m.filter(x => x !== o); X.n++; S.rep += o.rep - 5; G.npcRel(o.npc, 8, 'Langzeitwunsch erfüllt'); return { ok: true, p: r.p, o, n: h.name, rep: o.rep }; };

  const next = G.next; G.next = () => { const ev = next(), S = G.s, X = L(); X.a = X.a.filter(o => o.bis > S.turn && D.npcBy[o.npc]);
    for (const o of [...X.m]) { const n = D.npcBy[o.npc].name; if (o.bis <= S.turn) { weg(o, 'Langzeitwunsch nicht geschafft'); ev.push({ k: 'bad', t: `${n} kann nicht länger warten und sucht woanders. Die Anzahlung von ${o.anz} Talern geht zurück.` }); } else if (o.bis - S.turn === 4) ev.push({ k: 'inq', t: `Noch ein Jahr Zeit für den Langzeitwunsch von ${n}.` }); }
    if (S.turn >= 3 && X.a.length < 2 && rnd() < (X.a.length + X.m.length ? .26 : .5)) { const o = neu(); if (o) { X.a.push(o); ev.push({ k: 'good', t: `${D.npcBy[o.npc].name} hat einen Langzeitwunsch und lässt dir ${Math.round(o.jz / 4)} Jahre Zeit.` }); } } return ev; };
  const today = G.today; G.today = () => { const T = today(), X = L(), add = (p, t, s) => { const i = T.findIndex(x => x.p < p); T.splice(i < 0 ? T.length : i, 0, { p, i: 'markt', t, s, a: 'open', d: { v: 'markt', s: 'wunsch' } }); }; for (const o of X.m) { const F = G.langFit(o); if (F.length) add(2, 'Langzeitwunsch erfüllt', `${F[0].name} ist genau das Pferd für ${D.npcBy[o.npc].name}`); } if (X.a.length) add(1, X.a.length === 1 ? 'Ein neuer Langzeitwunsch' : `${X.a.length} neue Langzeitwünsche`, X.a.map(o => D.npcBy[o.npc].name).join(', ')); return T; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
