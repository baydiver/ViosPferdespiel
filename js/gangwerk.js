/* Gangbild je Rasse. Wie hoch, weit und federnd ein Pferd geht, liegt an seiner Rasse; Kreuzungen liegen nach Blutanteilen dazwischen.
   Nur für die Bewegung im Bild, kein Einfluss auf Werte oder Turniere. Grundlage sind Zuchtprogramme und Rassestandards. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Gen === 'undefined') { globalThis.D = globalThis.D || require('./data.js'); globalThis.Gen = require('./genetics.js'); }
(() => {
  /* Acht Werte, 0 ist ein durchschnittliches Reitpferd: Knieaktion, Sprunggelenksaktion, Schwebephase, Raumgriff (minus = kurz und schnell),
     Aufrichtung (minus = Hals tief getragen), Schweif im Gang gehoben, Termino (Vorderbeine schwingen nach außen), Takt im Extragang (plus = zum Trab hin, minus = zum Pass hin) */
  const T = D.gangwerk = {
    // Barockpferde: erhaben, rund, versammelt
    pre: [.80, .50, .35, -.05, .85], lusitano: [.65, .50, .30, .05, .80], lipizzaner: [.90, .55, .35, 0, .90], kladruber: [1, .55, .35, 0, .80], friese: [1.1, .75, .65, .10, .90], berber: [.20, .15, 0, .10, .40, .05], sorraia: [.35, .20, .10, 0, .50], camargue: [.10, .05, -.10, -.10, .15], merens: [.35, .30, .15, 0, .30],
    // Wagen- und Schaupferde: hohe Aktion
    hackney: [2, 1.35, .90, -.10, .95, .50], cleveland: [.20, .15, .20, .40, .20], orlow: [.70, .60, .45, .55, .50, .30], saddlebred: [1.35, .90, .45, .05, 1, .60], morgan: [.85, .60, .40, 0, .75, .45], marwari: [.40, .20, .10, 0, .60, .20],
    // Vollblüter und Araber: flach und weit, Araber schwebend mit hohem Schweif
    vollblut: [-.70, -.40, -.15, .80, -.18], achal: [-.45, -.25, .10, .60, .15], araber: [0, .10, .65, .25, .30, 1], shagya: [.05, .15, .55, .35, .25, .70], gidran: [-.10, .05, .30, .45, 0, .35], don: [-.30, -.10, 0, .35, -.10],
    // Warmblüter: schwungvoll und raumgreifend
    hannover: [.10, .30, .65, .60, .15], trakehner: [0, .20, .75, .65, .15], holsteiner: [.35, .45, .55, .50, .25], oldenburg: [.25, .35, .70, .55, .25], sellef: [0, .20, .45, .60, .05], reitpony: [.10, .20, .55, .30, .15], knab: [.20, .20, .30, .20, .20],
    // Westernpferde: flach, ruhig, tiefer Hals
    quarter: [-.65, -.35, -.50, -.20, -.60], paint: [-.60, -.35, -.50, -.15, -.55], appaloosa: [-.45, -.25, -.35, 0, -.35], mustang: [-.10, 0, -.15, 0, -.10], criollo: [-.10, 0, -.20, -.05, 0], curly: [.20, .10, .10, 0, .10],
    // Kaltblüter: viel Kraft, wenig Schwebe; Shire und Clydesdale heben Knie und Sprunggelenke deutlich
    shire: [.75, .85, -.25, .35, .25], clyde: [1.05, 1.15, -.10, .40, .35], percheron: [.50, .45, -.05, .25, .30], belgier: [.25, .25, -.40, 0, .05], ardenner: [.25, .20, -.35, -.05, 0], suffolk: [.20, .25, -.30, -.05, .10], noriker: [.30, .30, -.25, .10, .10], sueddt: [.30, .30, -.20, .15, .10], schwarzwald: [.45, .35, 0, .10, .25],
    comtois: [.35, .30, -.10, 0, .15], boulonnais: [.40, .30, .05, .30, .30, .15], schleswig: [.20, .20, -.30, 0, 0], cream: [.20, .20, -.25, .10, .10], freiberger: [.25, .25, .15, .10, .15], tinker: [.85, .60, .10, -.05, .45],
    // Ponys: kurz und flink, die Cobs mit kräftiger Aktion, Moorponys flach
    haflinger: [.30, .30, .30, .10, .20], shetty: [.35, .20, -.05, -.60, .10], falabella: [.15, .10, -.05, -.60, .10], fjord: [.30, .20, .05, -.15, .20], connemara: [-.15, 0, .20, .25, 0], welshcob: [1.1, .90, .55, .35, .60, .20], welsha: [.50, .45, .40, 0, .35, .40], exmoor: [-.25, -.10, -.10, .05, -.10], dartmoor: [-.30, .10, .05, .05, 0], newforest: [-.20, 0, .10, .20, -.05],
    highland: [-.05, .10, -.05, .10, .10], fell: [.65, .60, .30, .20, .35], konik: [.05, 0, -.15, -.20, 0], duelmen: [0, 0, -.05, -.15, 0], huzule: [.25, .20, -.10, -.25, .05], gotland: [.10, .10, .10, -.05, .10],
    // Gangpferde
    islaender: [.50, .20, 0, .05, .40], rocky: [.35, .20, -.10, .10, .35], paso: [.65, .40, 0, -.75, .80], peruano: [.85, .20, 0, .15, .60, 0, 1, -.35], tennessee: [.95, .25, -.10, .55, .70, .20, 0, -.15], foxtrotter: [.15, .35, 0, .20, .20, .10, 0, .85]
  };
  const N = 8, r2 = v => Math.round(v * 100) / 100;
  Gen.gangwerk = h => { const o = Array(N).fill(0); let s = 0; for (const b in h.comp) { const g = T[b], w = h.comp[b]; s += w; if (g) for (let i = 0; i < N; i++) o[i] += (g[i] || 0) * w; } return o.map(v => r2(v / (s || 1))); };
  // Fohlen zeigen das Gangbild ihrer Rasse schon, aber gedämpft
  const look = Gen.look; Gen.look = (h, age = 20) => { const l = look(h, age), k = 1 - .4 * (l.shape.foal || 0); l.gw = Gen.gangwerk(h).map((v, i) => i > 6 ? v : r2(v * k)); return l; };
  // Kurze Beschreibung fürs Zuchtbuch
  Gen.gangText = b => { const [a, h, s, r, v, q, t] = T[b] || [0, 0, 0, 0, 0], L = []; L.push(a > 1.5 ? 'spektakuläre Knieaktion' : a > .8 ? 'hohe Knieaktion' : a > .4 ? 'deutliche Knieaktion' : a < -.4 ? 'flache Bewegung' : a < -.12 ? 'wenig Knieaktion' : ''); if (t) L.push('Vorderbeine schwingen nach außen'); L.push(s > .5 ? 'viel Schwebe im Trab' : s < -.3 ? 'kaum Schwebephase' : '', r > .45 ? 'großer Raumgriff' : r < -.4 ? 'kurze, schnelle Tritte' : '', v > .7 ? 'stolze Aufrichtung' : v < -.4 ? 'tief getragener Hals' : '', q > .55 ? 'hoch getragener Schweif' : ''); return L.filter(Boolean).slice(0, 3).join(', '); };
})();
if (typeof module !== 'undefined') module.exports = Gen;
