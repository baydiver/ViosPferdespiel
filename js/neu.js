/* Neuerungen: Jede neue Funktion steht hier mit einem Schlüssel und lässt sich im Spielmenü aus- und einschalten.
   Der übrige Code fragt mit Neu.on('schlüssel'). Die Wahl gilt für dieses Gerät, Spielstände bleiben immer gültig. Neueste zuerst. */
const Neu = (() => {
  const KEY = 'pferdezucht1neu'; let aus = {}; try { aus = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { }
  const list = [
    { k: 'foto', pr: 7, n: 'Fotos und Album', t: 'Kamera beim Pferd und Album im Buch' },
    { k: 'liga', pr: 5, n: 'Jahreswertung', t: 'Wettstreit der Gestüte mit Siegerehrung' },
    { k: 'ausritt', pr: 4, n: 'Ausritt in 3D', t: 'Begegnungen im Wald, Distanzritt im Gelände. Ausgeschaltet gibt es wieder den kurzen Ausritt als Text' },
    { k: 'stall', pr: 3, n: 'Stallüberblick', t: 'Filter, Sortierung, Lieblinge und Vergleich' },
    { k: 'wunsch', pr: 2, n: 'Wunschfohlen', t: 'Beste Paarungen für Farbe, Stärke und Rasse' }
  ];
  return { list, on: k => !aus[k], set(k, v) { if (v) delete aus[k]; else aus[k] = 1; try { localStorage.setItem(KEY, JSON.stringify(aus)); } catch { } } };
})();
if (typeof module !== 'undefined') module.exports = Neu;
