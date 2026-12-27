<?php
/* Prüft, ob dieser Server für den Online-Hof bereit ist. Zeigt nie Zugangsdaten an, auch keine Fehlertexte der Datenbank.
   Legt kurz eine Testtabelle an und löscht nur diese wieder. Nach dem Prüfen kann die Datei weg. */
ini_set('display_errors', '0'); error_reporting(0); header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');
$L = []; $z = function ($gut, $text, $hilfe = '') use (&$L) { $L[] = [$gut, $text, $gut === true ? '' : $hilfe]; return $gut === true; };
$z(PHP_VERSION_ID >= 80000, 'PHP-Version ' . PHP_MAJOR_VERSION . '.' . PHP_MINOR_VERSION, 'Bitte in Plesk unter „PHP-Einstellungen“ mindestens 8.0 wählen, am besten die neueste angebotene.');
$https = (!empty($_SERVER['HTTPS']) && strtolower($_SERVER['HTTPS']) !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
$z($https, 'Verschlüsselte Verbindung (https)', 'Öffne diese Seite mit https:// am Anfang. Klappt das nicht, richte in Plesk unter „SSL/TLS-Zertifikate“ das kostenlose Zertifikat von Let’s Encrypt ein.');
$pdo = $z(extension_loaded('pdo_mysql'), 'Datenbank-Baustein für PHP', 'Bitte in den PHP-Einstellungen „pdo_mysql“ einschalten.');
// Zugangsdatei suchen: von hier aus Ordner für Ordner nach oben
$datei = null; $dir = __DIR__; for ($i = 0; $i < 6 && !$datei; $i++) { $k = $dir . '/pferdehof-geheim/zugang.php'; if (@is_file($k)) $datei = $k; $dir = dirname($dir); }
$da = $z((bool) $datei, 'Zugangsdatei gefunden', 'Der Ordner „pferdehof-geheim“ mit der Datei „zugang.php“ gehört neben den Ordner „httpdocs“.');
if ($da) {
    $web = realpath($_SERVER['DOCUMENT_ROOT'] ?? ''); $aussen = !$web || strpos(realpath($datei), rtrim($web, '/') . '/') !== 0;
    $z($aussen, 'Zugangsdatei liegt außerhalb des öffentlichen Ordners', 'Achtung: Verschiebe „pferdehof-geheim“ eine Ebene höher, neben „httpdocs“, nicht hinein.');
    if (function_exists('opcache_invalidate')) @opcache_invalidate($datei, true); // sonst gilt nach dem Speichern noch kurz der alte Inhalt
    try { $c = include $datei; } catch (Throwable $e) { $c = null; }
    $voll = is_array($c) && isset($c['host'], $c['datenbank'], $c['benutzer'], $c['kennwort']);
    if (!$voll) $z(false, 'Zugangsdatei lesen', 'In der Datei fehlt ein Zeichen, zum Beispiel ein Strich \' oder ein Komma. Am einfachsten nimmst du sie noch einmal frisch aus dem ZIP.');
    elseif ($c['kennwort'] === 'HIER-DEIN-KENNWORT' || $c['kennwort'] === '') $z(false, 'Kennwort eingetragen', 'In „zugang.php“ steht noch der Platzhalter. Trage dort dein Kennwort ein.');
    elseif ($pdo) {
        $db = null; try { $db = new PDO('mysql:host=' . $c['host'] . ';port=' . (int) ($c['port'] ?? 3306) . ';dbname=' . $c['datenbank'] . ';charset=utf8mb4', $c['benutzer'], $c['kennwort'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5]); $z(true, 'Anmeldung an der Datenbank'); }
        catch (Throwable $e) { $n = (int) $e->getCode(); $z(false, 'Anmeldung an der Datenbank', $n === 1045 ? 'Benutzername oder Kennwort stimmen nicht.' : ($n === 1044 || $n === 1049 ? 'Der Benutzer darf nicht auf diese Datenbank zugreifen, oder ihr Name stimmt nicht.' : 'Die Datenbank ist gerade nicht erreichbar (Fehler ' . $n . ').')); }
        if ($db) {
            $v = (string) $db->query('SELECT VERSION()')->fetchColumn(); preg_match('/(\d+)\.(\d+)/', $v, $m); $maria = stripos($v, 'maria') !== false; $nr = (int) ($m[1] ?? 0) * 100 + (int) ($m[2] ?? 0);
            $z($maria ? $nr >= 1003 : $nr >= 507, ($maria ? 'MariaDB ' : 'MySQL ') . ($m[0] ?? '?'), 'Diese Version ist recht alt. Sag mir die Nummer, dann passe ich das Spiel daran an.');
            $t = 'ponyhof_test_' . bin2hex(random_bytes(4)); $angelegt = false;
            try { $db->exec("CREATE TABLE `$t` (id INT PRIMARY KEY, txt VARCHAR(40)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"); $angelegt = true; $db->beginTransaction(); $q = $db->prepare("INSERT INTO `$t` VALUES (1, ?)"); $q->execute(['Grüße vom Ponyhof 🐴']); $db->commit(); $gut = $db->query("SELECT txt FROM `$t`")->fetchColumn() === 'Grüße vom Ponyhof 🐴'; $z($gut, 'Tabellen anlegen, schreiben und lesen', 'Umlaute und Sonderzeichen kommen nicht richtig zurück.'); }
            catch (Throwable $e) { $z(false, 'Tabellen anlegen, schreiben und lesen', 'Dem Benutzer fehlen Rechte. Wähle in Plesk beim Datenbankbenutzer die Rolle „Lesen und Schreiben“.'); }
            if ($angelegt) { try { $db->exec("DROP TABLE `$t`"); } catch (Throwable $e) { $z(false, 'Testtabelle aufräumen', "Die Tabelle $t ist übrig geblieben. Du kannst sie in phpMyAdmin löschen."); } }
        }
    }
}
$alles = !array_filter($L, fn($e) => $e[0] !== true); $h = fn($s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
?><!DOCTYPE html>
<html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Ist der Ponyhof bereit?</title>
<style>body{font:17px/1.5 system-ui,sans-serif;background:#f3efe2;color:#33291f;margin:0;padding:22px}main{max-width:560px;margin:auto;background:#fffdf6;border-radius:18px;padding:20px 22px;box-shadow:0 2px 10px #3e2c1a1f}h1{font:600 25px/1.25 Georgia,serif;margin:0 0 10px}ul{list-style:none;padding:0;margin:14px 0}li{padding:10px 0 10px 34px;position:relative;border-top:1px solid #e8dfcc}li::before{content:"✓";position:absolute;left:4px;font-weight:700;color:#3f7a35}li.nein::before{content:"✗";color:#b0304a}small{display:block;color:#6d5f4f;font-size:15px}.gut{background:#e6f1da;border-radius:12px;padding:12px 14px}.nochnicht{background:#fbeccb;border-radius:12px;padding:12px 14px}</style>
<main><h1>Ist der Ponyhof bereit?</h1><p class="<?= $alles ? 'gut' : 'nochnicht' ?>"><?= $alles ? 'Alles bereit! Mach gern ein Bildschirmfoto davon, es stehen keine geheimen Daten darauf.' : 'Fast. Unten steht, was noch fehlt.' ?></p><ul>
<?php foreach ($L as [$g, $t, $x]) echo '<li class="' . ($g === true ? 'ja' : 'nein') . '">' . $h($t) . ($x ? '<small>' . $h($x) . '</small>' : '') . "</li>\n"; ?>
</ul></main></html>
