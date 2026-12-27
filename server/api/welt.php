<?php
/* Gemeinsame Welt für „Pferde züchten“: Online-Hof, Postfach, Markt, Turniere und Zuchtgemeinschaften. Wird von index.php geladen.

   Drei Grundsätze:
   1. Was einen Hof verändert, kommt zusammen mit seinem neuen Spielstand an und wird in EINEM Schritt gespeichert. Entweder beides oder nichts.
   2. Was ein anderer Hof bekommt (Pferd, Taler, Ergebnis), liegt in dessen Postfach, bis sein Spielstand es enthält und den Empfang bestätigt. So kommt alles genau einmal an.
   3. Fristen brauchen keinen Zeitplan beim Hoster: Fällige Turniere und Auktionen schließt der nächste Aufruf ab.

   Die Stärke eines Pferds und seinen Schätzwert rechnet noch das Spiel aus, der Server prüft nur die Grenzen. Das genügt unter Freunden. Bevor Fremde mitspielen,
   muss der Server die Spielregeln selbst rechnen, siehe server/LIESMICH.md. */
declare(strict_types=1);

// Stellschrauben. Gleichnamige Einträge in der Tabelle regel gehen vor, so lässt sich alles ohne neue Spielversion ändern
const REGELN = ['gebuehr' => .05, 'preis_min' => .6, 'preis_max' => 1.5, 'auktion_min' => .5, 'decken_min' => .03, 'decken_max' => .12, 'leihe_min' => .01, 'leihe_max' => .15, 'portionen' => 10, 'handel_ab_jz' => 4, 'auktion_stunden' => 24,
    'turnier_stunden' => 8, 'turnier_versatz' => 5, 'gruppe' => 8, 'vorgabe' => .8, 'form' => 4.4, 'ritt' => .05, 'ritte_tage' => 14, 'gem_preis' => 300, 'gem_ab_jz' => 4, 'gem_ansehen' => 30, 'gem_hoefe' => 5, 'gem_pause_tage' => 3, 'gem_je_tag' => 300, 'gem_je_hof' => 6, 'inaktiv_tage' => 30];
const DISZ = ['schau', 'springen', 'dressur', 'fahren', 'rennen', 'distanz', 'toelt', 'pass', 'fohlen'];
const PREISE = [80, 140, 240, 400, 700]; const SCHLEIFEN = [[2, 1, 1], [4, 2, 1], [6, 4, 2], [9, 6, 3], [14, 9, 5]];
const TITEL = [['Freizeitstall', 0], ['Dorfliebling', 10], ['Turnierstall', 30], ['Schleifensammler', 60], ['Landesgestüt', 110], ['Championstall', 180], ['Legendengestüt', 300]];
// Zuchtziele: [Kennung, Soll je Hof]. Die Texte stehen im Spiel (js/welt.js)
const ZIELE = [['fohlen', 4], ['besser', 3], ['farbe', 2], ['stute', 3], ['hengst', 3], ['kreuzung', 2], ['gesund', 3], ['starts', 4], ['treppchen', 2]];
const AUSBAU = [2 => 800, 3 => 2000]; // Plätze der Hengststation, bezahlt aus der gemeinsamen Kasse

function weltTabellen(PDO $db, string $E) {
    $z = 'INT UNSIGNED NOT NULL'; // Zeiten stehen als Sekunden seit 1970
    $db->exec("CREATE TABLE IF NOT EXISTS regel (name VARCHAR(40) PRIMARY KEY, wert DECIMAL(12,3) NOT NULL)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS hof (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, konto_id INT UNSIGNED NOT NULL UNIQUE, platz VARCHAR(20) NOT NULL, name VARCHAR(40) NOT NULL, jz $z DEFAULT 0, ansehen $z DEFAULT 0, schleifen $z DEFAULT 0, titel TINYINT UNSIGNED NOT NULL DEFAULT 0, angelegt $z, zuletzt $z, gem_ab $z DEFAULT 0, FOREIGN KEY (konto_id) REFERENCES konto(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS pferd (uid CHAR(16) CHARACTER SET ascii PRIMARY KEY, hof_id INT UNSIGNED NULL, abdruck BINARY(32) NOT NULL UNIQUE, seit $z, KEY (hof_id), FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE SET NULL)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS aufstieg (uid CHAR(16) CHARACTER SET ascii NOT NULL, disziplin VARCHAR(10) NOT NULL, ab TINYINT UNSIGNED NOT NULL, PRIMARY KEY (uid, disziplin))$E");
    $db->exec("CREATE TABLE IF NOT EXISTS post (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, hof_id INT UNSIGNED NOT NULL, art VARCHAR(12) NOT NULL, daten MEDIUMTEXT NOT NULL, zeit $z, KEY (hof_id, id), FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS angebot (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, art VARCHAR(8) NOT NULL, hof_id INT UNSIGNED NOT NULL, uid CHAR(16) CHARACTER SET ascii NOT NULL, pferd MEDIUMTEXT NOT NULL, schau TEXT NOT NULL, name VARCHAR(40) NOT NULL, rasse VARCHAR(24) NOT NULL, sex CHAR(1) NOT NULL, preis $z, wert $z, fuer_id INT UNSIGNED NULL, portionen TINYINT UNSIGNED NOT NULL DEFAULT 1, stand $z DEFAULT 0, hoechst $z DEFAULT 0, fuehrt_id INT UNSIGNED NULL, gebote $z DEFAULT 0, angelegt $z, endet $z, zustand TINYINT NOT NULL DEFAULT 0, KEY (zustand, art, endet), KEY (hof_id, zustand), KEY (uid, zustand), FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE, FOREIGN KEY (fuer_id) REFERENCES hof(id) ON DELETE CASCADE, FOREIGN KEY (fuehrt_id) REFERENCES hof(id) ON DELETE SET NULL)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS leihe (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, art VARCHAR(8) NOT NULL, uid CHAR(16) CHARACTER SET ascii NOT NULL, pferd MEDIUMTEXT NOT NULL, lohn $z DEFAULT 0, von_id INT UNSIGNED NULL, an_id INT UNSIGNED NULL, bis $z, fertig TINYINT NOT NULL DEFAULT 0, KEY (fertig, bis), KEY (an_id, fertig), FOREIGN KEY (von_id) REFERENCES hof(id) ON DELETE SET NULL, FOREIGN KEY (an_id) REFERENCES hof(id) ON DELETE SET NULL)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS gesuch (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, hof_id INT UNSIGNED NOT NULL, rasse VARCHAR(24) NOT NULL, sex CHAR(1) NOT NULL, disziplin VARCHAR(10) NOT NULL, preis $z, endet $z, KEY (endet), FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS meldeliste (runde INT UNSIGNED NOT NULL, hof_id INT UNSIGNED NOT NULL, disziplin VARCHAR(10) NOT NULL, klasse TINYINT UNSIGNED NOT NULL, uid CHAR(16) CHARACTER SET ascii NOT NULL, name VARCHAR(40) NOT NULL, rasse VARCHAR(24) NOT NULL, schau TEXT NOT NULL, staerke DECIMAL(5,1) NOT NULL, ritt DECIMAL(5,4) NOT NULL, form DECIMAL(5,2) NOT NULL, rang TINYINT UNSIGNED NULL, von TINYINT UNSIGNED NULL, punkte SMALLINT UNSIGNED NOT NULL DEFAULT 0, tafel TEXT NULL, PRIMARY KEY (runde, hof_id, disziplin), KEY (disziplin, klasse, runde), KEY (hof_id, runde), KEY (rang, runde), FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS gemeinschaft (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(40) NOT NULL UNIQUE, code CHAR(8) NOT NULL UNIQUE, kasse $z DEFAULT 0, plaetze TINYINT UNSIGNED NOT NULL DEFAULT 1, punkte $z DEFAULT 0, seit $z)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS mitglied (hof_id INT UNSIGNED PRIMARY KEY, gem_id INT UNSIGNED NOT NULL, nr TINYINT UNSIGNED NOT NULL, seit $z, punkte $z DEFAULT 0, gezahlt $z DEFAULT 0, zahltag $z DEFAULT 0, heute $z DEFAULT 0, UNIQUE KEY (gem_id, nr), FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE, FOREIGN KEY (gem_id) REFERENCES gemeinschaft(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS station (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, gem_id INT UNSIGNED NOT NULL, hof_id INT UNSIGNED NOT NULL, uid CHAR(16) CHARACTER SET ascii NOT NULL, pferd MEDIUMTEXT NOT NULL, schau TEXT NOT NULL, seit $z, UNIQUE KEY (gem_id, uid), FOREIGN KEY (gem_id) REFERENCES gemeinschaft(id) ON DELETE CASCADE, FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS freideck (hof_id INT UNSIGNED NOT NULL, jz INT UNSIGNED NOT NULL, PRIMARY KEY (hof_id, jz), FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS gemfohlen (uid CHAR(16) CHARACTER SET ascii PRIMARY KEY, gem_id INT UNSIGNED NOT NULL, hof_id INT UNSIGNED NULL, name VARCHAR(40) NOT NULL, rasse VARCHAR(40) NOT NULL, farbe VARCHAR(40) NOT NULL, plus SMALLINT NOT NULL, zeit $z, KEY (gem_id, zeit), FOREIGN KEY (gem_id) REFERENCES gemeinschaft(id) ON DELETE CASCADE, FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE SET NULL)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS ziel (gem_id INT UNSIGNED NOT NULL, takt INT UNSIGNED NOT NULL, ziel VARCHAR(12) NOT NULL, soll SMALLINT UNSIGNED NOT NULL, fertig TINYINT NOT NULL DEFAULT 0, PRIMARY KEY (gem_id, takt), FOREIGN KEY (gem_id) REFERENCES gemeinschaft(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS beitrag (gem_id INT UNSIGNED NOT NULL, takt INT UNSIGNED NOT NULL, hof_id INT UNSIGNED NOT NULL, zahl SMALLINT UNSIGNED NOT NULL, PRIMARY KEY (gem_id, takt, hof_id), FOREIGN KEY (gem_id) REFERENCES gemeinschaft(id) ON DELETE CASCADE, FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS wahl (gem_id INT UNSIGNED NOT NULL, takt INT UNSIGNED NOT NULL, hof_id INT UNSIGNED NOT NULL, wahl TINYINT UNSIGNED NOT NULL, PRIMARY KEY (gem_id, takt, hof_id), FOREIGN KEY (gem_id) REFERENCES gemeinschaft(id) ON DELETE CASCADE, FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE)$E");
    $db->exec("CREATE TABLE IF NOT EXISTS hinweis (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, von_id INT UNSIGNED NULL, art VARCHAR(12) NOT NULL, was VARCHAR(80) NOT NULL, zeit $z, erledigt TINYINT NOT NULL DEFAULT 0, FOREIGN KEY (von_id) REFERENCES hof(id) ON DELETE SET NULL)$E");
}

// ---------- Kleine Helfer ----------
function jetzt(): int { global $C; return time() + (int) ($C['uhr'] ?? 0); } // uhr: nur für Tests, stellt die Zeit vor
function regel(string $n): float { static $R = null; if ($R === null) { $R = REGELN; foreach (q('SELECT name, wert FROM regel')->fetchAll() as $r) if (isset($R[$r['name']])) $R[$r['name']] = (float) $r['wert']; } return (float) $R[$n]; }
function auf5(float $v): int { return max(0, (int) (round($v / 5) * 5)); }
function wort(string $k, int $max, string $muster): string { $v = trim(feld($k, $max * 4)); if (!preg_match($muster, $v)) nein('anfrage', 'Die Anfrage kam nicht vollständig an.'); return $v; }
function zahl(string $k, int $min, int $max): int { global $E; $v = $E[$k] ?? null; if (!is_int($v) || $v < $min || $v > $max) nein('anfrage', 'Diese Zahl passt nicht.'); return $v; }
function komma(string $k, float $min, float $max): float { global $E; $v = $E[$k] ?? null; if (!is_int($v) && !is_float($v) || $v < $min || $v > $max) nein('anfrage', 'Diese Zahl passt nicht.'); return (float) $v; }
function rufname(string $t, int $max = 40): string { $t = trim((string) preg_replace('/[\x00-\x1F<>"`]+|\s+/u', ' ', $t)); if ($t === '' || mb_strlen($t) > $max) nein('name', "Der Name braucht 1 bis $max Zeichen."); if (unfein($t)) nein('name', 'Dieser Name geht hier nicht, bitte wähle einen anderen.'); return $t; }
// Grobe Schimpfwörter und Hassbegriffe. Bewusst kurz, dazu gibt es das Melden
function unfein(string $t): bool { $t = strtr(mb_strtolower($t), ['0' => 'o', '1' => 'i', '3' => 'e', '4' => 'a', '5' => 's', '$' => 's', '@' => 'a']); $t = (string) preg_replace('/[^a-zäöüß]/u', '', $t); return (bool) preg_match('/hitler|nazi|heil(?=h)|fick|fotze|arschl|hurens|nutte|wichs|schlampe|schwuchtel|neger|kanake|spast|penis|vagina|porn|fuck|shit|bitch|nigg|cunt/u', $t); }
function post(int $hof, string $art, array $d) { q('INSERT INTO post (hof_id, art, daten, zeit) VALUES (?, ?, ?, ?)', [$hof, $art, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), jetzt()]); }
function geld(?int $hof, int $betrag, string $grund, array $mehr = []) { if ($hof && $betrag > 0) post($hof, 'geld', ['betrag' => $betrag, 'grund' => $grund] + $mehr); }
function meinHof(int $konto): array { $h = q('SELECT * FROM hof WHERE konto_id = ?', [$konto])->fetch(); if (!$h) nein('kein_hof', 'Du hast noch keinen Online-Hof.', 404); $h['id'] = (int) $h['id']; $h['jz'] = (int) $h['jz']; return $h; }

/* Das Pferd kommt als Text an und wird genau so weitergegeben. Geprüft wird, ob es ein Pferd ist, wem es gehört und ob es dasselbe Tier schon unter anderer Nummer gibt:
   Der Abdruck entsteht aus den Genen und Anlagen, die sich nie ändern. */
function pferdLesen(string $k = 'pferd'): array { $t = feld($k, 40000); return pferdText($t); }
function pferdText(string $t): array {
    $p = json_decode($t, true); if (!is_array($p) || !preg_match('/^[0-9a-f]{16}$/', (string) ($p['uid'] ?? '')) || !is_array($p['g'] ?? null) || !is_array($p['q'] ?? null) || !is_array($p['st'] ?? null) || !in_array($p['sex'] ?? '', ['h', 's'], true) || !is_int($p['alter'] ?? null) || $p['alter'] < 0 || $p['alter'] > 200 || !is_string($p['name'] ?? null) || !is_string($p['breed'] ?? null) || strlen($p['breed']) > 24) nein('anfrage', 'Das Pferd kam nicht vollständig an.');
    foreach ($p['g'] as $a) if (!is_array($a) || count($a) !== 2 || !in_array($a[0] ?? null, [0, 1], true) || !in_array($a[1] ?? null, [0, 1], true)) nein('anfrage', 'Das Pferd kam nicht vollständig an.');
    foreach ($p['st'] as $a) if (!is_array($a) || count($a) !== 2 || !is_numeric($a[0] ?? null) || !is_numeric($a[1] ?? null) || min($a) < 0 || max($a) > 100) nein('anfrage', 'Die Werte dieses Pferds passen nicht.');
    if (unfein($p['name'])) nein('name', 'Dieser Pferdename geht online nicht. Gib dem Pferd bitte einen anderen.');
    $g = $p['g']; ksort($g); $q = []; foreach ([$p['q'], $p['st']] as $i => $T) { ksort($T); foreach ($T as $n => $v) $q["$i$n"] = array_map(fn($x) => round((float) $x, 4), array_values((array) $v)); } // gerundet, damit kein Umrechnen den Abdruck ändert
    return ['uid' => $p['uid'], 'name' => mb_substr($p['name'], 0, 40), 'rasse' => $p['breed'], 'sex' => $p['sex'], 'alter' => $p['alter'], 'text' => $t, 'abdruck' => hash('sha256', json_encode([$p['sex'], $g, $q]), true)];
}
function eintragen(array $p, int $hof) { // Das Pferd diesem Hof zuordnen. Fremde und verdoppelte Pferde werden abgewiesen
    $r = q('SELECT hof_id, abdruck FROM pferd WHERE uid = ? FOR UPDATE', [$p['uid']])->fetch();
    if ($r) { if ((int) $r['hof_id'] !== $hof) nein('besitz', "{$p['name']} gehört inzwischen zu einem anderen Hof.", 409); if (!hash_equals($r['abdruck'], $p['abdruck'])) nein('besitz', "{$p['name']} passt nicht zu den gespeicherten Angaben.", 409); return; }
    try { q('INSERT INTO pferd (uid, hof_id, abdruck, seit) VALUES (?, ?, ?, ?)', [$p['uid'], $hof, $p['abdruck'], jetzt()]); } catch (PDOException $e) { if ($e->getCode() === '23000') nein('doppelt', "{$p['name']} gibt es in dieser Welt schon.", 409); throw $e; }
}
function schauLesen(): string { $t = feld('schau', 6000); if (!is_array(json_decode($t, true))) nein('anfrage', 'Die Anfrage kam nicht vollständig an.'); return $t; }

// ---------- Was mit einem Spielstand mitkommt (aus index.php beim Speichern gerufen, mitten im selben Schritt) ----------
function weltSpeichern(int $konto, string $platz, array $kopf) {
    global $E; $h = q('SELECT id, jz FROM hof WHERE konto_id = ? AND platz = ?', [$konto, $platz])->fetch(); if (!$h) return; $id = (int) $h['id']; $rep = $E['ansehen'] ?? 0;
    q('UPDATE hof SET jz = ?, ansehen = ?, name = ?, zuletzt = ? WHERE id = ?', [max(0, (int) ($kopf['z'] ?? 0)), is_int($rep) ? max(0, min(1000000, $rep)) : 0, mb_substr((string) ($kopf['h'] ?? 'Hof'), 0, 40), jetzt(), $id]);
    foreach (array_slice((array) ($E['quitt'] ?? []), 0, 200) as $n) if (is_int($n)) q('DELETE FROM post WHERE id = ? AND hof_id = ?', [$n, $id]);
    foreach (array_slice((array) ($E['rueck'] ?? []), 0, 20) as $r) if (is_array($r) && is_int($r['leihe'] ?? null) && is_string($r['pferd'] ?? null)) leiheZurueck($r['leihe'], $id, $r['pferd']);
    foreach (array_slice((array) ($E['fohlen'] ?? []), 0, 30) as $f) if (is_array($f)) fohlenMelden($id, $f);
}

// ---------- Fristen: Auktionen, abgelaufene Angebote, Leihen, Turnierrunden ----------
function fristen() {
    global $db; $t = jetzt(); if (!q("SELECT GET_LOCK('pferde_fristen', 0)")->fetchColumn()) return; // jemand anders ist schon dabei
    try {
        foreach (q('SELECT id FROM angebot WHERE zustand = 0 AND endet <= ? LIMIT 200', [$t])->fetchAll(PDO::FETCH_COLUMN) as $id) { $db->beginTransaction(); $a = q('SELECT * FROM angebot WHERE id = ? AND zustand = 0 AND endet <= ? FOR UPDATE', [$id, $t])->fetch(); if ($a) $a['art'] === 'auktion' && $a['fuehrt_id'] ? zuschlag($a) : zurueckgeben($a); $db->commit(); }
        foreach (q('SELECT id FROM leihe WHERE fertig = 0 AND bis <= ? LIMIT 200', [$t])->fetchAll(PDO::FETCH_COLUMN) as $id) { $db->beginTransaction(); $l = q('SELECT * FROM leihe WHERE id = ? AND fertig = 0 FOR UPDATE', [$id])->fetch(); if ($l) leiheAbgelaufen($l); $db->commit(); }
        foreach (q('SELECT DISTINCT runde FROM meldeliste WHERE rang IS NULL AND runde < ? ORDER BY runde LIMIT 20', [rundeNr($t)])->fetchAll(PDO::FETCH_COLUMN) as $r) { $db->beginTransaction(); werten((int) $r); $db->commit(); }
    } finally { if ($db->inTransaction()) $db->rollBack(); q("SELECT RELEASE_LOCK('pferde_fristen')"); }
}

// ---------- Markt ----------
function pferdPost(int $hof, string $pferd, string $grund, array $mehr = []) { post($hof, 'pferd', ['pferd' => $pferd, 'grund' => $grund] + $mehr); }
function altern(string $pferd, int $n): string { $p = json_decode($pferd, true); $p['alter'] += $n; return (string) json_encode($p, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION); }
function hofname(?int $id): string { if (!$id) return 'ein früherer Hof'; return (string) (q('SELECT name FROM hof WHERE id = ?', [$id])->fetchColumn() ?: 'ein früherer Hof'); }
/* Was der Verkäufer bekommt: bei Auktionen höchstens das Anderthalbfache des Schätzwerts und ein Viertel von allem darüber. So lässt sich über ein wertloses Pferd kein Geld verschieben. */
function erloes(int $preis, int $wert): int { $max = $wert * regel('preis_max'); return (int) floor((min($preis, $max) + .25 * max(0, $preis - $max)) * (1 - regel('gebuehr'))); }
function zuschlag(array $a) {
    $an = (int) $a['fuehrt_id']; $p = (int) $a['stand']; q('UPDATE angebot SET zustand = 1 WHERE id = ?', [$a['id']]); q('UPDATE pferd SET hof_id = ? WHERE uid = ?', [$an, $a['uid']]);
    pferdPost($an, $a['pferd'], 'ersteigert', ['von' => hofname((int) $a['hof_id']), 'preis' => $p]); geld($an, (int) $a['hoechst'] - $p, 'rest', ['name' => $a['name']]); geld((int) $a['hof_id'], erloes($p, (int) $a['wert']), 'auktion', ['name' => $a['name'], 'an' => hofname($an), 'preis' => $p]);
}
function zurueckgeben(array $a) { // Angebot endet ohne Käufer oder wird zurückgezogen
    q('UPDATE angebot SET zustand = 2 WHERE id = ?', [$a['id']]); if ($a['art'] === 'decken') return; $h = (int) $a['hof_id'];
    if ($a['fuehrt_id']) geld((int) $a['fuehrt_id'], (int) $a['hoechst'], 'abgesagt', ['name' => $a['name']]); pferdPost($h, $a['pferd'], 'zurueck'); if ($a['art'] === 'beritt') geld($h, (int) $a['preis'], 'beritt_zurueck', ['name' => $a['name']]);
}
function angebotNeu(array $h) {
    $art = feld('art', 8); if (!in_array($art, ['verkauf', 'auktion', 'decken', 'leihe', 'beritt'], true)) nein('anfrage', 'Dieses Angebot gibt es nicht.'); if ($h['jz'] < regel('handel_ab_jz')) nein('zu_frueh', 'Handeln mit anderen geht ab dem zweiten Hofjahr.');
    $p = pferdLesen(); $schau = schauLesen(); $wert = zahl('wert', 80, 40000); $preis = zahl('preis', 5, 999999);
    [$min, $max] = ['verkauf' => [regel('preis_min'), regel('preis_max')], 'auktion' => [regel('auktion_min'), regel('preis_max')], 'decken' => [regel('decken_min'), regel('decken_max')], 'leihe' => [regel('leihe_min'), regel('leihe_max')], 'beritt' => [regel('leihe_min'), regel('leihe_max')]][$art];
    if ($preis < floor($wert * $min) - 5 || $preis > ceil($wert * $max) + 5) nein('preis', 'Der Preis passt nicht. Möglich sind ' . auf5($wert * $min) . ' bis ' . auf5($wert * $max) . ' Taler.');
    if ($art === 'decken' && ($p['sex'] !== 'h' || $p['alter'] < 8)) nein('anfrage', 'Decken können nur erwachsene Hengste.');
    if ((int) q('SELECT COUNT(*) FROM angebot WHERE hof_id = ? AND zustand = 0', [$h['id']])->fetchColumn() >= 40) nein('voll', 'Du hast schon sehr viele Angebote. Nimm erst eins zurück.');
    eintragen($p, $h['id']); if (q("SELECT 1 FROM angebot WHERE uid = ? AND zustand = 0 AND (art <> 'decken' OR ? = 'decken')", [$p['uid'], $art])->fetch()) nein('doppelt', "{$p['name']} ist schon im Angebot."); if (q('SELECT 1 FROM leihe WHERE uid = ? AND fertig = 0', [$p['uid']])->fetch()) nein('doppelt', "{$p['name']} ist gerade verliehen.");
    $fuer = null; if (($f = zahl('fuer', 0, 4294967295)) > 0) { if ($art !== 'verkauf' || $f === $h['id'] || !q('SELECT 1 FROM hof WHERE id = ?', [$f])->fetch()) nein('anfrage', 'Diesen Hof gibt es nicht.'); $fuer = $f; }
    if ($art !== 'decken') { q("UPDATE angebot SET zustand = 2 WHERE uid = ? AND zustand = 0 AND art = 'decken'", [$p['uid']]); q('DELETE FROM station WHERE uid = ?', [$p['uid']]); } // Das Pferd verlässt den Hof
    $t = jetzt(); q('INSERT INTO angebot (art, hof_id, uid, pferd, schau, name, rasse, sex, preis, wert, fuer_id, portionen, stand, angelegt, endet) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [$art, $h['id'], $p['uid'], $p['text'], $schau, $p['name'], $p['rasse'], $p['sex'], $preis, $wert, $fuer, $art === 'decken' ? (int) regel('portionen') : 1, $preis, $t, $t + ($art === 'auktion' ? (int) (regel('auktion_stunden') * 3600) : ($art === 'decken' ? 30 : 14) * 86400)]);
    if ($fuer) post($fuer, 'nachricht', ['was' => 'angebot', 'name' => $p['name'], 'von' => $h['name']]);
}
function angebotZeile(array $a, int $ich): array { $o = ['id' => (int) $a['id'], 'art' => $a['art'], 'hof' => $a['hof'], 'hofid' => (int) $a['hof_id'], 'titel' => (int) $a['titel'], 'preis' => (int) $a['preis'], 'wert' => (int) $a['wert'], 'schau' => json_decode($a['schau'], true), 'endet' => (int) $a['endet'], 'portionen' => (int) $a['portionen'], 'mein' => (int) $a['hof_id'] === $ich, 'fuermich' => (int) $a['fuer_id'] === $ich]; if ($a['art'] === 'auktion') $o += ['stand' => (int) $a['stand'], 'gebote' => (int) $a['gebote'], 'fuehre' => (int) $a['fuehrt_id'] === $ich, 'hoechst' => (int) $a['fuehrt_id'] === $ich ? (int) $a['hoechst'] : 0, 'min' => mindestgebot($a)]; return $o; }
function mindestgebot(array $a): int { return $a['gebote'] ? (int) $a['stand'] + schritt((int) $a['stand']) : (int) $a['preis']; }
function schritt(int $v): int { return max(10, auf5($v * .05)); }
function markt(array $h): array {
    $F = ['', 'verkauf', 'auktion', 'decken', 'leihe', 'beritt']; $art = feld('art', 8); if (!in_array($art, $F, true)) $art = ''; $rasse = feld('rasse', 24); $sex = feld('sex', 1); $w = ['a.zustand = 0', 'a.endet > ?', 'a.hof_id <> ?', '(a.fuer_id IS NULL OR a.fuer_id = ?)']; $p = [jetzt(), $h['id'], $h['id']]; if ($art) { $w[] = 'a.art = ?'; $p[] = $art; } if ($rasse) { $w[] = 'a.rasse = ?'; $p[] = $rasse; } if ($sex) { $w[] = 'a.sex = ?'; $p[] = $sex; }
    $S = 'a.id, a.art, a.hof_id, a.schau, a.preis, a.wert, a.fuer_id, a.portionen, a.stand, a.hoechst, a.fuehrt_id, a.gebote, a.endet, h.name AS hof, h.titel'; $W = implode(' AND ', $w);
    // Von jedem Hof stehen höchstens fünf Angebote gleichzeitig in der Liste, der Rest rückt nach. So gehen kleine Höfe nicht unter
    $L = q("SELECT * FROM (SELECT $S, ROW_NUMBER() OVER (PARTITION BY a.hof_id ORDER BY (a.fuer_id IS NULL), a.id DESC) AS nr FROM angebot a JOIN hof h ON h.id = a.hof_id WHERE $W) x WHERE nr <= 5 ORDER BY (fuer_id IS NULL), id DESC LIMIT 60", $p)->fetchAll();
    $M = q("SELECT $S FROM angebot a JOIN hof h ON h.id = a.hof_id WHERE a.zustand = 0 AND (a.hof_id = ? OR a.fuehrt_id = ?) ORDER BY a.endet", [$h['id'], $h['id']])->fetchAll(); $z = fn($a) => angebotZeile($a, $h['id']);
    $G = q('SELECT g.id, g.hof_id, g.rasse, g.sex, g.disziplin, g.preis, g.endet, h.name AS hof FROM gesuch g JOIN hof h ON h.id = g.hof_id WHERE g.endet > ? ORDER BY g.id DESC LIMIT 40', [jetzt()])->fetchAll();
    return ['angebote' => array_map($z, $L), 'meine' => array_map($z, $M), 'gesuche' => array_map(fn($g) => ['id' => (int) $g['id'], 'hofid' => (int) $g['hof_id'], 'hof' => $g['hof'], 'rasse' => $g['rasse'], 'sex' => $g['sex'], 'disziplin' => $g['disziplin'], 'preis' => (int) $g['preis'], 'endet' => (int) $g['endet'], 'mein' => (int) $g['hof_id'] === $h['id']], $G)];
}
function offenes(int $id): array { $a = q('SELECT * FROM angebot WHERE id = ? AND zustand = 0 AND endet > ? FOR UPDATE', [$id, jetzt()])->fetch(); if (!$a) nein('weg', 'Dieses Angebot ist nicht mehr da.', 409); return $a; }
function kaufen(array $h): array {
    if ($h['jz'] < regel('handel_ab_jz')) nein('zu_frueh', 'Handeln mit anderen geht ab dem zweiten Hofjahr.'); $a = offenes(zahl('id', 1, PHP_INT_MAX)); $von = (int) $a['hof_id']; $preis = (int) $a['preis']; if ($von === $h['id']) nein('anfrage', 'Das ist dein eigenes Angebot.'); if ($a['fuer_id'] && (int) $a['fuer_id'] !== $h['id'] || $a['art'] === 'auktion') nein('weg', 'Dieses Angebot ist nicht mehr da.', 409); if (zahl('preis', 0, 999999) !== $preis) nein('preis', 'Der Preis hat sich geändert.', 409);
    if ($a['art'] === 'decken') { q('UPDATE angebot SET portionen = portionen - 1, zustand = IF(portionen = 0, 1, 0) WHERE id = ?', [$a['id']]); geld($von, (int) floor($preis * (1 - regel('gebuehr'))), 'decken', ['name' => $a['name'], 'an' => $h['name'], 'preis' => $preis]); return ['pferd' => $a['pferd']]; }
    q('UPDATE angebot SET zustand = 1 WHERE id = ?', [$a['id']]);
    if ($a['art'] === 'verkauf') { q('UPDATE pferd SET hof_id = ? WHERE uid = ?', [$h['id'], $a['uid']]); pferdPost($h['id'], $a['pferd'], 'gekauft', ['von' => hofname($von), 'preis' => $preis]); geld($von, (int) floor($preis * (1 - regel('gebuehr'))), 'verkauf', ['name' => $a['name'], 'an' => $h['name'], 'preis' => $preis]); return []; }
    // Leihe: der Leihende zahlt sofort. Beritt: der Besitzer hat beim Einstellen bezahlt, der Ausbilder bekommt es bei der Rückgabe
    q('INSERT INTO leihe (art, uid, pferd, lohn, von_id, an_id, bis) VALUES (?, ?, ?, ?, ?, ?, ?)', [$a['art'], $a['uid'], $a['pferd'], $a['art'] === 'beritt' ? $preis : 0, $von, $h['id'], jetzt() + 7 * 86400]); global $db; $l = (int) $db->lastInsertId();
    if ($a['art'] === 'leihe') geld($von, (int) floor($preis * (1 - regel('gebuehr'))), 'leihe', ['name' => $a['name'], 'an' => $h['name'], 'preis' => $preis]); else post($von, 'nachricht', ['was' => 'beritt', 'name' => $a['name'], 'von' => $h['name']]);
    pferdPost($h['id'], $a['pferd'], $a['art'], ['von' => hofname($von), 'leihe' => $l, 'bis' => jetzt() + 7 * 86400, 'preis' => $preis]); return [];
}
/* Bieten mit Höchstgebot: Das Geld des Führenden ist zurückgelegt. Wer überboten wird, bekommt es sofort ins Postfach. Rückgabe falsch, wenn schon jemand mehr geboten hat; dann steigt nur der Stand. */
function bieten(array $h): bool {
    if ($h['jz'] < regel('handel_ab_jz')) nein('zu_frueh', 'Handeln mit anderen geht ab dem zweiten Hofjahr.'); $a = offenes(zahl('id', 1, PHP_INT_MAX)); $max = zahl('hoechstens', 5, 999999); $alt = zahl('alt', 0, 999999); if ($a['art'] !== 'auktion' || (int) $a['hof_id'] === $h['id']) nein('anfrage', 'Hier kannst du nicht bieten.'); $L = (int) $a['fuehrt_id']; $H = (int) $a['hoechst'];
    if ($alt !== ($L === $h['id'] ? $H : 0)) nein('ueberboten', 'Inzwischen hat sich der Stand geändert.', 409); $ende = max((int) $a['endet'], jetzt() + 300);
    if ($L === $h['id']) { if ($max <= $H) nein('preis', 'Dein Höchstgebot liegt schon bei ' . $H . ' Talern.'); q('UPDATE angebot SET hoechst = ? WHERE id = ?', [$max, $a['id']]); return true; }
    if ($max < mindestgebot($a)) nein('preis', 'Das nächste Gebot beginnt bei ' . mindestgebot($a) . ' Talern.', 409);
    if ($L && $max <= $H) { q('UPDATE angebot SET stand = ?, gebote = gebote + 1, endet = ? WHERE id = ?', [min($H, $max + schritt($max)), $ende, $a['id']]); return false; }
    q('UPDATE angebot SET stand = ?, hoechst = ?, fuehrt_id = ?, gebote = gebote + 1, endet = ? WHERE id = ?', [$L ? min($max, $H + schritt($H)) : (int) $a['preis'], $max, $h['id'], $ende, $a['id']]); if ($L) geld($L, $H, 'ueberboten', ['name' => $a['name']]); return true;
}
function leiheZurueck(int $id, int $hof, string $text) { // Der Leihende bringt das Pferd heim
    $l = q('SELECT * FROM leihe WHERE id = ? AND an_id = ? AND fertig = 0 FOR UPDATE', [$id, $hof])->fetch(); if (!$l) return; $p = pferdText($text); $a = pferdText($l['pferd']); if ($p['uid'] !== $a['uid'] || !hash_equals($p['abdruck'], $a['abdruck'])) nein('besitz', 'Das ist nicht das geliehene Pferd.');
    q('UPDATE leihe SET fertig = 1 WHERE id = ?', [$id]); if ($l['von_id']) pferdPost((int) $l['von_id'], altern($text, $a['alter'] + 2 - $p['alter']), 'heim', ['von' => hofname($hof), 'art' => $l['art']]); if ($l['lohn']) geld($hof, (int) floor($l['lohn'] * (1 - regel('gebuehr'))), 'beritt', ['name' => $a['name'], 'an' => hofname((int) $l['von_id']), 'preis' => (int) $l['lohn']]);
}
function leiheAbgelaufen(array $l) { q('UPDATE leihe SET fertig = 2 WHERE id = ?', [$l['id']]); if ($l['von_id']) { pferdPost((int) $l['von_id'], altern($l['pferd'], 2), 'heim', ['von' => hofname((int) $l['an_id']), 'art' => $l['art']]); geld((int) $l['von_id'], (int) $l['lohn'], 'beritt_zurueck', ['name' => json_decode($l['pferd'], true)['name']]); } if ($l['an_id']) post((int) $l['an_id'], 'leihende', ['leihe' => (int) $l['id']]); }

// ---------- Turniere: alle acht Stunden eine Runde, je Hof und Disziplin ein Pferd ----------
function rundeNr(int $t): int { return intdiv($t - (int) (regel('turnier_versatz') * 3600), (int) (regel('turnier_stunden') * 3600)); }
function rundeEnde(int $r): int { return (int) (($r + 1) * regel('turnier_stunden') * 3600 + regel('turnier_versatz') * 3600); }
function zufallForm(): float { $u = max(1e-9, random_int(1, 1000000) / 1000000); $v = random_int(0, 999999) / 1000000; return max(-12, min(9, sqrt(-2 * log($u)) * cos(2 * M_PI * $v) * regel('form'))); }
function antreten(array $h) {
    $d = feld('disziplin', 10); if (!in_array($d, DISZ, true)) nein('anfrage', 'Diese Prüfung gibt es nicht.'); $kl = zahl('klasse', 0, 4); $st = komma('staerke', 1, 125); $ritt = max(-1, min(1, komma('ritt', -5, 5))) * regel('ritt'); $p = pferdLesen(); $schau = schauLesen(); $r = rundeNr(jetzt());
    eintragen($p, $h['id']); if (q('SELECT 1 FROM leihe WHERE uid = ? AND fertig = 0', [$p['uid']])->fetch()) nein('besitz', "{$p['name']} ist gerade verliehen.", 409);
    $ab = (int) (q('SELECT ab FROM aufstieg WHERE uid = ? AND disziplin = ?', [$p['uid'], $d])->fetchColumn() ?: 0); if ($kl < $ab) nein('klasse', "{$p['name']} stand hier schon auf dem Treppchen und startet jetzt mindestens eine Klasse höher.", 409);
    try { q('INSERT INTO meldeliste (runde, hof_id, disziplin, klasse, uid, name, rasse, schau, staerke, ritt, form) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [$r, $h['id'], $d, $kl, $p['uid'], $p['name'], $p['rasse'], $schau, round($st, 1), round($ritt, 4), round(zufallForm(), 2)]); }
    catch (PDOException $e) { if ($e->getCode() === '23000') nein('schon', 'In dieser Runde hast du in dieser Disziplin schon ein Pferd am Start.', 409); throw $e; }
    beitragZaehlen($h['id'], 'starts');
}
/* Eine beendete Runde werten. Je Disziplin und Klasse werden die Starter nach Stärke sortiert und in Gruppen von höchstens acht geteilt, so trifft jeder auf Gleichstarke.
   Zu kleine Gruppen füllen echte Ritte anderer Spieler aus den letzten zwei Wochen auf. Bleibt der Abstand trotzdem groß, bekommen Schwächere eine Vorgabe wie beim Golf. */
function werten(int $r) {
    $S = q('SELECT m.*, h.name AS hof FROM meldeliste m JOIN hof h ON h.id = m.hof_id WHERE m.runde = ? AND m.rang IS NULL ORDER BY m.disziplin, m.klasse, m.staerke DESC FOR UPDATE', [$r])->fetchAll(); $K = []; foreach ($S as $s) $K[$s['disziplin'] . $s['klasse']][] = $s; $max = (int) regel('gruppe');
    foreach ($K as $L) { $g = (int) ceil(count($L) / $max); for ($i = 0; $i < $g; $i++) gruppe(array_slice($L, (int) round($i * count($L) / $g), (int) round(($i + 1) * count($L) / $g) - (int) round($i * count($L) / $g)), $r, $max); }
}
function gruppe(array $G, int $r, int $max) {
    $d = $G[0]['disziplin']; $kl = (int) $G[0]['klasse']; $m = array_sum(array_column($G, 'staerke')) / count($G);
    if (count($G) < $max) { // Ritte von neulich: je Hof und je Pferd nur einer, die ähnlichsten zuerst
        $hof = array_column($G, 'hof_id'); $uid = array_column($G, 'uid'); $alt = q('SELECT m.*, h.name AS hof FROM meldeliste m JOIN hof h ON h.id = m.hof_id WHERE m.disziplin = ? AND m.klasse = ? AND m.runde < ? AND m.runde >= ? AND m.rang IS NOT NULL ORDER BY ABS(m.staerke - ?), m.runde DESC LIMIT 200', [$d, $kl, $r, $r - (int) (regel('ritte_tage') * 24 / regel('turnier_stunden')), $m])->fetchAll();
        foreach ($alt as $a) { if (count($G) >= $max) break; if (in_array($a['hof_id'], $hof) || in_array($a['uid'], $uid, true)) continue; $hof[] = $a['hof_id']; $uid[] = $a['uid']; $a['neulich'] = 1; $a['form'] = zufallForm(); $G[] = $a; }
    }
    $top = max(array_column($G, 'staerke')); $weit = $top - min(array_column($G, 'staerke')); $v = $weit > 8 ? regel('vorgabe') : 0; $n = count($G);
    foreach ($G as &$s) { $s['vg'] = round(($top - $s['staerke']) * $v, 1); $s['e'] = ($s['staerke'] + $s['vg']) * (1 + $s['ritt']) + $s['form']; } unset($s); usort($G, fn($a, $b) => $b['e'] <=> $a['e']);
    $T = json_encode(array_map(fn($s) => [$s['name'], $s['hof'], $s['rasse'], round((float) $s['e'], 1), $s['vg'], empty($s['neulich']) ? 0 : 1], $G), JSON_UNESCAPED_UNICODE);
    foreach ($G as $i => $s) { if (!empty($s['neulich'])) continue; $rang = $i + 1; $hof = (int) $s['hof_id']; $oben = $rang <= 3 && $rang < $n; // Ein Treppchenplatz zählt nur, wenn mindestens ein Pferd geschlagen wurde
        $geld = $oben ? auf5(PREISE[$kl] * [1, .5, .25][$i]) : 0; $sl = $oben ? SCHLEIFEN[$kl][$i] : 0; $pkt = ($kl + 1) * ($oben ? [5, 3, 2][$i] : 1);
        q('UPDATE meldeliste SET rang = ?, von = ?, punkte = ?, tafel = ? WHERE runde = ? AND hof_id = ? AND disziplin = ?', [$rang, $n, $pkt, $T, $r, $hof, $d]); if ($sl) q('UPDATE hof SET schleifen = schleifen + ? WHERE id = ?', [$sl, $hof]);
        $auf = 0; if ($oben) { $auf = min(4, $kl + 1); q('INSERT INTO aufstieg (uid, disziplin, ab) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE ab = GREATEST(ab, VALUES(ab))', [$s['uid'], $d, $auf]); beitragZaehlen($hof, 'treppchen'); gemPunkte($hof, 4 - $rang); }
        post($hof, 'turnier', ['runde' => $r, 'disziplin' => $d, 'klasse' => $kl, 'uid' => $s['uid'], 'name' => $s['name'], 'rang' => $rang, 'von' => $n, 'preis' => $geld, 'schleifen' => $sl, 'ab' => $auf, 'ich' => $i, 'tafel' => json_decode($T, true)]); }
}
function turnier(array $h): array {
    $t = jetzt(); $r = rundeNr($t); $F = []; foreach (q('SELECT disziplin, klasse, COUNT(*) AS n FROM meldeliste WHERE runde = ? GROUP BY disziplin, klasse', [$r])->fetchAll() as $x) $F[$x['disziplin']][(int) $x['klasse']] = (int) $x['n'];
    $A = []; foreach (q('SELECT a.uid, a.disziplin, a.ab FROM aufstieg a JOIN pferd p ON p.uid = a.uid WHERE p.hof_id = ?', [$h['id']])->fetchAll() as $x) $A[$x['uid']][$x['disziplin']] = (int) $x['ab'];
    $M = q('SELECT disziplin, klasse, uid, name FROM meldeliste WHERE runde = ? AND hof_id = ?', [$r, $h['id']])->fetchAll(); $E = q('SELECT runde, disziplin, klasse, name, rang, von, punkte FROM meldeliste WHERE hof_id = ? AND rang IS NOT NULL ORDER BY runde DESC LIMIT 15', [$h['id']])->fetchAll(); $i = fn($x) => is_numeric($x) ? (int) $x : $x;
    return ['runde' => $r, 'endet' => rundeEnde($r), 'feld' => (object) $F, 'aufstieg' => (object) $A, 'starts' => array_map(fn($x) => ['klasse' => (int) $x['klasse']] + $x, $M), 'letzte' => array_map(fn($x) => ['runde' => (int) $x['runde'], 'klasse' => (int) $x['klasse'], 'rang' => (int) $x['rang'], 'von' => (int) $x['von'], 'punkte' => (int) $x['punkte'], 'endete' => rundeEnde((int) $x['runde'])] + $x, $E)];
}
function rangliste(array $h): array { // Saison: vier Wochen. Es zählen die zehn besten Ergebnisse je Woche, damit auch Wochenendspieler mithalten
    $jeW = (int) round(168 / regel('turnier_stunden')); $r = rundeNr(jetzt()); $a = intdiv($r, $jeW * 4) * $jeW * 4;
    $L = q("SELECT h.id, h.name, h.titel, h.schleifen, x.p FROM (SELECT hof_id, SUM(punkte) AS p FROM (SELECT hof_id, punkte, ROW_NUMBER() OVER (PARTITION BY hof_id, FLOOR(runde / $jeW) ORDER BY punkte DESC) AS nr FROM meldeliste WHERE runde >= ? AND rang IS NOT NULL) y WHERE nr <= 10 GROUP BY hof_id) x JOIN hof h ON h.id = x.hof_id ORDER BY x.p DESC, h.id LIMIT 100", [$a])->fetchAll();
    return ['endet' => rundeEnde($a + $jeW * 4 - 1), 'liste' => array_map(fn($x) => ['name' => $x['name'], 'titel' => (int) $x['titel'], 'schleifen' => (int) $x['schleifen'], 'punkte' => (int) $x['p'], 'ich' => (int) $x['id'] === $h['id']], $L)];
}

// ---------- Zuchtgemeinschaften ----------
function gemVon(int $hof): ?array { $m = q('SELECT m.gem_id, m.nr, g.* FROM mitglied m JOIN gemeinschaft g ON g.id = m.gem_id WHERE m.hof_id = ?', [$hof])->fetch(); return $m ?: null; }
function gemPflicht(int $hof): array { $g = gemVon($hof); if (!$g) nein('keine', 'Du bist in keiner Zuchtgemeinschaft.', 409); return $g; }
function gemPunkte(int $hof, int $n) { $g = gemVon($hof); if (!$g) return; q('UPDATE gemeinschaft SET punkte = punkte + ? WHERE id = ?', [$n, $g['id']]); q('UPDATE mitglied SET punkte = punkte + ? WHERE hof_id = ?', [$n, $hof]); }
function takt(): int { return intdiv(jetzt(), 14 * 86400); } // alle zwei Wochen ein neues Zuchtziel
function vorschlaege(int $gem, int $takt): array { $Z = array_keys(ZIELE); usort($Z, fn($a, $b) => strcmp(md5("$gem-$takt-$a"), md5("$gem-$takt-$b"))); return array_map(fn($i) => ZIELE[$i][0], array_slice($Z, 0, 3)); }
function zielVon(int $gem): array { // Das laufende Ziel. Zu Beginn eines Takts entscheidet, was die Mitglieder im Takt davor gewählt haben
    $t = takt(); $z = q('SELECT * FROM ziel WHERE gem_id = ? AND takt = ?', [$gem, $t])->fetch(); if ($z) return $z; $w = q('SELECT wahl FROM wahl WHERE gem_id = ? AND takt = ? GROUP BY wahl ORDER BY COUNT(*) DESC, wahl LIMIT 1', [$gem, $t])->fetchColumn(); $k = vorschlaege($gem, $t)[(int) ($w ?: 0)]; $je = array_column(ZIELE, 1, 0)[$k]; $n = max(2, (int) q('SELECT COUNT(*) FROM mitglied WHERE gem_id = ?', [$gem])->fetchColumn());
    q('INSERT IGNORE INTO ziel (gem_id, takt, ziel, soll) VALUES (?, ?, ?, ?)', [$gem, $t, $k, $je * $n]); return q('SELECT * FROM ziel WHERE gem_id = ? AND takt = ?', [$gem, $t])->fetch();
}
function beitragZaehlen(int $hof, string $was) {
    $g = gemVon($hof); if (!$g) return; $z = zielVon((int) $g['id']); if ($z['ziel'] !== $was || $z['fertig']) return; $je = (int) regel('gem_je_hof'); q('INSERT INTO beitrag (gem_id, takt, hof_id, zahl) VALUES (?, ?, ?, 1) ON DUPLICATE KEY UPDATE zahl = LEAST(?, zahl + 1)', [$g['id'], $z['takt'], $hof, $je]);
    if ((int) q('SELECT SUM(zahl) FROM beitrag WHERE gem_id = ? AND takt = ?', [$g['id'], $z['takt']])->fetchColumn() < (int) $z['soll'] || !q('UPDATE ziel SET fertig = 1 WHERE gem_id = ? AND takt = ? AND fertig = 0', [$g['id'], $z['takt']])->rowCount()) return;
    q('UPDATE gemeinschaft SET punkte = punkte + 20 WHERE id = ?', [$g['id']]); foreach (q('SELECT hof_id FROM mitglied WHERE gem_id = ?', [$g['id']])->fetchAll(PDO::FETCH_COLUMN) as $m) { q('UPDATE hof SET schleifen = schleifen + 5 WHERE id = ?', [$m]); post((int) $m, 'ziel', ['ziel' => $was, 'gem' => $g['name'], 'schleifen' => 5]); }
}
function fohlenMelden(int $hof, array $f) { // Ein Fohlen ist geboren: Zuchtbuch der Gemeinschaft, Punkte und Zuchtziel
    $g = gemVon($hof); if (!$g) return; $s = fn($k, $n) => mb_substr(trim((string) preg_replace('/[<>"`]/u', '', is_string($f[$k] ?? null) ? $f[$k] : '')), 0, $n); $uid = $s('uid', 16); if (!preg_match('/^[0-9a-f]{16}$/', $uid) || unfein($s('name', 40))) return; $plus = is_int($f['plus'] ?? null) ? max(-99, min(99, $f['plus'])) : 0;
    if (!q('INSERT IGNORE INTO gemfohlen (uid, gem_id, hof_id, name, rasse, farbe, plus, zeit) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [$uid, $g['id'], $hof, $s('name', 40), $s('rasse', 40), $s('farbe', 40), $plus, jetzt()])->rowCount()) return;
    if ((int) q('SELECT COUNT(*) FROM gemfohlen WHERE hof_id = ? AND zeit > ?', [$hof, jetzt() - 86400])->fetchColumn() <= 6) gemPunkte($hof, $plus > 0 ? 3 : 1); // höchstens sechs Fohlen am Tag bringen Punkte
    beitragZaehlen($hof, 'fohlen'); foreach (array_unique(array_filter(array_slice((array) ($f['was'] ?? []), 0, 8), 'is_string')) as $w) if (in_array($w, ['besser', 'farbe', 'stute', 'hengst', 'kreuzung', 'gesund'], true)) beitragZaehlen($hof, $w);
}
function gemRaus(int $hof, bool $pause = true) { $g = gemVon($hof); if (!$g) return; q('DELETE FROM station WHERE hof_id = ?', [$hof]); q('DELETE FROM mitglied WHERE hof_id = ?', [$hof]); if ($pause) q('UPDATE hof SET gem_ab = ? WHERE id = ?', [jetzt() + (int) (regel('gem_pause_tage') * 86400), $hof]); if (!q('SELECT 1 FROM mitglied WHERE gem_id = ? LIMIT 1', [$g['id']])->fetch()) q('DELETE FROM gemeinschaft WHERE id = ?', [$g['id']]); }
function gemDazu(array $h, int $gem) { // Der Schlüssel auf (Gemeinschaft, Platz) verhindert, dass zwei gleichzeitig den letzten Platz bekommen
    if ((int) $h['gem_ab'] > jetzt()) nein('pause', 'Nach einem Austritt gelten drei Tage Pause.', 409); if (gemVon($h['id'])) nein('schon', 'Du bist schon in einer Zuchtgemeinschaft.', 409); $n = q('SELECT nr FROM mitglied WHERE gem_id = ? FOR UPDATE', [$gem])->fetchAll(PDO::FETCH_COLUMN); for ($i = 1; $i <= regel('gem_hoefe'); $i++) if (!in_array($i, $n)) { q('INSERT INTO mitglied (hof_id, gem_id, nr, seit) VALUES (?, ?, ?, ?)', [$h['id'], $gem, $i, jetzt()]); return; } nein('voll', 'Diese Zuchtgemeinschaft ist voll.', 409);
}
function gem(array $h): array {
    $alle = array_map(fn($g) => ['name' => $g['name'], 'punkte' => (int) $g['punkte'], 'hoefe' => (int) $g['n'], 'mein' => (bool) $g['mein']], q('SELECT g.name, g.punkte, COUNT(m.hof_id) AS n, SUM(m.hof_id = ?) AS mein FROM gemeinschaft g JOIN mitglied m ON m.gem_id = g.id GROUP BY g.id ORDER BY g.punkte DESC, g.id LIMIT 30', [$h['id']])->fetchAll()); $g = gemVon($h['id']);
    if (!$g) return ['gem' => null, 'alle' => $alle, 'pause' => max(0, (int) $h['gem_ab'] - jetzt()), 'preis' => (int) regel('gem_preis'), 'ansehen' => (int) regel('gem_ansehen')]; $id = (int) $g['id'];
    foreach (q('SELECT m.hof_id FROM mitglied m JOIN hof h ON h.id = m.hof_id WHERE m.gem_id = ? AND h.zuletzt < ? AND m.hof_id <> ?', [$id, jetzt() - (int) (regel('inaktiv_tage') * 86400), $h['id']])->fetchAll(PDO::FETCH_COLUMN) as $weg) gemRaus((int) $weg, false); // wer lange nicht spielt, scheidet aus
    $z = zielVon($id); $t = (int) $z['takt']; $W = array_fill(0, 3, 0); $meine = -1; foreach (q('SELECT hof_id, wahl FROM wahl WHERE gem_id = ? AND takt = ?', [$id, $t + 1])->fetchAll() as $w) { $W[(int) $w['wahl']]++; if ((int) $w['hof_id'] === $h['id']) $meine = (int) $w['wahl']; }
    return ['alle' => $alle, 'gem' => ['name' => $g['name'], 'code' => $g['code'], 'kasse' => (int) $g['kasse'], 'plaetze' => (int) $g['plaetze'], 'punkte' => (int) $g['punkte'], 'ausbau' => AUSBAU[(int) $g['plaetze'] + 1] ?? 0, 'jetag' => (int) regel('gem_je_tag'),
        'mitglieder' => array_map(fn($m) => ['name' => $m['name'], 'titel' => (int) $m['titel'], 'jz' => (int) $m['jz'], 'punkte' => (int) $m['punkte'], 'gezahlt' => (int) $m['gezahlt'], 'zuletzt' => (int) $m['zuletzt'], 'beitrag' => (int) $m['zahl'], 'ich' => (int) $m['hof_id'] === $h['id']], q('SELECT m.*, h.name, h.titel, h.jz, h.zuletzt, COALESCE(b.zahl, 0) AS zahl FROM mitglied m JOIN hof h ON h.id = m.hof_id LEFT JOIN beitrag b ON b.hof_id = m.hof_id AND b.gem_id = m.gem_id AND b.takt = ? WHERE m.gem_id = ? ORDER BY m.punkte DESC, m.nr', [$t, $id])->fetchAll()),
        'ziel' => ['ziel' => $z['ziel'], 'soll' => (int) $z['soll'], 'stand' => (int) q('SELECT COALESCE(SUM(zahl), 0) FROM beitrag WHERE gem_id = ? AND takt = ?', [$id, $t])->fetchColumn(), 'fertig' => (bool) $z['fertig'], 'endet' => ($t + 1) * 14 * 86400, 'jehof' => (int) regel('gem_je_hof')], 'naechste' => vorschlaege($id, $t + 1), 'stimmen' => $W, 'meinewahl' => $meine,
        'station' => array_map(fn($s) => ['id' => (int) $s['id'], 'hof' => $s['hof'], 'schau' => json_decode($s['schau'], true), 'mein' => (int) $s['hof_id'] === $h['id']], q('SELECT s.*, h.name AS hof FROM station s JOIN hof h ON h.id = s.hof_id WHERE s.gem_id = ? ORDER BY s.id', [$id])->fetchAll()), 'frei' => !q('SELECT 1 FROM freideck WHERE hof_id = ? AND jz = ?', [$h['id'], $h['jz']])->fetch(),
        'fohlen' => array_map(fn($f) => ['name' => $f['name'], 'rasse' => $f['rasse'], 'farbe' => $f['farbe'], 'plus' => (int) $f['plus'], 'hof' => $f['hof'] ?? 'früheres Mitglied', 'zeit' => (int) $f['zeit']], q('SELECT f.*, h.name AS hof FROM gemfohlen f LEFT JOIN hof h ON h.id = f.hof_id WHERE f.gem_id = ? ORDER BY f.zeit DESC, f.uid LIMIT 25', [$id])->fetchAll()),
        'ehre' => array_map(fn($f) => ['name' => $f['name'], 'rasse' => $f['rasse'], 'plus' => (int) $f['plus'], 'hof' => $f['hof'] ?? 'früheres Mitglied'], q('SELECT f.*, h.name AS hof FROM gemfohlen f LEFT JOIN hof h ON h.id = f.hof_id WHERE f.gem_id = ? AND f.plus > 0 ORDER BY f.plus DESC, f.zeit LIMIT 5', [$id])->fetchAll())]];
}

/* Hof auflösen (Konto oder Spielstand gelöscht): Bieter bekommen ihr Geld zurück, geliehene Pferde gehen heim. Eigene Pferde bleiben nur in Stammbäumen anderer. */
function hofAufloesen(int $hof) {
    foreach (q('SELECT * FROM angebot WHERE hof_id = ? AND zustand = 0 FOR UPDATE', [$hof])->fetchAll() as $a) if ($a['fuehrt_id']) geld((int) $a['fuehrt_id'], (int) $a['hoechst'], 'abgesagt', ['name' => $a['name']]);
    foreach (q('SELECT id, preis FROM angebot WHERE fuehrt_id = ? AND zustand = 0 FOR UPDATE', [$hof])->fetchAll() as $a) q('UPDATE angebot SET fuehrt_id = NULL, hoechst = 0, gebote = 0, stand = preis WHERE id = ?', [$a['id']]);
    foreach (q('SELECT * FROM leihe WHERE an_id = ? AND fertig = 0 FOR UPDATE', [$hof])->fetchAll() as $l) leiheAbgelaufen($l); gemRaus($hof, false); q('DELETE FROM hof WHERE id = ?', [$hof]);
}

// ---------- Aufgaben ----------
/* Rückgabe null, wenn die Aufgabe nicht hierher gehört. $mit speichert den mitgeschickten Spielstand und eröffnet dabei den gemeinsamen Schritt (siehe index.php). */
function welt(string $tat, array $k, callable $mit): ?array {
    global $db; $T = ['hofneu', 'welt', 'markt', 'angebot', 'zurueck', 'kaufen', 'bieten', 'hengst', 'gesuch', 'gesuchweg', 'turnier', 'antreten', 'rangliste', 'gem', 'gemneu', 'gemdazu', 'gemraus', 'gemhengst', 'gemhengstweg', 'gemdecken', 'gemzahlen', 'gemausbau', 'gemwahl', 'titel_kaufen', 'hinweis']; if (!in_array($tat, $T, true)) return null; q('SELECT 1 FROM hinweis LIMIT 1');
    if ($tat === 'hofneu') { if (q('SELECT 1 FROM hof WHERE konto_id = ?', [$k['id']])->fetch()) nein('schon', 'Du hast schon einen Online-Hof.', 409); $n = rufname(feld('name', 160)); $platz = $mit(false); q('INSERT INTO hof (konto_id, platz, name, angelegt, zuletzt) VALUES (?, ?, ?, ?, ?)', [$k['id'], $platz['platz'], $n, jetzt(), jetzt()]); $id = (int) $db->lastInsertId(); $db->commit(); return ['hof' => $id, 'fassung' => $platz['fassung']]; }
    $h = meinHof($k['id']); $id = $h['id']; if (in_array($tat, ['welt', 'markt', 'turnier', 'rangliste', 'gem'], true)) fristen();
    $schritt = function (callable $f, bool $mitStand = true) use ($db, $mit, $id, $k): array { $s = []; if ($mitStand) $s = ['fassung' => $mit(true)['fassung']]; else { $db->beginTransaction(); q('SELECT id FROM konto WHERE id = ? FOR UPDATE', [$k['id']]); } $r = $f(meinHof($k['id'])) ?? []; $db->commit(); return $s + $r; };
    switch ($tat) {
        case 'welt': $P = q('SELECT id, art, daten, zeit FROM post WHERE hof_id = ? ORDER BY id LIMIT 60', [$id])->fetchAll(); $g = gemVon($id);
            return ['hof' => $id, 'platz' => $h['platz'], 'schleifen' => (int) $h['schleifen'], 'titel' => (int) $h['titel'], 'titelliste' => TITEL, 'jetzt' => jetzt(), 'gem' => $g ? $g['name'] : '', 'post' => array_map(fn($p) => ['id' => (int) $p['id'], 'art' => $p['art'], 'zeit' => (int) $p['zeit']] + json_decode($p['daten'], true), $P), 'regeln' => ['gebuehr' => regel('gebuehr'), 'preis' => [regel('preis_min'), regel('preis_max')], 'auktion' => regel('auktion_min'), 'decken' => [regel('decken_min'), regel('decken_max')], 'leihe' => [regel('leihe_min'), regel('leihe_max')], 'handelab' => regel('handel_ab_jz')]];
        case 'markt': return markt($h);
        case 'angebot': return $schritt(function ($h) { angebotNeu($h); });
        case 'zurueck': return $schritt(function ($h) { $a = offenes(zahl('id', 1, PHP_INT_MAX)); if ((int) $a['hof_id'] !== $h['id']) nein('weg', 'Dieses Angebot ist nicht mehr da.', 409); if ($a['art'] === 'auktion' && $a['gebote']) nein('gebote', 'Es gibt schon Gebote, die Auktion läuft jetzt zu Ende.', 409); zurueckgeben($a); }, false);
        case 'hengst': $a = q("SELECT pferd FROM angebot WHERE id = ? AND art = 'decken' AND zustand = 0", [zahl('id', 1, PHP_INT_MAX)])->fetch(); if (!$a) nein('weg', 'Dieses Angebot ist nicht mehr da.', 409); return ['pferd' => $a['pferd']];
        case 'kaufen': return $schritt('kaufen');
        case 'bieten': // Wer sofort überboten ist, behält sein Geld: Dann gilt nur der neue Stand der Auktion, nicht der mitgeschickte Spielstand
            $db->beginTransaction(); q('SELECT id FROM konto WHERE id = ? FOR UPDATE', [$k['id']]); if (!bieten($h)) { $db->commit(); nein('ueberboten', 'Jemand hat schon mehr geboten.', 409); } $s = $mit(true, true); $db->commit(); return ['fassung' => $s['fassung']];
        case 'gesuch': $ra = feld('rasse', 24); $se = feld('sex', 1); $di = feld('disziplin', 10); $pr = zahl('preis', 50, 99999); if ($ra && !preg_match('/^[a-z]+$/', $ra) || !in_array($se, ['', 'h', 's'], true) || $di && !in_array($di, DISZ, true)) nein('anfrage', 'Dieses Gesuch passt nicht.'); if ((int) q('SELECT COUNT(*) FROM gesuch WHERE hof_id = ? AND endet > ?', [$id, jetzt()])->fetchColumn() >= 3) nein('voll', 'Drei Gesuche gleichzeitig sind das Höchste.'); q('INSERT INTO gesuch (hof_id, rasse, sex, disziplin, preis, endet) VALUES (?, ?, ?, ?, ?, ?)', [$id, $ra, $se, $di, $pr, jetzt() + 14 * 86400]); return [];
        case 'gesuchweg': q('DELETE FROM gesuch WHERE id = ? AND hof_id = ?', [zahl('id', 1, PHP_INT_MAX), $id]); return [];
        case 'turnier': return turnier($h);
        case 'antreten': return $schritt(function ($h) { antreten($h); });
        case 'rangliste': return rangliste($h);
        case 'gem': return gem($h);
        case 'gemneu': return $schritt(function ($h) use ($db) { if ($h['jz'] < regel('gem_ab_jz') || (int) $h['ansehen'] < regel('gem_ansehen')) nein('zu_frueh', 'Gründen geht ab dem zweiten Hofjahr und mit ' . (int) regel('gem_ansehen') . ' Ansehen.'); $n = rufname(feld('name', 160), 30); $A = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; $c = ''; for ($i = 0; $i < 8; $i++) $c .= $A[random_int(0, 30)]; try { q('INSERT INTO gemeinschaft (name, code, seit) VALUES (?, ?, ?)', [$n, $c, jetzt()]); } catch (PDOException $e) { if ($e->getCode() === '23000') nein('vergeben', 'Diesen Namen gibt es schon.', 409); throw $e; } gemDazu($h, (int) $db->lastInsertId()); });
        case 'gemdazu': $g = [['gemcode ' . $id, 10, 60]]; bremse($g); $c = strtoupper((string) preg_replace('/[^0-9A-Za-z]/', '', feld('code', 40))); $x = q('SELECT id FROM gemeinschaft WHERE code = ?', [$c])->fetchColumn(); if (!$x) { zaehle($g); nein('falsch', 'Diesen Einladungscode gibt es nicht.', 404); } return $schritt(function ($h) use ($x) { gemDazu($h, (int) $x); }, false);
        case 'gemraus': return $schritt(function ($h) { gemRaus($h['id']); }, false);
        case 'gemhengst': return $schritt(function ($h) { $g = gemPflicht($h['id']); $p = pferdLesen(); $s = schauLesen(); if ($p['sex'] !== 'h' || $p['alter'] < 8) nein('anfrage', 'In die Station kommen nur erwachsene Hengste.'); q('SELECT id FROM gemeinschaft WHERE id = ? FOR UPDATE', [$g['id']]); if ((int) q('SELECT COUNT(*) FROM station WHERE gem_id = ?', [$g['id']])->fetchColumn() >= (int) $g['plaetze']) nein('voll', 'In der Hengststation ist kein Platz mehr.', 409); eintragen($p, $h['id']); q('INSERT INTO station (gem_id, hof_id, uid, pferd, schau, seit) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE pferd = VALUES(pferd), schau = VALUES(schau)', [$g['id'], $h['id'], $p['uid'], $p['text'], $s, jetzt()]); }, false);
        case 'gemhengstweg': q('DELETE FROM station WHERE id = ? AND hof_id = ?', [zahl('id', 1, PHP_INT_MAX), $id]); return [];
        case 'gemdecken': $n = zahl('id', 1, PHP_INT_MAX); if (empty($GLOBALS['E']['stand'])) { $g = gemPflicht($id); $s = q('SELECT pferd FROM station WHERE id = ? AND gem_id = ?', [$n, $g['id']])->fetch(); if (!$s) nein('weg', 'Dieser Hengst steht nicht mehr in der Station.', 409); return ['pferd' => $s['pferd']]; }
            return $schritt(function ($h) use ($n) { $g = gemPflicht($h['id']); $s = q('SELECT hof_id FROM station WHERE id = ? AND gem_id = ?', [$n, $g['id']])->fetch(); if (!$s) nein('weg', 'Dieser Hengst steht nicht mehr in der Station.', 409); if (!q('INSERT IGNORE INTO freideck (hof_id, jz) VALUES (?, ?)', [$h['id'], $h['jz']])->rowCount()) nein('schon', 'In dieser Jahreszeit hattest du deine freie Bedeckung schon.', 409); if ((int) $s['hof_id'] !== $h['id']) gemPunkte((int) $s['hof_id'], 2); });
        case 'gemzahlen': return $schritt(function ($h) { $g = gemPflicht($h['id']); $b = zahl('betrag', 5, 100000); $tag = intdiv(jetzt(), 86400); $m = q('SELECT zahltag, heute FROM mitglied WHERE hof_id = ? FOR UPDATE', [$h['id']])->fetch(); $schon = (int) $m['zahltag'] === $tag ? (int) $m['heute'] : 0; if ($schon + $b > regel('gem_je_tag')) nein('grenze', 'Heute gehen noch ' . max(0, (int) regel('gem_je_tag') - $schon) . ' Taler.', 409); q('UPDATE mitglied SET gezahlt = gezahlt + ?, zahltag = ?, heute = ? WHERE hof_id = ?', [$b, $tag, $schon + $b, $h['id']]); q('UPDATE gemeinschaft SET kasse = kasse + ? WHERE id = ?', [$b, $g['id']]); });
        case 'gemausbau': return $schritt(function ($h) { $g = gemPflicht($h['id']); $n = (int) $g['plaetze'] + 1; $c = AUSBAU[$n] ?? 0; if (!$c) nein('voll', 'Die Hengststation ist voll ausgebaut.'); if (!q('UPDATE gemeinschaft SET kasse = kasse - ?, plaetze = ? WHERE id = ? AND plaetze = ? AND kasse >= ?', [$c, $n, $g['id'], $n - 1, $c])->rowCount()) nein('geld', "Dafür braucht die Kasse $c Taler.", 409); }, false);
        case 'gemwahl': $g = gemPflicht($id); q('INSERT INTO wahl (gem_id, takt, hof_id, wahl) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE wahl = VALUES(wahl)', [$g['id'], takt() + 1, $id, zahl('wahl', 0, 2)]); return [];
        case 'titel_kaufen': $n = zahl('nr', 0, count(TITEL) - 1); if ((int) $h['schleifen'] < TITEL[$n][1]) nein('schleifen', 'Dafür brauchst du ' . TITEL[$n][1] . ' Schleifen.'); q('UPDATE hof SET titel = ? WHERE id = ?', [$n, $id]); return []; // Titel kosten nichts, man muss sie sich verdient haben
        case 'hinweis': $g = [['hinweis ' . $id, 10, 60]]; bremse($g); zaehle($g); $a = feld('art', 12); if (!in_array($a, ['hof', 'pferd', 'gemeinschaft'], true)) nein('anfrage', 'Das ging nicht.'); q('INSERT INTO hinweis (von_id, art, was, zeit) VALUES (?, ?, ?, ?)', [$id, $a, mb_substr(feld('was', 320), 0, 80), jetzt()]); return [];
    }
    return null;
}
