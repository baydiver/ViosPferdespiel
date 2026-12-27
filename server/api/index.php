<?php
/* Online-Konto für „Pferde züchten“: Konten und Spielstände. Dazu gehört nur noch welt.php (Markt, Turniere, Gemeinschaften). Ab PHP 8.0 mit MySQL 8 oder MariaDB ab 10.5.

   Alles läuft über POST mit JSON: { "tat": "anmelden", … }. Die Antwort ist immer JSON: { "ok": true, … } oder { "ok": false, "fehler": "…", "text": "…" }.
   Der Anmeldeschlüssel steht im JSON und nicht in Cookies. So kann keine fremde Seite im Namen eines Spielers handeln.
   Passwörter, Notfallcodes und Schlüssel liegen nur als Prüfwert in der Datenbank. Die Zugangsdaten kommen aus pferdehof-geheim/zugang.php neben httpdocs.
   Fehlende Tabellen legt das Programm selbst an. */
declare(strict_types=1);
ini_set('display_errors', '0');

const STAND_MAX = 2000000;      // Zeichen je Spielstand, üblich sind 30.000 bis 80.000
const PLAETZE_MAX = 40;         // Spielstände je Konto, im Spiel sind es höchstens 12 und Kopien bei Konflikten
const KONTO_MAX = 30000000;     // Zeichen je Konto insgesamt
const KONTEN_MAX = 500;         // Konten insgesamt, änderbar in zugang.php mit 'konten'
const TAGE = 180;               // so lange bleibt ein Gerät angemeldet, wenn es nicht benutzt wird

header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff'); header('Referrer-Policy: no-referrer');

function raus(array $d, int $code = 200) { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE); exit; }
function nein(string $fehler, string $text, int $code = 400, array $mehr = []) { raus(['ok' => false, 'fehler' => $fehler, 'text' => $text] + $mehr, $code); }
set_exception_handler(function (Throwable $e) { error_log('Pferdehof: ' . get_class($e) . ' ' . $e->getMessage() . ' in Zeile ' . $e->getLine()); nein('server', 'Der Server hat gerade ein Problem. Dein Spiel ist auf dem Gerät gespeichert.', 500); });

// ---------- Zugang und Herkunft ----------
function zugang(): array {
    $dir = __DIR__; for ($i = 0; $i < 7; $i++) { $f = $dir . '/pferdehof-geheim/zugang.php'; if (@is_file($f)) { $c = include $f; if (is_array($c)) return $c; } $dir = dirname($dir); }
    nein('einrichtung', 'Der Server ist noch nicht fertig eingerichtet.', 503);
}
$C = zugang();
$host = strtolower($_SERVER['HTTP_HOST'] ?? ''); $lokal = (bool) preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/', $host);
$https = (!empty($_SERVER['HTTPS']) && strtolower($_SERVER['HTTPS']) !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
if (!$https && !$lokal) nein('https', 'Bitte öffne das Spiel mit https:// am Anfang.', 403);
// Aufrufe von anderen Adressen nur, wenn sie in zugang.php unter 'herkunft' stehen, etwa die Seite bei GitHub
$von = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($von !== '' && strtolower((string) preg_replace('#^https?://#', '', $von)) !== $host) {
    if (!in_array($von, (array) ($C['herkunft'] ?? []), true)) nein('herkunft', 'Von dieser Adresse aus geht das nicht.', 403);
    header('Access-Control-Allow-Origin: ' . $von); header('Vary: Origin'); header('Access-Control-Allow-Headers: Content-Type'); header('Access-Control-Allow-Methods: POST'); header('Access-Control-Max-Age: 86400');
}
$art = $_SERVER['REQUEST_METHOD'] ?? 'GET'; if ($art === 'OPTIONS') { http_response_code(204); exit; }
if ($art !== 'POST') nein('methode', 'Hier wohnt der Server vom Pferdespiel. Zum Spielen bitte die Seite davor öffnen.', 405);
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > STAND_MAX + 20000) nein('zu_gross', 'Der Spielstand ist zu groß.', 413);
$E = json_decode((string) file_get_contents('php://input', false, null, 0, STAND_MAX + 20001), true); if (!is_array($E)) nein('anfrage', 'Die Anfrage kam nicht vollständig an.');
function feld(string $k, int $max = 200): string { global $E; $v = $E[$k] ?? ''; if (!is_string($v) || strlen($v) > $max || !mb_check_encoding($v, 'UTF-8')) nein('anfrage', 'Die Anfrage kam nicht vollständig an.'); return $v; }

require __DIR__ . '/welt.php';

// ---------- Datenbank ----------
$db = new PDO('mysql:host=' . $C['host'] . ';port=' . (int) ($C['port'] ?? 3306) . ';dbname=' . $C['datenbank'] . ';charset=utf8mb4', $C['benutzer'], $C['kennwort'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_TIMEOUT => 5]);
$db->exec("SET time_zone = '+00:00', sql_mode = 'STRICT_ALL_TABLES,NO_ENGINE_SUBSTITUTION'");
function einrichten(PDO $db) {
    $E = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    $db->exec("CREATE TABLE IF NOT EXISTS konto (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(24) NOT NULL UNIQUE, passwort VARCHAR(255) NOT NULL, notfall BINARY(32) NOT NULL, angelegt DATETIME NOT NULL, zuletzt DATETIME NOT NULL)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS anmeldung (schluessel BINARY(32) PRIMARY KEY, konto_id INT UNSIGNED NOT NULL, laeuft_ab DATETIME NOT NULL, KEY (konto_id), FOREIGN KEY (konto_id) REFERENCES konto(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS spielstand (konto_id INT UNSIGNED NOT NULL, platz VARCHAR(20) NOT NULL, fassung INT UNSIGNED NOT NULL, t BIGINT UNSIGNED NOT NULL, weg TINYINT NOT NULL DEFAULT 0, kopf TEXT NOT NULL, daten MEDIUMTEXT NOT NULL, geaendert DATETIME NOT NULL, PRIMARY KEY (konto_id, platz), FOREIGN KEY (konto_id) REFERENCES konto(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS versuch (wer BINARY(32) PRIMARY KEY, zahl INT UNSIGNED NOT NULL, bis DATETIME NOT NULL, KEY (bis))$E"); weltTabellen($db, $E);
}
function q(string $sql, array $p = []): PDOStatement {
    global $db; static $neu = false;
    try { $s = $db->prepare($sql); $s->execute($p); return $s; }
    catch (PDOException $e) { if ($e->getCode() !== '42S02' || $neu || $db->inTransaction()) throw $e; $neu = true; einrichten($db); $s = $db->prepare($sql); $s->execute($p); return $s; }
}

// ---------- Schutz vor Durchprobieren ----------
/* Zählt Fehlversuche je Absender und je Name. Gemerkt wird nur ein Prüfwert der Adresse, und der verfällt nach spätestens einer Stunde. */
function wer(string $x): string { global $C; return hash_hmac('sha256', $x, 'pferdehof' . $C['kennwort'], true); }
function absender(): string { $ip = $_SERVER['REMOTE_ADDR'] ?? ''; $b = @inet_pton($ip); return $b !== false && strlen($b) === 16 ? bin2hex(substr($b, 0, 8)) : $ip; } // IPv6: das ganze Heimnetz zählt zusammen
function bremse(array $grenzen) { foreach ($grenzen as [$x, $max]) { $r = q('SELECT zahl FROM versuch WHERE wer = ? AND bis > UTC_TIMESTAMP()', [wer($x)])->fetch(); if ($r && $r['zahl'] >= $max) nein('zu_oft', 'Das waren zu viele Versuche. Bitte warte eine Viertelstunde.', 429); } }
function zaehle(array $grenzen) { foreach ($grenzen as [$x, , $min]) q('INSERT INTO versuch (wer, zahl, bis) VALUES (?, 1, UTC_TIMESTAMP() + INTERVAL ? MINUTE) ON DUPLICATE KEY UPDATE zahl = IF(bis > UTC_TIMESTAMP(), zahl + 1, 1), bis = IF(bis > UTC_TIMESTAMP(), bis, VALUES(bis))', [wer($x), $min]); }

// ---------- Konto ----------
function nameOk(string $n): string { $n = trim((string) preg_replace('/\s+/u', ' ', $n)); if (!preg_match('/^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,22}[\p{L}\p{N}]$/u', $n)) nein('name', 'Der Name braucht 3 bis 24 Zeichen: Buchstaben, Ziffern, Leerzeichen, Punkt oder Strich.'); return $n; }
function passwortOk(string $p, string $n) { if (mb_strlen($p) < 8) nein('passwort', 'Das Passwort braucht mindestens 8 Zeichen.'); if (strlen($p) > 72) nein('passwort', 'Das Passwort ist zu lang, höchstens 72 Zeichen.'); if (mb_strtolower($p) === mb_strtolower($n) || preg_match('/^(.)\1+$/u', $p) || in_array(mb_strtolower($p), ['12345678', '123456789', '1234567890', 'passwort', 'password', 'passwort1', 'qwertzui', 'qwertyui', 'ponyhof1'], true)) nein('passwort', 'Dieses Passwort ist zu leicht zu erraten.'); }
function pruefwert(string $p): string { return password_hash($p, defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT); }
// Notfallcode: vier Gruppen zu fünf Zeichen, ohne leicht verwechselbare. Beim Eintippen sind Striche und Kleinschreibung egal
function neuerCode(): string { $A = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; $c = ''; for ($i = 0; $i < 20; $i++) $c .= ($i && $i % 5 === 0 ? '-' : '') . $A[random_int(0, strlen($A) - 1)]; return $c; }
function codeWert(string $c): string { return hash('sha256', (string) preg_replace('/[^0-9A-Z]/', '', strtoupper($c)), true); }
function anmeldung(int $id): string {
    $t = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '='); q('INSERT INTO anmeldung (schluessel, konto_id, laeuft_ab) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ' . TAGE . ' DAY)', [hash('sha256', $t, true), $id]);
    $alt = q('SELECT schluessel FROM anmeldung WHERE konto_id = ? ORDER BY laeuft_ab DESC LIMIT 50 OFFSET 12', [$id])->fetchAll(PDO::FETCH_COLUMN); foreach ($alt as $s) q('DELETE FROM anmeldung WHERE schluessel = ?', [$s]); // höchstens zwölf Geräte
    if (random_int(1, 30) === 1) { q('DELETE FROM anmeldung WHERE laeuft_ab < UTC_TIMESTAMP()'); q('DELETE FROM versuch WHERE bis < UTC_TIMESTAMP()'); }
    return $t;
}
function ich(): array {
    $s = hash('sha256', feld('schluessel', 100), true); $r = q('SELECT k.id, k.name, k.passwort, a.laeuft_ab < UTC_TIMESTAMP() + INTERVAL ' . (TAGE - 7) . ' DAY AS alt FROM anmeldung a JOIN konto k ON k.id = a.konto_id WHERE a.schluessel = ? AND a.laeuft_ab > UTC_TIMESTAMP()', [$s])->fetch();
    if (!$r) nein('abgemeldet', 'Bitte melde dich neu an.', 401); if ($r['alt']) { q('UPDATE anmeldung SET laeuft_ab = UTC_TIMESTAMP() + INTERVAL ' . TAGE . ' DAY WHERE schluessel = ?', [$s]); q('UPDATE konto SET zuletzt = UTC_TIMESTAMP() WHERE id = ?', [$r['id']]); }
    $r['id'] = (int) $r['id']; $r['schluessel'] = $s; return $r;
}
function bestaetigt(array $k) { $g = [['bestaetigen ' . $k['id'], 8, 15]]; bremse($g); if (!password_verify(feld('passwort', 300), $k['passwort'])) { zaehle($g); nein('falsch', 'Das Passwort stimmt nicht.', 403); } }

// ---------- Spielstände ----------
function platzOk(): string { $p = feld('platz', 20); if (!preg_match('/^[a-z0-9]{3,20}$/', $p)) nein('anfrage', 'Diesen Spielstand gibt es nicht.'); return $p; }
function kopfOk(): string { global $E; $k = $E['kopf'] ?? null; $j = is_array($k) ? json_encode($k, JSON_UNESCAPED_UNICODE) : false; if ($j === false || strlen($j) > 2000) nein('anfrage', 'Die Anfrage kam nicht vollständig an.'); return $j; }
function zeile(array $r): array { return ['platz' => $r['platz'], 'fassung' => (int) $r['fassung'], 't' => (int) $r['t'], 'weg' => (int) $r['weg'], 'kopf' => json_decode($r['kopf'], true)]; }
function ganz(string $k): int { global $E; $v = $E[$k] ?? 0; if (!is_int($v) || $v < 0 || $v > 9999999999999) nein('anfrage', 'Die Anfrage kam nicht vollständig an.'); return $v; }

/* Einen Spielstand ablegen. Eröffnet den gemeinsamen Schritt, abgeschlossen wird er vom Aufrufer. Gehört der Platz zu einem Online-Hof, kommen Quittungen, Fohlen und
   zurückgegebene Leihpferde gleich mit (welt.php). $offen: Der Schritt läuft schon. */
function speichern(array $k, bool $offen = false): array {
    global $db; $pl = platzOk(); $basis = ganz('basis'); $t = ganz('t'); $kopf = kopfOk(); $d = feld('daten', STAND_MAX); if (!preg_match('/^PFERDE[012]:[A-Za-z0-9+\/=_-]+$/D', $d)) nein('anfrage', 'Der Spielstand kam nicht vollständig an.');
    if (!$offen) { q('SELECT 1 FROM hinweis LIMIT 1'); $db->beginTransaction(); q('SELECT id FROM konto WHERE id = ? FOR UPDATE', [$k['id']]); } // ein Konto speichert immer nur eins nach dem anderen
    $r = q('SELECT platz, fassung, t, weg, kopf FROM spielstand WHERE konto_id = ? AND platz = ?', [$k['id'], $pl])->fetch();
    if ($r && (int) $r['fassung'] !== $basis && !($r['weg'] && !$basis) || !$r && $basis) { $db->rollBack(); nein('ueberholt', 'Auf einem anderen Gerät ging es inzwischen weiter.', 409, ['dort' => $r ? zeile($r) : null]); }
    $s = q('SELECT COUNT(*) AS n, COALESCE(SUM(CHAR_LENGTH(daten)), 0) AS z FROM spielstand WHERE konto_id = ? AND weg = 0 AND platz <> ?', [$k['id'], $pl])->fetch(); if ($s['n'] >= PLAETZE_MAX || $s['z'] + strlen($d) > KONTO_MAX) { $db->rollBack(); nein('konto_voll', 'In deinem Konto ist kein Platz mehr. Lösche zuerst einen alten Spielstand.', 413); }
    if ($r) q('UPDATE spielstand SET fassung = fassung + 1, t = ?, weg = 0, kopf = ?, daten = ?, geaendert = UTC_TIMESTAMP() WHERE konto_id = ? AND platz = ?', [$t, $kopf, $d, $k['id'], $pl]); else q('INSERT INTO spielstand (konto_id, platz, fassung, t, kopf, daten, geaendert) VALUES (?, ?, 1, ?, ?, ?, UTC_TIMESTAMP())', [$k['id'], $pl, $t, $kopf, $d]);
    weltSpeichern($k['id'], $pl, json_decode($kopf, true)); return ['platz' => $pl, 'fassung' => $r ? (int) $r['fassung'] + 1 : 1];
}
// Der Spielstand, der zusammen mit einer Aufgabe ankommt, steht unter „stand“. $hof: Er muss der Stand des Online-Hofs sein, und niemand gibt mehr aus, als er hat
function mitStand(array $k): callable { return function (bool $hof, bool $offen = false) use ($k): array { global $E; $s = $E['stand'] ?? null; if (!is_array($s)) nein('anfrage', 'Die Anfrage kam nicht vollständig an.'); $E = $s + ['tat' => $E['tat']]; $ganz = $GLOBALS['ganzeAnfrage']; if ($hof && feld('platz', 20) !== meinHof($k['id'])['platz']) nein('anfrage', 'Das geht nur mit dem Online-Hof.'); if ((int) ($s['kopf']['m'] ?? 0) < 0) nein('geld', 'Dafür reichen deine Taler nicht.'); $r = speichern($k, $offen); $E = $ganz; return $r; }; }
$ganzeAnfrage = $E;

switch (feld('tat', 20)) {
    case 'hallo': raus(['ok' => true, 'einladung' => !empty($C['einladung'])]);

    case 'konto':
        $g = [['neu ' . absender(), 6, 60]]; bremse($g); $n = nameOk(feld('name', 100)); $p = feld('passwort', 300); passwortOk($p, $n);
        if (!empty($C['einladung']) && !hash_equals(mb_strtolower((string) $C['einladung']), mb_strtolower(trim(feld('einladung', 100))))) { zaehle($g); nein('einladung', 'Der Einladungscode stimmt nicht.', 403); }
        if (q('SELECT 1 FROM konto WHERE name = ?', [$n])->fetch()) nein('vergeben', 'Diesen Namen gibt es schon. Bitte wähle einen anderen.', 409);
        if ((int) q('SELECT COUNT(*) FROM konto')->fetchColumn() >= (int) ($C['konten'] ?? KONTEN_MAX)) nein('voll', 'Zurzeit sind keine weiteren Konten möglich.', 403);
        zaehle($g); $c = neuerCode();
        try { q('INSERT INTO konto (name, passwort, notfall, angelegt, zuletzt) VALUES (?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())', [$n, pruefwert($p), codeWert($c)]); } catch (PDOException $e) { if ($e->getCode() === '23000') nein('vergeben', 'Diesen Namen gibt es schon. Bitte wähle einen anderen.', 409); throw $e; }
        $id = (int) $db->lastInsertId(); raus(['ok' => true, 'konto' => $id, 'name' => $n, 'schluessel' => anmeldung($id), 'notfallcode' => $c]);

    case 'anmelden':
        $n = trim((string) preg_replace('/\s+/u', ' ', feld('name', 100))); $p = feld('passwort', 300); $g = [['an ' . absender() . ' ' . mb_strtolower($n), 8, 15], ['an ' . absender(), 40, 60], ['name ' . mb_strtolower($n), 60, 60]]; bremse($g);
        $k = q('SELECT id, name, passwort FROM konto WHERE name = ?', [$n])->fetch();
        // Auch ohne Konto wird gerechnet, sonst verriete die Antwortzeit, welche Namen es gibt
        $ok = password_verify($p, $k ? $k['passwort'] : pruefwert('niemand')); if (!$k || !$ok) { zaehle($g); nein('falsch', 'Name oder Passwort stimmt nicht.', 403); }
        if (password_needs_rehash($k['passwort'], defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT)) q('UPDATE konto SET passwort = ? WHERE id = ?', [pruefwert($p), $k['id']]);
        q('UPDATE konto SET zuletzt = UTC_TIMESTAMP() WHERE id = ?', [$k['id']]); raus(['ok' => true, 'konto' => (int) $k['id'], 'name' => $k['name'], 'schluessel' => anmeldung((int) $k['id'])]);

    case 'abmelden': q('DELETE FROM anmeldung WHERE schluessel = ?', [hash('sha256', feld('schluessel', 100), true)]); raus(['ok' => true]);

    case 'notfall': // Passwort vergessen: mit Name und Notfallcode ein neues setzen. Alle Geräte werden abgemeldet, der Code gilt nur einmal
        $n = trim((string) preg_replace('/\s+/u', ' ', feld('name', 100))); $p = feld('neu', 300); $g = [['notfall ' . absender(), 10, 60], ['notfall ' . mb_strtolower($n), 30, 60]]; bremse($g);
        $k = q('SELECT id, name, notfall FROM konto WHERE name = ?', [$n])->fetch(); if (!$k || !hash_equals($k['notfall'], codeWert(feld('code', 100)))) { zaehle($g); nein('falsch', 'Name oder Notfallcode stimmt nicht.', 403); }
        passwortOk($p, $k['name']); $c = neuerCode(); q('UPDATE konto SET passwort = ?, notfall = ?, zuletzt = UTC_TIMESTAMP() WHERE id = ?', [pruefwert($p), codeWert($c), $k['id']]); q('DELETE FROM anmeldung WHERE konto_id = ?', [$k['id']]);
        raus(['ok' => true, 'konto' => (int) $k['id'], 'name' => $k['name'], 'schluessel' => anmeldung((int) $k['id']), 'notfallcode' => $c]);

    case 'passwort': $k = ich(); bestaetigt($k); $p = feld('neu', 300); passwortOk($p, $k['name']); q('UPDATE konto SET passwort = ? WHERE id = ?', [pruefwert($p), $k['id']]); q('DELETE FROM anmeldung WHERE konto_id = ? AND schluessel <> ?', [$k['id'], $k['schluessel']]); raus(['ok' => true]);
    case 'neuercode': $k = ich(); bestaetigt($k); $c = neuerCode(); q('UPDATE konto SET notfall = ? WHERE id = ?', [codeWert($c), $k['id']]); raus(['ok' => true, 'notfallcode' => $c]);
    case 'kontoweg': $k = ich(); bestaetigt($k); q('SELECT 1 FROM hinweis LIMIT 1'); $db->beginTransaction(); if ($h = q('SELECT id FROM hof WHERE konto_id = ?', [$k['id']])->fetchColumn()) hofAufloesen((int) $h); q('DELETE FROM konto WHERE id = ?', [$k['id']]); $db->commit(); raus(['ok' => true]); // Spielstände und Anmeldungen gehen mit

    case 'liste': $k = ich(); raus(['ok' => true, 'konto' => $k['id'], 'name' => $k['name'], 'plaetze' => array_map('zeile', q('SELECT platz, fassung, t, weg, kopf FROM spielstand WHERE konto_id = ?', [$k['id']])->fetchAll())]);

    case 'lesen': $k = ich(); $r = q('SELECT platz, fassung, t, weg, kopf, daten FROM spielstand WHERE konto_id = ? AND platz = ? AND weg = 0', [$k['id'], platzOk()])->fetch(); if (!$r) nein('fehlt', 'Diesen Spielstand gibt es nicht mehr.', 404); raus(['ok' => true, 'daten' => $r['daten']] + zeile($r));

    case 'schreiben': /* basis ist die Fassung, auf der das Gerät aufbaut, 0 für einen neuen Stand. Passt sie nicht, hat ein anderes Gerät dazwischen gespeichert: Dann wird
                        nichts überschrieben, das Spiel bekommt die andere Fassung genannt und fragt nach. */
        $k = ich(); $r = speichern($k); $db->commit(); raus(['ok' => true] + ['fassung' => $r['fassung']]);

    case 'titel': $k = ich(); q('UPDATE spielstand SET kopf = ? WHERE konto_id = ? AND platz = ? AND weg = 0', [kopfOk(), $k['id'], platzOk()]); raus(['ok' => true]);

    case 'loeschen': // Der Eintrag bleibt als gelöscht stehen, damit andere Geräte es erfahren. Hat dort jemand weitergespielt, wird nichts gelöscht
        $k = ich(); q('SELECT 1 FROM hinweis LIMIT 1'); $db->beginTransaction(); $n = q("UPDATE spielstand SET weg = 1, daten = '', fassung = fassung + 1, geaendert = UTC_TIMESTAMP() WHERE konto_id = ? AND platz = ? AND weg = 0 AND fassung = ?", [$k['id'], platzOk(), ganz('basis')])->rowCount(); if ($n && $h = q('SELECT id FROM hof WHERE konto_id = ? AND platz = ?', [$k['id'], platzOk()])->fetchColumn()) hofAufloesen((int) $h); $db->commit(); raus(['ok' => true, 'weg' => $n]);
}
if (isset($E['schluessel'])) { $k = ich(); $r = welt(feld('tat', 20), $k, mitStand($k)); if ($r !== null) raus(['ok' => true] + $r); } // Markt, Turniere, Gemeinschaften: welt.php
nein('anfrage', 'Diese Aufgabe kennt der Server nicht.');
