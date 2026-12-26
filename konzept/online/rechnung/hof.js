/* Testspieler für das Online-Konzept: spielt mit den echten Regeln aus js/ einen Hof über viele Jahre.
   Gehört nicht zum Spiel. Aufruf über sammeln.js */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../../');
const ohneGrafik = f => !/three|ink|horse3d|pets\.|bilder|world|orte|begegnung|stallbau|putzplatz|gaeste|landstrasse|weihnacht3d|figur3d|feste3d|schulspiele|stallgasse|gelaende|halle3d|platz\.|plaetze|foto|toene|klang|ui\.js/.test(f);
global.window = global; for (const f of [...fs.readFileSync(R + 'index.html', 'utf8').matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1]).filter(ohneGrafik)) require(R + f);
const G = Game, SK = Gen.SK, FREI = ['schau', 'dressur', 'springen', 'rennen', 'distanz', 'fahren'];
// q: wie gut jemand trainiert und reitet (0 bis 1), eifer: Anteil der Kraft, den er nutzt
const TYP = { gemuetlich: { q: .50, eifer: .6, bau: .40 }, normal: { q: .66, eifer: .9, bau: .55 }, ehrgeizig: { q: .84, eifer: 1, bau: .65 } };
const eigene = () => G.s.horses.filter(h => !h.guest && !h.away);
function saison(P) { const S = G.s;
  for (const h of [...S.horses]) if (h.crisis) try { G.crisis(h, S.money > 1500); } catch { }
  for (const k of Object.keys(S.broken)) if (S.money > S.broken[k] * 1.5) G.repair(k);
  // Zucht: beste passende Paarung, solange Platz ist
  for (const m of eigene().filter(h => h.sex === 's' && !G.canBreed(h))) { if (S.horses.length + S.horses.filter(h => h.preg).length >= G.slots()) break; const O = S.stud.map((o, i) => [{ stud: i }, o.h, o.price]).concat(eigene().filter(h => h.sex === 'h' && !G.canBreed(h) && h.en > 0).map(h => [{ own: h.id }, h, 0])).filter(o => o[2] < S.money * .35 && G.inbreeding(m, o[1]) < .12).sort((a, b) => G.value(b[1]) - G.value(a[1])); if (O[0]) try { G.breed(m.id, O[0][0]); } catch { } }
  // Turniere, wo Aussicht auf Sieg besteht, sonst Training
  let n = Math.round(S.kraft * P.eifer), wache = 0; const start0 = S.kraft; while (S.kraft > start0 - n && wache++ < 40) { let b = null; for (const h of eigene()) for (const d of FREI) for (let t = 4; t >= 0; t--) { if (G.showCheck(h, d, t)) continue; const e = G.showA(h, d) - D.tiers[t].lvl - 2; if (e > 0 && (!b || G.prizeOf(h, d, t) > b.v)) b = { v: G.prizeOf(h, d, t), h, d, t }; } if (b) { try { const X = G.enter(b.h, b.d, b.t); G.result(X); } catch { } continue; } const h = eigene().filter(h => !G.trainCheck(h) && G.fat(h) < 60).sort((a, b) => G.value(b) - G.value(a))[0]; if (!h) break; try { G.train(h, G.autoStat(h), P.q); } catch { break; } }
  // Verkaufen, wenn es eng wird; bauen, wenn Geld da ist
  while (S.horses.length > G.slots() - 1) { const x = eigene().filter(h => !G.sellCheck(h) && !h.preg).sort((a, b) => G.value(a) - G.value(b))[0]; if (!x) break; G.sell(x, G.salePrice(x)); if (S.horses.includes(x)) break; }
  const kauf = k => { const c = D.build[k].cost[S.build[k]]; if (c === undefined || c > S.money * P.bau || S.money < 1200) return; let f = 0; try { f = G.landBraucht(k); } catch { } while (f > G.landFrei()) { if (G.landPreis() + c > S.money * .85 || typeof G.landKauf() === 'string') return; } try { G.upgrade(k); } catch { } }; for (const k in D.build) kauf(k);
  if (eigene().length < 4 && S.money > 800) { const o = S.sale.map((o, i) => [i, o]).filter(([, o]) => o.h.sex === 's' && o.price < S.money * .6).sort((a, b) => b[1].price - a[1].price)[0]; if (o) try { G.buy(o[0]); } catch { } }
  if (S.staff.length < Math.min(3, S.turn / 12) && S.money > 2500 && S.cand.length) try { G.hire(0); } catch { }
  G.checkGoals(); G.next(); for (const h of G.s.horses) if (!h.name) G.setName(h, 'Pferd ' + h.id); }
// Stand eines Hofs: Taler, Pferdewert, bestes Pferd (Stärke in seiner besten Disziplin), höchste Klasse mit Siegchance
function stand() { const S = G.s, H = eigene().filter(h => G.age(h) >= 16 && !h.unfit), best = H.map(h => Math.max(...FREI.map(d => G.staerke(h, d)))), top = best.length ? Math.max(...best) : 0; let klasse = -1; D.tiers.forEach((t, i) => { if (top >= t.lvl + 2 && S.rep >= t.rep) klasse = i; }); return { taler: S.money, pferde: eigene().length, pferdewert: eigene().reduce((a, h) => a + G.value(h), 0), top, klasse, ansehen: S.rep, bau: Object.values(S.build).reduce((a, b) => a + b, 0), bestwert: Math.max(0, ...eigene().map(h => G.value(h))) }; }
module.exports = { G, TYP, FREI, SK, eigene, saison, stand };
