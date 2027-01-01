/* Körperbau je Rasse, nach Rassestandards und Fotos stehender Pferde: Was zwei Pferde gleicher Größe und Masse unterscheidet.
   Alle Werte von -1 bis 1, 0 ist der Durchschnitt; nur Röhrbein und Huf sind Prozent des Stockmaßes. Mischlinge erben anteilig. Ohne Grafik, gezeichnet wird in horse3d.js. */
if (typeof require !== 'undefined' && typeof Gen === 'undefined') { globalThis.D = require('./data.js'); globalThis.Gen = require('./genetics.js'); }
(() => {
  /* Reihenfolge: 0 Rumpflänge, 1 Tiefe des Rumpfes, 2 Halsansatz (tief bis aufgesetzt), 3 Halslänge, 4 Halsstärke, 5 Kruppe (gerade bis abfallend), 6 Kopfgröße,
     7 Muskeln der Hinterhand, 8 Röhrbeinumfang in %, 9 Huflänge in %, 10 Ohrlänge, 11 Augen, 12 Halshaltung (waagerechter bis steiler, fehlt meist und ist dann 0),
     13 Kammlinie (gerade bis gewölbt, ebenso) */
  const B = {
    araber: [-.6, -.1, .4, .2, -.4, -1, -.6, -.1, 12.3, 7.6, -.3, 1], vollblut: [1, 1, -.1, .2, 1.3, .3, .5, 1.4, 12.9, 7.8, 0, .1, -1.3, -.5], hannover: [.4, .2, .2, .3, 0, 0, .1, .2, 12.8, 8.4, .3, 0], trakehner: [.2, 0, .3, .4, -.2, -.1, -.2, 0, 12.4, 8, .2, .4],
    friese: [.1, .2, 1, .5, .4, .7, .3, -.3, 14, 9.2, -.6, .3], haflinger: [0, .4, .1, -.2, .4, .2, -.1, .4, 13.2, 8.4, -.4, .6], pre: [-.6, .3, .6, -.2, .9, .8, 0, .5, 12.9, 7.8, 0, .4], lipizzaner: [0, .5, .5, -.2, .9, .3, .4, .4, 13.3, 7.8, -.1, .5],
    shire: [.5, .3, .8, .7, .1, .1, .6, .3, 15.3, 11.2, .6, -.2], percheron: [.1, .5, .3, 0, .5, .4, -.4, .7, 14.6, 10.8, -.1, .5], tinker: [0, .6, .1, -.3, .7, .3, .1, .7, 15, 10.4, 0, -.1], islaender: [.2, -.2, 0, .1, -.5, .7, .3, .2, 13, 8.2, -.4, -.1, -.4, -1.5],
    shetty: [.2, .8, -.1, -.7, .7, .2, .4, .4, 13.7, 8.4, -1, .2], fjord: [.1, .5, .2, -.5, .6, .4, .1, .3, 13.9, 8.4, -.7, .3], connemara: [.1, .2, .2, .1, 0, .1, 0, .1, 12.6, 8, -.1, .3], appaloosa: [0, .1, -.2, 0, -.1, .2, 0, .5, 12.7, 7.9, 0, 0],
    knab: [0, .2, .3, .1, .2, .1, .1, .2, 12.8, 8.2, .1, .1], quarter: [.2, .5, -.6, -.1, .3, .5, -.5, 1, 12.6, 7.2, -.5, .2], achal: [.7, -.3, .5, .4, .1, .3, .4, 0, 12.3, 7.6, .6, -.4, -1.5, -.6], curly: [0, .3, 0, -.1, .2, .2, .1, .2, 13, 8.3, -.1, 0],
    rocky: [0, .2, .2, .1, .1, .2, 0, .1, 12.7, 8, 0, .2], schwarzwald: [0, .5, .3, -.3, .8, .6, -.2, .6, 14.5, 10, -.3, .5], noriker: [.7, .4, -.2, -.2, .5, .8, .7, .4, 15.2, 10.6, .1, -.3], holsteiner: [.4, .3, .7, .5, .1, .1, .2, .4, 12.9, 8.4, .2, .1, -.7],
    oldenburg: [.3, .4, .5, .4, .2, 0, .2, .3, 12.9, 8.5, .2, 0], reitpony: [0, 0, .2, .1, -.1, 0, -.3, .1, 12.5, 8, -.4, .6], welshcob: [-.1, .6, .6, -.1, .7, .1, -.1, .7, 13.6, 8.4, -.4, .6], exmoor: [.1, .8, -.3, -.5, .4, .2, .4, .2, 13.2, 8.2, -.7, .3],
    clyde: [.3, -.1, .7, .5, 0, 0, .3, .2, 15.1, 11, .8, .2], belgier: [-.2, 1, .1, -.5, 1, .7, -.4, 1, 15.8, 10.2, -.3, -.2], camargue: [.1, .4, -.2, -.5, .3, .5, .6, -.1, 13, 8.8, -.3, -.1], lusitano: [-.3, .2, .6, 0, .7, .9, .1, .4, 12.8, 7.8, 0, .2],
    konik: [.2, .5, -.4, -.5, .4, .4, .5, 0, 13.1, 8, -.5, -.1], marwari: [.3, .1, .4, -.2, .4, .3, .3, .2, 12.6, 7.4, 1, .2, -.6, .1], paint: [.2, .5, -.5, -.1, .3, .5, -.4, 1, 12.6, 7.2, -.4, .2], mustang: [0, .2, -.2, -.2, 0, .4, .3, 0, 12.9, 8, -.1, 0],
    morgan: [-.4, .5, .6, 0, .5, 0, -.4, .4, 12.8, 7.8, -.4, .6], criollo: [.1, .6, -.2, -.4, .5, .4, .3, .3, 13.3, 8, -.3, 0], paso: [0, 0, .6, 0, .1, .4, -.2, 0, 12.3, 7.5, -.2, .5], sueddt: [.2, .6, .1, -.2, .6, .9, .1, .7, 14.9, 10.4, 0, 0],
    duelmen: [0, .3, -.1, -.2, .1, .3, .1, 0, 13, 8, -.3, .2], kladruber: [.2, .4, 1, .4, .7, .1, .9, .1, 13.6, 9.4, .1, .2], welsha: [0, .2, .3, 0, 0, -.2, -.5, .2, 12.8, 7.8, -.6, 1], orlow: [.5, .2, .4, .4, .1, .1, .1, .1, 13, 8.4, 0, .3],
    hackney: [-.1, .1, 1, .3, 0, -.5, 0, .1, 12.8, 8, 0, .4, -.6], suffolk: [0, 1, .2, -.1, .9, .1, .1, .8, 14.6, 10, -.2, 0], cleveland: [.6, .4, .3, .3, .1, 0, .5, .2, 13.4, 8.6, .5, 0], berber: [-.2, 0, .3, 0, .2, .8, .2, -.2, 12.6, 7.6, .1, 0],
    saddlebred: [.3, 0, .9, .6, .2, -.8, .3, .1, 12.4, 7.8, .3, .3, -1.4, -.2], tennessee: [.2, .1, .5, .4, 0, .3, .3, .1, 12.7, 8.4, .4, -.1], freiberger: [0, .4, .2, -.1, .4, .3, 0, .4, 13.5, 8.8, -.2, .2], comtois: [.3, .5, 0, -.4, .6, .5, .4, .6, 14.4, 9.8, -.6, .1],
    ardenner: [-.4, 1, -.1, -.8, 1, 1, .5, .9, 15.9, 10.2, -.4, -.1], cream: [0, .5, .3, .1, .4, .2, 0, .6, 14.6, 10.6, 0, .2], highland: [.1, .6, .1, -.2, .5, .3, .1, .4, 13.8, 8.8, -.5, .3], sellef: [.4, .3, .4, .4, 0, .1, .1, .4, 12.7, 8.4, .3, 0],
    shagya: [-.2, .1, .4, .3, -.1, -.6, -.2, .1, 12.6, 7.9, -.1, .7], sorraia: [-.1, -.3, .1, .2, -.4, .5, .4, -.4, 12.4, 7.6, .5, -.1],
    newforest: [.1, .2, .1, .1, .1, .1, 0, .1, 12.8, 8, -.2, .3], fell: [.1, .6, .3, -.1, .5, .3, -.1, .4, 13.7, 8.7, -.7, .4], dartmoor: [-.1, .3, .3, 0, .3, 0, -.4, .2, 12.9, 7.9, -.8, .6], merens: [.1, .4, .3, -.1, .5, .4, 0, .3, 13.6, 8.6, -.5, .3],
    boulonnais: [0, .6, .6, .2, .7, .2, -.4, .8, 14.2, 9.8, -.4, .8], schleswig: [.1, .8, .1, -.4, .8, .5, 0, .6, 15, 10.2, -.1, 0], gidran: [.1, .1, .3, .4, -.2, -.2, -.2, .2, 12.5, 7.8, .1, .4], huzule: [.3, .5, -.2, -.5, .4, .5, .3, .1, 13.3, 8, -.4, 0],
    falabella: [.1, .5, .1, -.5, .3, .1, .6, 0, 12.6, 8, -.7, .8], foxtrotter: [0, .1, .2, .2, 0, .4, -.1, .2, 12.6, 8, .1, .2], peruano: [0, .4, .7, -.1, .7, .7, 0, .2, 12.7, 7.8, 0, .3], don: [.2, .2, -.1, .2, -.1, .1, 0, 0, 12.8, 8.2, .2, .1],
    gotland: [.1, .1, 0, 0, 0, .4, 0, -.1, 12.7, 8, -.5, .4]
  }, MITTE = [0, 0, 0, 0, 0, 0, 0, 0, 13, 8.6, 0, 0, 0, 0];
  D.koerper = B; Gen.bau = h => { const C = Object.entries(h.comp || {}), s = C.reduce((a, [, v]) => a + v, 0) || 1; return MITTE.map((m, i) => { const v = C.length ? C.reduce((a, [k, w]) => a + ((B[k] || MITTE)[i] || 0) * w, 0) / s : m; return Math.round(v * 5) / 5; }); };
  /* Geschlechtstyp: bildet sich zwischen zwei und sechs Jahren aus. Hochtragenden Stuten sieht man das Fohlen in den letzten Monaten an (Gen.hochtragend in game.js) */
  const look = Gen.look; Gen.look = (h, age = 20) => { const l = look(h, age), reif = Math.max(0, Math.min(1, (age - 6) / 16)), sx = h.sex === 'h' ? reif : h.sex === 's' ? -reif : 0; l.shape.bau = Gen.bau(h); if (sx) l.shape.sx = Math.round(sx * 4) / 4; const t = h.preg ? Gen.hochtragend?.(h) || 0 : 0; if (t) l.shape.tr = t; return l; };
})();
