/* Ehemalige: Verkaufte Pferde leben bei ihren neuen Besitzern weiter und bekommen dort Nachwuchs. Söhne, Töchter und Enkel tauchen auf dem Markt, in der Auktion,
   als Deckhengste, Leihstuten und bei Turnieren wieder auf, mit echten Genen und Stammbaum. Auch das verkaufte Pferd selbst steht manchmal als Deckhengst oder Leihstute bereit.
   Gespeichert in S.ex: [{ h Pferd, npc Besitzer, t seit wann, z 0 selbst verkauft, 1 Kind, 2 Enkel, von Name des verkauften Pferdes, w schon bei Turnieren, lf letztes Fohlen }]. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)], MAXV = 14, MAXK = 26, FELD = ['id', 'name', 'sex', 'born', 'g', 'q', 'st', 'x', 'breed', 'comp', 'gen', 'seed', 'mk', 'sire', 'dam', 'gt', 'ko', 'dv', 'fr', 'prem', 'haar'];
  const alle = () => G.s.ex ||= [], alter = r => G.s.turn - r.h.born, hier = r => G.s.horses.some(h => h.id === r.h.id), r3 = p => p.map(v => Math.round(v * 1000) / 1000);
  const knapp = h => { const o = {}; for (const k of FELD) if (h[k] !== undefined && h[k] !== null) o[k] = h[k]; o.q = Object.fromEntries(Object.entries(h.q).map(([k, v]) => [k, r3(v)])); o.st = Object.fromEntries(Object.entries(h.st).map(([k, v]) => [k, r3(v)])); return JSON.parse(JSON.stringify(o)); };
  // Wieder ein ganzes Pferd daraus machen, mit Ausbildung passend zum Alter
  const ganz = r => { const a = alter(r), { gp, ...g } = r.h; return { ...G.mk(JSON.parse(JSON.stringify(g)), { sex: r.h.sex, age: a, name: r.h.name, t: a < 8 ? .05 : Math.min(.6, .12 + a * .01) }), ...JSON.parse(JSON.stringify(g)), sire: r.h.sire ?? null, dam: r.h.dam ?? null }; };
  const haupt = h => Object.entries(h.comp).sort((a, b) => b[1] - a[1])[0][0];
  const besitzer = (b, nicht) => { const L = D.npc.filter(n => n.id !== 'rudi' && n.id !== nicht), P = L.filter(n => n.breeds.includes(b)); return pick(P.length ? P : L).id; };

  // Platz schaffen: erst die ältesten, und alle, die wieder bei dir stehen
  function ordnen() { const S = G.s; S.ex = alle().filter(r => alter(r) < 90 && !S.horses.some(h => h.id === r.h.id && !h.guest)); for (const [f, max] of [[r => !r.z, MAXV], [r => r.z, MAXK]]) { const L = S.ex.filter(f); if (L.length > max) { const weg = new Set(L.sort((a, b) => a.h.born - b.h.born).slice(0, L.length - max)); S.ex = S.ex.filter(r => !weg.has(r)); } } }

  // Fohlen beim neuen Besitzer. Der Partner ist ein fremdes Pferd derselben Rasse
  function fohlen(r, vater, born) {
    const h = r.h, b = haupt(h); let p = vater; for (let i = 0; !p && i < 12; i++) { const k = G.mk(Gen.fresh(b, 2), { sex: h.sex === 's' ? 'h' : 's', age: 30 }); if (!Gen.lethal(h, k) && !G.fitSize(...(h.sex === 's' ? [h, k] : [k, h])).stop) p = k; } if (!p) return null;
    const s = h.sex === 's' ? p : h, d = h.sex === 's' ? h : p, f = G.mk(Gen.cross(s, d, .2, 0), { age: 0 }); f.born = born; f.sire = s.id; f.dam = d.id; f.gt = 1; if (!G.s.book[p.id]) G.buch(p);
    const k = { h: knapp(f), npc: r.npc, t: born, z: r.z + 1, von: r.z ? r.von : h.name }; alle().push(k); r.lf = born; r.f = (r.f || 0) + 1; G.buch(k.h); return k;
  }

  // Aufruf aus game.js bei jedem Verkauf, egal auf welchem Weg
  G.verkauft = (h, npc) => { if (!npc) return; const b = haupt(h), r = { h: knapp(h), npc: npc === 'rudi' ? besitzer(b) : npc, t: G.s.turn, z: 0, von: h.name || 'dein Fohlen' }; if (npc === 'rudi') r.rudi = 1; alle().push(r); G.buch(r.h); if (h.preg) fohlen(r, h.preg.sire, h.preg.due); ordnen(); };

  const nennt = r => r.h.sex === 's' ? ['', 'Tochter', 'Enkelin'][r.z] : ['', 'Sohn', 'Enkel'][r.z]; G.exVerwandt = nennt;
  // Ein Satz zur Herkunft, leer bei allen anderen Pferden
  G.vonDir = h => { const r = alle().find(r => r.h.id === h.id); return !r || G.s.horses.some(x => x === h && !x.guest) ? '' : r.z ? `${nennt(r)} von ${r.von}` : 'früher bei dir'; };
  G.exListe = () => alle().filter(r => !r.z && !hier(r)).sort((a, b) => b.t - a.t).map(r => ({ r, h: r.h, kinder: alle().filter(k => k.z === 1 && k.h.born <= G.s.turn && (k.h.sire === r.h.id || k.h.dam === r.h.id)) }));
  // Wo steht das Pferd gerade zur Wahl? sale, lots, stud oder lease
  G.exWo = id => ['sale', 'lots', 'stud', 'lease'].find(k => G.s[k]?.some(o => o.h.id === id)) || '';

  /* Angebote: Im Schnitt ist in jeder zweiten bis dritten Jahreszeit ein Nachkomme dabei. Bei einer Suche nur, wenn er auch passt */
  const ART = { sale: [r => r.z && alter(r) >= 2 && alter(r) <= 44, .30], lots: [r => r.z && alter(r) >= 2 && alter(r) <= 44, .16], stud: [r => r.h.sex === 'h' && alter(r) >= 12 && alter(r) <= 64, .34], lease: [r => r.h.sex === 's' && alter(r) >= 12 && alter(r) <= 56 && !(r.lf > G.s.turn - 2), .26] };
  const passt = (h, k) => { const w = G.s.want || {}; return (!w.b || h.breed === w.b) && (!w.c || Gen.features(h).includes(w.c)) && (!w.d || G.suit(h)[0][0] === w.d) && (!w.x || k === 'stud' || k === 'lease' || h.sex === w.x); };
  const rund = (v, s) => Math.max(s, Math.round(v / s) * s), rabatt = n => 1 - G.s.npc[n].rel * .0018;
  G.einmischen = nur => { const S = G.s; if (!S.ex?.length) return; for (const k of nur ? [nur] : ['sale', 'lots', 'stud', 'lease']) { const L = S[k], [f, p] = ART[k]; if (!L?.length || rnd() > p) continue;
    const K = S.ex.filter(r => f(r) && r.h.born <= S.turn && !hier(r) && !G.exWo(r.h.id)).sort(() => rnd() - .5); let h, r; for (const x of K.slice(0, 6)) { const g = ganz(x); if (passt(g, k)) { h = g; r = x; break; } } if (!h) continue;
    const P = L.map((o, i) => i).filter(i => L[i].npc !== 'rudi'), i = P.length ? pick(P) : 0, n = r.npc;
    if (k === 'stud' && !h.ko) h.ko = r.h.ko = { r: rnd() < .8 ? 1 : 2, s: 7.3 + rnd() * .8, t: S.turn - 4 };
    L[i] = k === 'sale' ? { npc: n, h, price: rund(G.value(h) * 1.08 * rabatt(n) * (.55 + .45 * G.mood()), 10), hag: false } : k === 'lots' ? { npc: n, h, start: rund(G.value(h) * (h.ko ? .65 : .35), 10) } : { npc: n, h, price: k === 'stud' ? rund(G.fee(h) * rabatt(n) * G.friendCut(n), 5) : rund((140 + G.value(h) * .2) * rabatt(n) * G.friendCut(n), 5) }; } };

  const next = G.next; G.next = () => { const ev = next(), S = G.s; if (!S.ex?.length) return ev; ordnen(); const T = S.turn, post = [], N = r => D.npcBy[r.npc].name, kid = k => `${k.h.sex === 's' ? 'ein Stutfohlen' : 'ein Hengstfohlen'} namens ${k.h.name} (${Gen.colorName(k.h)})`;
    for (const r of S.ex.filter(r => r.h.born === T && r.z)) { const m = S.ex.find(x => x.h.id === r.h.dam); if (m) post.push(`${N(r)} schreibt: ${m.h.name} hat ${kid(r)}.`); }
    // Nachwuchs im Frühling und Sommer: Stuten im Schnitt alle zwei bis drei Jahre
    if (T % 4 < 2) for (const r of S.ex.slice()) { const a = alter(r); if (r.z > 1 || a < 14 || a > 76 || T - r.t < (r.z ? 0 : 4) || T - (r.lf ?? -99) < 5 || hier(r) || rnd() > .26) continue; const k = fohlen(r, null, T); if (k) post.push(r.h.sex === 's' ? `${N(r)} schreibt: ${r.h.name} hat ${kid(k)}.` : `${N(r)} schreibt: ${r.h.name} ist Vater geworden, es ist ${kid(k)}.`); }
    // Ausgewachsene Nachkommen treten bei Turnieren an
    for (const r of S.ex) if (r.z && !r.w && alter(r) >= 14) { r.w = 1; G.rivalFrom(ganz(r), r.npc, `${nennt(r)} von ${r.von}`); }
    ordnen(); if (post.length) ev.push({ k: 'good', t: pick(post) }); return ev; };
  const load = G.load; G.load = x => { const r = load(x); for (const e of G.s.ex || []) G.modern(e.h); return r; };
  // Unter Heute: nur, wenn gerade wirklich jemand zu sehen ist
  const today = G.today; G.today = () => { const L = today(), S = G.s; for (const [k, s, wo] of [['sale', 'kaufen', 'steht zum Verkauf'], ['lots', 'auktion', 'kommt in die Auktion']]) for (const o of S[k] || []) { const v = G.vonDir(o.h); if (v) L.push({ p: 0, i: 'markt', t: `${o.h.name}, ${v}, ${wo}`, s: `bei ${D.npcBy[o.npc].name}`, a: 'open', d: { v: 'markt', s } }); } return L; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
