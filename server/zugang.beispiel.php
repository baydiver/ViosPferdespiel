<?php
/* Vorlage. Kopiere sie als zugang.php in einen Ordner „pferdehof-geheim“ NEBEN httpdocs und trage dort deine Daten ein.
   Die echte zugang.php gehört nie in dieses öffentliche Projekt. */
return [
    'host' => 'localhost',
    'port' => 3306,
    'datenbank' => 'NAME-DER-DATENBANK',
    'benutzer' => 'BENUTZERNAME',
    'kennwort' => 'HIER-DEIN-KENNWORT',
    // Wenn nur Freunde ein Konto anlegen sollen, hier ein Wort eintragen und die beiden Schrägstriche davor löschen:
    // 'einladung' => 'Apfelschimmel',
    // Weitere Adressen, von denen aus das Spiel dieses Konto nutzen darf:
    // 'herkunft' => ['https://beispiel.de'],
    // Für die Android-App gehört diese Adresse dazu: 'https://localhost'
];
