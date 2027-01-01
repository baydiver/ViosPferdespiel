/* Stammdaten: Rassen, Kreuzungen, Merkmale, Disziplinen, Personen, Ausbau. */
const D = {};
D.fassung = 2701011538; // Stand des Spiels, gleich in index.html, data.js und ui.js
D.stats = [['tempo', 'Tempo'], ['ausd', 'Ausdauer'], ['spr', 'Springkraft'], ['gang', 'Gangwerk'], ['nerv', 'Gelassenheit'], ['ext', 'Exterieur'], ['zug', 'Zugkraft']];
// Körperbau: h Stockmaß cm, bulk Masse, legs Beinlänge, arch Halsbogen, dish Hechtkopf, mane Langhaar, fea Behang, stand Stehmähne,
// mealy helles Maul/Bauch, sock Beinabzeichen, face Kopfabzeichen, shade Farbtiefe
D.shape = ['h', 'bulk', 'legs', 'arch', 'dish', 'mane', 'fea', 'stand', 'mealy', 'sock', 'face', 'shade'];
// Mendelsche Orte: Häufigkeit des Allels in der Rasse
D.loci = {
  E: ['Schwarzpigment', 'E', 'e'], A: ['Agouti (Braun)', 'A', 'a'], Cr: ['Cream-Aufhellung', 'Cr', 'n'], D: ['Falbgen (Dun)', 'D', 'n'], Ch: ['Champagner', 'Ch', 'n'], Z: ['Silber', 'Z', 'n'],
  G: ['Schimmel', 'G', 'n'], Rn: ['Stichelhaar', 'Rn', 'n'], To: ['Tobiano-Scheckung', 'To', 'n'], Lp: ['Tigerung', 'Lp', 'n'], P: ['Tiger-Ausdehnung', 'P', 'n'],
  Sp: ['Splash-Scheckung', 'Sp', 'n'], Sb: ['Sabino', 'Sb', 'n'], Fr: ['Overo-Scheckung (Frame)', 'Fr', 'n'],
  Fl: ['Helles Langhaar', 'f', 'n'], Cu: ['Locken', 'Cu', 'n'], Sh: ['Metallglanz', 'sh', 'n'], Bl: ['Blaue Augen', 'bl', 'n'], Mu: ['Mushroom', 'mu', 'n'], Prl: ['Pearl-Aufhellung', 'prl', 'n'], Nd: ['Wildzeichnung (Aalstrich)', 'nd1', 'nd2'], Rb: ['Rabicano', 'Rb', 'n'],
  Ga: ['Gangpferdegen (DMRT3)', 'A', 'C'], Ms: ['Sprintgen (MSTN)', 'C', 'T'], Wf: ['WFFS, Bindegewebe', 'Wf', 'n'], Ps: ['PSSM1, Muskeln', 'P1', 'n'], Ca: ['CA, Kleinhirn', 'Ca', 'n']
};
// Körperliche Zuchtmerkmale als Wertepaare 0..1, 0,5 ist der Durchschnitt der Rasse; ekz ist die Neigung zu Sommerekzem
D.xkeys = ['fund', 'typ', 'hart', 'ekz'];
/* Schattierung: auch als Wertepaare, denn hier wirken viele Gene zusammen. ton 0 dunkel bis 1 hell, russ rußige Oberlinie (Sooty), apf Äpfelung.
   Pearl liegt auf demselben Gen wie Cream und nd1 auf demselben wie das Falbgen: Ein Chromosom trägt immer nur eines von beiden (D.kette) */
D.nkeys = ['ton', 'russ', 'apf']; D.kette = { Prl: 'Cr', Nd: 'D' };
const R = (id, name, land, price, shape, stats, genes, info) => ({ id, name, land, price, shape, stats, genes, info });
D.breeds = [
  R('araber', 'Araber', 'Arabische Halbinsel', 1.3, [151, .15, .6, .65, 1, .5, 0, 0, 0, .35, .5, .5], [62, 72, 42, 55, 38, 64, 22], { E: .52, A: .80, G: .30, Fl: .05 }, 'Edler Hechtkopf und enorme Ausdauer.'),
  R('vollblut', 'Englisches Vollblut', 'England', 1.4, [163, .12, .95, .3, .2, .2, 0, 0, 0, .3, .4, .5], [76, 60, 55, 42, 28, 52, 20], { E: .50, A: .92, G: .02, Cr: .006, Fl: .03 }, 'Das schnellste Pferd auf der Rennbahn, aber nervös.'),
  R('hannover', 'Hannoveraner', 'Niedersachsen', 1.2, [168, .38, .8, .45, .15, .25, 0, 0, 0, .35, .45, .5], [52, 52, 68, 66, 50, 58, 40], { E: .42, A: .62, G: .05, Cr: .03, To: .015, Fl: .05 }, 'Vielseitiges Sportpferd mit starkem Sprung.'),
  R('trakehner', 'Trakehner', 'Ostpreußen', 1.2, [165, .3, .85, .5, .35, .3, 0, 0, 0, .3, .4, .45], [56, 60, 62, 64, 46, 58, 36], { E: .52, A: .66, G: .06, To: .03, Rn: .015, Sp: .03, Fl: .04 }, 'Elegantes Reitpferd mit schwebendem Trab.'),
  R('friese', 'Friese', 'Niederlande', 1.4, [162, .58, .55, 1, .15, 1, .65, 0, 0, 0, .05, .3], [34, 44, 36, 68, 60, 66, 64], { E: 1, A: 0, Fl: 0 }, 'Schwarze Schönheit mit wallender Mähne.'),
  R('haflinger', 'Haflinger', 'Südtirol', .8, [146, .6, .3, .5, .35, .85, .12, 0, 1, .15, .6, .6], [34, 56, 38, 44, 72, 52, 62], { E: 0, A: .4, Fl: 1 }, 'Freundlicher Fuchs mit heller Mähne.'),
  R('pre', 'Andalusier', 'Spanien', 1.4, [158, .48, .5, .95, .05, .95, 0, 0, 0, .1, .25, .5], [44, 46, 42, 74, 64, 68, 44], { E: .72, A: .68, G: .32, Cr: .07, D: .008, Fl: .05 }, 'Stolzer Tänzer der Hohen Schule.'),
  R('lipizzaner', 'Lipizzaner', 'Slowenien', 1.4, [156, .52, .4, .95, 0, .6, 0, 0, 0, .1, .2, .5], [36, 46, 44, 76, 64, 62, 58], { E: .88, A: .7, G: .85, Cr: .012, Fl: 0 }, 'Wird dunkel geboren und mit den Jahren weiß.'),
  R('shire', 'Shire Horse', 'England', 1.2, [178, 1, .6, .6, 0, .5, 1, 0, 0, .9, .8, .4], [22, 42, 20, 38, 82, 54, 90], { E: 1, A: .45, G: .10, Rn: .03, Fl: 0 }, 'Sanfter Riese mit üppigem Behang.'),
  R('percheron', 'Percheron', 'Frankreich', 1.1, [168, .95, .45, .7, .15, .5, .15, 0, 0, .05, .15, .4], [26, 48, 24, 42, 80, 54, 92], { E: 1, A: 0, G: .55, Fl: 0 }, 'Kräftiges Zugpferd, oft als Apfelschimmel.'),
  R('tinker', 'Tinker', 'Irland', .9, [146, .85, .25, .6, .05, 1, 1, 0, 0, .9, .6, .45], [26, 44, 30, 46, 80, 56, 76], { E: .8, A: .35, To: .55, Sp: .05, Cr: .09, Z: .05, G: .02, Rn: .04, Fl: .3 }, 'Gescheckter Gemütsmensch mit viel Haar.'),
  R('islaender', 'Isländer', 'Island', 1, [138, .6, .15, .4, .1, .95, .3, 0, .25, .2, .3, .5], [40, 74, 26, 58, 66, 44, 40], { E: .55, A: .35, D: .08, Z: .1, To: .13, Rn: .02, G: .08, Fl: .45, Cr: .08, Sp: .04 }, 'Zäh, tölt gern und kommt in fast jeder Farbe.'),
  R('shetty', 'Shetlandpony', 'Shetlandinseln', .5, [102, .8, 0, .4, .2, 1, .25, 0, .2, .25, .3, .5], [22, 48, 30, 30, 56, 44, 66], { E: .68, A: .35, Z: .1, To: .22, D: .02, Cr: .09, Rn: .03, Sp: .04, Sb: .02, G: .04, Fl: .5 }, 'Klein, schlau, und stärker als es aussieht.'),
  R('fjord', 'Fjordpferd', 'Norwegen', .8, [144, .75, .15, .8, .15, .3, .15, 1, .8, 0, .05, .55], [30, 60, 32, 46, 74, 48, 72], { E: .84, A: .86, D: 1, Cr: .10, Fl: 0 }, 'Falbe mit Aalstrich und Stehmähne.'),
  R('connemara', 'Connemara-Pony', 'Irland', .9, [146, .42, .4, .45, .35, .45, .05, 0, .15, .2, .3, .5], [44, 58, 62, 50, 62, 52, 36], { E: .66, A: .72, G: .32, Cr: .18, D: .01, Rn: .03, Fl: .1 }, 'Springfreudiges Pony von der Westküste.'),
  R('appaloosa', 'Appaloosa', 'USA', 1, [153, .42, .5, .35, .15, .12, 0, 0, 0, .3, .4, .5], [56, 56, 46, 42, 58, 50, 40], { E: .5, A: .62, Lp: .55, P: .55, D: .04, Cr: .05, Rn: .03, Ch: .01, G: .02, Fl: .1 }, 'Getupftes Pferd der Nez Percé.'),
  R('knab', 'Knabstrupper', 'Dänemark', 1.2, [156, .42, .55, .6, .1, .35, 0, 0, 0, .25, .3, .45], [44, 50, 52, 60, 54, 54, 50], { E: .62, A: .5, Lp: .62, P: .68, Fl: .1 }, 'Tigerschecke wie aus dem Bilderbuch.'),
  R('quarter', 'Quarter Horse', 'USA', 1, [152, .68, .35, .3, .15, .3, 0, 0, 0, .3, .45, .5], [72, 42, 38, 36, 68, 54, 48], { E: .42, A: .66, Cr: .20, D: .06, Z: .01, Rn: .08, Ch: .02, Fr: .05, Sp: .06, Sb: .02, G: .04, Fl: .25 }, 'Der Sprinter unter den Westernpferden.'),
  R('achal', 'Achal-Tekkiner', 'Turkmenistan', 1.7, [158, .02, 1, .35, .25, .02, 0, 0, 0, .3, .35, .55], [66, 82, 50, 54, 26, 64, 18], { E: .66, A: .72, Cr: .26, Sh: .95, G: .06, Fl: 0 }, 'Wüstenpferd, dessen Fell wie Metall glänzt.'),
  R('curly', 'Curly Horse', 'USA', 1, [150, .5, .4, .45, .2, .45, .1, 0, .1, .2, .3, .5], [38, 56, 36, 44, 72, 46, 42], { E: .55, A: .5, Cu: .7, D: .06, Rn: .06, To: .08, Ch: .03, Cr: .05, Lp: .03, Fl: .2 }, 'Trägt Locken am ganzen Körper.'),
  R('rocky', 'Rocky Mountain Horse', 'USA', 1.1, [150, .4, .4, .5, .2, .9, 0, 0, 0, .1, .15, .3], [42, 64, 28, 58, 70, 50, 40], { E: .82, A: .25, Z: .55, Cr: .08, G: .02, Fl: .5 }, 'Schokobraun mit silberner Mähne.'),
  R('schwarzwald', 'Schwarzwälder Kaltblut', 'Schwarzwald', 1.1, [152, .8, .3, .7, .1, .95, .3, 0, .1, .1, .5, .04], [26, 54, 18, 52, 80, 58, 84], { E: .04, A: .4, Fl: .97, G: .02 }, 'Dunkelfuchs mit silberheller Mähne. Zieht Kutsche und Holz mit Ruhe und Kraft.'),
  R('noriker', 'Noriker', 'Österreichische Alpen', 1, [158, .9, .38, .6, .05, .75, .45, 0, .05, .2, .45, .45], [24, 52, 20, 44, 80, 52, 86], { E: .62, A: .30, Fl: .45, Lp: .07, P: .6, Rn: .12, To: .03 }, 'Trittsicheres Gebirgskaltblut, auch getigert und als Mohrenkopf.'),
  R('holsteiner', 'Holsteiner', 'Schleswig-Holstein', 1.3, [169, .42, .85, .6, .1, .2, 0, 0, 0, .3, .35, .45], [50, 50, 76, 58, 46, 56, 44], { E: .68, A: .82, G: .07, Fl: .02 }, 'Der geborene Springer: starke Hinterhand, viel Vermögen.'),
  R('oldenburg', 'Oldenburger', 'Oldenburg', 1.25, [170, .46, .8, .6, .1, .25, 0, 0, 0, .3, .4, .42], [48, 50, 68, 68, 52, 58, 44], { E: .66, A: .6, G: .04, To: .02, Cr: .02, Fl: .04 }, 'Einst schweres Kutschpferd, heute eleganter Sportler mit viel Bewegung.'),
  R('reitpony', 'Deutsches Reitpony', 'Deutschland', 1, [146, .34, .6, .55, .35, .35, 0, 0, 0, .35, .45, .5], [50, 52, 60, 62, 58, 58, 30], { E: .45, A: .6, G: .14, Cr: .20, D: .02, To: .02, Fl: .15 }, 'Ein richtiges Sportpferd, nur kleiner.'),
  R('welshcob', 'Welsh Cob', 'Wales', 1, [149, .62, .35, .75, .3, .6, .3, 0, 0, .6, .55, .5], [42, 62, 50, 66, 54, 56, 52], { E: .62, A: .6, G: .05, Cr: .14, Z: .03, Rn: .04, Fl: .15 }, 'Kraftpaket mit hohem, feurigem Trab.'),
  R('exmoor', 'Exmoor-Pony', 'England', .6, [125, .66, .12, .45, .15, .75, .15, 0, 1, 0, 0, .42], [30, 68, 36, 38, 56, 44, 52], { E: 1, A: 1, Fl: 0 }, 'Uralte Ponyrasse, immer braun, mit hellem Mehlmaul und ohne weiße Abzeichen.'),
  R('clyde', 'Clydesdale', 'Schottland', 1.2, [172, .92, .68, .65, 0, .5, 1, 0, 0, 1, .95, .45], [26, 44, 22, 46, 78, 58, 86], { E: .80, A: .84, Rn: .08, G: .01, Fl: .05 }, 'Zugpferd mit weißen Stiefeln, breiter Blesse und erstaunlich viel Schwung.'),
  R('belgier', 'Belgisches Kaltblut', 'Belgien', 1.1, [168, 1, .35, .65, 0, .6, .6, 0, .1, .25, .45, .5], [22, 42, 16, 36, 84, 54, 94], { E: .5, A: .72, Rn: .34, G: .03, D: .02, Fl: .3 }, 'Eines der stärksten Pferde der Welt, oft stichelhaarig.'),
  R('camargue', 'Camargue-Pferd', 'Südfrankreich', .85, [141, .55, .25, .5, .05, .8, .1, 0, 0, .1, .2, .45], [42, 72, 38, 46, 66, 46, 50], { E: .8, A: .6, G: 1, Fl: 0 }, 'Lebt halbwild in den Sümpfen am Mittelmeer. Dunkle Fohlen werden zu Schimmeln.'),
  R('lusitano', 'Lusitano', 'Portugal', 1.4, [157, .46, .52, .85, 0, .85, 0, 0, 0, .12, .25, .5], [48, 50, 48, 70, 62, 64, 42], { E: .70, A: .7, G: .3, Cr: .10, D: .008, Fl: .05 }, 'Mutig, wendig und wie gemacht für die Dressur.'),
  R('konik', 'Konik', 'Polen', .65, [134, .62, .22, .5, .1, .7, .1, 0, .3, 0, .02, .5], [32, 72, 32, 38, 64, 42, 56], { E: 1, A: .02, D: .95, Fl: 0 }, 'Mausgrau mit Aalstrich. Lebt das ganze Jahr draußen und pflegt Naturschutzgebiete.'),
  R('marwari', 'Marwari', 'Indien', 1.4, [154, .16, .85, .75, .05, .3, 0, 0, 0, .35, .4, .48], [58, 74, 46, 60, 42, 62, 24], { E: .66, A: .7, To: .14, Cr: .05, D: .03, G: .05, Rn: .01, Fl: .05 }, 'Ritterpferd aus Rajasthan. Die Spitzen seiner Ohren neigen sich zueinander.'),
  R('paint', 'Paint Horse', 'USA', 1.05, [152, .64, .36, .3, .15, .3, 0, 0, 0, .55, .7, .5], [68, 44, 40, 38, 68, 56, 46], { E: .42, A: .62, To: .38, Fr: .20, Sp: .12, Sb: .06, Cr: .18, D: .05, Rn: .03, Ch: .02, G: .02, Fl: .25 }, 'Der bunte Bruder des Quarter Horse.'),
  R('mustang', 'Mustang', 'USA', .7, [146, .4, .42, .4, .15, .5, .05, 0, .1, .3, .4, .5], [54, 72, 44, 42, 48, 44, 40], { E: .62, A: .62, D: .16, Rn: .1, To: .08, Cr: .12, G: .05, Z: .02, Ch: .02, Lp: .02, Fr: .06, Sb: .02, Fl: .2 }, 'Verwildertes Pferd der Prärie, zäh und in fast jeder Farbe.'),
  R('morgan', 'Morgan', 'USA', 1, [150, .46, .4, .85, .25, .6, 0, 0, 0, .15, .3, .42], [52, 62, 40, 62, 62, 56, 42], { E: .7, A: .66, Cr: .06, Z: .03, D: .02, G: .01, Sp: .02, Fl: .12 }, 'Stolzer Allrounder. Alle stammen von einem einzigen Hengst ab.'),
  R('criollo', 'Criollo', 'Argentinien', .9, [146, .58, .3, .5, .05, .5, .05, 0, .1, .3, .45, .5], [50, 78, 38, 40, 66, 46, 48], { E: .72, A: .72, D: .38, Rn: .14, To: .02, Fr: .04, G: .04, Cr: .05, Fl: .1 }, 'Das Pferd der Gauchos, ausdauernd wie kaum ein anderes.'),
  R('paso', 'Paso Fino', 'Kolumbien', 1.1, [144, .26, .4, .8, .2, .75, 0, 0, 0, .2, .35, .5], [44, 64, 30, 72, 50, 60, 26], { E: .6, A: .62, Cr: .12, G: .08, To: .06, D: .03, Rn: .03, Fl: .15 }, 'Läuft in winzigen, schnellen Schritten. Im Sattel wackelt fast nichts.'),
  R('sueddt', 'Süddeutsches Kaltblut', 'Bayern', 1, [163, .9, .42, .6, 0, .6, .25, 0, .05, .25, .5, .42], [24, 50, 22, 46, 80, 54, 86], { E: .2, A: .6, G: .03, Lp: .02, P: .5, Fl: .35 }, 'Kräftiger Bayer mit gutem Schritt, geschmückt beim Leonhardiritt.'),
  R('duelmen', 'Dülmener', 'Westfalen', .6, [130, .5, .3, .45, .2, .6, .05, 0, .45, .03, .05, .5], [34, 68, 38, 42, 58, 44, 44], { E: .9, A: .55, D: .72, Fl: .02 }, 'Lebt als Wildpferd im Merfelder Bruch, meist als Falbe mit Aalstrich.'),
  R('kladruber', 'Kladruber', 'Tschechien', 1.35, [167, .66, .6, .95, 0, .6, .05, 0, 0, 0, .02, .5], [36, 50, 38, 66, 64, 60, 68], { E: 1, A: 0, G: .55, Fl: 0 }, 'Kutschpferd der Kaiser mit gewölbtem Ramskopf, immer Schimmel oder Rappe.'),
  R('welsha', 'Welsh-Mountain-Pony', 'Wales', .7, [119, .4, .35, .6, .75, .6, .05, 0, .05, .25, .35, .5], [42, 58, 52, 58, 54, 58, 32], { E: .55, A: .55, G: .5, Cr: .18, Z: .03, Rn: .04, Fl: .2 }, 'Kleines Bergpony mit großen Augen und dem Kopf eines Arabers.'),
  R('orlow', 'Orlow-Traber', 'Russland', 1.15, [162, .42, .72, .6, .3, .35, .05, 0, 0, .15, .25, .45], [66, 66, 34, 64, 46, 54, 50], { E: .82, A: .55, G: .5, Cr: .015, Fl: .02 }, 'Trabt schneller, als viele Pferde galoppieren. Oft ein Apfelschimmel.'),
  R('hackney', 'Hackney', 'England', 1.15, [154, .36, .66, .95, .15, .25, 0, 0, 0, .5, .45, .42], [52, 52, 38, 76, 34, 62, 48], { E: .72, A: .7, Fl: .05 }, 'Hebt die Knie beim Traben so hoch wie kein anderer. Der Star vor der Kutsche.'),
  R('suffolk', 'Suffolk Punch', 'England', 1.1, [167, .98, .3, .65, 0, .35, .08, 0, .05, .05, .3, .5], [22, 50, 18, 38, 82, 54, 92], { E: 0, A: .5, Fl: .25 }, 'Rundes Ackerpferd ohne Behang, seit jeher ein Fuchs.'),
  R('cleveland', 'Cleveland Bay', 'Nordengland', 1.1, [166, .55, .68, .5, 0, .25, .05, 0, 0, 0, .03, .45], [46, 60, 52, 54, 60, 54, 58], { E: 1, A: 1, Fl: 0 }, 'Immer braun mit schwarzen Beinen. Zieht die Kutschen des Königshauses.'),
  R('berber', 'Berber', 'Nordafrika', 1, [151, .32, .5, .7, 0, .55, 0, 0, 0, .15, .25, .5], [58, 72, 44, 50, 54, 50, 32], { E: .78, A: .6, G: .4, D: .02, Rn: .015, Cr: .015, Fl: 0 }, 'Zähes Reiterpferd der Wüste, wendig und genügsam.'),
  R('saddlebred', 'American Saddlebred', 'USA', 1.2, [162, .24, .88, 1, .1, .35, 0, 0, 0, .4, .45, .48], [52, 56, 40, 76, 42, 64, 30], { E: .55, A: .6, To: .08, Cr: .10, Sp: .03, Ch: .02, Rn: .01, G: .02, Fl: .1 }, 'Trägt den Hals hoch wie ein Schwan und liebt den großen Auftritt.'),
  R('tennessee', 'Tennessee Walker', 'USA', 1.1, [157, .4, .6, .7, .05, .5, 0, 0, 0, .25, .35, .5], [44, 64, 30, 68, 64, 54, 40], { E: .6, A: .5, Ch: .08, Cr: .12, Sb: .08, To: .06, Z: .04, G: .03, Rn: .05, D: .02, Sp: .02, Fl: .15 }, 'Gleitet im Running Walk dahin und nickt dabei im Takt.'),
  R('freiberger', 'Freiberger', 'Schweiz', 1, [155, .6, .45, .6, .1, .5, .08, 0, 0, .2, .35, .5], [36, 58, 42, 50, 72, 54, 64], { E: .5, A: .7, G: .005, Fl: .12 }, 'Leichtes Kaltblut aus dem Jura. Zieht, trägt und bleibt dabei gelassen.'),
  R('comtois', 'Comtois', 'Frankreich', 1.05, [158, .88, .35, .65, .08, .8, .28, 0, .05, .06, .35, .42], [24, 54, 20, 44, 78, 56, 84], { E: .94, A: .94, Z: .74, Fl: .4 }, 'Kupferbraunes Kaltblut mit silberheller Mähne aus den Bergen der Franche-Comté.'),
  R('ardenner', 'Ardenner', 'Ardennen', 1.05, [160, 1, .16, .72, 0, .6, .7, 0, .05, .1, .4, .45], [22, 50, 16, 40, 80, 54, 92], { E: .72, A: .94, Rn: .4, G: .03, Cr: .03, Z: .02, Fl: .35 }, 'Kurzbeinig, breit und bis zu eine Tonne schwer. Oft stichelhaarig.'),
  R('cream', 'American Cream Draft', 'USA', 1.25, [162, .84, .4, .6, .05, .65, .1, 0, 0, .3, .45, 1], [26, 50, 20, 46, 78, 56, 82], { E: 0, A: .5, Ch: 1, Fl: 1 }, 'Goldfarben mit heller Mähne, rosa Haut und Bernsteinaugen.'),
  R('highland', 'Highland-Pony', 'Schottland', .85, [142, .68, .22, .6, .2, .88, .4, 0, .25, 0, .04, .5], [28, 66, 38, 46, 74, 52, 66], { E: .85, A: .5, D: .7, G: .22, Cr: .08, Fl: .3 }, 'Trittsicheres Bergpony, meist als Falbe mit Aalstrich und seidigem Behang.'),
  R('sellef', 'Selle Français', 'Frankreich', 1.5, [168, .4, .82, .52, .1, .22, 0, 0, 0, .42, .45, .5], [58, 54, 74, 60, 50, 54, 22], { E: .5, A: .74, G: .04, Fl: .04 }, 'Französisches Sportpferd mit viel Vermögen am Sprung.'),
  R('shagya', 'Shagya-Araber', 'Ungarn', 1.25, [156, .3, .65, .68, .6, .48, 0, 0, 0, .2, .3, .5], [62, 78, 48, 60, 54, 58, 28], { E: .72, A: .7, G: .5, Fl: .04 }, 'Größer und kräftiger als der Araber, mit demselben edlen Kopf.'),
  R('sorraia', 'Sorraia', 'Portugal', .9, [144, .3, .55, .62, 0, .55, 0, 0, .1, 0, .02, .5], [48, 70, 40, 48, 50, 50, 30], { E: .97, A: .4, D: 1, Fl: 0 }, 'Urtümlicher Falbe mit Aalstrich, Beinstreifen und gewölbter Nase.'),
  R('newforest', 'New-Forest-Pony', 'England', .75, [142, .44, .38, .5, .3, .55, .1, 0, .08, .3, .35, .5], [46, 60, 54, 54, 62, 54, 38], { E: .5, A: .7, G: .05, Rn: .06, Cr: .04, Fl: .2 }, 'Freundliches Reitpony, das im Süden Englands noch halbwild im Wald lebt.'),
  R('fell', 'Fell-Pony', 'Nordengland', .85, [137, .66, .22, .62, .2, .92, .6, 0, 0, 0, .08, .4], [32, 68, 38, 56, 68, 54, 62], { E: 1, A: .07, G: .04, Fl: 0 }, 'Kräftiges, meist schwarzes Bergpony mit viel Mähne und seidigem Behang.'),
  R('dartmoor', 'Dartmoor-Pony', 'Südwestengland', .7, [122, .5, .22, .55, .35, .78, .08, 0, .08, .02, .1, .45], [34, 58, 48, 54, 66, 58, 38], { E: .7, A: .6, G: .05, Rn: .03, Fl: .08 }, 'Kleines, feines Moorpony mit winzigen Ohren und ruhigem Wesen.'),
  R('merens', 'Mérens-Pferd', 'Pyrenäen, Frankreich', 1.05, [149, .6, .38, .64, .25, .88, .35, 0, 0, 0, .06, .38], [40, 72, 40, 60, 68, 62, 62], { E: 1, A: 0, Fl: 0 }, 'Schwarzes Bergpferd aus den Pyrenäen, trittsicher und ausdauernd.'),
  R('boulonnais', 'Boulonnais', 'Nordfrankreich', 1.2, [164, .88, .5, .78, .5, .5, .06, 0, 0, .12, .25, .5], [34, 52, 26, 52, 74, 62, 90], { E: .5, A: 0, G: .66, Fl: .2 }, 'Das edelste Kaltblut: feiner Kopf, seidiges Fell, fast immer ein Schimmel.'),
  R('schleswig', 'Schleswiger Kaltblut', 'Schleswig-Holstein', 1.05, [158, .88, .34, .6, .1, .65, .4, 0, .04, .28, .5, .5], [28, 52, 22, 44, 78, 50, 88], { E: .12, A: .5, G: .03, Fl: .72 }, 'Gutmütiger Fuchs mit heller Mähne, früher zog er Pferdebahnen und Pflüge.'),
  R('gidran', 'Gidran', 'Ungarn', 1.25, [163, .28, .75, .55, .35, .3, 0, 0, 0, .3, .5, .45], [64, 66, 64, 58, 46, 58, 32], { E: 0, A: .6, Fl: .03 }, 'Ungarischer Fuchs mit viel arabischem und englischem Blut, schnell und springfreudig.'),
  R('huzule', 'Huzule', 'Karpaten', .7, [138, .6, .22, .45, .08, .68, .1, 0, .2, 0, .02, .45], [32, 76, 36, 42, 66, 42, 58], { E: .8, A: .5, D: .3, To: .03, Fl: .1 }, 'Zähes Gebirgspony der Karpaten, oft mit Aalstrich und Beinstreifen.'),
  R('falabella', 'Falabella', 'Argentinien', .9, [82, .54, .1, .5, .35, .98, .06, 0, .06, .25, .35, .5], [20, 34, 26, 36, 60, 56, 22], { E: .62, A: .5, G: .06, Cr: .08, To: .12, Sp: .03, Lp: .06, P: .4, Rn: .03, Fl: .4 }, 'Eines der kleinsten Pferde der Welt. Geritten wird es nicht, es läuft an der Hand und zieht kleine Kutschen.'),
  R('foxtrotter', 'Missouri Foxtrotter', 'USA', 1.1, [153, .42, .5, .55, .15, .5, 0, 0, 0, .3, .42, .5], [42, 66, 34, 64, 68, 50, 40], { E: .5, A: .45, Cr: .08, Ch: .03, To: .1, Sb: .08, Rn: .05, G: .03, Fl: .25 }, 'Trittsicheres Gangpferd aus den Ozark-Bergen mit weichem Foxtrott.'),
  R('peruano', 'Paso Peruano', 'Peru', 1.2, [148, .42, .42, .76, .1, .82, 0, 0, 0, .15, .25, .5], [40, 68, 26, 72, 58, 60, 34], { E: .55, A: .6, G: .1, Cr: .05, D: .03, Rn: .05, Fl: .15 }, 'Schwingt die Vorderbeine weit nach außen und trägt sanft wie ein Sessel.'),
  R('don', 'Don-Pferd', 'Russland', 1.1, [163, .4, .65, .45, .1, .35, 0, 0, 0, .15, .3, .55], [60, 78, 50, 48, 54, 48, 44], { E: .12, A: .5, G: .02, Sh: .3, Fl: .04 }, 'Hartes Steppenpferd der Kosaken, oft ein Fuchs mit Goldschimmer.'),
  R('gotland', 'Gotland-Pony', 'Schweden', .7, [124, .44, .3, .45, .3, .7, .06, 0, .15, .08, .15, .45], [44, 62, 52, 52, 54, 50, 34], { E: .75, A: .55, Cr: .035, Fl: .15 }, 'Schwedisches Waldpony, flink, klug und ein kleiner Springer.')
];
D.breed = Object.fromEntries(D.breeds.map(b => [b.id, b]));
// Häufigkeit der Gene für Gang, Sprint und Erbkrankheiten je Rasse; Neigung zu Sommerekzem
for (const [l, f] of Object.entries({ Ga: { islaender: .88, rocky: .95, paso: .97, tennessee: .95, foxtrotter: .9, peruano: .98, saddlebred: .2, mustang: .04, curly: .1, appaloosa: .05 }, Ms: { vollblut: .5, quarter: .88, paint: .84, mustang: .3, morgan: .1, oldenburg: .15, reitpony: .12, appaloosa: .4, araber: .04, achal: .04, hannover: .15, holsteiner: .15, trakehner: .2, connemara: .2, gidran: .1 }, Wf: { hannover: .07, holsteiner: .05, trakehner: .02, vollblut: .01, oldenburg: .06, reitpony: .02 }, Ps: { belgier: .3, comtois: .3, ardenner: .22, cream: .06, sueddt: .1, paint: .05, percheron: .2, noriker: .12, schwarzwald: .08, haflinger: .08, quarter: .05, appaloosa: .04, tinker: .04 }, Ca: { araber: .08 }, Mu: { shetty: .16 } })) for (const b in f) D.breed[b].genes[l] = f[b];
D.ekz = { islaender: .57, friese: .55, shetty: .52, fjord: .50, haflinger: .44, schwarzwald: .44, tinker: .46, shire: .44, welshcob: .42, exmoor: .4, clyde: .44, belgier: .44, sueddt: .44, suffolk: .44, welsha: .42, freiberger: .4, comtois: .44, ardenner: .44, cream: .42, highland: .46, fell: .44, newforest: .4, merens: .42, schleswig: .44 };
// Bekannte Kreuzungen (erste Generation)
/* Farben nach den Zuchtbestimmungen: t typisch, s selten, aber erlaubt, n nicht zugelassen; zu = geschlossenes Zuchtbuch ohne Fremdblut.
   Quellen: Rassestandards und Zuchtprogramme der Verbände (ANCCE, Hannoveraner, Trakehner, Holsteiner, Rheinisches Pferdestammbuch, Shire Horse Society, Shetland Pony Stud-Book Society und andere) */
D.book = {
  araber: { t: 'Schimmel, Füchse und Braune', s: 'Rappen', n: 'Palominos, Falben, Schecken und Tiger', zu: 1 },
  vollblut: { t: 'Braune und Füchse', s: 'Rappen, Schimmel und ganz selten Palominos', n: 'Schecken und Tiger', zu: 1 },
  hannover: { t: 'Füchse, Braune und Rappen', s: 'Schimmel, dazu heute auch Schecken, Palominos, Buckskins und Cremellos', n: 'Tiger' },
  trakehner: { t: 'Füchse, Braune und Rappen', s: 'Schimmel, Trakehner-Schecken, Splash-Schecken und Stichelhaarige. Alle Farben sind zugelassen' },
  friese: { t: 'Rappen, höchstens mit kleinem Stern', n: 'alle anderen Farben', zu: 1 },
  haflinger: { t: 'Füchse vom Licht- bis zum Dunkelfuchs, mit hellem Langhaar', n: 'alle anderen Farben', zu: 1 },
  pre: { t: 'Schimmel, Braune und Rappen', s: 'Füchse, Palominos, Buckskins, Cremellos, Perlinos und ganz selten Falben. Bis Anfang der 2000er waren viele davon verboten, heute zählt die Farbe nicht mehr', zu: 1 },
  lipizzaner: { t: 'Schimmel, dunkel geboren', s: 'Braune und Rappen, ganz selten Füchse und Buckskins. Ein brauner Lipizzaner gilt als Glücksbringer', zu: 1 },
  shire: { t: 'Rappen und Braune mit viel Weiß an den Beinen', s: 'Schimmel, bei Stuten auch Stichelhaarige', n: 'Füchse' },
  percheron: { t: 'Schimmel und Rappen', n: 'in Frankreich alle anderen Farben. In den USA gibt es auch Braune, Füchse und Stichelhaarige', zu: 1 },
  tinker: { t: 'Schecken in allen Farben', s: 'Einfarbige, auch Palominos, Buckskins, Schimmel und Stichelhaarige' },
  islaender: { t: 'Füchse, Rappen, Braune, Schecken und Windfarbene', s: 'Schimmel, Falben, Palominos und Buckskins, Splash-Schecken und Stichelhaarige', n: 'Tiger', zu: 1 },
  shetty: { t: 'alle Farben, besonders oft Schecken und Rappen', s: 'Silberne, Falben, Mushroom, Cremellos, Stichelhaarige, Sabinos und Splash-Schecken', n: 'Tiger', zu: 1 },
  fjord: { t: 'Braunfalben mit Aalstrich', s: 'Rotfalben, Mausfalben, die hellen Weiß- und Gelbfalben, ganz selten Cremellos', n: 'alles, was kein Falbe ist', zu: 1 },
  connemara: { t: 'Schimmel, Buckskins und Braune', s: 'Rappen, Füchse, Palominos, Stichelhaarige, Cremellos und ganz selten Falben', n: 'Schecken', zu: 1 },
  appaloosa: { t: 'Tigerschecken in allen Mustern und Grundfarben', s: 'Einfarbige mit gefleckter Haut', n: 'Tobiano- und Overo-Schecken' },
  knab: { t: 'Volltiger und Schabrackentiger, als Braune, Rappen und Füchse', s: 'Weißtiger und Einfarbige', n: 'Schimmel' },
  quarter: { t: 'Füchse, Braune, Rappen, Palominos und Buckskins', s: 'Falben, Stichelhaarige, Schimmel, Cremellos, Perlinos, Champagner, Silberne, Sabinos, Overo-Schecken und Splash-Schecken' },
  achal: { t: 'Braune, Buckskins, Rappen, Füchse und Palominos, immer mit Metallglanz', s: 'Schimmel, Cremellos und Perlinos', zu: 1 },
  curly: { t: 'alle Farben, Hauptsache Locken' },
  rocky: { t: 'Silberrappen mit hellem Langhaar, dazu Rappen und Braune', s: 'Füchse, Palominos, Buckskins und Schimmel', n: 'Schecken', zu: 1 },
  schwarzwald: { t: 'Füchse bis Dunkelfüchse mit hellem Langhaar', s: 'Schimmel, Braune und Rappen', zu: 1 },
  noriker: { t: 'Rappen, Füchse, Braune und Mohrenköpfe', s: 'Tiger und Tobiano-Schecken', zu: 1 },
  holsteiner: { t: 'Braune und Dunkelbraune', s: 'Füchse, Rappen und Schimmel', n: 'Schecken' },
  oldenburg: { t: 'Rappen, Braune und Füchse', s: 'Schimmel, Schecken, Palominos und Buckskins. Alle Farben sind zugelassen' },
  reitpony: { t: 'alle Farben, beliebt sind Palominos und Buckskins', s: 'Cremellos, Falben und Schecken' },
  welshcob: { t: 'Braune, Füchse und Rappen', s: 'Palominos, Buckskins, Cremellos, Silberne, Schimmel und Stichelhaarige', n: 'Schecken', zu: 1 },
  exmoor: { t: 'Braune mit hellem Mehlmaul', n: 'alle anderen Farben und weiße Abzeichen', zu: 1 },
  clyde: { t: 'Braune mit viel Weiß an Kopf und Beinen', s: 'Rappen, Füchse, Stichelhaarige und Schimmel', zu: 1 },
  belgier: { t: 'Füchse, Braune und Stichelhaarige', s: 'Rappen, Falben und Schimmel', zu: 1 },
  camargue: { t: 'Schimmel, dunkel geboren', n: 'alle anderen Farben', zu: 1 },
  lusitano: { t: 'Schimmel und Braune', s: 'Rappen, Füchse, Palominos, Buckskins, Cremellos, Perlinos und ganz selten Falben. Die Farbe war hier nie eingeschränkt', zu: 1 },
  konik: { t: 'Mausfalben mit Aalstrich, meist ohne Abzeichen', s: 'Braunfalben, ganz selten Rappen und Braune', zu: 1 },
  marwari: { t: 'Braune, Füchse, Rappen und Schecken', s: 'Palominos, Buckskins, Falben, Schimmel und Stichelhaarige', n: 'weiß geborene Pferde', zu: 1 },
  paint: { t: 'Tobiano-, Overo- und Tovero-Schecken in allen Farben', s: 'Einfarbige aus Paint-Eltern', n: 'Tiger' },
  mustang: { t: 'alle Farben, denn hier züchtet die Natur' },
  morgan: { t: 'Braune, Rappen und Füchse', s: 'Palominos, Buckskins, Cremellos, Silberne, Falben, Schimmel und Splash-Schecken', zu: 1 },
  criollo: { t: 'Falben, Braune, Rappen und Füchse, dunkle Farben sind beliebt', s: 'Stichelhaarige, Palominos, Schimmel und Schecken. Sehr viel Weiß ist nicht erwünscht', n: 'Tiger', zu: 1 },
  paso: { t: 'alle Farben, vor allem Braune, Füchse und Rappen', s: 'Palominos, Buckskins, Schecken, Schimmel, Falben und Stichelhaarige', zu: 1 },
  sueddt: { t: 'Füchse und Braune', s: 'Rappen, Schimmel und Tiger', zu: 1 },
  duelmen: { t: 'Falben mit Aalstrich', s: 'Braune und Rappen, ganz selten Füchse', zu: 1 },
  kladruber: { t: 'Schimmel und Rappen, ohne Abzeichen', n: 'alle anderen Farben', zu: 1 },
  welsha: { t: 'Schimmel, Braune, Füchse und Rappen', s: 'Palominos, Buckskins, Cremellos, Silberne und Stichelhaarige', n: 'Schecken', zu: 1 },
  orlow: { t: 'Schimmel, Braune und Rappen', s: 'Füchse und ganz selten Palominos und Buckskins', zu: 1 },
  hackney: { t: 'Braune, Rappen und Füchse, gern mit weißen Beinen', zu: 1 },
  suffolk: { t: 'Füchse in vielen Tönen, höchstens mit wenig Weiß', n: 'alle anderen Farben', zu: 1 },
  cleveland: { t: 'Braune mit schwarzen Beinen, höchstens mit kleinem Stern', n: 'alle anderen Farben', zu: 1 },
  berber: { t: 'Schimmel, Braune, Füchse und Rappen', s: 'Falben, Stichelhaarige und ganz selten Palominos und Buckskins', zu: 1 },
  saddlebred: { t: 'alle Farben, vor allem Füchse, Braune und Rappen', s: 'Palominos, Buckskins, Schecken, Champagner und Schimmel', zu: 1 },
  tennessee: { t: 'alle Farben, vor allem Rappen, Braune und Füchse', s: 'Champagner, Palominos, Buckskins, Silberne, Sabinos, Schecken und Stichelhaarige', zu: 1 },
  freiberger: { t: 'Braune und Füchse mit wenig Weiß', s: 'Rappen und Schimmel', zu: 1 },
  comtois: { t: 'Braune mit silberheller Mähne', s: 'Braune mit dunkler Mähne, Füchse, Silberrappen und Rappen', zu: 1 },
  ardenner: { t: 'Braune und Stichelhaarige', s: 'Füchse, Schimmel, Palominos und Silberbraune', n: 'Rappen', zu: 1 },
  cream: { t: 'Gold-Champagner mit rosa Haut und Bernsteinaugen', n: 'alle anderen Farben', zu: 1 },
  highland: { t: 'Falben in vielen Tönen und Schimmel', s: 'Braune, Rappen, Buckskins und Füchse mit hellem Langhaar', n: 'Schecken', zu: 1 },
  sellef: { t: 'Braune und Füchse', s: 'Schimmel und Rappen' },
  shagya: { t: 'Schimmel', s: 'Braune, Füchse und Rappen' },
  sorraia: { t: 'Mausfalben und Braunfalben, ohne weiße Abzeichen', n: 'alles, was kein Falbe ist', zu: 1 },
  newforest: { t: 'Braune, Füchse und Rappen', s: 'Schimmel, Stichelhaarige, Buckskins und Palominos', n: 'Schecken und Cremellos', zu: 1 },
  fell: { t: 'Rappen', s: 'Braune und Schimmel', n: 'Füchse und Schecken', zu: 1 },
  dartmoor: { t: 'Braune und Rappen', s: 'Füchse, Schimmel und Stichelhaarige', n: 'Schecken', zu: 1 },
  merens: { t: 'Rappen, höchstens mit kleinem Stern', n: 'alle anderen Farben', zu: 1 },
  boulonnais: { t: 'Schimmel', s: 'Füchse und Rappen', n: 'Braune', zu: 1 },
  schleswig: { t: 'Füchse, meist mit hellem Langhaar', s: 'Braune, Rappen und Schimmel' },
  gidran: { t: 'Füchse in allen Tönen', n: 'alle anderen Farben' },
  huzule: { t: 'Braune, Rappen, Braunfalben und Mausfalben', s: 'Füchse, Rotfalben und Schecken. Weiße Abzeichen sind nicht erwünscht', zu: 1 },
  falabella: { t: 'alle Farben, vor allem Braune und Rappen', s: 'Schecken, Tiger, Palominos, Buckskins und Schimmel', zu: 1 },
  foxtrotter: { t: 'alle Farben, vor allem Füchse, Braune und Rappen', s: 'Schecken, Palominos, Buckskins, Sabinos, Champagner und Stichelhaarige', zu: 1 },
  peruano: { t: 'Braune, Füchse und Rappen', s: 'Schimmel, Palominos, Buckskins, Falben und Stichelhaarige', n: 'Schecken', zu: 1 },
  don: { t: 'Füchse, oft mit goldenem Glanz', s: 'Braune, Rappen und Schimmel' },
  gotland: { t: 'Braune und Rappen', s: 'Füchse, Palominos und Buckskins', n: 'Schimmel, Tobiano-Schecken und Cremellos', zu: 1 }
};
// Was genetisch möglich wäre, das Zuchtbuch aber nicht einträgt. Gilt für Pferde auf dem Markt, in der eigenen Zucht kann es trotzdem fallen
D.farbNie = { ardenner: n => n('E') > 0 && !n('A') && !n('D'), marwari: n => n('Cr') === 2, newforest: n => n('Cr') === 2, gotland: n => n('Cr') === 2 }; D.nurStuten = { shire: ['Rn'] };
/* Anerkannte Kreuzungen. Zugelassen ist, was in A und B steht, X sind weitere Rassen mit Höchstanteil x. a und b sind die Blutanteile beider Seiten in Prozent
   [mindestens, höchstens]. Ein Fohlen gehört dazu, wenn seine Anteile passen, egal aus welcher Generation. Bei mehreren Treffern gilt der erste, die
   offenen Zuchtbücher stehen deshalb hinten. Texte und Quellenlage: js/kreuzungen.js */
D.crosses = [
  ['angloaraber', 'Anglo-Araber', 'araber', 'vollblut', { a: [12.5, 99] }], ['warlander', 'Warlander', 'friese', 'pre', { B: 'pre lusitano', a: [25, 75] }],
  ['arabofriese', 'Arabo-Friese', 'araber', 'friese', { A: 'araber shagya', X: 'pre lusitano lipizzaner kladruber orlow morgan hackney hannover holsteiner oldenburg trakehner sellef', a: [3, 75], b: [25, 97], x: 50 }],
  ['edelblut', 'Edelbluthaflinger', 'haflinger', 'araber', { b: [1.5, 50] }], ['quarab', 'Quarab', 'quarter', 'araber', { A: 'quarter paint', a: [12.5, 87.5] }], ['araloosa', 'Araloosa', 'appaloosa', 'araber'],
  ['hispano', 'Hispano-Araber', 'pre', 'araber', { b: [25, 87.5] }], ['appendix', 'Appendix Quarter', 'quarter', 'vollblut', { a: [50, 99] }], ['irishsport', 'Irisches Sportpony', 'connemara', 'vollblut'],
  ['drumhorse', 'Drum Horse', 'shire', 'tinker', { A: 'shire clyde', b: [6.25, 50] }], ['azteke', 'Azteke', 'pre', 'quarter', { A: 'pre lusitano', X: 'criollo', a: [25, 75], x: 25 }], ['sugarbush', 'Sugarbush Draft', 'percheron', 'appaloosa', { a: [50, 99] }],
  ['morab', 'Morab', 'morgan', 'araber', { a: [25, 75] }], ['moriesian', 'Moriesian', 'morgan', 'friese'], ['welara', 'Welara', 'welshcob', 'araber', { A: 'welshcob welsha', a: [12.5, 87.5] }], ['lusoaraber', 'Luso-Araber', 'lusitano', 'araber'],
  ['arabberber', 'Araber-Berber', 'araber', 'berber'], ['showhorse', 'National Show Horse', 'saddlebred', 'araber', { b: [50, 99] }], ['yorkshire', 'Yorkshire Coach Horse', 'cleveland', 'vollblut'],
  ['aegidienberger', 'Aegidienberger', 'islaender', 'peruano', { X: 'paso rocky tennessee foxtrotter saddlebred', a: [12.5, 87.5], b: [12.5, 87.5], x: 75 }], ['georgian', 'Georgian Grande', 'saddlebred', 'friese', { B: 'friese percheron belgier shire clyde', a: [25, 75] }],
  ['walkaloosa', 'Walkaloosa', 'appaloosa', 'tennessee', { B: 'tennessee foxtrotter paso peruano rocky' }], ['nezperce', 'Nez-Perce-Pferd', 'appaloosa', 'achal', { a: [12.5, 87.5] }], ['poa', 'Pony of the Americas', 'appaloosa', 'shetty', { B: 'shetty welsha', X: 'araber quarter', x: 50 }],
  ['budjonny', 'Budjonny-Pferd', 'don', 'vollblut'], ['spanishnorman', 'Spanish-Norman', 'percheron', 'pre', { b: [50, 99] }], ['walkingpony', 'American Walking Pony', 'tennessee', 'welsha', { B: 'welsha welshcob' }],
  ['spotteddraft', 'Spotted Draft', 'percheron', 'paint', { A: 'percheron belgier clyde shire suffolk cream', a: [50, 87.5] }], ['polopony', 'Argentinisches Polopony', 'criollo', 'vollblut'], ['hackneypony', 'Hackney-Pony', 'hackney', 'fell', { B: 'fell welsha' }],
  ['partbredshetty', 'Deutsches Part-Bred Shetlandpony', 'shetty', 'falabella'], ['kleinreitpferd', 'Kleines Deutsches Reitpferd', 'reitpony', 'hannover', { B: 'hannover holsteiner oldenburg trakehner vollblut araber' }],
  ['friesiansport', 'Friesian Sporthorse', 'friese', 'vollblut', { B: 'vollblut hannover holsteiner oldenburg trakehner sellef', a: [25, 99] }],
  ['barock', 'Barock-Reitpferd', 'friese', 'lipizzaner', { A: 'friese pre', B: 'lipizzaner kladruber knab orlow lusitano' }], ['welshpart', 'Welsh Partbred', 'welshcob', 'vollblut', { A: 'welshcob welsha', B: 'vollblut hannover holsteiner oldenburg trakehner reitpony connemara araber', a: [12.5, 99] }]
].map(([id, name, a, b, r = {}]) => ({ id, name, a, b, A: (r.A || a).split(' '), B: (r.B || b).split(' '), X: r.X ? r.X.split(' ') : [], pa: r.a || [0, 100], pb: r.b || [0, 100], px: r.x || 0 }));
D.baseColors = ['Fuchs', 'Lichtfuchs', 'Mushroom', 'Brauner', 'Rappe', 'Palomino', 'Buckskin', 'Rauchrappe', 'Cremello', 'Perlino', 'Smoky Cream', 'Rotfalbe', 'Braunfalbe', 'Mausfalbe', 'Dunalino', 'Dunskin', 'Rauchfalbe', 'Gold-Champagner', 'Amber-Champagner', 'Classic-Champagner', 'Ivory-Champagner', 'Silberbrauner', 'Silberrappe', 'Silberfalbe', 'Silberbuckskin', 'Silber-Rauchrappe', 'Pearl-Fuchs', 'Pearl-Brauner', 'Pearl-Rappe', 'Cream-Pearl'];
D.patterns = ['Schimmel', 'Stichelhaar', 'Schecke', 'Volltiger', 'Schabrackentiger', 'Weißtiger', 'Splash-Schecke', 'Sabino', 'Sabinoweiß', 'Rahmenschecke', 'Locken', 'Metallglanz', 'Blaue Augen', 'Stehmähne', 'Rabicano', 'Feiner Aalstrich', 'Äpfelung', 'Sooty'];
// Farbtöne von sehr dunkel bis sehr hell. Nur die echten Bezeichnungen zählen als eigene Farbe, alle anderen heißen dunkler oder heller
D.ton = { Fuchs: ['Kohlfuchs', 'Dunkelfuchs', '', 'Hellfuchs', 'Lehmfuchs'], Brauner: ['Schwarzbrauner', 'Dunkelbrauner', '', 'Hellbrauner', 'Goldbrauner'], Rappe: ['Glanzrappe', '', '', '', 'Bräunlicher Rappe'] }; D.ton.Lichtfuchs = D.ton.Fuchs;
D.farbZahl = s => s.dex.c.filter(c => !D.toene.includes(c)).length; // für Ziele zählen nur Farben und Zeichnungen, keine Farbtöne
D.toene = [...D.ton.Fuchs, ...D.ton.Brauner, ...D.ton.Rappe].filter(Boolean); D.tonN = ['Sehr dunkel', 'Dunkel', 'Mittel', 'Hell', 'Sehr hell'];
/* Wo Pearl, Wildzeichnung (nd1) und Rabicano nachgewiesen oder beschrieben sind. Pearl: spanische Pferde und ihre Nachfahren in Amerika */
for (const [l, B] of Object.entries({ Prl: { pre: .05, lusitano: .07, quarter: .015, paint: .02 }, Nd: { araber: .14, shagya: .1, curly: .25, gotland: .3, quarter: .25, paint: .25, shetty: .25, mustang: .25, appaloosa: .2 }, Rb: { araber: .05, shagya: .04, vollblut: .015, quarter: .03, paint: .03, mustang: .04, criollo: .04 } })) for (const b in B) D.breed[b].genes[l] = B[b];
// Anzeigenamen: Im Spielstand stehen die kurzen Namen, gezeigt werden die Fachbegriffe der Pferdeleute
D.farbN = { Schecke: 'Tobiano-Schecke', Rahmenschecke: 'Overo-Schecke', Lichtfuchs: 'Fuchs mit hellem Langhaar', Rauchrappe: 'Smoky Black', 'Silber-Rauchrappe': 'Silber-Smoky-Black', Sooty: 'Sooty (rußig)' }; D.farbe = x => D.farbN[x] || x;
D.rarity = { 'Pearl-Fuchs': 1.4, 'Pearl-Brauner': 1.4, 'Pearl-Rappe': 1.45, 'Cream-Pearl': 1.45, Rabicano: 1.05, 'Äpfelung': 1.06, Mushroom: 1.3, Palomino: 1.15, Buckskin: 1.12, Cremello: 1.3, Perlino: 1.3, 'Smoky Cream': 1.35, Mausfalbe: 1.15, Dunalino: 1.3, Dunskin: 1.25, Rauchfalbe: 1.35, 'Gold-Champagner': 1.35, 'Amber-Champagner': 1.35, 'Classic-Champagner': 1.4, 'Ivory-Champagner': 1.6, Silberbrauner: 1.2, Silberrappe: 1.25, Silberfalbe: 1.45, Lichtfuchs: 1.05, Schecke: 1.08, Volltiger: 1.18, Schabrackentiger: 1.12, 'Weißtiger': 1.25, Locken: 1.12, Metallglanz: 1.2, 'Blaue Augen': 1.2, Stichelhaar: 1.08, Silberbuckskin: 1.4, 'Silber-Rauchrappe': 1.35, 'Splash-Schecke': 1.25, Sabino: 1.08, Sabinoweiß: 1.35, Rahmenschecke: 1.2 };
D.disc = {
  schau: { name: 'Zuchtschau', w: { ext: .55, gang: .3, nerv: .15 }, info: 'Richter bewerten Körperbau und Gang. Ab Landesebene gibt es die Prämierung.', gait: 'trot', v: 2.8, cues: ['Aufstellen', 'Stillstehen', 'Antreten', 'Schritt zeigen', 'Antraben', 'Trab zeigen', 'Freier Trab', 'Durchparieren', 'Aufstellen', 'Mustern'] },
  springen: { name: 'Springen', w: { spr: .65, nerv: .2, tempo: .15 }, n: { ausd: .4, zug: .4, gang: .2 }, info: 'Zehn Hindernisse, null Fehler ist das Ziel.', gait: 'canter', v: 6, ride: true, cues: ['Steilsprung', 'Oxer', 'Mauer', 'Triplebarre', 'Schlusssprung'] },
  dressur: { name: 'Dressur', w: { gang: .65, nerv: .25, ext: .1 }, n: { zug: .5, ausd: .5 }, info: 'Lektionen auf den Punkt reiten.', gait: 'trot', v: 2.2, ride: true },
  fahren: { name: 'Kutschefahren', kurz: 'Fahren', w: { zug: .45, nerv: .3, gang: .25 }, n: { ausd: .55, tempo: .45 }, info: 'Mit der Kutsche durch Kegeltore, Wasser und enge Gassen. Die Stunde der Kaltblüter.', gait: 'trot', v: 3.6, drive: true },
  rennen: { name: 'Galopprennen', w: { tempo: .7, ausd: .3 }, n: { nerv: .55, zug: .45 }, info: 'Der Schnellste gewinnt.', gait: 'canter', v: 9, ride: true, cues: ['Start', 'Antritt', 'Einordnen', 'Rhythmus', 'Anschluss halten', 'Luft holen', 'Aufrücken', 'Lücke nutzen', 'Endspurt', 'Ziellinie'] },
  distanz: { name: 'Distanzritt', w: { ausd: .7, nerv: .2, tempo: .1 }, n: { gang: .55, zug: .45 }, info: 'Kräfte einteilen und durchhalten.', gait: 'trot', v: 3.6, ride: true, cues: ['Anreiten', 'Takt finden', 'Gleichmäßig', 'Durchatmen', 'Kräfte sparen', 'Halbzeit', 'Rhythmus', 'Locker bleiben', 'Zulegen', 'Ankunft'] },
  // Gangprüfungen: gang 1 braucht das Gang-Gen von beiden Eltern, gang 2 dazu viel Isländerblut. plus gleicht aus, dass hier nur Gangpferde unter sich sind
  toelt: { name: 'Töltprüfung', kurz: 'Tölt', w: { gang: .45, ausd: .35, nerv: .2 }, info: 'Für Gangpferde: langsames Tempo, Verstärkungen und schnelles Tempo im klaren Viertakt. Jede Rasse zeigt ihren eigenen Gang.', gait: 'toelt', v: 3.5, ride: true, gang: 1, plus: 5, cues: ['Antölten', 'Langsames Tempo', 'Takt halten', 'Handwechsel', 'Langsames Tempo', 'Verstärken', 'Zurückführen', 'Verstärken', 'Schnelles Tempo', 'Durchparieren'] },
  pass: { name: 'Passrennen', kurz: 'Rennpass', w: { tempo: .35, gang: .3, ausd: .2, nerv: .15 }, info: 'Angaloppieren, in den Rennpass legen und bis ins Ziel durchhalten. Wer in den Galopp springt, verliert viel Zeit.', gait: 'pass', v: 8.6, ride: true, gang: 2, plus: 10, cues: ['Start', 'Angaloppieren', 'Geradeaus', 'Sammeln', 'Legen', 'Rennpass', 'Ruhige Hand', 'Takt halten', 'Strecken', 'Ziellinie'] },
  fohlen: { name: 'Fohlenschau', w: { ext: .6, gang: .4 }, info: 'Für Jungpferde unter zwei Jahren.', gait: 'trot', v: 2, cues: ['Aufstellen', 'Losgehen', 'Schritt zeigen', 'Antraben', 'Neben der Mutter', 'Freier Trab', 'Trab zeigen', 'Durchparieren', 'Halten', 'Schlussbild'], young: true }
};
// Wie der Extragang je Rasse heißt: [ruhig, schnell]. Alle anderen tölten
D.gangart = { paso: ['Paso Corto', 'Paso Largo'], peruano: ['Paso Llano', 'Sobreandando'], tennessee: ['Flat Walk', 'Running Walk'], foxtrotter: ['Flat Foot Walk', 'Foxtrott'], rocky: ['Trail Walk', 'Pleasure Gait'], saddlebred: ['Slow Gait', 'Rack'] };
D.gangStationen = b => { const g = D.gangart[b], X = D.disc.toelt.cues; return g ? X.map(c => ({ 'Antölten': 'Anreiten', 'Langsames Tempo': g[0], 'Schnelles Tempo': g[1] })[c] || c) : X; };
// Tempo zu einer Station der Töltprüfung, 1 ist das ruhige Grundtempo
D.gangTempo = c => /^(Schnell|Zulegen)/.test(c) || Object.values(D.gangart).some(g => g[1] === c) ? 1.75 : /^Verst/.test(c) ? 1.5 : /^(Handwechsel|Durchparieren|Zurück|Langer)/.test(c) ? .86 : 1;
// Was gleich kommt: der letzte Eintrag steht immer am Schluss, die anderen wechseln sich ab. Etikett und Szene fragen beide hier nach
// Erster und letzter Name kommen nur einmal vor, die übrigen wechseln sich ab
D.cueAt = (L, i, n) => L.length === n ? L[i] : i === n - 1 ? L[L.length - 1] : i ? L[1 + (i - 1) % (L.length - 2)] : L[0];
/* Was das Pferd zu einem Namen tut: 0 steht, 1 Schritt, 2 Trab, sonst weiter wie bisher */
D.gangZu = n => /Aufstellen|Stillstehen|Halten|Mustern|Schlussbild|Loben|Auflegen/.test(n) ? 0 : /Antreten|Losgehen|Schritt|Durchparieren|Leinen/.test(n) ? 1 : /Trab|traben|Mutter/.test(n) ? 2 : null;
D.koerAblauf = ['Aufstellen', 'Mustern', 'Schritt zeigen', 'Antraben', 'Trab zeigen', 'Aufstellen'];
// Hindernisse: Art und Name. Jeder Parcours wird neu gemischt, der Schlusssprung bleibt am Ende
D.hindernis = { kreuz: 'Kreuzsprung', steil: 'Steilsprung', oxer: 'Oxer', mauer: 'Mauer', tripel: 'Triplebarre', wasser: 'Wassergraben', planken: 'Plankensprung', gatter: 'Gatter', birke: 'Birkenoxer', schluss: 'Schlusssprung' };
/* Jungpferde unter drei Jahren tragen noch keinen Reiter: Übungen vom Boden aus. ab = Alter in Jahreszeiten, lead = eine Person führt */
D.hand = {
  nerv: { n: 'Vertrauensübungen', t: 'Plane, Ball und Flatterband kennenlernen', ab: 4, gait: 'walk', v: 1.3, lead: 1, cues: ['Plane', 'Flatterband', 'Großer Ball', 'Schirm', 'Loben'] },
  ext: { n: 'Führen und Aufstellen', t: 'Höflich mitgehen, ruhig stehen', ab: 4, gait: 'trot', v: 2.3, lead: 1, cues: ['Antreten', 'Halten', 'Stillstehen', 'Antraben', 'Im Trab folgen', 'Durchparieren', 'Halten', 'Antreten', 'Aufstellen', 'Loben'] },
  ausd: { n: 'Spaziergang ins Gelände', t: 'Ohne Reiter die Welt entdecken', ab: 4, gait: 'walk', v: 1.6, lead: 1, cues: ['Losgehen', 'Baumstamm', 'Pfütze', 'Engstelle', 'Heimweg'] },
  gang: { n: 'Stangenarbeit an der Hand', t: 'Taktgefühl für lockere Bewegungen', ab: 8, gait: 'trot', v: 2.3, lead: 1, cues: ['Stange', 'Im Takt', 'Stange', 'Schwung', 'Loben'] },
  spr: { n: 'Freispringen', t: 'Kleine Sprünge ganz ohne Reiter', ab: 8, gait: 'canter', v: 6, free: 1, cues: ['Kreuzsprung', 'Steilsprung', 'Oxer', 'Mauer', 'Schlusssprung'] },
  tempo: { n: 'Freilaufen', t: 'Sich in der Bahn austoben', ab: 8, gait: 'canter', v: 5.2, free: 1, cues: ['Angaloppieren', 'Lange Seite', 'Strecken', 'Austoben', 'Auslaufen'] },
  zug: { n: 'Gewöhnung ans Geschirr', t: 'Gurt und Leinen in aller Ruhe', ab: 8, gait: 'walk', v: 1.4, lead: 1, cues: ['Auflegen', 'Stillstehen', 'Antreten', 'Leinen spüren', 'Halten', 'Antreten', 'Leinen spüren', 'Halten', 'Stillstehen', 'Loben'] }
};
D.tiers = [{ name: 'Dorffest', fee: 30, prize: 240, rep: 0, lvl: 27 }, { name: 'Regional', fee: 70, prize: 540, rep: 30, lvl: 38 }, { name: 'Landesebene', fee: 140, prize: 1080, rep: 130, lvl: 50 }, { name: 'National', fee: 260, prize: 2050, rep: 350, lvl: 63 }, { name: 'Weltklasse', fee: 500, prize: 4200, rep: 800, lvl: 76 }];
D.npc = [
  { id: 'ottilie', name: 'Ottilie Brandt', hof: 'Almhof Brandt', breeds: ['haflinger', 'schwarzwald', 'noriker', 'fjord', 'percheron', 'belgier', 'sueddt', 'freiberger', 'comtois', 'ardenner', 'schleswig', 'boulonnais'], hard: .3, face: { skin: '#f0c3a2', hair: '#d9d6d2', style: 'bun', top: '#5b8a4a', extra: 'scarf' }, hello: 'Komm rein, Kind, der Kuchen ist noch warm.', yes: 'Weil du es bist. Abgemacht!', no: 'Ach nein, davon muss ich meine Hühner füttern.', chat: 'Ottilie erzählt von früher und packt dir Pflaumenkuchen ein.' },
  { id: 'hinnerk', name: 'Hinnerk Petersen', hof: 'Gestüt Deichkrone', breeds: ['hannover', 'trakehner', 'holsteiner', 'oldenburg', 'reitpony', 'duelmen', 'sellef'], hard: .5, face: { skin: '#eab893', hair: '#c99a55', style: 'beard', top: '#2f5d86', extra: 'cap' }, hello: 'Moin.', yes: 'Jo. Passt.', no: 'Nee.', chat: 'Ihr schaut eine Stunde schweigend den Pferden zu. Hinnerk nickt zufrieden.' },
  { id: 'samira', name: 'Samira Al-Nour', hof: 'Oase Al-Nour', breeds: ['araber', 'achal', 'vollblut', 'marwari', 'berber', 'shagya', 'don'], hard: .6, face: { skin: '#b97b52', hair: '#2a2027', style: 'long', top: '#b23a5e', extra: 'ear' }, hello: 'Meine Pferde trinken den Wind. Schau sie dir in Ruhe an.', yes: 'Du hast ein gutes Auge. Einverstanden.', no: 'Dieses Blut ist mehr wert, und das weißt du.', chat: 'Bei Minztee erklärt dir Samira, woran man einen guten Hals erkennt.' },
  { id: 'leopold', name: 'Graf Leopold', hof: 'Schloss Hohenfels', breeds: ['lipizzaner', 'pre', 'friese', 'lusitano', 'camargue', 'kladruber', 'cleveland', 'hackney', 'sorraia', 'gidran', 'merens'], hard: .75, face: { skin: '#f3cdb2', hair: '#6b4a3a', style: 'mous', top: '#4a3a6b', extra: 'hat' }, hello: 'Man empfängt Sie. Treten Sie sich bitte die Stiefel ab.', yes: 'Nun gut. Noblesse oblige.', no: 'Ich bitte Sie. Wir sind doch nicht auf dem Basar.', chat: 'Der Graf zeigt dir die Ahnengalerie. Es sind ausschließlich Pferde.' },
  { id: 'moira', name: "Moira O'Connell", hof: 'Greenfield Farm', breeds: ['tinker', 'connemara', 'shire', 'welshcob', 'exmoor', 'clyde', 'welsha', 'suffolk', 'highland', 'newforest', 'fell', 'dartmoor'], hard: .35, face: { skin: '#f6cfb8', hair: '#c4552a', style: 'curly', top: '#2f7d6b', extra: 'freck' }, hello: 'Na, wen haben wir denn da! Magst du Schecken?', yes: 'Handschlag drauf!', no: 'Netter Versuch, mein lieber Schwan!', chat: 'Moira singt ein Lied über ein Pony, das den Bürgermeister gebissen hat.' },
  { id: 'jack', name: 'Jack Willow', hof: 'Willow Creek Ranch', breeds: ['quarter', 'appaloosa', 'curly', 'rocky', 'paint', 'mustang', 'morgan', 'criollo', 'paso', 'saddlebred', 'tennessee', 'cream', 'foxtrotter', 'peruano', 'falabella'], hard: .5, face: { skin: '#d79c74', hair: '#4a3424', style: 'short', top: '#a8512e', extra: 'cowboy' }, hello: 'Howdy. Setz dich, die Pferde laufen nicht weg.', yes: 'Deal, Partner.', no: 'Sorry, Partner. Der Preis steht.', chat: 'Jack zeigt dir, wie man ein nervöses Pferd nur mit Pfeifen beruhigt.' },
  { id: 'sigrun', name: 'Sigrún Jónsdóttir', hof: 'Hof Nordlicht', breeds: ['islaender', 'shetty', 'knab', 'konik', 'orlow', 'gotland', 'huzule'], hard: .45, face: { skin: '#f7d9c6', hair: '#e8cf8c', style: 'braid', top: '#54779c', extra: 'none' }, hello: 'Hallo! Es regnet quer, also bestes Reitwetter.', yes: 'Gut. Bei dir wird das Pferd es schön haben.', no: 'Nein, das wäre dem Pferd gegenüber nicht fair.', chat: 'Ihr tölt gemeinsam zum Wasserfall. Der Kaffee schwappt nicht über.' },
  { id: 'rudi', name: 'Rudi Zaster', hof: 'Pferdehandel Zaster', breeds: ['*'], hard: .2, face: { skin: '#e9b08a', hair: '#3a3030', style: 'slick', top: '#c8932b', extra: 'gold' }, hello: 'Beste Ware, beste Preise! Frag nicht, woher.', yes: 'Du ruinierst mich! Nimm es mit.', no: 'Da lachen ja die Hufeisen!', chat: 'Rudi verrät dir ein Geschäft, das garantiert nie schiefgeht. Du lehnst dankend ab.' }
];
D.npcBy = Object.fromEntries(D.npc.map(n => [n.id, n]));
D.roles = {
  pfleger: { name: 'Stallhilfe', info: 'Versorgt Pferde, damit du mehr Zeit hast.', wage: 110 },
  trainer: { name: 'Bereiter/in', info: 'Trainiert jede Jahreszeit Pferde nach Trainingsplan.', wage: 190 },
  zucht: { name: 'Zuchtberatung', info: 'Sorgt dafür, dass Fohlen eher die guten Anlagen erben.', wage: 210 },
  kauf: { name: 'Verwaltung', info: 'Drückt Futterkosten, holt bessere Preise und mehr Anfragen.', wage: 170 },
  wart: { name: 'Hofwart/in', info: 'Hält Gebäude in Schuss: viel weniger Schäden, billigere Reparaturen.', wage: 120 }
};
// at: Standort auf dem Hof [x, z, Blickabstand]
D.build = {
  stall: { grp: 0, name: 'Stall', info: 'Mehr Boxen für deine Pferde.', cost: [1500, 5000, 14000], eff: l => `${[6, 10, 16, 24][l]} Boxen`, at: [-11, -13, 19] },
  haus: { grp: 0, name: 'Wohnhaus', info: 'Gut schlafen und gut essen: Du schaffst in jeder Jahreszeit mehr.', cost: [1300, 4200, 11000], eff: l => l ? `Kraft +${l * 3}` : 'Du wohnst in der Sattelkammer', at: [-31, -2.2, 15] },
  scheune: { grp: 0, name: 'Scheune mit Heulager', info: 'Eigenes Heu macht Futter billiger und schützt vor teuren Wintern.', cost: [900, 3200, 8500], eff: l => l ? `Futter −${l * 12} %` : 'Futter zum Marktpreis', at: [-23, -8, 15] },
  automat: { grp: 0, name: 'Futterautomat', info: 'Füttert und tränkt von allein. Spart Stallhilfen.', cost: [1100, 3800, 9000], eff: l => `versorgt ${l * 5} Pferde`, at: [-19.8, -14, 14] },
  fuehr: { grp: 0, name: 'Führanlage', info: 'Bewegt Pferde automatisch im Kreis. Niemand muss mehr von Hand führen.', cost: [2400, 6500], eff: l => l ? `bewegt ${l * 6} Pferde, versorgt ${l * 4}` : 'Führen von Hand', at: [-15.5, .5, 16] },
  weide: { grp: 0, name: 'Weide', info: 'Bessere Wiesen: zufriedene Pferde mit mehr Energie.', cost: [400, 1800], eff: l => `${3 + l} Energie je Jahreszeit`, at: [4, -1, 17] },
  solarium: { grp: 0, name: 'Solarium', info: 'Wärmelampen für müde Muskeln. Danach kostet das Solarium nichts mehr.', cost: [1500, 4000], eff: l => l ? `Erholung +${l * 4} je Jahreszeit, Nutzung kostenlos` : 'Nutzung je 30 Taler', at: [-21.6, 5.5, 12] },
  apotheke: { grp: 0, name: 'Behandlungsraum', info: 'Stallapotheke und ein sauberer Platz für den Tierarzt. Hält auch Sportpferde gesund.', cost: [1500, 4500], eff: l => l ? `Tierarzt −${l * 20} %, Krankheiten −${l * 15} %, Verletzungen −${l * 15} %` : 'Tierarzt zum vollen Preis', at: [-27, 6, 12] },
  platz: { grp: 1, name: 'Reitplatz', info: 'Jedes Training bringt mehr, Fahrtraining besonders.', cost: [1200, 4000, 11000], eff: l => `Training +${l * 20} %`, at: [19.5, 1, 15] },
  parcours: { grp: 1, name: 'Springparcours', info: 'Hindernisse für Springkraft und Gelassenheit.', cost: [900, 3200], eff: l => `Springen, Gelassenheit +${l * 30} %`, at: [19.5, 1, 15] },
  bahn: { grp: 1, name: 'Galoppbahn', info: 'Langes Oval für Tempo und Ausdauer.', cost: [2600, 6500], eff: l => `Tempo, Ausdauer +${l * 30} %`, at: [42, -12, 26] },
  halle: { grp: 1, name: 'Reithalle', info: 'Training auch im Winter ohne Abzug, so weit die Plätze reichen. Gut für Gangwerk und Exterieur.', cost: [5000, 13000], eff: l => l ? `im Winter Platz für ${[0, 5, 7][l]} Pferde, Gang +${l * 25} %` : 'Winter: Training −35 %', at: [3, -14, 23] },
  aqua: { grp: 1, name: 'Aquatrainer', info: 'Trainiert jede Jahreszeit Pferde ganz ohne Personal, gelenkschonend und zusätzlich zu allem anderen.', cost: [9000, 20000], eff: l => l ? `übt jede Jahreszeit eine volle Einheit mit ${l * 3} Pferden` : 'kein automatisches Training', at: [23, -13, 12] },
  fohlen: { grp: 2, name: 'Fohlenstall', info: 'Fohlen starten zutraulicher und mit Vorsprung.', cost: [1200, 3800], eff: l => l ? `Startbonus +${l * 10} %` : 'kein Startbonus', at: [9.4, -10.5, 11] },
  station: { grp: 2, name: 'Zuchtstation', info: 'Mehr Leihanfragen und höhere Decktaxe.', cost: [2500, 7000], eff: l => `Taxe +${l * 15} %`, at: [-29, -15, 14] },
  schule: { grp: 2, name: 'Reitschule', info: 'Festes Einkommen im Hintergrund.', cost: [2000, 7000], eff: l => `${l * 190} Taler je Jahreszeit`, at: [15, -14.5, 13] }
};
// Was vorher stehen muss: Schlüssel ist Anlage und Stufe
D.req = { haus2: [['stall', 1]], haus3: [['stall', 2]], stall2: [['weide', 1]], stall3: [['scheune', 2]], scheune3: [['stall', 2]], automat1: [['scheune', 1]], automat2: [['stall', 1]], fuehr1: [['platz', 1]], parcours1: [['platz', 1]], parcours2: [['platz', 2]], bahn1: [['weide', 1]], platz3: [['halle', 1]], halle1: [['platz', 2]], halle2: [['stall', 2]], aqua1: [['fuehr', 1], ['apotheke', 1]], aqua2: [['solarium', 1]], fohlen1: [['weide', 1]], station1: [['fohlen', 1]], station2: [['apotheke', 1]], schule1: [['platz', 1]], schule2: [['halle', 1]], solarium2: [['fuehr', 1]], apotheke2: [['stall', 1]] };
// Was kaputtgehen kann
D.defect = { haus: 'Im Wohnhaus ist die Heizung ausgefallen', stall: 'Das Stalldach ist undicht', scheune: 'Ins Heulager regnet es hinein', automat: 'Der Futterautomat streikt', fuehr: 'Der Motor der Führanlage ist durchgebrannt', weide: 'Der Weidezaun ist umgeknickt', solarium: 'Die Lampen im Solarium sind durchgebrannt', apotheke: 'Wasserschaden im Behandlungsraum', platz: 'Der Reitplatz steht unter Wasser', parcours: 'Die Hindernisse sind morsch', bahn: 'Die Umzäunung der Galoppbahn ist gebrochen', halle: 'Vom Hallendach haben sich Platten gelöst', aqua: 'Die Pumpe im Aquatrainer ist defekt', fohlen: 'Im Fohlenstall ist die Heizung ausgefallen', station: 'In der Zuchtstation ist das Kühlgerät kaputt', schule: 'Der Schulungsraum hat einen Wasserschaden' };
D.unfit = ['Hufrollenentzündung', 'Arthrose im Sprunggelenk', 'Dämpfigkeit, ein chronischer Husten', 'Kissing Spines, Probleme am Rücken'];
D.buildGroups = ['Stall und Versorgung', 'Trainingsanlagen', 'Zucht und Geschäft'];
D.deco = {
  beete: { name: 'Blumenbeete', cost: 350, rep: 5 }, bank: { name: 'Bank unter der Linde', cost: 500, rep: 5 }, brunnen: { name: 'Steinbrunnen', cost: 1200, rep: 12 },
  fahnen: { name: 'Fahnenmasten', cost: 1800, rep: 15 }, teich: { name: 'Teich', cost: 3500, rep: 25 }, denkmal: { name: 'Pferdedenkmal', cost: 15000, rep: 80 }
};
D.goals = [
  ['foal1', 'Das erste Fohlen kommt zur Welt', 200, s => s.count.foals >= 1], ['show1', 'Bei einer Schau aufs Treppchen kommen', 150, s => s.count.podium >= 1], ['build', 'Eine Anlage bauen oder ausbauen', 150, s => Object.values(s.build).some(v => v > 0)], ['staff', 'Jemanden einstellen', 150, s => s.staff.length > 0],
  ['stud', 'Ein Pferd zur Zucht verleihen', 200, s => s.count.lent >= 1], ['borrow', 'Mit einem geliehenen Pferd züchten', 200, s => s.count.borrowed >= 1], ['friend', 'Eine Freundschaft auf 50 bringen', 300, s => Object.values(s.npc).some(n => n.rel >= 50)],
  ['order', 'Einen Wunsch aus dem Dorf erfüllen', 300, s => s.count.orders >= 1], ['col8', '8 Farben und Merkmale entdecken', 400, s => D.farbZahl(s) >= 8], ['br5', '5 Rassen im Zuchtbuch', 400, s => s.dex.b.length >= 5], ['cross', 'Eine bekannte Kreuzung züchten', 400, s => s.dex.b.some(b => D.crosses.some(c => c.id === b))], ['cross8', '8 anerkannte Kreuzungen züchten', 1500, s => D.crosses.filter(c => s.dex.b.includes(c.id)).length >= 8], ['cross20', '20 anerkannte Kreuzungen züchten', 5000, s => D.crosses.filter(c => s.dex.b.includes(c.id)).length >= 20],
  ['drive', 'Beim Kutschefahren aufs Treppchen kommen', 400, s => s.horses.some(h => h.wins.some(w => w.d === 'fahren'))], ['koer', 'Ein Pferd besteht Körung oder Stutbuchaufnahme', 400, s => (s.count.koer || 0) >= 1], ['klS', 'Ein Pferd bis Klasse S ausbilden', 1500, s => s.horses.some(h => h.edu && Object.values(h.edu).some(v => v >= .88))], ['rar1', 'Eine Rarität züchten', 1500, s => (s.dex.r || []).length >= 1], ['rar4', 'Vier verschiedene Raritäten züchten', 6000, s => (s.dex.r || []).length >= 4], ['toy', 'Das Lieblingsspielzeug eines Pferdes entdecken', 150, s => s.horses.some(h => h.toy && Object.values(h.toy).includes(1))], ['auct', 'Ein Pferd bei einer Auktion verkaufen oder ersteigern', 300, s => (s.count.auct || 0) >= 1],
  ['auto', 'Führanlage und Futterautomat besitzen', 500, s => s.build.fuehr > 0 && s.build.automat > 0], ['prem', 'Ein Pferd bekommt die Staatsprämie', 800, s => s.count.prem >= 1], ['col18', '18 Farben und Merkmale entdecken', 1000, s => D.farbZahl(s) >= 18], ['gear', 'Ein Pferd mit eigenem Sattel oder Geschirr ausstatten', 150, s => s.horses.some(h => h.eq && ['viel', 'dress', 'spring', 'renn', 'wander', 'geschirr'].some(k => h.eq[k]))], ['team', 'Ein farblich passendes Gespann vor die Kutsche spannen', 700, s => !!s.match], ['pet', 'Hund und Katze auf dem Hof haben', 300, s => ['dog', 'cat'].every(k => (s.pets || []).some(p => p.k === k))], ['trick', 'Dem Hofhund alle Tricks beibringen', 800, s => (s.pets || []).some(p => p.tr >= 5)], ['own', 'Eine eigene Rasse gründen', 1000, s => s.custom.length >= 1], ['nat', 'Auf Nationalebene gewinnen', 1500, s => s.count.best >= 4], ['br14', '14 Rassen im Zuchtbuch', 2000, s => s.dex.b.length >= 14], ['world', 'Die Weltklasse gewinnen', 5000, s => s.count.best >= 5], ['col30', '30 Farben und Merkmale entdecken', 5000, s => s.dex.c.length >= 30]
];
D.namesS = 'Wolke Luna Fee Amsel Bella Nora Hazel Ronja Smilla Flora Mira Sternchen Kira Perle Heide Lotte Alma Zora Tinka Runa Freya Maja Ella Birke Emma Holly Salome Aura Vanya Kleo'.split(' ');
D.namesH = 'Sturm Falko Merlin Askan Donner Pascha Apollo Rasmus Odin Hektor Kasimir Loki Baron Nero Taran Bosse Emil Fjalar Zeus Amadeus Ruben Sirius Orkan Valentin Arthos Faruk Milan Titan Samson Rocco'.split(' ');
D.people = 'Jule Bakker|Tom Reuter|Aylin Demir|Fiete Hansen|Klara Voss|Ben Okafor|Greta Lindner|Pawel Nowak|Mila Jansen|Oskar Wendt|Nele Friedrich|Theo Marin|Ida Sommer|Levi Kramer|Yuna Park|Karl Hofer'.split('|');
// Größen nach Stockmaß im Alter von vier Jahren: bis cm, Name, Boxbedarf
D.sizes = [[127, 'Kleinpony', .5], [137, 'Mittelpony', 1], [148, 'Großpony', 1], [170, 'Großpferd', 1], [999, 'sehr großes Pferd', 1]];
/* Ausrüstung je Pferd (Regeln in js/ausruestung.js). d = Disziplin mit Bonus b (Punkte im Turnier), tr = besserer Trainingserfolg, g = Gruppe,
   p = Platz, an dem nur ein Stück sitzt, col/led = Stoff- und Lederfarbe wählbar, c0/l0 = Farbe ab Werk, sz = Preis hängt von der Größe ab */
D.gear = {
  viel: { g: 0, p: 'sattel', n: 'Vielseitigkeitssattel', t: 'Für alles ein bisschen: der ideale erste Sattel.', c: 180, sz: 1, d: { dressur: 1.5, springen: 1.5, distanz: 1, toelt: 1.5, pass: 1 }, tr: .04, led: 1 },
  dress: { g: 0, p: 'sattel', n: 'Dressursattel', t: 'Tiefer Sitz und langes Blatt.', c: 420, sz: 1, d: { dressur: 3, toelt: 3 }, tr: .07, led: 1 }, spring: { g: 0, p: 'sattel', n: 'Springsattel', t: 'Weit vorn geschnitten, viel Bewegungsfreiheit.', c: 420, sz: 1, d: { springen: 3 }, tr: .07, led: 1 },
  renn: { g: 0, p: 'sattel', n: 'Rennsattel', t: 'Kaum schwerer als ein Buch.', c: 300, sz: 1, d: { rennen: 3, pass: 3 }, tr: .05, led: 1 }, wander: { g: 0, p: 'sattel', n: 'Distanzsattel', t: 'Verteilt das Gewicht auf langen Strecken.', c: 360, sz: 1, d: { distanz: 3, toelt: 1.5 }, tr: .06, led: 1 },
  schab: { g: 0, n: 'Schabracke', t: 'Sammle Farben und lege auf, was dir gefällt.', c: 35, col: 1 }, geschirr: { g: 0, n: 'Fahrgeschirr', t: 'Angepasstes Kumt, Leinen und Stränge.', c: 340, sz: 1, d: { fahren: 3 }, tr: .07, led: 1, l0: 2 },
  halfter: { g: 1, n: 'Stallhalfter', t: 'Weich gepolstert, in deiner Lieblingsfarbe.', c: 25, col: 1, trust: 3 }, schau: { g: 1, n: 'Schauhalfter', t: 'Feines Leder mit Messing. Wirkt bei Schauen und Körung.', c: 140, d: { schau: 2, fohlen: 2 }, led: 1 }, trense: { g: 1, p: 'zaum', n: 'Anatomische Trense', t: 'Drückt nirgends, das Pferd bleibt gelassen.', c: 95, d: { dressur: 1, springen: 1, rennen: .5, distanz: 1, toelt: 1, pass: 1 }, trust: 2, led: 1 },
  kandare: { g: 1, p: 'zaum', n: 'Dressurkandare', t: 'Für ganz feine Hilfen. Nützt erst Pferden ab Klasse L.', c: 190, d: { dressur: 2 }, led: 1, l0: 2 }, gebisslos: { g: 1, p: 'zaum', n: 'Gebisslose Zäumung', t: 'Wirkt sanft über die Nase. Viele Pferde lieben sie.', c: 85, d: { distanz: 1.4, springen: .5, toelt: .5 }, trust: 4, led: 1, l0: 1 },
  regen: { g: 2, p: 'decke', n: 'Regendecke', t: 'Hält bei Regen, Sturm und Matsch trocken.', c: 85, col: 1, c0: 1 }, winter: { g: 2, p: 'decke', n: 'Winterdecke', t: 'Wärmt bei Frost und spart im Winter Futter.', c: 120, col: 1, c0: 2 }, fliegen: { g: 2, p: 'decke', n: 'Fliegendecke mit Maske', t: 'Im Sommer Ruhe vor Mücken, wichtig bei Sommerekzem.', c: 75, col: 1, c0: 4 },
  band: { g: 3, p: 'bein', n: 'Bandagen', t: 'Vier weiche Wickel mit Unterlage. Schützen etwas und machen Eindruck in der Dressur.', c: 45, d: { dressur: .5 }, col: 1, c0: 4 }, haube: { g: 3, n: 'Fliegenhaube', t: 'Hält Fliegen und Lärm von den Ohren fern.', c: 35, d: { springen: .4, dressur: .4, fahren: .4 }, col: 1, c0: 1 },
  vorder: { g: 3, n: 'Vorderzeug', t: 'Damit der Sattel auch bergauf und über Sprünge sitzt.', c: 70, d: { springen: .6, distanz: .5 }, led: 1 }, gama: { g: 3, p: 'bein', n: 'Gamaschen und Hufglocken', t: 'Schützen Beine und Ballen, ein Drittel weniger Verletzungen.', c: 80, col: 1, c0: 3 }, schuh: { g: 3, n: 'Hufschuhe', t: 'Schonen weiche Hufe und machen harten Boden erträglich.', c: 120 }, pad: { g: 3, n: 'Lammfell-Unterlage', t: 'Liegt unter dem Sattel. Weniger Druck, müde Rücken erholen sich schneller.', c: 90 }
};
D.gearGroups = ['Sattel und Geschirr', 'Halfter und Trense', 'Decken', 'Schutz und Komfort'];
D.gearCol = [['Bordeaux', '#8e2f45'], ['Marine', '#2c3f63'], ['Tannengrün', '#2f5b45'], ['Schwarz', '#2b2830'], ['Creme', '#e9dfc9'], ['Türkis', '#2f8a8f'], ['Violett', '#6b4a86'], ['Sonnengelb', '#d7a32e'], ['Himmelblau', '#7fb0d6'], ['Rosa', '#d98aa6'], ['Grau', '#8b9099'], ['Orange', '#d06a2c']]; // hinten anfügen, gespeichert wird die Nummer
D.gearLed = [['Dunkelbraun', '#5a3626'], ['Cognac', '#94572f'], ['Schwarz', '#2a2422']];
/* Ausstattung für den ganzen Hof. need = Voraussetzung, ride = Fahrten mit [Grundverdienst, Pferde, Größe von, bis] */
D.outfit = {
  putz: { g: 0, n: 'Putzkasten für Profis', t: 'Gründliches Putzen wirkt beim Turnier doppelt so gut.', c: 90 }, longe: { g: 0, n: 'Longe und Kappzaum', t: 'Jungpferde bis vier Jahre lernen 10 % leichter.', c: 110 }, cava: { g: 0, n: 'Stangen und Cavaletti', t: 'Springen und Gangwerk trainieren 6 % besser.', c: 160 },
  netz: { g: 0, n: 'Heunetze', t: 'Weniger Heu landet im Stroh: Futter −4 %.', c: 120 }, salz: { g: 0, n: 'Salz- und Minerallecksteine', t: 'Pferde werden seltener krank und erholen sich etwas besser.', c: 70 }, box: { g: 0, n: 'Stallapotheke', t: 'Kleine Wunden versorgst du selbst: Tierarzt −10 %.', c: 140 },
  jacke: { g: 0, n: 'Stallstiefel und Wetterjacke', t: 'Warm und trocken durch den Tag: Kraft +1.', c: 180, kraft: 1 },
  quad: { g: 1, n: 'Hofquad', t: 'Kurze Wege auf dem ganzen Hof: Kraft +2.', c: 1500, kraft: 2 }, lader: { g: 1, n: 'Hoflader', t: 'Mist, Heu und Paletten ohne Schleppen: Kraft +3.', c: 4200, need: 'quad', kraft: 3 },
  anh: { g: 1, n: 'Pferdeanhänger', t: 'Entspannt zum Turnier: Starts ermüden deutlich weniger.', c: 900 }, lkw: { g: 1, n: 'Pferdetransporter', t: 'Mit Wohnkabine. Starts ermüden kaum noch, und die Nerven bleiben ruhig.', c: 3800, need: 'anh' },
  pony: { g: 2, n: 'Ponykutsche', t: 'Rundfahrten für Kinder, gezogen von einem Pony.', c: 650, ride: [80, 1, 0, 148] }, wagen: { g: 2, n: 'Ausflugswagen', t: 'Gesellschaftsfahrten durchs Tal mit zwei Pferden.', c: 1400, ride: [165, 2, 138, 999] }, hochzeit: { g: 2, n: 'Hochzeitskutsche', t: 'Weiß und elegant. Ein farblich passendes Gespann bringt am meisten.', c: 3200, need: 'wagen', ride: [300, 2, 145, 999] }, schlitten: { g: 2, n: 'Pferdeschlitten', t: 'Nur bei Schnee, dann ist er der Renner.', c: 800, ride: [260, 1, 125, 999] },
  mara: { g: 2, n: 'Marathonwagen', t: 'Sportkutsche mit Scheibenbremsen: +3 beim Kutschefahren.', c: 1700 }
};
D.outGroups = ['Stall und Training', 'Unterwegs', 'Kutschen'];
/* Wetter je Jahreszeit. w = Häufigkeit, gras/feed/rec/inc/trust = Zuschläge am Ende der Jahreszeit, ill = Krankheitsrisiko,
   train = Wirkung von Training im Freien, wet = Boden (1 tief, -1 hart), storm = Gefahr für Anlagen, prep = mögliche Vorsorge.
   v = Bild: Wolken, Regen, Wind, Nebel, Schnee, Nässe, Hitze */
D.weather = [
  [{ k: 'mild', w: 4, n: 'Milder Frühling', s: 'Mild', i: 'wolke', t: 'Sonne und Wolken wechseln sich ab. Das Gras wächst gut.', gras: 3, trust: 1, v: { cloud: .45, wind: .3 } },
   { k: 'sonne', w: 2, n: 'Sonniger Frühling', s: 'Sonnig', i: 'sonne', t: 'Viel Sonne tut Mensch und Tier gut.', gras: 1, rec: 4, inc: 40, wet: -1, v: { cloud: .12, wind: .2 } },
   { k: 'regen', w: 3, n: 'Nasser Frühling', s: 'Regen', i: 'regen', t: 'Es regnet oft. Die Wiesen schießen in die Höhe, der Boden ist tief.', gras: 8, train: .92, ill: 1.1, inc: -40, wet: 1, prep: ['Trockene Einstreu', 'Trockene Boxen halten Hufe und Atemwege gesund'], v: { cloud: .9, rain: .8, wind: .4, wet: 1 } },
   { k: 'frost', w: 2, n: 'Später Frost', s: 'Spätfrost', i: 'frost', t: 'Nächte unter null bremsen das junge Gras.', gras: -9, feed: .03, ill: 1.12, prep: ['Zufüttern und eindecken', 'Heu am Morgen schont das gefrorene Gras'], v: { cloud: .3, wind: .15, fog: .35, snow: .22 } }],
  [{ k: 'sonne', w: 4, n: 'Sonniger Sommer', s: 'Sonnig', i: 'sonne', t: 'Bestes Heuwetter, und auf dem Hof ist viel los.', feed: -.04, inc: 70, wet: -1, v: { cloud: .22, wind: .2 } },
   { k: 'hitze', w: 2.5, n: 'Hitzewelle', s: 'Hitze', i: 'hitze', t: 'Drückende Hitze. Das Gras verdorrt, die Pferde ermüden schnell.', gras: -12, rec: -9, train: .85, ill: 1.3, wet: -1, prep: ['Schatten und viel Wasser', 'Schattenplanen und volle Tränken halten die Pferde fit'], v: { cloud: .05, wind: .05, heat: 1 } },
   { k: 'gewitter', w: 2, n: 'Gewittersommer', s: 'Gewitter', i: 'blitz', t: 'Schwüle Tage enden oft mit Blitz und Donner.', gras: 5, train: .95, trust: -2, storm: .17, prep: ['Dächer sichern', 'Lose Ziegel und Zäune befestigen, bevor es kracht'], v: { cloud: 1, rain: 1, wind: .9, wet: .8, storm: 1 } },
   { k: 'regen', w: 2, n: 'Verregneter Sommer', s: 'Regen', i: 'regen', t: 'Das Heu wird kaum trocken, dafür steht das Gras hoch.', gras: 9, feed: .07, train: .92, inc: -60, wet: 1, prep: ['Heu rechtzeitig einfahren', 'Mit Helfern kommt das Heu noch trocken unter Dach'], v: { cloud: .92, rain: .75, wind: .35, wet: 1 } }],
  [{ k: 'gold', w: 4, n: 'Goldener Herbst', s: 'Golden', i: 'sonne', t: 'Milde Luft und klare Sicht, die schönste Zeit zum Ausreiten.', rec: 4, trust: 1, inc: 70, v: { cloud: .18, wind: .25 } },
   { k: 'sturm', w: 2.5, n: 'Herbststürme', s: 'Sturm', i: 'wind', t: 'Kräftiger Wind rüttelt an Dächern und Zäunen.', train: .9, trust: -1, storm: .25, prep: ['Dächer sichern', 'Lose Ziegel und Zäune befestigen, bevor der Wind kommt'], v: { cloud: .8, rain: .25, wind: 1.6, wet: .4 } },
   { k: 'nebel', w: 2, n: 'Nebeliger Herbst', s: 'Nebel', i: 'nebel', t: 'Morgens liegt dichter Nebel über den Weiden.', train: .95, ill: 1.1, inc: -20, v: { cloud: .7, wind: .05, fog: 1, wet: .3 } },
   { k: 'regen', w: 2.5, n: 'Regenherbst', s: 'Regen', i: 'regen', t: 'Dauerregen macht die Weiden matschig.', gras: -5, train: .9, ill: 1.15, inc: -30, wet: 1, prep: ['Trockene Einstreu', 'Trockene Boxen und feste Wege gegen Mauke'], v: { cloud: .95, rain: .9, wind: .5, wet: 1 } }],
  [{ k: 'schnee', w: 4, n: 'Verschneiter Winter', s: 'Schnee', i: 'schnee', t: 'Dicker Schnee, und die Pferde toben darin herum.', trust: 2, inc: 60, train: .95, v: { cloud: .6, wind: .2, snow: 1, flakes: 1 } },
   { k: 'frost', w: 2.5, n: 'Klirrende Kälte', s: 'Frost', i: 'frost', t: 'Die Tränken frieren zu, und die Pferde brauchen mehr Heu.', feedK: 1.18, ill: 1.18, train: .9, wet: -1, prep: ['Tränken beheizen', 'Warmes Wasser beugt Koliken vor'], v: { cloud: .15, wind: .15, fog: .3, snow: .8 } },
   { k: 'matsch', w: 2.5, n: 'Matschwinter', s: 'Matsch', i: 'regen', t: 'Zu warm für Schnee: Regen, Pfützen und tiefer Boden.', gras: -6, ill: 1.25, train: .88, wet: 1, prep: ['Wege befestigen', 'Trockene Plätze am Zaun schonen die Hufe'], v: { cloud: .95, rain: .6, wind: .4, snow: .16, wet: 1 } },
   { k: 'sonne', w: 2, n: 'Sonniger Winter', s: 'Sonnig', i: 'sonne', t: 'Kalte, klare Tage mit viel Sonne.', rec: 5, inc: 30, v: { cloud: .1, wind: .1, snow: .75 } }]
];
/* Hund und Katze. h = Schulterhöhe in m, leg = Beinlänge, ear = Ohrform, fur = Felllänge, coats = Fellfarben [Name, Grundfarbe, zweite Farbe, Zeichnung] */
D.dogs = [
  { k: 'border', n: 'Border Collie', h: .53, hw: .5, leg: 1, bulk: .35, ear: 'kipp', fur: .75, sn: .5, tail: 1, coats: [['schwarz-weiß', '#1f1c20', '#f4f1ea', 'collie'], ['braun-weiß', '#6b3f27', '#f4f1ea', 'collie'], ['blue merle', '#7d8794', '#f1efe9', 'merle']] },
  { k: 'golden', n: 'Golden Retriever', h: .585, hw: .535, leg: 1, bulk: .6, ear: 'hang', fur: .8, sn: .5, tail: 1, coats: [['golden', '#b8925c', '#dcc39a', 'hell'], ['creme', '#dccaa8', '#f0e6d2', 'hell'], ['dunkelgold', '#94683f', '#bd9468', 'hell']] },
  { k: 'berner', n: 'Berner Sennenhund', h: .67, hw: .615, leg: 1, bulk: .9, ear: 'hang', fur: .9, sn: .45, tail: 1, coats: [['dreifarbig', '#1d191b', '#f4f1ea', 'berner']] },
  { k: 'dackel', n: 'Dackel', h: .26, hw: .24, leg: .52, bulk: .45, ear: 'hang', fur: .05, sn: .75, tail: .2, coats: [['rot', '#7d4a2e', '#96633f', 'hell'], ['schwarz mit Loh', '#1f1a1a', '#a0602f', 'loh']] },
  { k: 'jack', n: 'Jack Russell', h: .3, hw: .275, leg: .9, bulk: .4, ear: 'kipp', fur: .1, sn: .45, tail: .1, coats: [['weiß mit braunem Kopf', '#f3efe6', '#9a5a2c', 'platte'], ['weiß mit schwarzem Kopf', '#f3efe6', '#2a2426', 'platte']] },
  { k: 'schaefer', n: 'Schäferhund', h: .625, hw: .575, leg: 1, bulk: .55, ear: 'steh', fur: .5, sn: .65, tail: .9, coats: [['schwarz mit Loh', '#2a2422', '#a08058', 'sattel'], ['grau gewolkt', '#6f665c', '#a99d8a', 'sattel']] },
  { k: 'spitz', n: 'Deutscher Großspitz', h: .46, leg: .96, bulk: .55, ear: 'spitz', fur: 1, sn: .04, tail: 1, coats: [['schwarz', '#29262a', '#29262a', 'uni'], ['weiß', '#f3f0e8', '#f3f0e8', 'uni'], ['schwarz-weiß gescheckt', '#f3f0e8', '#1f1b1e', 'platte']] },
  { k: 'labrador', n: 'Labrador Retriever', h: .565, hw: .55, leg: 1, bulk: .7, ear: 'hang', fur: .14, sn: .5, tail: .4, coats: [['gelb', '#cdb48c', '#e8d8ba', 'hell'], ['hellcreme', '#e6dcc8', '#f4eee1', 'hell'], ['fuchsrot', '#a26c42', '#c09064', 'hell'], ['schwarz', '#1f1c1d', '#1f1c1d', 'uni'], ['schokobraun', '#4d3325', '#4d3325', 'uni']] },
  { k: 'scottie', n: 'Scottish Terrier', h: .275, hw: .26, leg: .62, bulk: .55, ear: 'steh', fur: .72, sn: .7, tail: .5, coats: [['schwarz', '#201e20', '#201e20', 'uni'], ['weizenfarben', '#cbb58f', '#e4d6b9', 'hell'], ['gestromt', '#4a3d31', '#211d1c', 'streif']] },
  { k: 'westie', n: 'West Highland White Terrier', h: .285, hw: .27, leg: .70, bulk: .5, ear: 'steh', fur: .74, sn: .4, tail: .5, coats: [['weiß', '#f3f0e9', '#f3f0e9', 'uni']] },
  { k: 'aussie', n: 'Australian Shepherd', h: .545, hw: .495, leg: 1, bulk: .45, ear: 'kipp', fur: .78, sn: .5, tail: 1, coats: [['blue merle', '#8a919b', '#f1efe9', 'aussie'], ['red merle', '#b08a72', '#f3efe6', 'aussie'], ['schwarz mit Loh und Weiß', '#201c1e', '#f4f1ea', 'aussie']] },
  { k: 'dalmat', n: 'Dalmatiner', h: .59, hw: .57, leg: 1, bulk: .45, ear: 'hang', fur: .06, sn: .55, tail: .2, coats: [['weiß mit schwarzen Tupfen', '#f3f0ea', '#1f1c1d', 'tupf'], ['weiß mit braunen Tupfen', '#f3f0ea', '#55372a', 'tupf']] },
  { k: 'hovawart', n: 'Hovawart', h: .665, hw: .615, leg: 1, bulk: .7, ear: 'hang', fur: .72, sn: .5, tail: 1, coats: [['blond', '#c6a87a', '#e4d2b0', 'hell'], ['schwarz', '#1e1b1c', '#1e1b1c', 'uni'], ['schwarzmarken', '#1f1b1b', '#a98a5e', 'loh']] },
  { k: 'dobermann', n: 'Dobermann', h: .70, hw: .655, leg: 1, bulk: .55, ear: 'hang', fur: .05, sn: .7, tail: .3, coats: [['schwarz mit rotem Brand', '#1b1819', '#8f5029', 'loh'], ['braun mit rotem Brand', '#4b2e22', '#9a5b31', 'loh']] },
  { k: 'rottweiler', n: 'Rottweiler', h: .65, hw: .60, leg: 1, bulk: .95, ear: 'hang', fur: .12, sn: .4, tail: .4, coats: [['schwarz mit braunem Brand', '#1c1919', '#8a4c26', 'loh']] },
  { k: 'husky', n: 'Siberian Husky', h: .57, hw: .53, leg: 1, bulk: .55, ear: 'steh', fur: .6, sn: .5, tail: 1, coats: [['schwarz-weiß', '#2b2b30', '#f3f1ec', 'husky'], ['grau-weiß', '#7b7f86', '#f3f1ec', 'husky'], ['kupferrot-weiß', '#96603f', '#f5f0e6', 'husky']] },
  { k: 'collie', n: 'Langhaarcollie', h: .585, hw: .535, leg: 1, bulk: .5, ear: 'kipp', fur: .9, sn: .7, tail: 1, coats: [['zobel-weiß', '#a87443', '#f5f1e8', 'collie'], ['dreifarbig', '#201c1e', '#f4f1ea', 'aussie'], ['blue merle', '#8a919b', '#f1efe9', 'aussie']] },
  { k: 'beagle', n: 'Beagle', h: .385, hw: .36, leg: .92, bulk: .55, ear: 'hang', fur: .08, sn: .5, tail: .3, coats: [['dreifarbig', '#231e1e', '#f4f0e8', 'beagle'], ['zitronenfarben-weiß', '#f4f0e6', '#cfa36a', 'platte']] },
  { k: 'corgi', n: 'Welsh Corgi Pembroke', h: .285, hw: .27, leg: .54, bulk: .6, ear: 'steh', fur: .4, sn: .5, tail: .6, coats: [['rot-weiß', '#b27440', '#f5f1e8', 'collie'], ['zobel-weiß', '#8a5f3c', '#f5f1e8', 'collie'], ['dreifarbig', '#211c1d', '#f4f1ea', 'aussie']] },
  { k: 'cocker', n: 'Englischer Cocker Spaniel', h: .40, hw: .385, leg: .92, bulk: .55, ear: 'hang', fur: .7, sn: .5, tail: .6, coats: [['goldfarben', '#ad7440', '#c9965f', 'hell'], ['schwarz', '#1f1b1d', '#1f1b1d', 'uni'], ['orange-weiß', '#f3efe6', '#b8763f', 'platte']] },
  { k: 'whippet', n: 'Whippet', h: .49, hw: .455, leg: 1, bulk: .2, ear: 'hang', fur: .03, sn: .8, tail: .1, coats: [['sandfarben', '#c3a077', '#e6d6bb', 'hell'], ['blau', '#6b737d', '#6b737d', 'uni'], ['gestromt', '#7d5f42', '#2d2522', 'streif'], ['weiß mit rehbraunen Platten', '#f3efe7', '#b98f62', 'platte']] },
  { k: 'zschnauz', n: 'Zwergschnauzer', h: .335, hw: .315, leg: .92, bulk: .55, ear: 'kipp', fur: .55, sn: .5, tail: .3, coats: [['pfeffersalz', '#74716e', '#cbc6bc', 'loh'], ['schwarz-silber', '#201e20', '#d3cfc6', 'loh'], ['schwarz', '#211f21', '#211f21', 'uni']] },
  { k: 'papillon', n: 'Papillon', h: .27, hw: .26, leg: .96, bulk: .2, ear: 'steh', fur: .8, sn: .3, tail: 1, coats: [['weiß mit braunen Platten', '#f5f2ea', '#8d5631', 'platte'], ['weiß mit schwarzen Platten', '#f5f2ea', '#231e20', 'platte']] },
  { k: 'zspitz', n: 'Zwergspitz', h: .215, leg: .92, bulk: .55, ear: 'spitz', fur: 1, sn: .02, tail: 1, coats: [['orange', '#bf8347', '#e6c696', 'hell'], ['schwarz', '#29262a', '#29262a', 'uni'], ['creme', '#dfcaa4', '#f0e4cc', 'hell']] },
  { k: 'yorkie', n: 'Yorkshire Terrier', h: .215, hw: .205, leg: .84, bulk: .25, ear: 'steh', fur: .9, sn: .2, tail: .8, coats: [['stahlblau mit Tan', '#474c54', '#b07b47', 'yorki']] },
  { k: 'chihuahua', n: 'Chihuahua', h: .20, hw: .185, leg: .94, bulk: .25, ear: 'steh', fur: .08, sn: .15, tail: .3, coats: [['rehbraun', '#ba8d5c', '#e8d3ae', 'hell'], ['creme', '#dccaa6', '#f1e7d2', 'hell'], ['schwarz mit Loh', '#221c1c', '#a0673a', 'loh'], ['weiß mit braunen Platten', '#f4f0e8', '#a06a3e', 'platte']] },
  { k: 'neufi', n: 'Neufundländer', h: .71, hw: .66, leg: .96, bulk: 1, ear: 'hang', fur: .95, sn: .4, tail: 1, coats: [['schwarz', '#1e1b1d', '#1e1b1d', 'uni'], ['braun', '#4a3024', '#4a3024', 'uni'], ['weiß-schwarz', '#f2efe8', '#201c1e', 'platte']] },
  { k: 'leonberger', n: 'Leonberger', h: .76, hw: .70, leg: 1, bulk: .85, ear: 'hang', fur: .9, sn: .5, tail: 1, coats: [['löwengelb mit schwarzer Maske', '#b78c5a', '#231c1a', 'maske'], ['rotbraun mit schwarzer Maske', '#8f5c36', '#211a18', 'maske']] },
  { k: 'bernhard', n: 'Bernhardiner', h: .80, hw: .725, leg: 1, bulk: 1, ear: 'hang', fur: .7, sn: .35, tail: 1, coats: [['weiß mit rotbraunem Mantel', '#94532f', '#f5f1e8', 'mantel']] },
  { k: 'wolfshund', n: 'Irischer Wolfshund', h: .84, hw: .76, leg: 1, bulk: .5, ear: 'hang', fur: .6, sn: .8, tail: .6, coats: [['grau', '#8b8883', '#b7b3ab', 'hell'], ['weizenfarben', '#c0a77e', '#dccbab', 'hell'], ['grau gestromt', '#77716a', '#3b3734', 'streif']] },
  { k: 'dogge', n: 'Deutsche Dogge', h: .84, hw: .77, leg: 1, bulk: .7, ear: 'hang', fur: .03, sn: .7, tail: .2, coats: [['gelb mit schwarzer Maske', '#c29a66', '#1f1a1b', 'maske'], ['blau', '#626b76', '#626b76', 'uni'], ['schwarz', '#1d1a1c', '#1d1a1c', 'uni'], ['gestromt', '#b08b5b', '#2a2320', 'streif'], ['schwarz-weiß gefleckt', '#f1eee7', '#1f1c1e', 'harlekin']] },
  { k: 'wolf', n: 'Wolf', wild: 1, h: .80, hw: .70, leg: 1, bulk: .55, ear: 'steh', fur: .75, sn: .7, tail: 1, coats: [['graubraun', '#a3957f', '#d8cdb9', 'wolf'], ['hellgrau', '#c0bdb6', '#e0dacd', 'wolf']] },
  { k: 'fuchs', n: 'Rotfuchs', wild: 1, h: .385, hw: .36, leg: .98, bulk: .2, ear: 'steh', fur: .8, sn: .6, tail: 1, coats: [['rot', '#b3632c', '#f1ebe0', 'fuchs']] },
  { k: 'misch', n: 'Mischling', h: .45, hw: .42, leg: .95, bulk: .5, ear: 'kipp', fur: .55, sn: .5, tail: .7, coats: [['braun mit weißer Brust', '#7a4a2a', '#f1ebe0', 'collie'], ['sandfarben', '#c2a074', '#e6d3b0', 'hell'], ['schwarz mit Loh', '#231d1d', '#9c6132', 'loh'], ['gestromt', '#5f452f', '#2b2320', 'streif'], ['weiß gefleckt', '#f0ebe1', '#8a5a34', 'platte']] }
];
// Katzenfarben: Glückskatze und Schildpatt gibt es nur bei Kätzinnen, rote Katzen sind meistens Kater, weil Rot auf dem X-Chromosom liegt
D.cats = [['braun getigert', '#857661', '#2c2621', 'tabby', 3, 3], ['grau getigert', '#8b8a86', '#3a3836', 'tabby', 3, 3], ['schwarz', '#1d1a1e', '#1d1a1e', 'uni', 2, 2], ['schwarz-weiß', '#1f1c20', '#f5f2ec', 'smoking', 2.5, 2.5], ['grau', '#6e747d', '#6e747d', 'uni', 1, 1], ['weiß', '#f3f0ea', '#f3f0ea', 'uni', .8, .8], ['rot getigert', '#c69a6c', '#96653c', 'tabby', 1, 3], ['rot-weiß', '#c69a6c', '#f5f1e8', 'smoking', .5, 1.6], ['Glückskatze', '#f4f0e8', '#1f1b1d', 'glueck', 2, 0], ['Schildpatt', '#231c1c', '#a06f42', 'schild', 1.6, 0]];
/* Katzenrassen und wilde Katzen: h Schulterhöhe Kater, hw Kätzin. Ohne Rasse (b fehlt) gelten die Farben der Hauskatze oben. Höchstens zehn Farben je Rasse, dann bleiben Spielstände auch in älteren Fassungen gültig.
   Points (dunkle Ohren, Maske, Beine, Rute) entstehen, weil das Fell nur an den kühleren Körperstellen Farbe bildet */
D.catB = [
  { k: 'siam', n: 'Siamkatze', h: .29, hw: .265, fur: .05, coats: [['Seal Point', '#d9c8ad', '#2d211c', 'point'], ['Blue Point', '#dcdcd9', '#5d6672', 'point'], ['Chocolate Point', '#e8dcc8', '#6b4430', 'point']] },
  { k: 'birma', n: 'Heilige Birma', h: .285, hw: .26, fur: .85, coats: [['Seal Point mit weißen Handschuhen', '#ddceb6', '#33251f', 'pointh'], ['Blue Point mit weißen Handschuhen', '#e0dfdb', '#616a76', 'pointh']] },
  { k: 'ragdoll', n: 'Ragdoll', h: .325, hw: .29, fur: .9, coats: [['Seal Bicolour', '#d8c9b2', '#3a2b24', 'pointv'], ['Blue Bicolour', '#dddcd8', '#646c78', 'pointv'], ['Seal Point', '#d6c6ae', '#33251f', 'point']] },
  { k: 'mainecoon', n: 'Maine Coon', h: .36, hw: .32, fur: .95, coats: [['braun getigert', '#8a7356', '#2a221d', 'tabby'], ['braun getigert mit Weiß', '#8a7356', '#2a221d', 'tabbyw'], ['silber getigert', '#a7a6a3', '#33302f', 'tabby'], ['rot getigert mit Weiß', '#c08d58', '#8a5630', 'tabbyw'], ['schwarz', '#1f1b1e', '#1f1b1e', 'uni']] },
  { k: 'norweger', n: 'Norwegische Waldkatze', h: .33, hw: .295, fur: .95, coats: [['grau getigert mit Weiß', '#8d8b86', '#34312f', 'tabbyw'], ['braun getigert', '#857055', '#2b231e', 'tabby'], ['schwarz-weiß', '#1f1c20', '#f5f2ec', 'smoking'], ['rot getigert', '#c0905f', '#8d5b35', 'tabby']] },
  { k: 'sibir', n: 'Sibirische Katze', h: .315, hw: .28, fur: .92, coats: [['grau getigert', '#8a8883', '#37342f', 'tabby'], ['braun getigert mit Weiß', '#85704f', '#2c241d', 'tabbyw'], ['Neva Masquarade', '#dacbb4', '#4a3b33', 'point']] },
  { k: 'bkh', n: 'Britisch Kurzhaar', h: .30, hw: .27, fur: .30, coats: [['blau', '#707a87', '#707a87', 'uni'], ['lilac', '#b3a59d', '#b3a59d', 'uni'], ['silber getigert', '#b4b3b0', '#4a4745', 'tabby']] },
  { k: 'bengal', n: 'Bengalkatze', h: .30, hw: .27, fur: .04, coats: [['braun getupft', '#b98c55', '#2b1d15', 'rosette'], ['silber getupft', '#bdbbb6', '#312d2c', 'rosette']] },
  { k: 'manul', n: 'Manul (Pallaskatze)', wild: 1, h: .28, hw: .26, fur: 1, coats: [['steppengrau', '#a39783', '#2b2522', 'manul']] },
  { k: 'nebel', n: 'Nebelparder', wild: 1, h: .54, hw: .47, fur: .12, coats: [['ockergelb mit Wolkenflecken', '#c0a573', '#2a211c', 'nebel']] },
  { k: 'luchs', n: 'Luchs', wild: 1, h: .64, hw: .57, fur: .45, coats: [['graubraun getupft', '#b49a74', '#3a2c22', 'luchs']] }
];
// Fellangabe [Name, Grundfarbe, Zeichnung, Art] einer Katze, mit oder ohne Rasse
D.catF = p => { const B = p.b && D.catB.find(b => b.k === p.b); return B ? B.coats[p.c] || B.coats[0] : D.cats[p.c]; };
D.petCh = {
  dog: { wach: ['wachsam', 'Bellt, bevor jemand anderes etwas merkt.', ['trick']], spiel: ['verspielt', 'Hat immer einen Ball im Maul.', ['ball']], ruhig: ['gemütlich', 'Liegt am liebsten in der Sonne.', ['streicheln']], klug: ['gelehrig', 'Lernt Tricks im Handumdrehen.', ['trick']], treu: ['treu', 'Weicht den Pferden nicht von der Seite.', ['streicheln', 'ball']] },
  cat: { jagd: ['Mäusejägerin', 'Vor diesen Pfoten ist keine Maus sicher.', ['angel']], schmus: ['verschmust', 'Schnurrt, sobald jemand hinsieht.', ['streicheln']], eigen: ['eigenwillig', 'Kommt, wann es passt, und keine Minute früher.', ['leckerli']], frech: ['frech', 'Klaut auch mal ein Pausenbrot.', ['angel', 'leckerli']], faul: ['verschlafen', 'Schläft auf dem wärmsten Heuballen.', ['streicheln']] },
  // Wildtiere: dieselben Schlüssel wie oben, damit ein Spielstand auch in älteren Fassungen lesbar bleibt
  wild: { wach: ['aufmerksam', 'Hört jedes Rascheln, lange bevor du es hörst.', ['futter']], klug: ['neugierig', 'Untersucht alles Neue, aber immer mit Abstand.', ['spur']], ruhig: ['zurückhaltend', 'Schaut lieber zu, als mittendrin zu sein.', ['schauen']], jagd: ['geduldig', 'Kann sehr lange vor demselben Mauseloch warten.', ['futter']], eigen: ['scheu', 'Zeigt sich, wann es passt.', ['schauen']], faul: ['dämmerungsaktiv', 'Verschläft den Tag und wird erst am Abend munter.', ['spur']] }
};
/* Wissenswertes zu jeder Rasse, eine Zeile, nur Belegtes */
D.tierInfo = {
  border: 'Hütet Schafe mit festem Blick und geduckter Haltung.', golden: 'Wurde in Schottland gezüchtet, um Enten aus dem Wasser zu holen.', berner: 'Zog auf Schweizer Höfen früher den Milchkarren.', dackel: 'Die kurzen Beine passen in den Dachsbau. Daher auch der Name Dachshund.', jack: 'Klein genug für den Fuchsbau und lauffreudig genug für einen langen Ausritt.', schaefer: 'War zuerst Hütehund. Heute arbeitet er oft bei Polizei und Rettung.', spitz: 'Bewachte früher Höfe und Weinberge. Heute ist er selten geworden und gilt als gefährdete Haustierrasse.', labrador: 'Seine Vorfahren halfen Fischern in Neufundland, Netze und Fische einzuholen.', scottie: 'Grub in Schottland nach Fuchs und Dachs. Sein Fell ist doppelt und wetterfest.', westie: 'Er soll weiß sein, damit man ihn bei der Jagd nicht mit dem Fuchs verwechselt. So erzählt man es jedenfalls.', aussie: 'Kommt trotz des Namens aus den USA.', dalmat: 'Lief früher neben Kutschen her. Die Tupfen zeigen sich erst einige Tage nach der Geburt.', hovawart: 'Der Name bedeutet Hofwächter.', misch: 'Jeder ein Einzelstück.',
  dobermann: 'Benannt nach dem Züchter Louis Dobermann aus Apolda. Ohren und Rute bleiben, wie sie sind: Kupieren ist in Deutschland verboten.', rottweiler: 'Trieb in Rottweil das Vieh für die Metzger und hieß deshalb Metzgerhund.', husky: 'Zieht Schlitten über weite Strecken und heult lieber, als zu bellen.', collie: 'Ein schottischer Hütehund. Das lange Fell schützt vor Regen und Wind.', beagle: 'Ein Meutehund mit feiner Nase. An Flughäfen spürt er verbotene Lebensmittel im Gepäck auf.', corgi: 'Trieb in Wales die Rinder, indem er ihnen in die Fersen zwickte.', cocker: 'Stöberte Waldschnepfen auf, auf Englisch woodcock. Daher der Name.', whippet: 'Schafft auf kurzer Strecke mehr als 50 Kilometer in der Stunde.', zschnauz: 'Hielt früher Bauernhöfe frei von Ratten und Mäusen.', papillon: 'Der Name heißt auf Französisch Schmetterling, wegen der Ohren.', zspitz: 'Der kleinste Deutsche Spitz, höchstens 24 Zentimeter hoch.', yorkie: 'Fing in englischen Fabriken Ratten, lange bevor er Schleifen trug.', chihuahua: 'Die kleinste Hunderasse der Welt, benannt nach einem Bundesstaat in Mexiko.', neufi: 'Ein begeisterter Schwimmer. Viele werden als Wasserrettungshunde ausgebildet.', leonberger: 'Kommt aus Leonberg und soll dem Löwen im Stadtwappen ähneln.', bernhard: 'Half Mönchen am Großen Sankt Bernhard, Verirrte im Schnee zu finden. Das Fässchen am Hals ist eine Legende.', wolfshund: 'Einer der größten Hunde der Welt: Rüden messen mindestens 79 Zentimeter.', dogge: 'Rüden sind mindestens 80 Zentimeter hoch, und trotzdem oft sanfte Riesen.',
  siam: 'Kommt fast weiß zur Welt. Dunkel wird das Fell nur dort, wo der Körper kühler ist.', birma: 'Du erkennst sie an den vier weißen Pfoten und den blauen Augen.', ragdoll: 'Der Name heißt Stoffpuppe, weil viele sich beim Tragen ganz weich machen.', mainecoon: 'Stammt aus dem US-Staat Maine und ist erst mit drei bis fünf Jahren ausgewachsen.', norweger: 'Ihr Fell weist Wasser ab. Klettern kann sie ausgezeichnet.', sibir: 'Kommt aus Russland und trägt im Winter ein besonders dichtes Fell.', bkh: 'Das Fell ist so dicht, dass es absteht wie Plüsch.', bengal: 'Unter ihren Vorfahren war die Asiatische Leopardkatze. Daher die Tupfen.',
  wolf: 'Der Stammvater aller Hunde. Er heult oft und bellt nur selten.', fuchs: 'Frisst vor allem Mäuse und hört sie sogar unter dem Schnee.', manul: 'Lebt in Zentralasien, hat runde Pupillen und eines der dichtesten Felle aller Wildkatzen.', nebel: 'Hat, am Körper gemessen, die längsten Eckzähne aller Katzen und klettert kopfüber am Stamm hinab.', luchs: 'Die größte Wildkatze Europas. Die breiten Pfoten wirken im Schnee wie Schneeschuhe.'
};
D.petDo = { dog: { streicheln: ['Streicheln', 'Bauch kraulen geht immer'], ball: ['Ball werfen', 'Einmal quer über den Hof'], trick: ['Trick üben', 'Mit Geduld und Leckerli'] }, cat: { streicheln: ['Streicheln', 'Wenn sie denn will'], angel: ['Spielangel', 'Für kleine Jäger'], leckerli: ['Leckerli geben', 'Bestechung hilft'] }, wild: { schauen: ['Still beobachten', 'Abstand schafft Vertrauen'], futter: ['Futter verstecken', 'Suchen hält wach und klug'], spur: ['Duftspur legen', 'Neue Gerüche sind ein Abenteuer'] } };
D.wildRep = 150; // so viel Ansehen braucht die Wildtierstation
D.tricks = ['Sitz', 'Pfote geben', 'Rolle', 'Slalom', 'Ponyreiten'];
D.petN = { dogs: 'Bella Nala Luna Emmi Frieda Kira Paula Lotta Wilma Mila Hilde Amy Cleo Maja', dogh: 'Bello Balu Sam Rocky Anton Oskar Buddy Fiete Carlo Emil Henry Bruno Paul Watson', cats: 'Mia Minka Lilly Molly Mimi Frau_Schmidt Pünktchen Nora Kitty Flocke', cath: 'Felix Moritz Carlo Garfield Simba Leo Kater_Karlo Tiger Oskar Findus', wilds: 'Taiga Raya Yuma Kaja Nuri Sura Tessa Ronja', wildh: 'Timber Altai Nanuk Baikal Raik Tarek Jaro Finn' };
D.seasons = ['Frühling', 'Sommer', 'Herbst', 'Winter'];
// Drei Ausbildungswege und die Klassen von E bis S
D.dirs = ['dressur', 'springen', 'fahren'];
D.classes = [[.88, 'S'], [.70, 'M'], [.50, 'L'], [.30, 'A'], [.12, 'E'], [0, 'roh']];
/* Verletzungen und Krankheiten: Name, Pause in Jahreszeiten (0 = nur diese), Tierarztkosten, Häufigkeit, Erklärung.
   ab: erst ab dieser Müdigkeit, x: Umstände, die es wahrscheinlicher machen. */
// Sehr selten bei Training und Turnier: heilt gut aus, aber Sport geht danach nicht mehr
D.schwer = [
  { n: 'Sehnenriss', t: 'Mit viel Ruhe heilt das gut aus, hält aber keine Belastung im Sport mehr aus.' }, { n: 'Fesselträgerschaden', t: 'Im Alltag wird man später nichts merken, für Sprünge und Rennen reicht es nicht mehr.' },
  { n: 'Gelenkverletzung', t: 'Das Gelenk bleibt etwas steif. Gemütliche Runden sind genau richtig.' }, { n: 'Rückenverletzung', t: 'Weide, Bewegung und leichte Ausritte tun gut, Leistungssport nicht mehr.' }
];
D.injury = [
  { n: 'Verspannter Rücken', d: 0, c: 60, w: 5, t: 'Massage und ein paar ruhige Wochen.' }, { n: 'Hufgeschwür', d: 1, c: 90, w: 4, x: 'hart', t: 'Wird geöffnet und verbunden, dann heilt es gut.' }, { n: 'Prellung', d: 0, c: 45, w: 4, t: 'Kühlen und schonen.' },
  { n: 'Muskelzerrung', d: 1, c: 120, w: 4, t: 'Braucht Schrittführen statt Training.' }, { n: 'Sehnenreizung', d: 1, c: 190, w: 3, ab: 30, x: 'fund', t: 'Ein Warnzeichen für zu viel Belastung.' }, { n: 'Sehnenschaden', d: 2, c: 440, w: 2, ab: 60, x: 'fund', scar: 1, t: 'Langwierig. Das Bein bleibt etwas empfindlicher.' }
];
D.illness = [
  { n: 'Husten', d: 1, c: 80, w: 5, x: 'winter', t: 'Viel frische Luft und nasses Heu helfen.' }, { n: 'Leichte Kolik', d: 0, c: 150, w: 4, t: 'Der Tierarzt war rechtzeitig da.' }, { n: 'Kolik', d: 1, c: 390, w: 2, t: 'Nach der Klinik ist Schonung angesagt.' },
  { n: 'Druse', d: 1, c: 130, w: 2, t: 'Ansteckend: Das Pferd steht in Quarantäne.' }, { n: 'Hufrehe', d: 2, c: 270, w: 1, x: 'rehe', t: 'Strenge Diät und weicher Boden.' }, { n: 'Mauke', d: 0, c: 55, w: 1, x: 'fea', t: 'Entzündete Fesselbeugen, bei viel Behang nicht selten.' }
];
/* Weideland in Parzellen: r = Rechteck [x0, x1, z0, z1], c = Kaufpreis, need = muss vorher gekauft sein, nb = Nachbarparzellen */
// Bitten der Nachbarn: s = nur in diesen Jahreszeiten, kr = Kraft, c = Taler, back = wird zurückgezahlt, d = Freundschaft
D.favor = {
  heu: { s: [1], t: 'Das Heu muss vor dem Regen rein, und mir fehlen helfende Hände.', y: 'Beim Heuen geholfen', kr: 2, d: 10 },
  zaun: { t: 'Mein Weidezaun liegt am Boden. Hilfst du mir beim Aufstellen?', y: 'Zaun repariert', kr: 2, d: 9 },
  fohlen: { s: [0], t: 'Meine beste Stute fohlt heute Nacht. Ich könnte jemanden an meiner Seite brauchen.', y: 'Nachtwache im Fohlenstall', kr: 3, d: 13 },
  geld: { t: 'Die Werkstattrechnung kommt zur falschen Zeit. Kannst du mir 250 Taler leihen?', y: 'Geld geliehen', c: 250, back: 1, d: 9 },
  fest: { t: 'Ich feiere Geburtstag auf der Tenne. Kommst du?', y: 'Geburtstag gefeiert', kr: 1, c: 40, d: 8 },
  futter: { s: [3], t: 'Mein Heu reicht nicht bis zum Frühling. Hast du etwas übrig?', y: 'Heu abgegeben', c: 120, d: 10 },
  grippe: { s: [2, 3], t: 'Ich liege mit Grippe im Bett. Kannst du meine Pferde mitversorgen?', y: 'Pferde mitversorgt', kr: 3, d: 12 }
};
D.land = {
  A1: { n: 'Hausweide West', r: [-4.8, 4.1, -8, 7], c: 900, nb: ['A2', 'B1'] }, A2: { n: 'Hausweide Ost', r: [4.1, 13, -8, 7], c: 900, nb: ['A1', 'B2'] },
  B1: { n: 'Bachwiese', r: [-4.8, 4.1, 7, 20], c: 600, nb: ['A1', 'B2'] }, B2: { n: 'Apfelwiese', r: [4.1, 13, 7, 20], c: 800, need: 'B1', nb: ['A2', 'B1', 'C'] },
  C: { n: 'Langer Schlag', r: [13, 27, 7, 20], c: 1400, need: 'B2', nb: ['B2'] }, D: { n: 'Koppel am Weg', r: [-24, -10.5, 9, 20], c: 1000, nb: [] }
};
// Weidefläche in m²: Der Lageplan ist verkleinert gezeichnet. Mit Faktor 80 kommen auf ein Pferd rund 3.500 m², wenn drei auf einer Parzelle stehen
D.weideM2 = k => { const [a, b, c, d] = D.land[k].r; return Math.round((b - a) * (d - c) * 80 / 100) * 100; };
// Futter: f Kostenfaktor
D.feeds = {
  heu: { n: 'Heu und Gras', i: 'Die solide Grundlage für jedes Pferd.', f: 1 }, hafer: { n: 'Hafer und Kraftfutter', i: 'Training +8 %. Macht aber unruhig und begünstigt Hufrehe.', f: 1.35 }, mash: { n: 'Warmes Mash', i: 'Erholung +7 je Jahreszeit, gut für den Bauch.', f: 1.45 },
  kraeuter: { n: 'Kräuter und Mineralien', i: 'Krankheiten ein Drittel seltener.', f: 1.4 }, zucht: { n: 'Zucht- und Fohlenfutter', i: 'Bessere Chance auf Trächtigkeit, kräftigere Entwicklung bei Fohlen und Jungpferden.', f: 1.55 }, diaet: { n: 'Diätfutter', i: 'Kaum Hufrehe und günstiger, Training −6 %.', f: .9 }
};
/* Raritäten: Zuchtziele über mehrere Generationen. need: Genort und Zahl der Kopien, "1+" heißt mindestens eine.
   0 bedeutet, dass das Allel fehlen muss. pct ist der Aufschlag auf den Wert. */
D.rare = [
  { k: 'pilz', n: 'Waldpilz', t: 'Ein Fuchs im seltenen Mushroom-Ton. Rezessiv, kommt aus der Shetlandzucht.', need: { E: 0, Mu: 2, Cr: 0, D: 0, Ch: 0 }, pct: 20 },
  { k: 'gold', n: 'Goldschimmer', t: 'Palomino mit Metallglanz.', need: { E: 0, Cr: 1, Sh: 2, D: 0, Ch: 0 }, pct: 40 }, { k: 'locke', n: 'Silberlocke', t: 'Silberrappe mit Locken.', need: { E: '1+', A: 0, Z: 1, Cu: '1+', Cr: 0, D: 0, Ch: 0 }, pct: 35 },
  { k: 'feuer', n: 'Feuerlocke', t: 'Lichtfuchs mit Locken und Stichelhaar.', need: { E: 0, Fl: 2, Cu: '1+', Rn: 1, Cr: 0, D: 0, Ch: 0 }, pct: 40 }, { k: 'perl', n: 'Perlmutt', t: 'Doppelt aufgehellt und metallisch glänzend.', need: { Cr: 2, Sh: 2 }, pct: 55 },
  { k: 'mond', n: 'Mondschecke', t: 'Gescheckter Mausfalbe mit blauen Augen.', need: { E: '1+', A: 0, D: '1+', To: '1+', Bl: 2, Cr: 0, Z: 0, Ch: 0 }, pct: 55 }, { k: 'schnee', n: 'Schneetiger', t: 'Weißtiger mit blauen Augen.', need: { Lp: 2, P: '1+', Bl: 2, G: 0 }, pct: 55 },
  { k: 'stern', n: 'Sternentänzer', t: 'Rappe mit Tigerflecken und Locken.', need: { E: '1+', A: 0, Lp: 1, P: '1+', Cu: '1+', G: 0, Cr: 0, D: 0, Ch: 0, Z: 0 }, pct: 45 }, { k: 'toelt', n: 'Silbertölter', t: 'Silberfalbe, der die Gangveranlagung sicher vererbt.', need: { E: '1+', D: '1+', Z: 1, Ga: 2, Ch: 0, Cr: 0 }, pct: 45 },
  { k: 'champ', n: 'Champagnerperle', t: 'Ivory-Champagner mit Metallglanz. Die Krönung jeder Farbzucht.', need: { Ch: '1+', Cr: 1, Sh: 2 }, pct: 75 }
];
// Charakter: macht manches leichter und manches schwerer (plus und minus sind Beschäftigungen)
D.chars = [
  { k: 'verspielt', t: 'Liebt alles, was rollt und klappert.', plus: ['spiel'], minus: [] }, { k: 'verfressen', t: 'Für Möhren tut es fast alles.', plus: ['leckerli'], minus: ['anweiden'] }, { k: 'schreckhaft', t: 'Braucht Ruhe und Vertrauen, Neues ist ihm unheimlich.', plus: ['massage', 'leckerli'], minus: ['ausritt', 'spiel', 'extra'] },
  { k: 'gemütlich', t: 'Lässt sich gern verwöhnen und ungern hetzen.', plus: ['solarium', 'massage'], minus: ['ausritt'] }, { k: 'sensibel', t: 'Feinfühlig, spürt jede Berührung.', plus: ['massage'], minus: ['spiel'] }, { k: 'neugierig', t: 'Will die Welt sehen.', plus: ['ausritt', 'extra'], minus: [] }
];
D.toys = { ball: 'Spielball', futter: 'Futterball', spiegel: 'Stallspiegel' };
/* Beschäftigung und Erholung. gut/schlecht: Stimmungen, in denen es besonders passt oder riskant ist.
   e: Wirkung je Ausgang [Vertrauen, Müdigkeit, Laune]; t: was dabei passiert, {n} ist der Name. */
D.care = {
  spiel: { n: 'Spielzeug in die Box', i: 'Gegen Langeweile. Jedes Pferd hat ein Lieblingsstück, und eines, das es nicht ausstehen kann.', c: 25, gut: ['gelangweilt', 'übermütig', 'krank'], schlecht: ['erschöpft'], e: { top: [4, -9, 2], gut: [2, -5, 1], nix: [0, 0, 0], bad: [-3, 0, -1] },
    t: { top: ['{n} spielt stundenlang und quietscht vor Freude.', 'Der halbe Stall schaut zu, wie {n} Kunststücke übt.'], gut: ['{n} beschäftigt sich zufrieden damit.', '{n} stupst es immer wieder an. Die Langeweile ist weg.'], nix: ['{n} schnuppert einmal daran und frisst dann weiter Heu.', '{n} schaut dich an, als hättest du etwas verloren.'], bad: ['{n} erschrickt und steht den Rest des Tages in der Ecke.', '{n} ärgert sich so darüber, dass die Boxentür leidet.'] } },
  leckerli: { n: 'Möhren und Äpfel', i: 'Schafft Vertrauen, vor allem bei scheuen Pferden. Zu viel Gutes macht aufdringlich.', c: 8, gut: ['scheu', 'krank', 'ausgeglichen'], schlecht: [], e: { top: [10, 0, 1], gut: [6, 0, 0], nix: [1, 0, 0], bad: [-3, 0, 0] },
    t: { top: ['{n} wiehert schon, wenn es deine Schritte hört.', '{n} legt dir den Kopf auf die Schulter.'], gut: ['{n} nimmt die Möhre ganz vorsichtig aus der Hand.', 'Schmatzend beschlossene Freundschaft.'], nix: ['{n} hat gerade keinen Appetit.', '{n} frisst alles auf und dreht sich um.'], bad: ['{n} durchsucht deine Taschen und zwickt dich dabei.', '{n} wird aufdringlich und schubst dich zur Seite.'] } },
  ausritt: { n: 'Ausritt ins Gelände', i: 'Durch Wald und Wiesen, mit Begegnungen und Entscheidungen. Nichts für müde Pferde.', c: 0, kr: 1, en: 1, gut: ['übermütig', 'gelangweilt'], schlecht: ['müde', 'erschöpft', 'scheu'], e: { top: [8, 0, 2], gut: [5, 2, 1], nix: [1, 3, 0], bad: [-6, 5, -1] },
    t: { top: ['Ein Galopp am Waldrand, und ihr zwei seid ein Team.', '{n} spitzt die Ohren und will gar nicht mehr nach Hause.'], gut: ['Eine schöne Runde durch Feld und Wald.', '{n} trabt munter und kommt entspannt zurück.'], nix: ['Es nieselt. Ihr seid beide froh, wieder im Stall zu sein.', 'Eine ruhige Runde ohne Besonderheiten.'], bad: ['Ein Fasan fliegt auf, {n} macht einen Satz und rennt heim.', '{n} klebt am Stall und will nicht vom Hof.'] } },
  solarium: { n: 'Solarium', i: 'Wärme für müde Muskeln, im Winter besonders beliebt.', c: 30, gut: ['müde', 'erschöpft', 'krank'], schlecht: ['übermütig'], e: { top: [3, -24, 1], gut: [1, -15, 0], nix: [0, -4, 0], bad: [-3, 2, -1] },
    t: { top: ['{n} döst mit hängender Unterlippe unter den Lampen.', 'Nach zwanzig Minuten ist {n} butterweich.'], gut: ['Die Wärme tut {n} sichtlich gut.', '{n} schließt die Augen und schnaubt ab.'], nix: ['{n} steht brav darunter, mehr aber auch nicht.', 'Eine Lampe flackert. So richtig warm wurde es nicht.'], bad: ['{n} ist das Summen der Lampen unheimlich.', 'Zu warm: {n} schwitzt und wird unruhig.'] } },
  massage: { n: 'Massage und Dehnen', i: 'Die Physiotherapeutin zeigt dir die Griffe. Finde die verspannten Stellen.', c: 65, gut: ['erschöpft', 'müde'], schlecht: [], e: { top: [5, -32, 1], gut: [2, -20, 0], nix: [0, -7, 0], bad: [-4, 5, -1] },
    t: { top: ['{n} gähnt, streckt sich und wirkt wie neu.', 'Eine alte Verspannung löst sich, {n} atmet tief durch.'], gut: ['Die Muskeln sind wieder locker.', '{n} schiebt den Rücken in die Hände der Therapeutin.'], nix: ['{n} war gar nicht verspannt. Schaden kann es nicht.', 'Nett, aber ohne große Wirkung.'], bad: ['{n} ist kitzlig und schlägt mit dem Schweif.', 'Die Stelle war empfindlicher als gedacht. {n} ist verstimmt.'] } }
};
// Nur zu ihrer Jahreszeit: Frühling, Sommer, Herbst, Winter. bad kann eine Krankheit oder Verletzung mitbringen.
D.extra = [
  { k: 'anweiden', n: 'Das erste Gras', i: 'Raus auf die frische Frühlingsweide. Herrlich, solange der Bauch mitspielt.', e: { top: [4, -20, 2], gut: [2, -13, 1], nix: [0, -4, 0], bad: [0, 0, -1] }, x: ['illness', 'Leichte Kolik', .35], t: { top: '{n} buckelt vor Freude über die ganze Weide.', gut: '{n} grast genüsslich in der Sonne.', nix: '{n} steht am Tor und wartet auf Heu.', bad: 'Zu viel frisches Gras auf einmal, {n} grummelt der Bauch.' } },
  { k: 'baden', n: 'Baden im See', i: 'Abkühlung an heißen Tagen. Nicht jedes Pferd mag nasse Füße.', e: { top: [8, -20, 2], gut: [5, -13, 1], nix: [1, -4, 0], bad: [-8, 0, -1] }, x: null, t: { top: '{n} schwimmt eine Runde mit dir und planscht wie ein Fohlen.', gut: '{n} steht bis zum Bauch im Wasser und genießt es.', nix: '{n} trinkt den See ein bisschen leerer. Rein geht es nicht.', bad: 'Kein Huf ins Wasser! {n} reißt sich los und trabt nach Hause.' } },
  { k: 'stoppel', n: 'Galopp übers Stoppelfeld', i: 'Nach der Ernte ist endlich Platz. Ein großer Spaß mit kleinem Risiko.', e: { top: [6, 0, 2], gut: [4, 3, 1], nix: [1, 3, 0], bad: [-3, 6, -1] }, x: ['injury', 'Muskelzerrung', .25], t: { top: 'So schnell war {n} noch nie. Ihr fliegt übers Feld!', gut: '{n} streckt sich und genießt den weiten Boden.', nix: 'Der Boden ist zu nass. Es bleibt beim Schritt.', bad: '{n} vertritt sich auf dem harten Boden.' } },
  { k: 'schnee', n: 'Toben im Schnee', i: 'Wälzen, Buckeln, Schneestaub. Danach gut abtrocknen.', e: { top: [5, -14, 2], gut: [3, -9, 1], nix: [0, -2, 0], bad: [-2, 0, -1] }, x: ['illness', 'Husten', .3], t: { top: '{n} wälzt sich und steht als Schneepferd wieder auf.', gut: '{n} hüpft durch den Pulverschnee.', nix: '{n} hebt vorwurfsvoll einen Huf nach dem anderen.', bad: '{n} wird nass bis auf die Haut und friert.' } }
];
if (typeof module !== 'undefined') module.exports = D;
