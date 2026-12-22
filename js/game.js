/* Spielregeln: Hof, Zeit, Zucht, Markt, Leihe, Personal, Schauen, Wirtschaft. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Gen === 'undefined') { globalThis.D = require('./data.js'); globalThis.Gen = require('./genetics.js'); }
const Game = (() => {
  const { pick, cl, rnd, avg, gauss, SK } = Gen, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), rd = (v, s = 10) => Math.round(v / s) * s;
  const ADULT = 8, YOUNG = 4, OLD = 100, PREG = 3;
  let S = null;
  const G = { ADULT, YOUNG, PREG, get s() { return S; }, load(x) { S = x; for (const k in D.build) S.build[k] ??= 0; S.deco ??= []; S.ran ??= []; return S; } };
  const id = () => S.nid++;
  G.age = h => S.turn - h.born;
  G.ageText = h => { const a = G.age(h), y = Math.floor(a / 4); return a < 4 ? (a <= 0 ? 'neugeboren' : a * 3 + ' Monate') : y + (y === 1 ? ' Jahr' : ' Jahre'); };
  G.kind = h => G.age(h) < 4 ? (h.sex === 's' ? 'Stutfohlen' : 'Hengstfohlen') : G.age(h) < ADULT ? (h.sex === 's' ? 'Jungstute' : 'Junghengst') : h.sex === 's' ? 'Stute' : 'Hengst';
  G.season = (t = S.turn) => D.seasons[t % 4]; G.year = (t = S.turn) => Math.floor(t / 4) + 1;
  G.pot = (h, k) => avg(h.st[k]); G.lvl = (h, k) => G.pot(h, k) * (.5 + .5 * h.tr[k]) * (G.age(h) > 72 ? 1 - (G.age(h) - 72) / 90 : 1);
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
    S = { v: 1, hof, turn: 0, money: 2600, rep: 0, kraft: 12, horses: [], staff: [], cand: [], build: Object.fromEntries(Object.keys(D.build).map(k => [k, 0])), npc: {}, sale: [], stud: [], lease: [], inq: [], orders: [], trend: null, feed: 1, book: {}, dex: { b: [], c: [] }, custom: [], deco: [], goals: [], log: [], fin: [{ turn: 0, i: {} }], nid: 1, count: { foals: 0, podium: 0, lent: 0, borrowed: 0, orders: 0, prem: 0, best: 0, wins: 0 }, retired: [], ran: [], savedAt: 0 };
    for (const n of D.npc) S.npc[n.id] = { rel: n.id === 'ottilie' ? 25 : 10, chat: -1 };
    const a = mk(Gen.fresh('haflinger', 3), { name: 'Wolke', sex: 's', age: 24, trust: 55, t: .3 }), b = mk(Gen.fresh('araber'), { name: 'Falko', sex: 'h', age: 20, trust: 35, t: .2 });
    const tg = Gen.fresh('tinker', 2); tg.g.To = [1, 0]; tg.g.E = [1, 1]; const c = mk(tg, { name: 'Tinka', sex: 's', age: 28, trust: 50, t: .2 });
    a.preg = { due: 1, sire: snap(b) }; S.horses.push(a, b, c); S.horses.forEach(h => { book(h); discover(h); });
    market(); G.log('Du übernimmst den alten Hof. Wolke ist tragend, das Fohlen kommt bald.'); return S;
  };
  const snap = h => ({ id: h.id, name: h.name, g: h.g, q: h.q, st: h.st, breed: h.breed, comp: h.comp, gen: h.gen, seed: h.seed, mk: h.mk, sire: h.sire, dam: h.dam, sex: h.sex, born: h.born });

  G.trendHit = h => { const t = S.trend; if (!t) return false; return t.k === 'f' ? Gen.features(h).includes(t.v) : t.k === 'b' ? h.breed === t.v : G.best(h) === t.v; };
  G.trendText = () => { const t = S.trend; if (!t) return ''; return t.k === 's' ? 'Pferde mit Talent für ' + D.stats.find(s => s[0] === t.v)[1] : t.k === 'b' ? D.breed[t.v].name + ' (Rasse)' : t.v; };
  G.value = h => {
    const p = SK.reduce((a, k) => a + G.pot(h, k), 0) / 6, l = SK.reduce((a, k) => a + G.lvl(h, k), 0) / 6, top = Math.max(...SK.map(k => G.pot(h, k)));
    let v = 370 * Math.pow((p * .5 + top * .2 + l * .5) / 30, 1.95); const comp = Object.entries(h.comp).reduce((a, [b, w]) => a + D.breed[b].price * w, 0);
    v *= h.breed === 'mix' ? comp * .85 : h.breed.startsWith('own') ? comp * 1.15 : comp; for (const f of Gen.features(h)) v *= D.rarity[f] || 1;
    const a = G.age(h); v *= a < ADULT ? .55 + .45 * a / ADULT : a > 56 ? Math.max(.25, 1 - (a - 56) / 50) : 1; if (h.prem) v *= 1.35; v *= 1 + Math.min(.4, h.wins.length * .03); if (G.trendHit(h)) v *= 1.3; return rd(Math.max(80, v));
  };
  G.fee = h => rd((60 + G.value(h) * .09) * (h.prem ? 1.4 : 1) * (1 + S.build.station * .15), 5);
  G.salePrice = h => rd(G.value(h) * .8 * (1 + skill('kauf') * .03));

  // --- Markt: jede Saison neue Angebote der Nachbarn
  function npcHorse(n, o) { const N = D.npcBy[n], r = S.npc[n].rel, b = N.breeds[0] === '*' ? pick(D.breeds).id : pick(N.breeds); return mk(Gen.fresh(b, (n === 'rudi' ? -4 : 0) + r * .11 + Math.min(14, S.rep * .04) + (o.b || 0)), o); }
  const disc = n => 1 - S.npc[n].rel * .0018;
  function market() {
    S.sale = []; S.stud = []; S.lease = [];
    const ids = D.npc.map(n => n.id).sort(() => rnd() - .5);
    ids.slice(0, 5).concat('rudi').forEach((n, i, a) => { if (n === 'rudi' && i < a.length - 1) return; const y = rnd() < .3, h = npcHorse(n, { age: y ? ri(3, 7) : ri(9, 40) }); S.sale.push({ npc: n, h, price: rd(G.value(h) * (n === 'rudi' ? .85 : 1.08) * disc(n) * (.94 + rnd() * .14)), hag: false }); });
    ids.filter(n => n !== 'rudi').slice(0, 5).forEach(n => { const h = npcHorse(n, { sex: 'h', age: ri(12, 50), b: 5, t: .5 }); if (S.npc[n].rel >= 40 && rnd() < .5) h.prem = true; S.stud.push({ npc: n, h, price: rd(G.fee(h) * disc(n), 5) }); });
    ids.filter(n => n !== 'rudi').slice(2, 5).forEach(n => { const h = npcHorse(n, { sex: 's', age: ri(12, 48), b: 4, t: .4 }); S.lease.push({ npc: n, h, price: rd((140 + G.value(h) * .2) * disc(n), 5) }); });
    S.cand = [0, 1, 2, 3].map(() => { const role = pick(Object.keys(D.roles)), skill = cl(1 + Math.floor(rnd() * 2.2 + S.rep / 90), 1, 5); return { id: id(), name: pick(D.people.filter(p => !S.staff.some(q => q.name === p))), role, skill, wage: rd(D.roles[role].wage * (.65 + skill * .3) * (.9 + rnd() * .2), 5), xp: 0 }; }).filter((c, i, a) => a.findIndex(x => x.name === c.name) === i);
    if (!S.staff.length && !S.cand.some(c => c.role === 'pfleger')) S.cand[0].role = 'pfleger', S.cand[0].wage = 105, S.cand[0].skill = 1;
  }
  G.buy = i => { const o = S.sale[i]; if (S.money < o.price) return 'Dafür reichen deine Taler nicht.'; if (G.full()) return 'Alle Boxen sind belegt. Baue den Stall aus oder verkaufe ein Pferd.'; G.pay(o.price, 'Pferdekauf'); S.sale.splice(i, 1); S.horses.push(o.h); npcRel(o.npc, 5); book(o.h); o.h.bred = o.npc; G.log(`${o.h.name} von ${D.npcBy[o.npc].name} gekauft.`); return { h: o.h, neu: discover(o.h) }; };
  // Verhandeln: cut 0.1..0.3; Ergebnis hängt von Beziehung und Charakter ab
  G.haggle = (o, cut) => { const N = D.npcBy[o.npc], r = S.npc[o.npc].rel; const p = .95 + r * .004 - cut * 2.6 - N.hard * .35 + skill('kauf') * .05; o.hag = true; if (rnd() < p) { o.price = rd(o.price * (1 - cut), 5); return { ok: true, t: N.yes }; } npcRel(o.npc, -2 - cut * 10); if (cut > .25 && rnd() < N.hard * .5) return { ok: false, gone: true, t: N.no + ' Das Angebot ist vom Tisch.' }; return { ok: false, t: N.no }; };
  G.chatCost = 1;
  G.chat = n => { const r = S.npc[n], N = D.npcBy[n]; if (r.chat === S.turn) return 'Ihr habt euch diese Saison schon unterhalten.'; if (S.kraft < 1) return 'Du bist zu müde für einen Besuch.'; S.kraft--; r.chat = S.turn; const d = ri(5, 9); npcRel(n, d); const tips = ['Schimmel werden dunkel geboren und jedes Jahr heller.', 'Zwei Füchse bekommen immer nur Füchse.', 'Zweimal Cream ergibt fast weiße Pferde mit rosa Haut.', 'Metallglanz und blaue Augen zeigen sich erst, wenn beide Eltern das Gen weitergeben.', 'Fremdes Blut macht Fohlen vitaler. Enge Verwandtschaft schwächt sie.', 'Silber sieht man nur an Pferden mit schwarzem Pigment.', 'Aus Friese und Andalusier wird ein Warlander.', 'Kreuze Haflinger und Araber für einen Edelbluthaflinger.']; return { d, t: N.chat, tip: pick(tips) }; };

  // --- Zucht
  const parents = (h, lvl = 2, out = new Set()) => { if (!h || lvl < 0) return out; for (const p of [h.sire ?? h.s, h.dam ?? h.d]) if (p) { out.add(p); parents(S.book[p], lvl - 1, out); } return out; };
  G.inbreeding = (a, b) => { const A = parents(a, 1), B = parents(b, 1); if (A.has(b.id) || B.has(a.id)) return 1; const sh = [...A].filter(x => B.has(x)); return sh.some(x => [a.sire, a.dam].includes(x) && [b.sire, b.dam].includes(x)) ? .8 : sh.length ? .35 : 0; };
  G.canBreed = h => { const a = G.age(h); if (h.away) return 'ist gerade verliehen'; if (a < ADULT) return 'ist noch zu jung (ab 2 Jahren)'; if (a > 84) return 'ist zu alt für die Zucht'; if (h.sex === 's' && h.preg) return 'ist bereits tragend'; if (h.sex === 's' && h.rest === S.turn) return 'braucht nach der Geburt Ruhe bis zur nächsten Saison'; return ''; };
  G.breed = (mareId, st) => { // st: {own:id} | {stud:index}
    const m = G.find(mareId), why = G.canBreed(m); if (why) return `${m.name} ${why}.`; let s, o;
    if (st.own) { s = G.find(st.own); const w = G.canBreed(s); if (w) return `${s.name} ${w}.`; if (s.en < 1) return `${s.name} ist erschöpft. Warte bis zur nächsten Saison.`; } else { o = S.stud[st.stud]; s = o.h; if (S.money < o.price) return 'Die Decktaxe kannst du dir gerade nicht leisten.'; }
    if (o) { G.pay(o.price, 'Decktaxe'); npcRel(o.npc, 6); S.count.borrowed++; } else s.en--; if (m.guest) S.count.borrowed++;
    m.preg = { due: S.turn + PREG, sire: snap(s) }; if (m.guest) m.guest.until = S.turn + PREG; if (!S.book[s.id]) book(s); G.log(`${m.name} ist tragend von ${s.name}.`); return { ok: true };
  };
  G.forecast = (m, s) => { const f = Gen.forecast(s, m), inb = G.inbreeding(m, s), st = {}; for (const k of SK) { const a = [Math.min(...s.st[k]) + Math.min(...m.st[k]), Math.max(...s.st[k]) + Math.max(...m.st[k])].map(v => cl(v / 2 + 1 - inb * 14, 5, 99)); st[k] = [Math.round(a[0]), Math.round(a[1])]; } const l = Gen.lineage(s, m); return { ...f, inb, st, breed: l.breed === 'mix' ? G.breedName(l) : G.breedById(l.breed), known: l.breed !== 'mix' }; };
  G.leaseIn = i => { const o = S.lease[i]; if (S.money < o.price) return 'Dafür reichen deine Taler nicht.'; if (G.full()) return 'Für die Leihstute ist keine Box frei.'; G.pay(o.price, 'Leihgebühr'); S.lease.splice(i, 1); o.h.guest = { npc: o.npc, until: S.turn + 2 }; S.horses.push(o.h); book(o.h); npcRel(o.npc, 4); G.log(`${o.h.name} ist als Leihstute eingezogen.`); return { h: o.h }; };
  G.foundCheck = h => { if (h.guest) return 'Das ist ein Leihpferd.'; if (h.breed !== 'mix' && !D.crosses.some(c => c.id === h.breed)) return `${h.name} gehört schon zu einer Rasse.`; if (h.gen < 2) return 'Es braucht mindestens zwei gezüchtete Generationen.'; if (G.age(h) < ADULT) return 'Das Pferd muss ausgewachsen sein.'; if (S.rep < 15) return 'Du brauchst 15 Ansehen, damit der Verband zustimmt.'; if (S.money < 500) return 'Die Eintragung kostet 500 Taler.'; return ''; };
  G.found = (h, name) => { const e = G.foundCheck(h); if (e) return e; G.pay(500, 'Zuchtverband'); const b = { id: 'own' + id(), name, turn: S.turn, by: h.name, comp: h.comp }; S.custom.push(b); h.breed = b.id; book(h); discover(h); S.rep += 10; G.log(`Der Verband erkennt deine Rasse „${name}“ an.`); return { ok: true }; };

  // --- Training und Pflege
  G.trainMul = k => { const b = S.build; let m = 1 + b.platz * .2; if (k === 'tempo' || k === 'ausd') m += b.bahn * .3; if (k === 'spr' || k === 'nerv') m += b.parcours * .3; if (k === 'gang' || k === 'ext') m += b.halle * .25; return m * (S.turn % 4 === 3 && !b.halle ? .65 : 1); };
  G.gain = (h, k, q) => { const g = .15 * (1.05 - h.tr[k]) * (.35 + q * .9) * G.trainMul(k) * (.75 + h.trust / 200); h.tr[k] = cl(h.tr[k] + g); return g; };
  G.trainCheck = h => h.guest ? 'Leihpferde werden nicht trainiert.' : h.away ? `${h.name} ist gerade verliehen.` : G.age(h) < YOUNG ? 'Fohlen dürfen erst ab einem Jahr trainieren.' : h.preg && h.preg.due - S.turn <= 1 ? 'Kurz vor der Geburt braucht sie Ruhe.' : h.en < 1 ? `${h.name} ist müde.` : S.kraft < 1 ? 'Du hast diese Saison keine Kraft mehr.' : '';
  G.train = (h, k, q) => { h.en--; S.kraft--; const a = G.lvl(h, k); G.gain(h, k, q); h.trust = cl(h.trust + 1 + q * 2, 0, 100); return [a, G.lvl(h, k)]; };
  G.groom = h => { if (h.away) return `${h.name} ist gerade verliehen.`; if (S.kraft < 1) return 'Du hast diese Saison keine Kraft mehr.'; if (h.groomed === S.turn) return `${h.name} ist schon blitzblank.`; S.kraft--; h.groomed = S.turn; const d = 6 + S.build.weide * 2; h.trust = cl(h.trust + d, 0, 100); return { d }; };

  // --- Schauen
  G.showCheck = (h, d, t) => { const X = D.disc[d], T = D.tiers[t]; if (h.guest) return 'Leihpferde starten nicht für dich.'; if (h.away) return `${h.name} ist gerade verliehen.`; if (X.young ? G.age(h) >= ADULT || G.age(h) < 1 : G.age(h) < ADULT) return X.young ? 'Nur für Jungpferde unter zwei Jahren.' : `${h.name} ist noch zu jung.`; if (h.preg && h.preg.due - S.turn <= 1) return `${h.name} steht kurz vor der Geburt.`; if ((S.ran || []).includes(d + t)) return 'Diese Prüfung ist für diese Saison gelaufen.'; if (S.rep < T.rep) return `Ab ${T.rep} Ansehen.`; if (h.en < 2) return `${h.name} braucht 2 Energie.`; if (S.kraft < 2) return 'Du brauchst 2 Kraft.'; if (S.money < T.fee) return 'Das Startgeld fehlt.'; return ''; };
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
  const leave = h => { S.horses.splice(S.horses.indexOf(h), 1); book(h); S.book[h.id].gone = 1; };
  G.sellCheck = h => h.guest ? 'Das ist ein Leihpferd.' : h.away ? `${h.name} ist gerade verliehen.` : S.horses.filter(G.own).length <= 1 ? 'Dein letztes Pferd behältst du lieber.' : '';
  G.sell = (h, price, npc) => { const e = G.sellCheck(h); if (e) return e; leave(h); G.pay(-price, 'Pferdeverkauf'); if (npc) npcRel(npc, 4); S.inq = S.inq.filter(q => q.h !== h.id); G.log(`${h.name} für ${price} Taler verkauft.`); return { ok: true }; };
  const fits = (h, c) => (!c.sex || h.sex === c.sex) && (!c.breed || h.breed === c.breed) && (!c.f || Gen.features(h).includes(c.f)) && (!c.stat || G.lvl(h, c.stat) >= c.min) && G.age(h) >= (c.adult ? ADULT : 1);
  G.fits = o => S.horses.filter(h => !h.guest && !h.away && fits(h, o.c));
  G.orderPrice = (o, h) => rd(Math.max(o.price, G.value(h) * 1.25));
  G.deliver = (o, h) => { const p = G.orderPrice(o, h), e = G.sellCheck(h); if (e) return e; leave(h); G.pay(-p, 'Pferdeverkauf'); npcRel(o.npc, 14); S.rep += 5; S.count.orders++; S.orders.splice(S.orders.indexOf(o), 1); G.log(`Wunsch von ${D.npcBy[o.npc].name} erfüllt: ${h.name}.`); return { p }; };
  function mkOrder() { const N = pick(D.npc), c = {}, r = rnd(); let t; const f = pick(['Palomino', 'Schecke', 'Rappe', 'Buckskin', 'Schimmel', 'Volltiger', 'Lichtfuchs', 'Mausfalbe', 'Silberrappe', 'Cremello', 'Locken', 'Stichelhaar', 'Metallglanz']);
    if (r < .45) { c.f = f; t = ['Locken', 'Metallglanz', 'Stichelhaar'].includes(f) ? `ein Pferd mit dem Merkmal ${f}` : `ein Pferd in der Farbe ${f}`; } else if (r < .7) { c.breed = N.breeds[0] === '*' ? pick(D.breeds).id : pick(N.breeds); t = `ein Pferd der Rasse ${D.breed[c.breed].name}`; } else { const s = pick(D.stats); c.stat = s[0]; c.min = Math.round(cl(30 + S.rep * .12 + rnd() * 10, 30, 75)); c.adult = true; t = `ein Pferd mit mindestens ${c.min} ${s[1]}`; }
    if (rnd() < .3) { c.sex = pick(['s', 'h']); t += c.sex === 's' ? ', am liebsten eine Stute' : ', am liebsten einen Hengst'; } return { id: id(), npc: N.id, c, t, price: rd(ri(900, 1500) + S.rep * 6, 50), until: S.turn + ri(6, 10) }; }
  function inquiries() {
    S.inq = []; const own = S.horses.filter(h => !h.guest && !h.away && G.age(h) >= ADULT), bonus = S.build.station * .15 + skill('kauf') * .05;
    for (const h of own) { const v = G.value(h), a = G.age(h); if (a > 84) continue; const N = () => pick(D.npc.filter(n => n.id !== 'rudi')).id, k = cl(v / 5000, 0, .3);
      if (h.sex === 'h' && rnd() < (h.offer ? .6 : .12) + k + bonus) S.inq.push({ id: id(), k: 'stud', npc: N(), h: h.id, price: rd(G.fee(h) * (.85 + rnd() * .4), 5) });
      else if (h.sex === 's' && !h.preg && rnd() < (h.offer ? .55 : .08) + k + bonus) S.inq.push({ id: id(), k: 'lease', npc: N(), h: h.id, price: rd((150 + v * .22) * (.85 + rnd() * .4), 5) }); }
    for (const h of S.horses.filter(h => !h.guest && !h.away && G.age(h) > 0)) if (rnd() < (h.forSale ? .7 : .06)) S.inq.push({ id: id(), k: 'buy', npc: pick(D.npc).id, h: h.id, price: rd(G.value(h) * (h.forSale ? .92 + rnd() * .3 : 1.05 + rnd() * .35) * (1 + skill('kauf') * .03)) });
  }
  G.answer = (q, yes) => { S.inq.splice(S.inq.indexOf(q), 1); const h = G.find(q.h); if (!yes) return { t: 'Vielleicht ein andermal.' }; if (!h) return 'Das Pferd ist nicht mehr da.'; if (h.away) return `${h.name} ist gerade verliehen.`;
    if (q.k === 'buy') { const r = G.sell(h, q.price, q.npc); return typeof r === 'string' ? r : { t: `${h.name} zieht um. Du bekommst ${q.price} Taler.` }; }
    if (q.k === 'stud') { if (h.en < 1) return `${h.name} ist zu müde. Nächste Saison wieder.`; h.en--; G.pay(-q.price, 'Leiheinnahmen'); npcRel(q.npc, 6); S.count.lent++; S.rep += 1; G.log(`${h.name} deckt für ${D.npcBy[q.npc].name}.`); return { t: `Du bekommst ${q.price} Taler Decktaxe.` }; }
    if (h.preg) return `${h.name} ist tragend.`; h.away = { npc: q.npc, until: S.turn + PREG }; G.pay(-q.price, 'Leiheinnahmen'); npcRel(q.npc, 8); S.count.lent++; S.rep += 1; G.log(`${h.name} ist an ${D.npcBy[q.npc].name} verliehen.`); return { t: `Du bekommst ${q.price} Taler. ${h.name} kommt in ${PREG} Saisons zurück.`, away: true }; };
  G.askMore = q => { q.hag = true; const N = D.npcBy[q.npc]; if (rnd() < .7 + S.npc[q.npc].rel * .003 - N.hard * .5) { q.price = rd(q.price * 1.18, 5); return { ok: true, t: N.yes }; } npcRel(q.npc, -2); return { ok: false, t: N.no }; };

  // --- Personal und Ausbau
  G.hire = i => { const c = S.cand[i]; if (S.staff.length >= 6) return 'Mehr als sechs Leute passen nicht an den Frühstückstisch.'; S.cand.splice(i, 1); S.staff.push(c); G.log(`${c.name} fängt als ${D.roles[c.role].name} an.`); return { ok: true }; };
  G.fire = i => { const c = S.staff.splice(i, 1)[0]; G.log(`${c.name} verlässt den Hof.`); };
  G.upgrade = k => { const B = D.build[k], l = S.build[k], c = B.cost[l]; if (c === undefined) return 'Schon voll ausgebaut.'; if (S.money < c) return 'Dafür reichen deine Taler nicht.'; G.pay(c, 'Ausbau'); S.build[k]++; G.log(`${B.name} ausgebaut.`); return { ok: true }; };

  G.buyDeco = k => { const B = D.deco[k]; if (S.deco.includes(k)) return 'Steht schon auf dem Hof.'; if (S.money < B.cost) return 'Dafür reichen deine Taler nicht.'; G.pay(B.cost, 'Ausbau'); S.deco.push(k); S.rep += B.rep; G.log(`${B.name} verschönert den Hof.`); return { ok: true }; };

  // --- Saisonwechsel: liefert Ereignisse für die Anzeige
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
      if (h.preg && h.preg.due <= S.turn) { const s = h.preg.sire, inb = G.inbreeding(h, s), f = Gen.cross(s, h, skill('zucht') * .2, inb); const k = mk(f, { age: 0, t: S.build.fohlen * .1, trust: 30 + S.build.fohlen * 12 }); k.sire = s.id; k.dam = h.id; k.name = ''; k.inb = inb; S.horses.push(k); book(k); S.count.foals++; h.preg = null; h.rest = S.turn; births.push(k); const neu = discover(k); ev.push({ k: 'foal', id: k.id, neu, dam: h.name, sire: s.name }); S.rep += 1; }
      if (h.guest && h.guest.until <= S.turn && !h.preg) { leave(h); say(`${h.name} kehrt zu ${D.npcBy[h.guest.npc].name} zurück.`); }
      if (h.away && h.away.until <= S.turn) { say(`${h.name} ist von ${D.npcBy[h.away.npc].name} zurück. Dort steht jetzt ein Fohlen von ihr auf der Weide.`, 'good'); h.away = null; }
      if (S.horses.includes(h) && !h.guest && G.age(h) >= OLD && S.horses.length > 1) { leave(h); S.retired = S.retired.slice(-59); S.retired.push({ n: h.name, b: G.breedName(h), w: h.wins.length }); say(`${h.name} geht mit 25 Jahren in den wohlverdienten Ruhestand auf die Sommerweide.`); }
      if (G.age(h) === ADULT && !h.guest) say(`${h.name} ist jetzt ausgewachsen.`);
    }
    if (rnd() < .35) S.feed = cl(S.feed + gauss(.14), .75, 1.4); if (S.turn % 4 === 3) { if (S.feed > 1.12) say('Heu ist knapp, Futter kostet diesen Winter mehr.', 'bad'); else if (S.feed < .9) say('Gute Ernte: Futter ist günstig.', 'good'); }
    if (S.trend && --S.trend.n <= 0) S.trend = null; if (!S.trend && rnd() < .5) { const r = rnd(); S.trend = r < .5 ? { k: 'f', v: pick(['Palomino', 'Schecke', 'Schimmel', 'Volltiger', 'Rappe', 'Buckskin', 'Mausfalbe', 'Locken', 'Stichelhaar']) } : r < .8 ? { k: 'b', v: pick(D.breeds).id } : { k: 's', v: pick(SK) }; S.trend.n = ri(3, 5); say(`Auf dem Markt gerade gefragt: ${G.trendText()}.`, 'good'); }
    S.orders = S.orders.filter(o => o.until > S.turn); if (S.orders.length < 3 && rnd() < .55) { const o = mkOrder(); S.orders.push(o); say(`${D.npcBy[o.npc].name} sucht ${o.t}.`); }
    market(); inquiries(); if (S.inq.length) ev.push({ t: S.inq.length === 1 ? 'Es gibt eine neue Anfrage zu einem deiner Pferde.' : `Es gibt ${S.inq.length} neue Anfragen zu deinen Pferden.`, k: 'inq' });
    S.kraft = G.maxKraft(); S.ran = []; G.prune(); return ev;
  };
  // Zuchtbuch klein halten: nur Ahnen (3 Generationen) und direkte Nachkommen lebender Pferde
  G.prune = () => { const keep = new Set(), up = (i, n) => { if (!i || !S.book[i] || n < 0) return; keep.add(+i); up(S.book[i].s, n - 1); up(S.book[i].d, n - 1); }; for (const h of S.horses) { up(h.id, 3); if (h.preg) up(h.preg.sire.id, 2); } for (const i in S.book) if (S.horses.some(h => h.id === S.book[i].s || h.id === S.book[i].d)) keep.add(+i); for (const i in S.book) if (!keep.has(+i)) delete S.book[i]; };
  G.checkGoals = () => { const r = []; for (const [k, t, m, f] of D.goals) if (!S.goals.includes(k) && f(S)) { S.goals.push(k); G.pay(-m, 'Ziele'); r.push({ t, m }); } return r; };
  G.setName = (h, n) => { h.name = n; book(h); };
  return G;
})();
if (typeof module !== 'undefined') module.exports = Game;
