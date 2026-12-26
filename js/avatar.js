/* Eigene Figur: Aussehen der Person, die im Spiel reitet, fährt, führt und über den Hof läuft. Gebaut wird sie in figur3d.js.
   Gespeichert in S.av; fehlt es, bleibt alles beim bisherigen Aussehen. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./weihnachten.js');
(G => {
  const STOFF = { '#c8324f': 'Rot', '#d9693f': 'Orange', '#e0b040': 'Gelb', '#5b8a4a': 'Grün', '#2f5d56': 'Tannengrün', '#4f8a7f': 'Petrol', '#3f7fae': 'Blau', '#2c3f63': 'Dunkelblau', '#8d5aa0': 'Lila', '#d98aa8': 'Rosa', '#f3efe6': 'Creme', '#8b6a4a': 'Braun', '#6d7078': 'Grau', '#2b2830': 'Schwarz' };
  // Farben: Feld in S.av, Beschriftung, Auswahl
  D.avFarben = {
    haut: { n: 'Haut', L: { '#f9dfcd': 'sehr hell', '#f0c3a2': 'hell', '#e2ab85': 'mittel', '#cc9267': 'gebräunt', '#b0764c': 'hellbraun', '#8a5a3f': 'braun', '#5c3a2b': 'dunkelbraun' } },
    haar: { n: 'Haarfarbe', L: { '#e6cc92': 'Hellblond', '#c99a55': 'Blond', '#8f6240': 'Hellbraun', '#6b4a3a': 'Braun', '#40291f': 'Dunkelbraun', '#211b20': 'Schwarz', '#b2502c': 'Rot', '#a3a09c': 'Grau', '#efece6': 'Weiß', '#c9649a': 'Pink', '#4a86c0': 'Blau' } },
    auge: { n: 'Augenfarbe', L: { '#5a3a24': 'Braun', '#33211a': 'Dunkelbraun', '#9a7433': 'Bernstein', '#4f8a4a': 'Grün', '#3f86c4': 'Blau', '#7fb4d6': 'Hellblau', '#7d8890': 'Grau' } },
    ober: { n: 'Oberteil', L: STOFF }, hose: { n: 'Hose', L: STOFF }, stiefel: { n: 'Stiefel', L: STOFF }, akz: { n: 'Mütze, Tuch und Weste', L: STOFF }
  };
  D.avFris = { kurz: 'Kurz', scheitel: 'Seitenscheitel', stoppel: 'Sehr kurz', glatze: 'Glatze', locken: 'Locken', bob: 'Kinnlang', offen: 'Lang und glatt', wellen: 'Lang und wellig', schwanz: 'Pferdeschwanz', zopf: 'Flechtzopf', zoepfe: 'Zwei Zöpfe', dutt: 'Dutt' };
  // Gesicht: Was es gibt, steht auch in figur3d.js
  D.avForm = { oval: 'Oval', rund: 'Rund', kantig: 'Kantig', herz: 'Herzförmig', schmal: 'Schmal' };
  D.avNase = { gerade: 'Gerade', klein: 'Klein', stups: 'Stupsnase', breit: 'Breit', lang: 'Lang', markant: 'Markant' };
  D.avMund = { normal: 'Normal', voll: 'Volle Lippen', schmal: 'Schmal', breit: 'Breites Lächeln', ernst: 'Ernst' };
  D.avAform = { rund: 'Rund', gross: 'Groß', mandel: 'Mandelförmig', schmal: 'Schmal', sanft: 'Sanft' };
  D.avBraue = { fein: 'Fein', normal: 'Normal', kraeftig: 'Kräftig' };
  D.avKopf = { '': 'Nichts', cap: 'Schirmmütze', strick: 'Strickmütze', stroh: 'Strohhut' };
  D.avBrille = { '': 'Keine', brille: 'Brille', sonne: 'Sonnenbrille' };
  D.avExtra = { tuch: 'Halstuch', weste: 'Weste', ohrring: 'Ohrringe', spross: 'Sommersprossen', bart: 'Bart' };
  const WAHL = { fris: D.avFris, form: D.avForm, nase: D.avNase, mund: D.avMund, aform: D.avAform, braue: D.avBraue }, NORMAL = { form: 'oval', nase: 'gerade', mund: 'normal', aform: 'rund', braue: 'normal' };
  const HEX = /^#[0-9a-f]{6}$/i, START = [{ w: 0, haut: '#f0c3a2', haar: '#6b4a3a', auge: '#5a3a24', ober: '#3f7fae', hose: '#6d7078', stiefel: '#2b2830', akz: '#2c3f63', fris: 'kurz' }, { w: 1, haut: '#f0c3a2', haar: '#6b4a3a', auge: '#5a3a24', ober: '#4f8a7f', hose: '#f3efe6', stiefel: '#2b2830', akz: '#c8324f', fris: 'schwanz' }];
  const hat = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  // Nur bekannte Felder und echte Farbwerte, auch bei fremden Spielständen
  const rein = a => { const o = { ...START[a.w ? 1 : 0], ...NORMAL }; for (const k in D.avFarben) if (HEX.test(a[k])) o[k] = a[k].toLowerCase(); for (const k in WAHL) if (hat(WAHL[k], a[k])) o[k] = a[k]; o.kopf = hat(D.avKopf, a.kopf) ? a.kopf : ''; o.brille = hat(D.avBrille, a.brille) ? a.brille : ''; for (const k in D.avExtra) o[k] = a[k] ? 1 : 0; if (o.w) o.bart = 0; return o; };
  G.avatar = () => G.s.av ? rein(G.s.av) : null;
  G.avStart = w => rein({ w });
  // Eine Eigenschaft ändern. Beim ersten Wechsel zwischen weiblich und männlich kommt die passende Frisur mit
  G.avSetz = (k, v) => { const a = G.avatar() || G.avStart(1), o = { ...a, [k]: v }; if (k === 'w' && a.w !== v && a.fris === START[a.w].fris) o.fris = START[v ? 1 : 0].fris; return G.s.av = rein(o); };
  G.avZufall = () => { const p = L => L[Math.floor(Math.random() * L.length)], o = { w: G.avatar()?.w ?? 1 }; for (const k in D.avFarben) o[k] = p(Object.keys(D.avFarben[k].L)); for (const k in WAHL) o[k] = p(Object.keys(WAHL[k])); o.kopf = p(['', '', ...Object.keys(D.avKopf)]); o.brille = p(['', '', ...Object.keys(D.avBrille)]); for (const k in D.avExtra) o[k] = Math.random() < .25 ? 1 : 0; return G.s.av = rein(o); };
  // Für die Grafik: dieselben Namen, die auch die anderen Leute benutzen
  G.ichFigur = () => { const a = G.avatar(); return a && { w: a.w, skin: a.haut, hair: a.haar, auge: a.auge, top: a.ober, pants: a.hose, boots: a.stiefel, akz: a.akz, fris: a.fris, kopf: a.kopf, brille: a.brille, tuch: a.tuch, weste: a.weste, bart: a.bart, ohrring: a.ohrring, spross: a.spross, form: a.form, nase: a.nase, mund: a.mund, aform: a.aform, braue: a.braue }; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
