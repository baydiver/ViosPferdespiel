/* Baut die auslieferbare Fassung: verkleinert und ohne Kommentare, damit der Quellcode nicht lesbar mitgeliefert wird.

   node werkzeug/bauen.js                                             Webseite nach dist/web, Server im Ordner api daneben
   node werkzeug/bauen.js --app --server https://meine-adresse/api/index.php    Spieldateien für die App nach app/www

   Braucht einmalig: npm install --prefix werkzeug
   Verkleinern erschwert das Lesen, macht es aber nicht unmöglich: Was auf dem Gerät läuft, kann man dort untersuchen. Geheim bleibt nur, was auf dem Server läuft. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), A = process.argv.slice(2), app = A.includes('--app'), srv = A[A.indexOf('--server') + 1], Z = path.join(R, app ? 'app/www' : 'dist/web');
let es; try { es = require('./node_modules/esbuild'); } catch { try { es = require('esbuild'); } catch { console.log('Bitte zuerst: npm install --prefix werkzeug'); process.exit(1); } }
if (app && !/^https:\/\/[^/]+\/.+\.php$/.test(A.includes('--server') ? srv : '')) { console.log('Für die App fehlt die Adresse: --server https://…/api/index.php'); process.exit(1); }
fs.rmSync(Z, { recursive: true, force: true }); let vor = 0, nach = 0;
const leg = (f, t) => { const z = path.join(Z, f); fs.mkdirSync(path.dirname(z), { recursive: true }); fs.writeFileSync(z, t); nach += Buffer.byteLength(t); }, lies = f => { const t = fs.readFileSync(path.join(R, f)); vor += t.length; return t; };
// Reihenfolge und Dateien stehen in index.html. Namen auf oberster Ebene bleiben, weil sich die Dateien gegenseitig benutzen
let html = fs.readFileSync(path.join(R, 'index.html'), 'utf8'); const JS = [...html.matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1]);
for (const f of JS) { let t = lies(f).toString(); if (f === 'js/ziel.js') t = `globalThis.PFERDE_SERVER=${JSON.stringify(app ? srv : '')};`; leg(f, /three\.min/.test(f) ? t : es.transformSync(t, { minify: true, legalComments: 'none', target: 'es2021', charset: 'utf8' }).code); }
leg('css/style.css', es.transformSync(lies('css/style.css').toString(), { loader: 'css', minify: true, legalComments: 'none' }).code);
for (const f of [...fs.readdirSync(path.join(R, 'css/schrift')).map(f => 'css/schrift/' + f), ...fs.readdirSync(path.join(R, 'img')).map(f => 'img/' + f)]) leg(f, lies(f));
if (app) html = html.replace(/<link rel="manifest"[^>]*>\n?/, '').replace(/<script>if \('serviceWorker'[\s\S]*?<\/script>\n?/, ''); /* die App hat alle Dateien schon dabei */ else { leg('sw.js', es.transformSync(lies('sw.js').toString(), { minify: true, legalComments: 'none' }).code); leg('manifest.webmanifest', lies('manifest.webmanifest')); for (const f of ['index.php', 'welt.php']) leg('api/' + f, fs.readFileSync(path.join(R, 'server/api', f))); for (const f of fs.readdirSync(path.join(R, 'server/seiten')).filter(f => !/entwurf/.test(f))) leg(f, fs.readFileSync(path.join(R, 'server/seiten', f))); }
leg('index.html', html); console.log(`${path.relative(R, Z)}: ${JS.length} Skripte, ${(nach / 1e6).toFixed(1)} MB (Quelltext ${(vor / 1e6).toFixed(1)} MB)`);
