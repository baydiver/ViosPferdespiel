/* Spielregeln: Hof, Zeit, Zucht, Markt, Leihe, Personal, Schauen, Wirtschaft. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Gen === 'undefined') { globalThis.D = require('./data.js'); globalThis.Gen = require('./genetics.js'); }
const Game = (() => {
  const { pick, cl, rnd, avg, gauss, SK } = Gen, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), rd = (v, s = 10) => Math.round(v / s) * s;
  // Eine Runde ist eine Jahreszeit, vier sind ein Jahr. Stuten tragen rund 11 Monate, also bis zur gleichen Jahreszeit im Folgejahr.
  // Fohlen werden mit etwa sechs Monaten abgesetzt. Verliehene Stuten kommen nach einem halben Jahr zurück, Hengste nach einer Jahreszeit.
  const ADULT = 8, YOUNG = 4, OLD = 100, PREG = 4, WEAN = 2, LEND = { lease: 2, stud: 1 };
  let S = null;
  const G = { ADULT, YOUNG, PREG, WEAN, LEND, get s() { return S; }, load(x) { S = x; for (const k in D.build) S.build[k] ??= 0; S.deco ??= []; S.ran ??= []; S.lots ??= []; S.count.auct ??= 0;
    for (const h of S.horses) { modern(h); if (h.preg) modern(h.preg.sire); } for (const k of ['sale', 'stud', 'lease']) for (const o of S[k]) modern(o.h); for (const h of S.horses) { if (h.guest) delete h.ask; if (h.preg) h.offer = false; if (h.away) { h.away.until = Math.min(h.away.until, S.turn + 2); h.offer = h.forSale = false; } } S.inq = S.inq.filter(q => S.horses.some(h => h.id === q.h && !h.away)); S.horses.forEach(note); return S; } };
  // ältere Spielstände: neue Gene und Zugkraft ergänzen, sichtbare Werte bleiben gleich
  function modern(h) { for (const l of Gen.KE) h.g[l] ??= [0, 0]; if (h.st.zug) return; const f = Gen.fit(h), z = Object.entries(h.comp).reduce((a, [b, w]) => a + D.breed[b].stats[6] * w, 0) * .88; for (const k in h.st) h.st[k] = h.st[k].map(v => cl(v / f[k], 5, 99)); h.st.zug = [0, 0].map(() => cl((z + 3 + gauss(6)) / f.zug, 5, 99)); if (h.tr) h.tr.zug = .15; }
  const id = () => S.nid++;
  G.age = h => S.turn - h.born;
  G.ageText = h => { const a = G.age(h), y = Math.floor(a / 4); return a < 4 ? (a <= 0 ? 'neugeboren' : a * 3 + ' Monate') : y + (y === 1 ? ' Jahr' : ' Jahre'); };
  G.kind = h => G.age(h) < 4 ? (h.sex === 's' ? 'Stutfohlen' : 'Hengstfohlen') : G.age(h) < ADULT ? (h.sex === 's' ? 'Jungstute' : 'Junghengst') : h.sex === 's' ? 'Stute' : 'Hengst';
  G.season = (t = S.turn) => D.seasons[t % 4]; G.year = (t = S.turn) => Math.floor(t / 4);
  // Zeitpunkt in Worten: „Herbst“, „nächsten Frühling“ oder „Herbst, Jahr 3“
  G.until = t => { const d = t - S.turn, n = D.seasons[t % 4]; return d < 4 ? n : d === 4 ? 'nächsten ' + n : `${n}, Jahr ${G.year(t)}`; }; G.when = t => 'im ' + G.until(t);
  G.breedTime = () => S.turn % 4 !== 3;
  G.pot = (h, k) => cl(avg(h.st[k]) * Gen.fit(h)[k], 3, 99); G.lvl = (h, k) => G.pot(h, k) * (.5 + .5 * h.tr[k]) * (G.age(h) > 72 ? 1 - (G.age(h) - 72) / 90 : 1);
  // Eignung je Disziplin aus Anlagen und Körperbau
  G.suit = h => Object.entries(D.disc).filter(([, X]) => !X.young).map(([d, X]) => { let v = 0; for (const k in X.w) v += X.w[k] * G.pot(h, k); return [d, v]; }).sort((a, b) => b[1] - a[1]);
  G.breedSuit = b => { const B = D.breed[b]; return Object.entries(D.disc).filter(([, X]) => !X.young).map(([d, X]) => { let v = 0; for (const k in X.w) v += X.w[k] * B.stats[SK.indexOf(k)]; return [d, v]; }).sort((a, b) => b[1] - a[1]); };
  G.best = h => SK.slice().sort((a, b) => G.pot(h, b) - G.pot(h, a))[0];
  G.breedName = h => { const b = h.breed; if (D.breed[b]) return D.breed[b].name; const c = D.crosses.find(c => c.id === b); if (c) return c.name; const o = S.custom.find(c => c.id === b); if (o) return o.name; const t = Object.entries(h.comp).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => D.breed[e[0]].name); return t.join('-') + (Object.keys(h.comp).length > 2 ? '-Mix' : '-Kreuzung'); };
  G.breedById = b => D.breed[b]?.name || D.crosses.find(c => c.id === b)?.name || S?.custom.find(c => c.id === b)?.name || b;
  G.find = i => S.horses.find(h => h.id === i);
  G.slots = () => [6, 10, 16, 24][S.build.stall]; G.home = () => S.horses.filter(h => !h.away);
  G.own = h => !h.guest; G.full = () => S.horses.length >= G.slots();
  G.staff = r => S.staff.filter(p => p.role === r); const skill = r => Math.max(0, ...G.staff(r).map(p => p.skill));
  G.cap = p => p.role === 'pfleger' ? 4 + p.skill : p.role === 'trainer' ? 1 + p.skill : 0;
  G.cared = () => G.staff('pfleger').reduce((a, p) => a + G.cap(p), 0) + S.build.automat * 5 + S.build.fuehr * 4;
  G.maxKraft = () => Math.max(5, 12 - Math.ceil(Math.max(0, G.home().length - G.cared()) / 2));
  G.maxEn = () => 3 + S.build.weide;
  G.feedCost = h => (h.away ? 0 : Math.round(45 * Math.pow(avg(h.q.h) / 155, 2) * G.feedIx() * (1 - skill('kauf') * .05)));
  G.feedIx = () => (1 + (S.feed - 1) * (S.feed > 1 ? 1 - S.build.scheune * .33 : 1)) * (1 - S.build.scheune * .12);
  G.costs = () => ({ futter: S.horses.reduce((a, h) => a + G.feedCost(h), 0), lohn: S.staff.reduce((a, p) => a + p.wage, 0) });
  G.income = () => 160 + Math.min(500, S.rep * 2) + S.build.schule * 190;

  function mk(gen, o = {}) { const tr = {}; for (const k of SK) tr[k] = o.t ?? +(rnd() * .3).toFixed(3); const sex = o.sex || (rnd() < .5 ? 's' : 'h'); return { id: id(), name: o.name || pick(sex === 's' ? D.namesS : D.namesH), sex, born: S.turn - (o.age ?? ri(12, 40)), ...gen, tr, trust: o.trust ?? ri(15, 40), en: 3, wins: [], prem: false, plan: 'auto', sire: null, dam: null }; }
  G.mk = mk;
  function book(h) { S.book[h.id] = { n: h.name, b: G.breedName(h), c: Gen.colorName(h.g), s: h.sire, d: h.dam, x: h.sex }; }
  function discover(h) { const n = []; for (const f of Gen.features(h)) if (!S.dex.c.includes(f)) { S.dex.c.push(f); n.push(f); } if (h.breed !== 'mix' && !S.dex.b.includes(h.breed)) { S.dex.b.push(h.breed); n.push(G.breedName(h)); } return n; }
  G.log = t => { S.log.unshift({ t, turn: S.turn }); S.log.length = Math.min(S.log.length, 40); };
  const npcRel = (n, d) => { const r = S.npc[n]; r.rel = cl(r.rel + d, 0, 100); };
  G.pay = (v, why) => { S.money = Math.round(S.money - v); const f = S.fin[0]; f.i = f.i || {}; f.i[why] = Math.round((f.i[why] || 0) - v); };

  G.start = (hof = 'Gestüt Morgentau') => {
    S = { v: 1, hof, turn: 0, money: 2600, rep: 0, kraft: 12, horses: [], staff: [], cand: [], build: Object.fromEntries(Object.keys(D.build).map(k => [k, 0])), npc: {}, sale: [], stud: [], lease: [], inq: [], orders: [], trend: null, feed: 1, book: {}, dex: { b: [], c: [] }, custom: [], deco: [], goals: [], log: [], fin: [{ turn: 0, i: {} }], nid: 1, lots: [], count: { auct: 0, foals: 0, podium: 0, lent: 0, borrowed: 0, orders: 0, prem: 0, best: 0, wins: 0 }, retired: [], ran: [], savedAt: 0 };
    for (const n of D.npc) S.npc[n.id] = { rel: n.id === 'ottilie' ? 25 : 10, chat: -1 };
    const a = mk(Gen.fresh('haflinger', 3), { name: 'Wolke', sex: 's', age: 24, trust: 55, t: .3 }), b = mk(Gen.fresh('araber'), { name: 'Falko', sex: 'h', age: 20, trust: 35, t: .2 });
    const tg = Gen.fresh('tinker', 2); tg.g.To = [1, 0]; tg.g.E = [1, 1]; const c = mk(tg, { name: 'Tinka', sex: 's', age: 28, trust: 50, t: .2 });
    a.preg = { due: 1, sire: snap(b) }; S.horses.push(a, b, c); S.horses.forEach(h => { book(h); discover(h); note(h); });
    market(); G.log('Du übernimmst den alten Hof. Wolke ist tragend, das Fohlen kommt im Sommer.'); return S;
  };
  const snap = h => ({ id: h.id, name: h.name, g: h.g, q: h.q, st: h.st, breed: h.breed, comp: h.comp, gen: h.gen, seed: h.seed, mk: h.mk, sire: h.sire, dam: h.dam, sex: h.sex, born: h.born });

  G.trendHit = h => { const t = S.trend; if (!t) return false; return t.k === 'f' ? Gen.features(h).includes(t.v) : t.k === 'b' ? h.breed === t.v : G.best(h) === t.v; };
  G.trendText = () => { const t = S.trend; if (!t) return ''; return t.k === 's' ? 'Pferde mit Talent für ' + D.stats.find(s => s[0] === t.v)[1] : t.k === 'b' ? D.breed[t.v].name + ' (Rasse)' : t.v; };
  /* Schätzwert: Anlagen, Ausbildungsstand und vor allem das Können in der besten Disziplin zählen, dazu Erfolge, Umgänglichkeit,
     Alter, Nachfrage und Jahreszeit. Wer sein Pferd ausbildet und startet, macht es wertvoller. */
  const SEASON = [1.05, 1.02, .97, .93];
  const ageMul = a => a < ADULT ? .52 + .36 * a / ADULT : a < 16 ? .88 + .12 * (a - ADULT) / 8 : a <= 48 ? 1 : Math.max(.22, 1 - (a - 48) / 58);
  G.form = h => Math.max(...Object.values(D.disc).filter(X => !X.young).map(X => { let v = 0; for (const k in X.w) v += X.w[k] * G.lvl(h, k); return v; }));
  G.schooled = h => { const d = D.disc[G.suit(h)[0][0]].w; let t = 0; for (const k in d) t += d[k] * h.tr[k]; return t; };
  G.value = h => {
    const p = SK.reduce((a, k) => a + G.pot(h, k), 0) / SK.length, l = SK.reduce((a, k) => a + G.lvl(h, k), 0) / SK.length, top = Math.max(...SK.map(k => G.pot(h, k)));
    let v = 338 * Math.pow((p * .42 + top * .14 + l * .24 + G.form(h) * .46) / 30, 2.05); const comp = Object.entries(h.comp).reduce((a, [b, w]) => a + D.breed[b].price * w, 0);
    v *= h.breed === 'mix' ? comp * .85 : h.breed.startsWith('own') ? comp * 1.15 : comp; for (const f of Gen.features(h)) v *= D.rarity[f] || 1;
    v *= ageMul(G.age(h)) * (.94 + h.trust * .0014) * SEASON[S.turn % 4]; if (h.preg) v *= 1.12; if (h.prem) v *= 1.35; v *= 1 + Math.min(.5, h.wins.reduce((a, w) => a + (4 - w.p) * (.012 + w.t * .006), 0)); if (G.trendHit(h)) v *= 1.3; return rd(Math.max(80, v));
  };
  // Wertverlauf je Jahreszeit und die Gründe dafür
  function note(h) { if (h.guest) return; const L = h.vh ||= [], v = G.value(h); if (L.at(-1)?.t === S.turn) return; L.push({ t: S.turn, v }); if (L.length > 13) L.shift(); }
  G.trendV = h => { const L = h.vh || [], a = L.find(x => x.t >= S.turn - 4) || L[0]; return a && a.v ? { since: a.t, from: a.v, d: Math.round((G.value(h) / a.v - 1) * 100) } : null; };
  G.valueWhy = h => { const a = G.age(h), L = [], t = G.schooled(h); L.push([t > .7 ? 'Sehr gut ausgebildet' : t > .4 ? 'Solide ausgebildet' : 'Noch wenig ausgebildet, Training steigert den Wert', t > .4 ? 1 : 0]); if (a < ADULT) L.push(['Noch jung: Der Wert steigt, bis es ausgewachsen ist', 0]); else if (a < 16) L.push(['Kommt ins beste Alter', 1]); else if (a > 48) L.push(['Das Alter drückt den Preis', -1]); if (h.wins.length) L.push([`${h.wins.length} ${h.wins.length === 1 ? 'Platzierung' : 'Platzierungen'} bei Schauen`, 1]); if (h.prem) L.push(['Staatsprämie', 1]); if (h.trust >= 70) L.push(['Brav und vertraut', 1]); else if (h.trust < 25) L.push(['Noch scheu', -1]); if (h.preg) L.push(['Tragend, das Fohlen zählt mit', 1]); if (G.trendHit(h)) L.push(['Gerade gefragt', 1]); L.push([['Im Frühling zahlen Käufer mehr', 1], ['Im Sommer ist die Nachfrage gut', 1], ['Im Herbst wird weniger gekauft', -1], ['Im Winter kaufen nur wenige', -1]][S.turn % 4]); return L; };
  G.fee = h => rd((60 + G.value(h) * .09) * (h.prem ? 1.4 : 1) * (1 + S.build.station * .15), 5);
  // Verborgene Zahlungsbereitschaft als Anteil am Schätzwert: meist knapp um 100 %, manchmal nur 75 %, sehr selten bis 150 %
  G.mood = () => { const r = rnd(); return r < .012 ? 1.35 + rnd() * .15 : r < .07 ? 1.18 + rnd() * .17 : r < .30 ? 1.03 + rnd() * .15 : r < .72 ? .92 + rnd() * .11 : .75 + rnd() * .17; };
  G.salePrice = h => rd(G.value(h) * .8 * (1 + skill('kauf') * .03));

  // --- Markt: jede Jahreszeit neue Angebote der Nachbarn
  function npcHorse(n, o) { const N = D.npcBy[n], r = S.npc[n].rel, b = N.breeds[0] === '*' ? pick(D.breeds).id : pick(N.breeds); return mk(Gen.fresh(b, (n === 'rudi' ? -4 : 0) + r * .11 + Math.min(14, S.rep * .04) + (o.b || 0)), o); }
  const disc = n => 1 - S.npc[n].rel * .0018;
  function market() {
    S.sale = []; S.stud = []; S.lease = [];
    const ids = D.npc.map(n => n.id).sort(() => rnd() - .5);
    ids.slice(0, 5).concat('rudi').forEach((n, i, a) => { if (n === 'rudi' && i < a.length - 1) return; const y = rnd() < .3, h = npcHorse(n, { age: y ? ri(3, 7) : ri(9, 40) }), m = G.mood(); S.sale.push({ npc: n, h, price: rd(G.value(h) * (n === 'rudi' ? .92 : 1.08) * disc(n) * (.55 + .45 * m)), hag: false }); });
    if (G.breedTime()) ids.filter(n => n !== 'rudi').slice(0, 5).forEach(n => { const h = npcHorse(n, { sex: 'h', age: ri(12, 50), b: 5, t: .5 }); if (S.npc[n].rel >= 40 && rnd() < .5) h.prem = true; S.stud.push({ npc: n, h, price: rd(G.fee(h) * disc(n), 5) }); });
    ids.filter(n => n !== 'rudi').slice(2, 5).forEach(n => { const h = npcHorse(n, { sex: 's', age: ri(12, 48), b: 4, t: .4 }); S.lease.push({ npc: n, h, price: rd((140 + G.value(h) * .2) * disc(n), 5) }); });
    S.lots = ids.slice(0, 3).map(n => { const h = npcHorse(n, { age: ri(4, 44), b: rnd() < .35 ? 12 : 3, t: .15 + rnd() * .5 }); return { npc: n, h, start: rd(G.value(h) * (.5 + rnd() * .2)) }; });
    S.cand = [0, 1, 2, 3].map(() => { const role = pick(Object.keys(D.roles)), skill = cl(1 + Math.floor(rnd() * 2.2 + S.rep / 90), 1, 5); return { id: id(), name: pick(D.people.filter(p => !S.staff.some(q => q.name === p))), role, skill, wage: rd(D.roles[role].wage * (.65 + skill * .3) * (.9 + rnd() * .2), 5), xp: 0 }; }).filter((c, i, a) => a.findIndex(x => x.name === c.name) === i);
    if (!S.staff.length && !S.cand.some(c => c.role === 'pfleger')) S.cand[0].role = 'pfleger', S.cand[0].wage = 105, S.cand[0].skill = 1;
  }
  G.buy = i => { const o = S.sale[i]; if (S.money < o.price) return 'Dafür reichen deine Taler nicht.'; if (G.full()) return 'Alle Boxen sind belegt. Baue den Stall aus oder verkaufe ein Pferd.'; G.pay(o.price, 'Pferdekauf'); S.sale.splice(i, 1); S.horses.push(o.h); o.h.paid = o.price; note(o.h); npcRel(o.npc, 5); book(o.h); o.h.bred = o.npc; G.log(`${o.h.name} von ${D.npcBy[o.npc].name} gekauft.`); return { h: o.h, neu: discover(o.h) }; };
  // Verhandeln: cut 0.1..0.3; Ergebnis hängt von Beziehung und Charakter ab
  G.haggle = (o, cut) => { const N = D.npcBy[o.npc], r = S.npc[o.npc].rel; const p = .95 + r * .004 - cut * 2.6 - N.hard * .35 + skill('kauf') * .05; o.hag = true; if (rnd() < p) { o.price = rd(o.price * (1 - cut), 5); return { ok: true, t: N.yes }; } npcRel(o.npc, -2 - cut * 10); if (cut > .25 && rnd() < N.hard * .5) return { ok: false, gone: true, t: N.no + ' Das Angebot ist vom Tisch.' }; return { ok: false, t: N.no }; };
  G.bid = (o, v) => { if (!(v > 0)) return 'Bitte gib einen Preis ein.'; if (v >= o.price) return 'Dein Gebot liegt nicht unter dem Preis. Nimm das Angebot einfach an.'; const w = rd(v, 5), r = G.haggle(o, 1 - v / o.price); if (r.ok) o.price = w; return r; };

  // --- Auktion in Bieterrunden. Jeder Bieter hat eine verborgene Höchstgrenze.
  G.aucFee = 40; G.aucCut = .06;
  G.aucCheck = (h, start) => { const e = G.sellCheck(h); if (e) return e; if (G.age(h) < 1) return 'Fohlen bleiben erst einmal bei der Mutter.'; if (h.auc === S.turn) return `${h.name} war diese Jahreszeit schon in der Auktion.`; if (!(start >= 50)) return 'Der Startpreis muss mindestens 50 Taler betragen.'; if (S.money < G.aucFee) return `Die Anmeldung kostet ${G.aucFee} Taler.`; return ''; };
  const crowd = (v, start, n, not) => D.npc.filter(x => x.id !== not).map(x => x.id).sort(() => rnd() - .5).slice(0, n).map(npc => ({ npc, limit: v * G.mood() })).filter(b => b.limit >= start);
  const stepOf = v => Math.max(10, rd(v * .04));
  G.aucSell = (h, start) => { const e = G.aucCheck(h, start); if (e) return e; const v = G.value(h), n = start < v * .6 ? 7 : start < v * .85 ? 6 : 5; G.pay(G.aucFee, 'Auktion'); h.auc = S.turn; return { kind: 'sell', h, v, start: rd(start, 5), price: 0, lead: null, R: crowd(v, start, n), step: stepOf(v), hist: [], calls: 0, round: 0, done: false }; };
  G.aucBuy = i => { const o = S.lots[i]; if (!o) return 'Dieses Pferd ist schon versteigert.'; if (G.full()) return 'Alle Boxen sind belegt. Baue den Stall aus oder verkaufe ein Pferd.'; if (S.money < o.start) return 'Dafür reichen deine Taler nicht.'; const v = G.value(o.h); S.lots.splice(i, 1); return { kind: 'buy', h: o.h, npc: o.npc, v, start: o.start, price: 0, lead: null, R: crowd(v, o.start, 5, o.npc), step: stepOf(v), hist: [], calls: 0, round: 0, done: false }; };
  G.aucNext = A => A.lead ? A.price + A.step : A.start;
  const put = (A, who, v) => { A.price = v; A.lead = who; A.calls = 0; A.round++; A.hist.unshift({ who, v }); };
  G.aucMe = (A, v) => { if (A.done || A.kind !== 'buy') return 'Die Auktion ist vorbei.'; v = Math.round(v); if (!(v >= G.aucNext(A))) return `Das nächste Gebot liegt bei mindestens ${G.aucNext(A)} Talern.`; if (v > S.money) return 'So viele Taler hast du nicht.'; if (A.lead === 'me') return 'Du führst bereits.'; put(A, 'me', v); return { ok: true }; };
  G.aucTick = A => { // eine Runde: jemand bietet, oder der Hammer rückt näher
    if (A.done) return A; const nx = G.aucNext(A), C = A.R.filter(b => b.npc !== A.lead && b.limit >= nx);
    if (C.length) { const b = pick(C), jump = rnd() < .18 && b.limit > nx + A.step * 3 ? A.step * ri(1, 2) : 0; put(A, b.npc, nx + jump); return A; }
    if (++A.calls >= 3) { A.done = true; A.sold = !!A.lead; if (!A.sold) return A; S.count.auct = (S.count.auct || 0) + 1; const top = A.R.slice().sort((a, b) => b.limit - a.limit)[0]; A.top = top && { npc: top.npc, v: rd(top.limit) };
      if (A.kind === 'sell') { A.net = Math.round(A.price * (1 - G.aucCut)); leave(A.h); G.pay(-A.net, 'Auktion'); npcRel(A.lead, 4); G.log(`${A.h.name} für ${A.price} Taler versteigert.`); }
      else if (A.lead === 'me') { G.pay(A.price, 'Auktion'); S.horses.push(A.h); A.h.paid = A.price; note(A.h); book(A.h); A.h.bred = A.npc; A.neu = discover(A.h); npcRel(A.npc, 5); G.log(`${A.h.name} für ${A.price} Taler ersteigert.`); } } return A; };
  G.chatCost = 1;
  G.chat = n => { const r = S.npc[n], N = D.npcBy[n]; if (r.chat === S.turn) return 'Ihr habt euch diese Jahreszeit schon unterhalten.'; if (S.kraft < 1) return 'Du bist zu müde für einen Besuch.'; S.kraft--; r.chat = S.turn; const d = ri(5, 9); npcRel(n, d); const tips = ['Schimmel werden dunkel geboren und jedes Jahr heller.', 'Zwei Füchse bekommen immer nur Füchse.', 'Zweimal Cream ergibt fast weiße Pferde mit rosa Haut.', 'Metallglanz und blaue Augen zeigen sich erst, wenn beide Eltern das Gen weitergeben.', 'Fremdes Blut macht Fohlen vitaler. Enge Verwandtschaft schwächt sie.', 'Silber sieht man nur an Pferden mit schwarzem Pigment.', 'Aus Friese und Andalusier wird ein Warlander.', 'Kreuze Haflinger und Araber für einen Edelbluthaflinger.']; return { d, t: N.chat, tip: pick(tips) }; };

  // --- Zucht
  const parents = (h, lvl = 2, out = new Set()) => { if (!h || lvl < 0) return out; for (const p of [h.sire ?? h.s, h.dam ?? h.d]) if (p) { out.add(p); parents(S.book[p], lvl - 1, out); } return out; };
  G.inbreeding = (a, b) => { const A = parents(a, 1), B = parents(b, 1); if (A.has(b.id) || B.has(a.id)) return 1; const sh = [...A].filter(x => B.has(x)); return sh.some(x => [a.sire, a.dam].includes(x) && [b.sire, b.dam].includes(x)) ? .8 : sh.length ? .35 : 0; };
  G.canBreed = h => { const a = G.age(h); if (h.away) return `ist bis ${G.until(h.away.until)} verliehen`; if (a < ADULT) return 'ist noch zu jung (ab 2 Jahren)'; if (a > 84) return 'ist zu alt für die Zucht'; if (h.sex === 's' && h.preg) return 'ist bereits tragend'; if (h.sex === 's' && !G.breedTime()) return 'rosst im Winter nicht, erst wieder ab dem Frühling'; if (h.sex === 's' && h.rest === S.turn) return 'braucht nach der Geburt Ruhe bis zur nächsten Jahreszeit'; return ''; };
  G.lethalText = 'Zuchtsperre: Beide tragen das Gen für Rahmenscheckung. Reinerbige Fohlen wären nicht lebensfähig, deshalb wird so nicht gepaart.';
  G.breed = (mareId, st) => { // st: {own:id} | {stud:index}
    const m = G.find(mareId), why = G.canBreed(m); if (why) return `${m.name} ${why}.`; let s, o;
    if (st.own) { s = G.find(st.own); const w = G.canBreed(s); if (w) return `${s.name} ${w}.`; if (s.en < 1) return `${s.name} ist erschöpft. Warte bis zur nächsten Jahreszeit.`; } else { o = S.stud[st.stud]; s = o.h; if (S.money < o.price) return 'Die Decktaxe kannst du dir gerade nicht leisten.'; } if (Gen.lethal(s, m)) return G.lethalText;
    if (o) { G.pay(o.price, 'Decktaxe'); npcRel(o.npc, 6); S.count.borrowed++; } else s.en--; if (m.guest) S.count.borrowed++;
    m.preg = { due: S.turn + PREG, sire: snap(s) }; m.offer = false; S.inq = S.inq.filter(q => q.h !== m.id || q.k === 'buy'); if (m.guest) m.guest.until = S.turn + PREG + WEAN; if (!S.book[s.id]) book(s); G.log(`${m.name} ist tragend von ${s.name}.`); return { ok: true };
  };
  G.forecast = (m, s) => { const f = Gen.forecast(s, m), inb = G.inbreeding(m, s), st = {}, A = Gen.body(s), B = Gen.body(m), F = Gen.fitOf(Object.fromEntries(D.shape.map(k => [k, (A[k] + B[k]) / 2]))); f.lethal = Gen.lethal(s, m); for (const k of SK) { const a = [Math.min(...s.st[k]) + Math.min(...m.st[k]), Math.max(...s.st[k]) + Math.max(...m.st[k])].map(v => cl((v / 2 + 1 - inb * 14) * F[k], 3, 99)); st[k] = [Math.round(a[0]), Math.round(a[1])]; } const l = Gen.lineage(s, m); return { ...f, inb, st, breed: l.breed === 'mix' ? G.breedName(l) : G.breedById(l.breed), known: l.breed !== 'mix' }; };
  G.leaseIn = i => { const o = S.lease[i]; if (S.money < o.price) return 'Dafür reichen deine Taler nicht.'; if (G.full()) return 'Für die Leihstute ist keine Box frei.'; G.pay(o.price, 'Leihgebühr'); S.lease.splice(i, 1); o.h.guest = { npc: o.npc, until: S.turn + 2 }; S.horses.push(o.h); book(o.h); npcRel(o.npc, 4); G.log(`${o.h.name} ist als Leihstute eingezogen.`); return { h: o.h }; };
  G.foundCheck = h => { if (h.guest) return 'Das ist ein Leihpferd.'; if (h.breed !== 'mix' && !D.crosses.some(c => c.id === h.breed)) return `${h.name} gehört schon zu einer Rasse.`; if (h.gen < 2) return 'Es braucht mindestens zwei gezüchtete Generationen.'; if (G.age(h) < ADULT) return 'Das Pferd muss ausgewachsen sein.'; if (S.rep < 15) return 'Du brauchst 15 Ansehen, damit der Verband zustimmt.'; if (S.money < 500) return 'Die Eintragung kostet 500 Taler.'; return ''; };
  G.found = (h, name) => { const e = G.foundCheck(h); if (e) return e; G.pay(500, 'Zuchtverband'); const b = { id: 'own' + id(), name, turn: S.turn, by: h.name, comp: h.comp }; S.custom.push(b); h.breed = b.id; book(h); discover(h); S.rep += 10; G.log(`Der Verband erkennt deine Rasse „${name}“ an.`); return { ok: true }; };

  // --- Training und Pflege
  G.trainMul = k => { const b = S.build; let m = 1 + b.platz * .2; if (k === 'tempo' || k === 'ausd') m += b.bahn * .3; if (k === 'spr' || k === 'nerv') m += b.parcours * .3; if (k === 'gang' || k === 'ext') m += b.halle * .25; if (k === 'zug') m += b.platz * .15; return m * (S.turn % 4 === 3 && !b.halle ? .65 : 1); };
  G.gain = (h, k, q, f = .35 + q * .9) => { const g = .15 * (1.05 - h.tr[k]) * f * G.trainMul(k) * (.75 + h.trust / 200); h.tr[k] = cl(h.tr[k] + g); return g; };
  G.trainCheck = (h, auto) => h.guest ? 'Leihpferde werden nicht trainiert.' : h.away ? `${h.name} ist gerade verliehen.` : G.age(h) < YOUNG ? 'Fohlen dürfen erst ab einem Jahr trainieren.' : h.preg && h.preg.due - S.turn <= 1 ? 'Kurz vor der Geburt braucht sie Ruhe.' : h.en < 1 ? `${h.name} ist müde.` : !auto && S.kraft < 1 ? 'Du hast diese Jahreszeit keine Kraft mehr.' : '';
  /* Eigenes Training: Jede der zehn Aufgaben gibt Punkte, Perfekt zählt mehr als doppelt so viel wie Gut. Perfekte Serien bringen
     einen kleinen Zuschlag. Weil der Zuwachs stärker als die Punktzahl wächst, lohnt sich eine saubere Einheit deutlich. */
  G.hitPts = q => q >= 1 ? 1 : q > .6 ? .45 : q > .3 ? .12 : 0; G.streakMul = n => 1 + Math.min(.3, Math.max(0, n - 1) * .05);
  G.score = hits => { let run = 0, best = 0, s = 0; for (const q of hits) { run = q >= 1 ? run + 1 : 0; best = Math.max(best, run); s += G.hitPts(q) * G.streakMul(run); } return { base: s / hits.length, best }; };
  const FULL = 1.55; G.trainFactor = hits => { const b = G.score(hits).base; return b < .02 ? 0 : FULL * Math.pow(b, 1.4); };
  const session = (h, k, f, trust) => { const a = G.lvl(h, k), t0 = h.tr[k], v0 = G.value(h); G.gain(h, k, 0, f); h.trust = cl(h.trust + trust, 0, 100); return { a, b: G.lvl(h, k), t0, t1: h.tr[k], f, v0, v1: G.value(h) }; };
  G.train = (h, k, hits) => { if (typeof hits === 'number') { const n = Math.round(hits * 10); hits = Array.from({ length: 10 }, (_, i) => i < n ? 1 : 0); } h.en--; S.kraft--; const c = G.score(hits); return { ...session(h, k, G.trainFactor(hits), Math.round(hits.filter(q => q > .6).length * .3)), best: c.best, base: c.base }; };
  // Autotraining: halb so wirksam wie perfektes eigenes Training, kostet keine Kraft. Ohne eigenen Bereiter hilft jemand für kleines Geld.
  G.autoCost = () => G.staff('trainer').length ? 0 : 15;
  G.autoStat = h => h.plan === 'auto' || h.plan === 'none' ? SK.slice().sort((a, b) => G.pot(h, b) * (1.1 - h.tr[b]) - G.pot(h, a) * (1.1 - h.tr[a]))[0] : h.plan;
  G.autoCheck = h => { const w = G.trainCheck(h, true); return w || (S.money < G.autoCost() ? 'Dafür reichen deine Taler nicht.' : ''); };
  G.auto = (h, k = G.autoStat(h)) => { const w = G.autoCheck(h); if (w) return w; const c = G.autoCost(); if (c) G.pay(c, 'Autotraining'); h.en--; return { k, cost: c, ...session(h, k, FULL * .5, 1) }; };
  G.autoList = () => S.horses.filter(h => h.plan !== 'none' && !G.trainCheck(h, true)); G.autoUnits = () => G.autoList().reduce((a, h) => a + h.en, 0);
  G.autoAll = () => { const L = []; let cost = 0; for (const h of G.autoList()) { const v0 = G.value(h); let n = 0, x; while (h.en > 0 && typeof (x = G.auto(h)) !== 'string') { n++; cost += x.cost; } if (n) L.push({ h, n, v0, v1: G.value(h) }); } return L.length ? { L, cost } : 'Gerade kann kein Pferd trainieren.'; };
  G.groom = h => { if (h.away) return `${h.name} ist gerade verliehen.`; if (S.kraft < 1) return 'Du hast diese Jahreszeit keine Kraft mehr.'; if (h.groomed === S.turn) return `${h.name} ist schon blitzblank.`; S.kraft--; h.groomed = S.turn; const d = 6 + S.build.weide * 2; h.trust = cl(h.trust + d, 0, 100); return { d }; };

  // --- Schauen
  G.showCheck = (h, d, t) => { const X = D.disc[d], T = D.tiers[t]; if (h.guest) return 'Leihpferde starten nicht für dich.'; if (h.away) return `${h.name} ist gerade verliehen.`; if (X.young ? G.age(h) >= ADULT || G.age(h) < 1 : G.age(h) < ADULT) return X.young ? 'Nur für Jungpferde unter zwei Jahren.' : `${h.name} ist noch zu jung.`; if (h.preg && h.preg.due - S.turn <= 1) return `${h.name} steht kurz vor der Geburt.`; if ((S.ran || []).includes(d + t)) return 'Diese Prüfung ist für diese Jahreszeit gelaufen.'; if (S.rep < T.rep) return `Ab ${T.rep} Ansehen.`; if (h.en < 2) return `${h.name} braucht 2 Energie.`; if (S.kraft < 2) return 'Du brauchst 2 Kraft.'; if (S.money < T.fee) return 'Das Startgeld fehlt.'; return ''; };
  G.showBase = (h, d) => { const X = D.disc[d]; let v = 0; for (const k in X.w) v += X.w[k] * (X.young ? G.pot(h, k) * .72 : G.lvl(h, k)); return v; };
  G.show = (h, d, t, q) => { // q = Leistung 0..1 aus dem Ritt
    const T = D.tiers[t]; (S.ran = S.ran || []).push(d + t); G.pay(T.fee, 'Startgeld'); h.en -= 2; S.kraft -= 2; const me = G.showBase(h, d) * .86 + h.trust * .06 + (h.groomed === S.turn ? 2 : 0) + q * 13 + gauss(1.6);
    const ns = D.npc.map(n => n.id).sort(() => rnd() - .5), f = Array.from({ length: 7 }, (_, i) => ({ npc: ns[i], n: pick(rnd() < .5 ? D.namesS : D.namesH), v: T.lvl + gauss(5.5) + 2 })); f.push({ me: true, n: h.name, v: me }); f.sort((a, b) => b.v - a.v);
    const place = f.findIndex(x => x.me) + 1, share = [1, .5, .25][place - 1] || 0, prize = rd(T.prize * share, 5), rep = place === 1 ? 4 + t * 3 : place === 2 ? 3 + t * 2 : place === 3 ? 2 + t : 0;
    if (prize) G.pay(-prize, 'Preisgeld'); S.rep += rep; const r = { place, prize, rep, field: f, prem: false }; const w = Object.keys(D.disc[d].w)[0]; if (G.age(h) >= YOUNG) G.gain(h, w, .1);
    if (place <= 3) { h.wins.push({ d, t, p: place, turn: S.turn }); S.count.podium++; } if (place === 1) { S.count.wins++; S.count.best = Math.max(S.count.best, t + 1); }
    if (d === 'schau' && t >= 2 && place <= 2 && !h.prem) { h.prem = r.prem = true; S.count.prem++; S.rep += 10; }
    G.log(`${h.name}: Platz ${place} bei „${D.disc[d].name}“ (${T.name}).`); return r;
  };

  // --- Verkaufen, Anfragen, Wünsche
  // Ein Pferd kann nur einmal vergeben werden: Ist es verkauft oder verliehen, entfallen alle anderen Anfragen und Angebote dafür
  const drop = h => { const n = S.inq.length; S.inq = S.inq.filter(q => q.h !== h.id); h.offer = h.forSale = false; return n - S.inq.length; };
  G.nursing = h => S.horses.find(k => k.dam === h.id && G.age(k) < WEAN);
  G.lendCheck = h => !S.horses.includes(h) ? 'Dieses Pferd gehört dir nicht mehr.' : h.guest ? 'Das ist ein Leihpferd.' : h.away ? `${h.name} ist bis ${G.until(h.away.until)} verliehen.` : G.age(h) < ADULT ? `${h.name} ist noch zu jung.` : G.age(h) > 84 ? `${h.name} ist zu alt für die Zucht.` : h.preg ? `${h.name} ist tragend und kann nur verkauft werden.` : G.nursing(h) ? `${h.name} säugt noch ihr Fohlen, bis ${G.until(G.nursing(h).born + WEAN)}.` : '';
  const leave = h => { const i = S.horses.indexOf(h); if (i < 0) return; S.horses.splice(i, 1); drop(h); book(h); S.book[h.id].gone = 1; };
  G.sellCheck = h => !S.horses.includes(h) ? 'Dieses Pferd gehört dir nicht mehr.' : h.guest ? 'Das ist ein Leihpferd.' : h.away ? `${h.name} ist bis ${G.until(h.away.until)} verliehen.` : G.age(h) < WEAN && S.horses.some(m => m.id === h.dam) ? `${h.name || 'Das Fohlen'} trinkt noch bei der Mutter, bis ${G.until(h.born + WEAN)}.` : G.nursing(h) ? `${h.name} säugt noch ihr Fohlen, bis ${G.until(G.nursing(h).born + WEAN)}.` : S.horses.filter(G.own).length <= 1 ? 'Dein letztes Pferd behältst du lieber.' : '';
  G.sell = (h, price, npc) => { const e = G.sellCheck(h); if (e) return e; leave(h); G.pay(-price, 'Pferdeverkauf'); if (npc) npcRel(npc, 4); G.log(`${h.name} für ${price} Taler verkauft.`); return { ok: true }; };
  const fits = (h, c) => (!c.sex || h.sex === c.sex) && (!c.breed || h.breed === c.breed) && (!c.f || Gen.features(h).includes(c.f)) && (!c.stat || G.lvl(h, c.stat) >= c.min) && G.age(h) >= (c.adult ? ADULT : 1);
  G.fits = o => S.horses.filter(h => !h.guest && !h.away && fits(h, o.c));
  G.orderPrice = (o, h) => rd(Math.max(o.price, G.value(h) * 1.25));
  G.deliver = (o, h) => { const p = G.orderPrice(o, h), e = G.sellCheck(h); if (e) return e; leave(h); G.pay(-p, 'Pferdeverkauf'); npcRel(o.npc, 14); S.rep += 5; S.count.orders++; S.orders.splice(S.orders.indexOf(o), 1); G.log(`Wunsch von ${D.npcBy[o.npc].name} erfüllt: ${h.name}.`); return { p }; };
  function mkOrder() { const N = pick(D.npc), c = {}, r = rnd(); let t; const f = pick(['Palomino', 'Schecke', 'Rappe', 'Buckskin', 'Schimmel', 'Volltiger', 'Lichtfuchs', 'Mausfalbe', 'Silberrappe', 'Cremello', 'Locken', 'Stichelhaar', 'Metallglanz']);
    if (r < .45) { c.f = f; t = ['Locken', 'Metallglanz', 'Stichelhaar'].includes(f) ? `ein Pferd mit dem Merkmal ${f}` : `ein Pferd in der Farbe ${f}`; } else if (r < .7) { c.breed = N.breeds[0] === '*' ? pick(D.breeds).id : pick(N.breeds); t = `ein Pferd der Rasse ${D.breed[c.breed].name}`; } else { const s = pick(D.stats); c.stat = s[0]; c.min = Math.round(cl(30 + S.rep * .12 + rnd() * 10, 30, 75)); c.adult = true; t = `ein Pferd mit mindestens ${c.min} ${s[1]}`; }
    if (rnd() < .3) { c.sex = pick(['s', 'h']); t += c.sex === 's' ? ', am liebsten eine Stute' : ', am liebsten einen Hengst'; } return { id: id(), npc: N.id, c, t, price: rd(ri(900, 1500) + S.rep * 6, 50), until: S.turn + ri(6, 10) }; }
  // Eigener Preis: k 'buy' (Verkauf) oder 'fee' (Decktaxe, Leihgebühr). 0 oder leer = zum Schätzwert
  G.leaseFee = h => rd(150 + G.value(h) * .22, 5); G.est = (h, k) => k === 'buy' ? G.value(h) : h.sex === 'h' ? G.fee(h) : G.leaseFee(h);
  G.setAsk = (h, k, on, v) => { if (h.guest) return 'Das ist ein Leihpferd.'; if (on) { const e = k === 'buy' ? G.sellCheck(h) : G.lendCheck(h); if (e) return e; } h.ask = h.ask || {}; if (k === 'buy') h.forSale = on; else h.offer = on; v = Math.round(+v || 0); if (on && v && v < 5) return 'Der Preis ist zu niedrig.'; if (on && v) h.ask[k] = Math.min(v, 999999); else delete h.ask[k]; return { ok: true }; };
  G.askOf = (h, k) => h.ask?.[k] || G.est(h, k);
  function inquiries() {
    S.inq = []; const miss = [], bonus = S.build.station * .15 + skill('kauf') * .05, near = D.npc.filter(n => n.id !== 'rudi').map(n => n.id);
    // Interessenten kommen mit verborgener Grenze; wer den Wunschpreis zahlen kann, bietet ihn, die anderen bieten weniger
    const come = (h, k, kind, on, n, who) => { const est = G.est(h, k), ask = on ? G.askOf(h, k) : 0, B = who.slice().sort(() => rnd() - .5).slice(0, n).map(npc => ({ npc, limit: est * G.mood() * (1 + skill('kauf') * .02) })); let any = 0; for (const b of B) { const ok = ask && b.limit >= ask, v = ok ? (B.filter(x => x.limit > ask).length > 1 ? ask + (b.limit - ask) * rnd() * .5 : ask) : Math.max(est * .75, b.limit * (.9 + rnd() * .1)); if (ask && v < ask * .62) continue; any++; const price = rd(v, 5); S.inq.push({ id: id(), k: kind, npc: b.npc, h: h.id, price, est, ask, n: 0, ups: luck(price, est, b.npc) }); } if (on && !any) miss.push([h, ask, est]); };
    for (const h of S.horses.filter(h => !h.guest && !h.away && G.age(h) > 0)) { const a = G.age(h), k = cl(G.value(h) / 5000, 0, .3);
      if (!G.lendCheck(h) && G.breedTime()) { const p = ((h.offer ? .66 : .11) + k + bonus) * (S.turn % 4 === 2 ? .7 : 1); let n = (rnd() < p) + (h.offer && rnd() < p * .6); if (n || h.offer) come(h, 'fee', h.sex === 'h' ? 'stud' : 'lease', !!h.offer, n, near); }
      if (G.sellCheck(h)) continue; if (h.forSale) come(h, 'buy', 'buy', true, 1 + (rnd() < .6) + (rnd() < .3), D.npc.map(n => n.id)); else if (rnd() < .06) come(h, 'buy', 'buy', false, 1, D.npc.map(n => n.id)); }
    return miss;
  }
  // Nach der Entscheidung verrät sich, was möglich gewesen wäre
  G.reveal = q => { if (!q.ups) return ''; const n = D.npcBy[q.npc].name.split(' ')[0], p = Math.round(q.price / q.est * 100), left = q.ups.length - (q.n || 0); return `Das waren ${p} % vom Schätzwert. ` + (left > 0 ? `${n} wäre noch bis ${q.ups.at(-1)} Taler mitgegangen.` : (q.n || 0) >= G.maxMore ? 'Mehr ging nicht.' : `Noch einmal mehr, und ${n} wäre abgesprungen.`); };
  G.answer = (q, yes) => { const i = S.inq.indexOf(q); if (i < 0) return 'Dieses Angebot gibt es nicht mehr.'; const h = G.find(q.h), N = D.npcBy[q.npc].name; if (!yes) { S.inq.splice(i, 1); return { t: 'Vielleicht ein andermal. ' + G.reveal(q) }; } if (!h) { S.inq.splice(i, 1); return 'Das Pferd ist nicht mehr da.'; }
    const others = S.inq.filter(x => x.h === h.id).length - 1, rest = others > 0 ? ` ${others === 1 ? 'Die andere Anfrage' : `Die ${others} anderen Anfragen`} zu ${h.name} ${others === 1 ? 'entfällt' : 'entfallen'} damit.` : '';
    if (q.k === 'buy') { const x = G.sell(h, q.price, q.npc); return typeof x === 'string' ? x : { t: `${h.name} zieht um. Du bekommst ${q.price} Taler. ${G.reveal(q)}${rest}` }; }
    const e = G.lendCheck(h); if (e) return e; if (q.k === 'stud' && h.en < 1) return `${h.name} ist zu müde. ${D.seasons[(S.turn + 1) % 4]} wieder.`;
    drop(h); h.away = { npc: q.npc, until: S.turn + LEND[q.k] }; G.pay(-q.price, 'Leiheinnahmen'); npcRel(q.npc, q.k === 'stud' ? 6 : 8); S.count.lent++; S.rep += 1; G.log(`${h.name} ist bis ${G.until(h.away.until)} an ${N} verliehen.`); return { t: `Du bekommst ${q.price} Taler. ${h.name} ist ${G.when(h.away.until)} zurück. ${G.reveal(q)}${rest}`, away: true }; };
  // Mehr verlangen: bis zu fünfmal. Wann der andere genug hat, steht verborgen fest; dann ist das Gebot ganz weg.
  G.maxMore = 5;
  const luck = (price, est, npc) => { const U = [], r = S.npc[npc].rel, hard = D.npcBy[npc].hard; let p = price; while (U.length < G.maxMore) { const c = [.78, .68, .58, .49, .41][U.length] + r * .0015 - hard * .12 - Math.max(0, p / est - 1) * .3; if (rnd() > c || p >= est * 1.5) break; p = Math.min(est * 1.5, p * (1.04 + rnd() * .06)); const v = rd(p, 5); U.push(v > (U.at(-1) || price) ? v : (U.at(-1) || price) + 5); } return U; };
  G.more = q => { if (!S.inq.includes(q)) return 'Dieses Angebot gibt es nicht mehr.'; const N = D.npcBy[q.npc]; q.n = q.n || 0; if (q.n >= G.maxMore) return 'Das war das letzte Angebot.'; q.ups ??= luck(q.price, q.est || q.price, q.npc); if (q.n < q.ups.length) { q.price = q.ups[q.n++]; return { ok: true, left: G.maxMore - q.n, t: q.n === G.maxMore ? 'Das ist wirklich mein letztes Angebot.' : N.yes }; } S.inq.splice(S.inq.indexOf(q), 1); npcRel(q.npc, -1); return { ok: false, gone: true, t: N.no }; };

  // --- Personal und Ausbau
  G.hire = i => { const c = S.cand[i]; if (S.staff.length >= 6) return 'Mehr als sechs Leute passen nicht an den Frühstückstisch.'; S.cand.splice(i, 1); S.staff.push(c); G.log(`${c.name} fängt als ${D.roles[c.role].name} an.`); return { ok: true }; };
  G.fire = i => { const c = S.staff.splice(i, 1)[0]; G.log(`${c.name} verlässt den Hof.`); };
  G.upgrade = k => { const B = D.build[k], l = S.build[k], c = B.cost[l]; if (c === undefined) return 'Schon voll ausgebaut.'; if (S.money < c) return 'Dafür reichen deine Taler nicht.'; G.pay(c, 'Ausbau'); S.build[k]++; G.log(`${B.name} ausgebaut.`); return { ok: true }; };

  G.buyDeco = k => { const B = D.deco[k]; if (S.deco.includes(k)) return 'Steht schon auf dem Hof.'; if (S.money < B.cost) return 'Dafür reichen deine Taler nicht.'; G.pay(B.cost, 'Ausbau'); S.deco.push(k); S.rep += B.rep; G.log(`${B.name} verschönert den Hof.`); return { ok: true }; };

  // --- Wechsel der Jahreszeit: liefert Ereignisse für die Anzeige
  G.next = () => {
    const ev = [], say = (t, k = '') => { ev.push({ t, k }); G.log(t); };
    const cared = G.cared(), home = G.home(), over = home.length - cared - 14;
    for (const p of G.staff('trainer')) { let n = G.cap(p); const L = S.horses.filter(h => !h.guest && !h.away && h.plan !== 'none' && G.age(h) >= YOUNG && G.age(h) < 80 && !(h.preg && h.preg.due - S.turn <= 1) && h.autoT !== S.turn).sort((a, b) => b.en - a.en).slice(0, n); for (const h of L) { h.autoT = S.turn; const k = h.plan === 'auto' ? SK.slice().sort((a, b) => G.pot(h, b) * (1.1 - h.tr[b]) - G.pot(h, a) * (1.1 - h.tr[a]))[0] : h.plan; G.gain(h, k, .35 + p.skill * .13); G.gain(h, k, .2 + p.skill * .1); } if (L.length) ev.push({ t: `${p.name} hat ${L.map(h => h.name).join(', ')} trainiert.`, k: 'staff' }); }
    const fit = h => !h.guest && !h.away && G.age(h) >= YOUNG && G.age(h) < 80 && !(h.preg && h.preg.due - S.turn <= 1);
    if (S.build.fuehr) { const L = S.horses.filter(fit).slice(0, S.build.fuehr * 6); for (const h of L) { G.gain(h, 'ausd', .15); h.trust = cl(h.trust + 1, 0, 100); } if (L.length) ev.push({ t: `Die Führanlage hat ${L.length} ${L.length === 1 ? 'Pferd' : 'Pferde'} bewegt.`, k: 'staff' }); }
    if (S.build.aqua) { const L = S.horses.filter(h => fit(h) && h.plan !== 'none').sort((a, b) => (a.autoT === S.turn) - (b.autoT === S.turn) || G.value(b) - G.value(a)).slice(0, S.build.aqua * 3); for (const h of L) { const k = h.plan === 'auto' ? G.best(h) : h.plan; G.gain(h, k, .6); } if (L.length) ev.push({ t: `Der Aquatrainer hat ${L.map(h => h.name).join(', ')} trainiert.`, k: 'staff' }); }
    for (const p of S.staff) { p.xp++; if (p.xp % 8 === 0 && p.skill < 5) { p.skill++; p.wage = rd(p.wage * 1.12, 5); say(`${p.name} hat dazugelernt (Stufe ${p.skill}).`, 'staff'); } }
    const c = G.costs(); G.pay(c.futter, 'Futter und Pflege'); if (c.lohn) G.pay(c.lohn, 'Löhne'); G.pay(-G.income(), 'Pensionen und Unterricht');
    S.turn++; S.fin.unshift({ turn: S.turn, i: {} }); S.fin.length = Math.min(S.fin.length, 8);
    if (S.money < -500) { const p = S.staff.sort((a, b) => b.wage - a.wage)[0]; if (p) { S.staff.shift(); say(`${p.name} kündigt, weil der Lohn ausbleibt.`, 'bad'); } }
    if (S.money < -300 && !S.helpT) { S.helpT = S.turn; G.pay(-800, 'Nachbarschaftshilfe'); say('Ottilie Brandt leiht dir 800 Taler und will sie nie wiedersehen.', 'good'); }
    const births = [];
    for (const h of [...S.horses]) {
      const idx = home.indexOf(h); h.trust = cl(h.trust + (idx >= 0 && idx < cared ? 2 : 0) + S.build.weide - (over > 0 && idx >= cared ? 3 : 1), 0, 100); h.en = G.maxEn();
      if (h.preg && h.preg.due <= S.turn) { const s = h.preg.sire, inb = G.inbreeding(h, s), f = Gen.cross(s, h, skill('zucht') * .2, inb); const k = mk(f, { age: 0, t: S.build.fohlen * .1, trust: 30 + S.build.fohlen * 12 }); k.sire = s.id; k.dam = h.id; k.name = ''; k.inb = inb; S.horses.push(k); note(k); book(k); S.count.foals++; h.preg = null; h.rest = S.turn; births.push(k); const neu = discover(k); ev.push({ k: 'foal', id: k.id, neu, dam: h.name, sire: s.name }); S.rep += 1; }
      if (h.guest && h.guest.until <= S.turn && !h.preg) { leave(h); say(`${h.name} kehrt zu ${D.npcBy[h.guest.npc].name} zurück.`); }
      if (h.away && h.away.until <= S.turn) { say(`${h.name} ist von ${D.npcBy[h.away.npc].name} zurück. ${h.sex === 'h' ? 'Er hat dort gedeckt.' : 'Ihr Fohlen trägt dort eine Empfängerstute aus.'}`, 'good'); h.away = null; }
      if (S.horses.includes(h) && !h.guest && G.age(h) >= OLD && S.horses.length > 1) { leave(h); S.retired = S.retired.slice(-59); S.retired.push({ n: h.name, b: G.breedName(h), w: h.wins.length }); say(`${h.name} geht mit 25 Jahren in den wohlverdienten Ruhestand auf die Sommerweide.`); }
      if (G.age(h) === ADULT && !h.guest) say(`${h.name} ist jetzt ausgewachsen.`);
    }
    if (rnd() < .35) S.feed = cl(S.feed + gauss(.14), .75, 1.4); if (S.turn % 4 === 3) { if (S.feed > 1.12) say('Heu ist knapp, Futter kostet diesen Winter mehr.', 'bad'); else if (S.feed < .9) say('Gute Ernte: Futter ist günstig.', 'good'); }
    if (S.trend && --S.trend.n <= 0) S.trend = null; if (!S.trend && rnd() < .5) { const r = rnd(); S.trend = r < .5 ? { k: 'f', v: pick(['Palomino', 'Schecke', 'Schimmel', 'Volltiger', 'Rappe', 'Buckskin', 'Mausfalbe', 'Locken', 'Stichelhaar']) } : r < .8 ? { k: 'b', v: pick(D.breeds).id } : { k: 's', v: pick(SK) }; S.trend.n = ri(3, 5); say(`Auf dem Markt gerade gefragt: ${G.trendText()}.`, 'good'); }
    S.orders = S.orders.filter(o => o.until > S.turn); if (S.orders.length < 3 && rnd() < .55) { const o = mkOrder(); S.orders.push(o); say(`${D.npcBy[o.npc].name} sucht ${o.t}.`); }
    market(); for (const [h, a, e] of inquiries()) if (a > e * 1.05) ev.push({ t: `Für ${h.name} hat bei ${a} Talern niemand angefragt. Der Schätzwert liegt bei ${e}.`, k: 'inq' }); if (S.inq.length) ev.push({ t: S.inq.length === 1 ? 'Es gibt eine neue Anfrage zu einem deiner Pferde.' : `Es gibt ${S.inq.length} neue Anfragen zu deinen Pferden.`, k: 'inq' });
    S.horses.forEach(note); S.kraft = G.maxKraft(); S.ran = []; G.prune(); return ev;
  };
  // Zuchtbuch klein halten: nur Ahnen (3 Generationen) und direkte Nachkommen lebender Pferde
  G.prune = () => { const keep = new Set(), up = (i, n) => { if (!i || !S.book[i] || n < 0) return; keep.add(+i); up(S.book[i].s, n - 1); up(S.book[i].d, n - 1); }; for (const h of S.horses) { up(h.id, 3); if (h.preg) up(h.preg.sire.id, 2); } for (const i in S.book) if (S.horses.some(h => h.id === S.book[i].s || h.id === S.book[i].d)) keep.add(+i); for (const i in S.book) if (!keep.has(+i)) delete S.book[i]; };
  G.checkGoals = () => { const r = []; for (const [k, t, m, f] of D.goals) if (!S.goals.includes(k) && f(S)) { S.goals.push(k); G.pay(-m, 'Ziele'); r.push({ t, m }); } return r; };
  G.setName = (h, n) => { h.name = n; book(h); };
  return G;
})();
if (typeof module !== 'undefined') module.exports = Game;
