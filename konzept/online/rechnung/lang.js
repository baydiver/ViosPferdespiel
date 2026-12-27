/* Sehr lange Höfe ohne jede Tempogrenze: node lang.js TYP JAHRE SEKUNDEN >> daten_lang.jsonl
   Spielt so viele Höfe, wie in die Zeit passen. TYP passiv: niemand tut etwas, es wird nur weitergeklickt, ab einem gut ausgebauten Hof */
const { G, TYP, FREI, eigene, saison, stand } = require('./hof.js'), [, , typ = 'normal', jahre = 60, sek = 50] = process.argv, t0 = Date.now(), passiv = typ === 'passiv', JA = [1, 2, 3, 4, 5, 8, 12, 16, 24, 30, 45, 60, 80, 100]; let lang = 0;
while (Date.now() - t0 + lang < sek * 1000) { const t1 = Date.now(), J = {}; G.start(); if (passiv) for (let t = 0; t < 48; t++) saison(TYP.normal); const von = G.s.money;
  for (let t = 0; t < jahre * 4; t++) { if (passiv) { G.next(); for (const h of G.s.horses) if (!h.name) G.setName(h, 'P' + h.id); } else saison(TYP[typ]); if (t % 4 === 3 && JA.includes((t + 1) / 4)) { const s = stand(); s.start = eigene().filter(h => G.age(h) >= 16 && !h.unfit).map(h => +Math.max(...FREI.map(d => G.staerke(h, d))).toFixed(1)).sort((a, b) => b - a).slice(0, 4); J[(t + 1) / 4] = s; } }
  console.log(JSON.stringify({ typ, J, von })); lang = Math.max(lang, Date.now() - t1); }
