/* Online-Konto: Anmeldung und Abgleich der Spielstände mit dem eigenen Server (server/api/index.php). Gespielt und gespeichert wird immer zuerst auf dem Gerät,
   das Konto kommt danach. Ohne Netz geht alles weiter und wird später nachgeholt.
   Je Hof merkt sich das Gerät, welche Fassung aus dem Konto es zuletzt kannte (f) und welcher eigene Stand dazu gehörte (t). Daraus folgt beim Abgleich:
   nur hier weitergespielt = hinschicken, nur dort = übernehmen, beides = nachfragen. Verloren geht dabei nie etwas, der andere Stand bleibt als Kopie. Ohne Grafik. */
const Online = (() => {
  const K = 'pferdezucht1', SERVER = globalThis.PFERDE_SERVER || 'api/index.php'; // Adresse des Servers, von der Seite aus gesehen. In der App steht sie in js/ziel.js
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, merke = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { } };
  let ich = null, sync = null, kette = Promise.resolve(), uhr = 0, erst = 0, holS = null, melde = () => { }, stand = 'aus', zuletzt = 0, namen = {}, nt = 0;
  // Aufgaben laufen immer nacheinander, sonst überholen sich zwei Schreibvorgänge
  const reihe = f => { const p = kette.then(() => { frisch(); return f(); }); kette = p.catch(() => { }); return p; }, lage = s => { if (s === 'gut') zuletzt = Date.now(); if (stand !== s) { stand = s; melde(s); } };
  async function ruf(tat, d = {}, frei) {
    let r, j; const ab = typeof AbortController === 'function' ? new AbortController() : null, w = setTimeout(() => ab?.abort(), 20000);
    try { r = await fetch(O.server, { method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', credentials: 'omit', signal: ab?.signal, body: JSON.stringify({ tat, ...(frei ? {} : { schluessel: ich?.schluessel || '' }), ...d }) }); j = await r.json(); }
    catch { throw Object.assign(new Error('Gerade keine Verbindung.'), { fehler: 'netz' }); } finally { clearTimeout(w); }
    if (j?.ok) return j; if (j?.fehler === 'abgemeldet' && !frei) { ich = null; merke(K + '-konto', null); Plaetze.setFern(null); lage('abgemeldet'); }
    throw Object.assign(new Error(j?.text || 'Das hat nicht geklappt.'), { fehler: j?.fehler || 'server', dort: j?.dort });
  }
  const zus = (S, ruht) => typeof Welt === 'undefined' ? {} : Welt.zusatz(S, ruht), fertig = (S, x) => { if (typeof Welt !== 'undefined') Welt.erledigt(S, x); }; // Online-Hof: Quittungen, Fohlen, Leihpferde (welt.js)
  const setz = (i, f, t) => { sync.v[i] = { f, t }; merke(K + '-sync', sync); }, vergiss = i => { delete sync.v[i]; merke(K + '-sync', sync); };
  const kopf = i => { const e = Plaetze.eintrag(i); return e && { ...e }; };
  const packt = async d => /^PFERDE/.test(d) ? d : Packen.packe(JSON.parse(d), 1);
  const frisch = () => { const s = lies(K + '-sync'); if (s?.v && s.konto === ich?.konto) sync = s; }; // ein zweites Fenster kann inzwischen gespeichert haben
  // Einen Hof ins Konto schreiben. Aufbauend auf der Fassung, die dieses Gerät kennt; war ein anderes schneller, kommt der Fehler „ueberholt“
  async function hoch(i, l, basis, x) { if (!l) return; x ||= zus(/^PFERDE/.test(l.d) ? await Packen.lies(l.d) : JSON.parse(l.d), 1); const d = await packt(l.d), r = await ruf('schreiben', { ...x, platz: i, basis: basis ?? sync.v[i]?.f ?? 0, t: l.t, kopf: { ...kopf(i), t: l.t }, daten: d }); namen[i] = kopf(i)?.n; setz(i, r.fassung, l.t); }
  async function runter(i) { const r = await ruf('lesen', { platz: i }); return { ...r, o: await Packen.lies(r.daten) }; }
  /* Alles vergleichen. S ist das laufende Spiel, frag(dort, hier) entscheidet bei zwei verschiedenen Ständen des laufenden Hofs und antwortet 'dort' oder 'hier'.
     Rückgabe: { laden: Stand, i } wenn das laufende Spiel durch den Stand aus dem Konto ersetzt werden soll */
  async function vergleich(S, frag) {
    if (S?.savedAt) Plaetze.auffrischen(S); const r = await ruf('liste'); frisch(); if (sync?.konto !== r.konto) { sync = { konto: r.konto, v: {} }; merke(K + '-sync', sync); } const akt = S?.savedAt ? S.pl : null, da = new Set(), hin = []; let laden = null;
    const beide = async (p, l) => { // hier und dort wurde weitergespielt
      const i = p.platz, n = kopf(i)?.n || 'Spiel'; if (i !== akt) { const o = await Packen.lies(l.d), neu = o && await Plaetze.dazu(o, `${n.slice(0, 13)} (dieses Gerät)`); if (neu) { hin.push(neu); Plaetze.nurDort(i); vergiss(i); Plaetze.fremd({ ...p.kopf, i }); } return; }
      const w = await frag(Plaetze.sauber({ ...p.kopf, i }), { ...kopf(i), t: l.t }), x = await runter(i); if (w === 'dort') { const neu = await Plaetze.dazu(JSON.parse(JSON.stringify(S)), `${n.slice(0, 13)} (dieses Gerät)`); if (neu) hin.push(neu); setz(i, x.fassung, x.t); Plaetze.fremd({ ...x.kopf, i }); laden = { i, o: x.o }; }
      else { const neu = x.o && await Plaetze.dazu({ ...x.o, savedAt: x.t }, `${n.slice(0, 13)} (anderes Gerät)`); if (neu) hin.push(neu); await hoch(i, Plaetze.lokal(i), x.fassung); } };
    for (const p of r.plaetze) { const i = p.platz, B = sync.v[i], l = Plaetze.lokal(i), hier = !!l && (!B || l.t > B.t) && !(B?.u && B.u === p.t), dort = !B || p.fassung !== B.f; da.add(i);
      if (p.weg) { if (!Plaetze.eintrag(i)) continue; if (hier || i === akt) { if (l) await hoch(i, l, p.fassung); } else Plaetze.streich(i); vergissWennWeg(i); continue; }
      if (Plaetze.geloescht(i) && !Plaetze.eintrag(i)) { if (B && !dort) { await ruf('loeschen', { platz: i, basis: p.fassung }); vergiss(i); continue; } } // hier gelöscht, ohne dass es das Konto erfuhr
      Plaetze.fremd({ ...p.kopf, i }, hier); namen[i] = p.kopf?.n; if (!l) { if (B) vergiss(i); continue; }
      if (hier && dort) { if (l.t === p.t) setz(i, p.fassung, p.t); else await beide(p, l); } else if (hier) await hoch(i, l); else if (dort) { if (i === akt) { const x = await runter(i); setz(i, x.fassung, x.t); laden = { i, o: x.o }; } else { Plaetze.nurDort(i); vergiss(i); } } }
    for (const e of Plaetze.alle()) if (!da.has(e.i) && !hin.includes(e.i)) hin.push(e.i); for (const i of hin) await hoch(i, Plaetze.lokal(i), 0); Plaetze.ablage(); lage('gut'); return laden;
  }
  const vergissWennWeg = i => { if (!Plaetze.eintrag(i)) vergiss(i); };
  // Was plaetze.js vom Speicher außerhalb des Geräts erwartet
  const fern = {
    lies: async i => { if (!ich) return null; try { return await reihe(async () => { const r = await ruf('lesen', { platz: i }); setz(i, r.fassung, r.t); return r.daten; }); } catch { return null; } },
    schreib: async (i, d) => { if (!ich) return false; try { await reihe(() => hoch(i, { t: Plaetze.eintrag(i)?.t || Date.now(), d })); return true; } catch (e) { if (e.fehler === 'ueberholt') lage('ueberholt'); return false; } },
    weg: i => { if (!ich) return; reihe(async () => { const b = sync.v[i]?.f; if (b) await ruf('loeschen', { platz: i, basis: b }); vergiss(i); }).catch(() => { }); },
    // Neue Namen gehen kurz danach hinterher
    index: () => { if (!ich) return; clearTimeout(nt); nt = setTimeout(() => { for (const e of Plaetze.alle()) if (namen[e.i] !== undefined && namen[e.i] !== e.n) { namen[e.i] = e.n; reihe(() => ruf('titel', { platz: e.i, kopf: e })).catch(() => { delete namen[e.i]; }); } }, 800); }
  };
  const drin = r => { ich = { konto: r.konto, name: r.name, schluessel: r.schluessel }; merke(K + '-konto', ich); sync = lies(K + '-sync'); if (!sync || typeof sync.v !== 'object' || !sync.v || sync.konto !== r.konto) { sync = { konto: r.konto, v: {} }; merke(K + '-sync', sync); } namen = {}; Plaetze.setFern(fern); lage('neu'); return r; };
  const O = {
    server: SERVER, get an() { return !!ich; }, get name() { return ich?.name || ''; }, get stand() { return stand; }, get zuletzt() { return zuletzt; }, set melde(f) { melde = f; },
    // Im Artefakt sind fremde Server gesperrt, und eine Datei vom Rechner hat keinen
    moeglich: () => typeof location === 'undefined' || !window.claude && location.protocol.startsWith('http'),
    start() { if (!O.moeglich()) return false; const k = lies(K + '-konto'); if (!k?.schluessel) return false; drin(k); return true; },
    hallo: () => ruf('hallo', {}, 1),
    // War auf diesem Gerät zuletzt ein anderes Konto angemeldet, dessen Höfe noch hier liegen?
    fremdesKonto: konto => { const s = lies(K + '-sync'); return !!s && s.konto !== konto && Plaetze.alle().some(e => s.v?.[e.i]); },
    neu: (name, passwort, einladung) => ruf('konto', { name, passwort, einladung: einladung || '' }, 1), anmelden: (name, passwort) => ruf('anmelden', { name, passwort }, 1), notfall: (name, code, neu) => ruf('notfall', { name, code, neu }, 1), drin,
    wegwerfen: schluessel => ruf('abmelden', { schluessel }, 1).catch(() => { }),
    async abmelden(leer) { const s = ich?.schluessel; clearTimeout(uhr); uhr = 0; await kette.catch(() => { }); ich = null; merke(K + '-konto', null); Plaetze.setFern(null); lage('aus'); if (leer) { const v = sync?.v || {}; for (const e of Plaetze.alle()) if (v[e.i] || !Plaetze.lokal(e.i)) Plaetze.streich(e.i); sync = null; merke(K + '-sync', null); Plaetze.ablage(); } if (s) await O.wegwerfen(s); },
    passwort: (alt, neu) => ruf('passwort', { passwort: alt, neu }), neuercode: passwort => ruf('neuercode', { passwort }),
    async kontoweg(passwort) { await reihe(() => ruf('kontoweg', { passwort })); ich = null; sync = null; merke(K + '-konto', null); merke(K + '-sync', null); Plaetze.setFern(null); lage('aus'); },
    abgleich: (S, frag) => reihe(() => ich ? vergleich(S, frag) : null).catch(e => { if (ich) lage(e.fehler === 'netz' ? 'netz' : 'fehler'); throw e; }),
    /* Nach jedem Speichern: gebündelt ins Konto, acht Sekunden nach der letzten Änderung, spätestens nach einer Minute */
    spaeter(f) { if (!ich) return; holS = f; erst ||= Date.now(); clearTimeout(uhr); uhr = setTimeout(() => O.jetzt(), Math.max(0, Math.min(8000, erst + 60000 - Date.now()))); if (stand === 'gut') lage('offen'); },
    offen: () => !!erst,
    // Etwas beim Server erfragen, ohne den Hof zu ändern
    frage: (tat, d) => ruf(tat, d), get platz() { return sync?.hof || ''; },
    /* Aufgabe und Spielstand in einem Schritt. Bricht die Verbindung mittendrin ab, wird nachgesehen, ob es noch geklappt hat. Bleibt es unklar, gilt beim nächsten Abgleich der Stand vom Server */
    mitStand: (S, tat, d) => reihe(async () => {
      if (!ich) throw Object.assign(new Error('Bitte melde dich zuerst an.'), { fehler: 'abgemeldet' }); const i = S.pl, x = zus(S), t = S.savedAt, basis = sync.v[i]?.f ?? 0; Plaetze.auffrischen(S); if (!kopf(i)) throw Object.assign(new Error('Dieser Hof ist noch nicht gespeichert.'), { fehler: 'anfrage' }); const stand = { ...x, platz: i, basis, t, kopf: { ...kopf(i), t }, daten: await packt(JSON.stringify(S)) }; let r;
      try { r = await ruf(tat, { ...d, stand }); } catch (e) { if (e.fehler === 'ueberholt') lage('ueberholt'); if (e.fehler !== 'netz') throw e; for (const w of [600, 2500, 6000]) { await new Promise(r => setTimeout(r, w)); try { const p = (await ruf('liste')).plaetze.find(p => p.platz === i); if (p?.t === t && p.fassung === basis + 1) { r = { fassung: p.fassung }; break; } throw Object.assign(e, { sicher: 1 }); } catch (y) { if (e.sicher) throw e; } } if (!r) { sync.v[i] = { ...(sync.v[i] || { f: 0, t: 0 }), u: t }; merke(K + '-sync', sync); throw e; } }
      setz(i, r.fassung, t); namen[i] = kopf(i)?.n; fertig(S, x); Plaetze.sichern(S); clearTimeout(uhr); erst = 0; lage('gut'); return r;
    }),
    // Rückgabe 'ueberholt', wenn inzwischen ein anderes Gerät gespeichert hat; dann muss ein Abgleich nachfragen
    async jetzt() { clearTimeout(uhr); if (!ich || !holS) return ''; const S = holS(); if (!S?.savedAt) return ''; erst = 0; const i = S.pl; try { await reihe(async () => { const x = zus(S), l = { t: S.savedAt, d: JSON.stringify(S) }; if (sync.v[i]?.t !== l.t) { Plaetze.auffrischen(S); await hoch(i, l, undefined, x); fertig(S, x); } }); lage('gut'); return 'gut'; } catch (e) { erst ||= Date.now(); if (e.fehler === 'ueberholt') { lage('ueberholt'); return 'ueberholt'; } if (ich) { lage(e.fehler === 'netz' ? 'netz' : 'fehler'); clearTimeout(uhr); uhr = setTimeout(() => O.jetzt(), 45000); } return e.fehler; } }
  };
  return O;
})();
if (typeof module !== 'undefined') module.exports = Online;
