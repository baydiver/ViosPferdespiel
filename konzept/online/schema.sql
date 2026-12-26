-- Entwurf für MySQL 8 oder MariaDB ab 10.5. Noch nicht im Einsatz.
-- Grundsatz: Ein Pferd hat genau einen Besitzer, jede Talerbewegung steht im Kontobuch.
SET NAMES utf8mb4;

CREATE TABLE konto (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(24) NOT NULL UNIQUE,
  passwort VARCHAR(255) NOT NULL,              -- nur der Hash (Argon2id oder bcrypt)
  notfallcode VARCHAR(255) NOT NULL,           -- Hash, ersetzt die E-Mail-Adresse
  angelegt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  zuletzt DATETIME NULL,
  gesperrt_bis DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE anmeldung (
  schluessel BINARY(32) PRIMARY KEY,           -- SHA-256 des Anmeldeschlüssels
  konto_id INT UNSIGNED NOT NULL,
  laeuft_ab DATETIME NOT NULL,
  FOREIGN KEY (konto_id) REFERENCES konto(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Stufe 1: Spielstände des bisherigen Spiels, unverändert abgelegt
CREATE TABLE spielstand (
  konto_id INT UNSIGNED NOT NULL,
  platz VARCHAR(16) NOT NULL,
  titel VARCHAR(60) NOT NULL,
  daten MEDIUMTEXT NOT NULL,
  fassung INT UNSIGNED NOT NULL DEFAULT 1,     -- zählt hoch, verhindert Überschreiben durch ein zweites Gerät
  geaendert DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (konto_id, platz),
  FOREIGN KEY (konto_id) REFERENCES konto(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Stufe 2: Online-Hof
CREATE TABLE hof (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  konto_id INT UNSIGNED NOT NULL UNIQUE,
  name VARCHAR(40) NOT NULL,
  jahreszeit INT UNSIGNED NOT NULL DEFAULT 0,
  taler INT NOT NULL DEFAULT 2600,
  ansehen INT UNSIGNED NOT NULL DEFAULT 0,
  schleifen INT UNSIGNED NOT NULL DEFAULT 0,
  vorrat DECIMAL(5,2) NOT NULL DEFAULT 8,      -- angesparte Jahreszeiten
  vorrat_stand DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  daten MEDIUMTEXT NOT NULL,                   -- Gebäude, Leute, Weiden usw.
  fassung INT UNSIGNED NOT NULL DEFAULT 1,
  CHECK (vorrat >= 0 AND vorrat <= 20),
  FOREIGN KEY (konto_id) REFERENCES konto(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE pferd (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  besitzer_id INT UNSIGNED NULL,               -- NULL: in Rente oder Hof gelöscht, bleibt im Stammbaum
  zuechter_id INT UNSIGNED NULL,
  steht_bei INT UNSIGNED NULL,                 -- weicht bei Leihe vom Besitzer ab
  vater_id BIGINT UNSIGNED NULL,
  mutter_id BIGINT UNSIGNED NULL,
  name VARCHAR(40) NOT NULL,
  rasse VARCHAR(24) NOT NULL,
  geschlecht ENUM('h','s') NOT NULL,
  alter_jz SMALLINT UNSIGNED NOT NULL,         -- Alter in Jahreszeiten, unabhängig vom Kalender des Hofs
  schaetzwert INT UNSIGNED NOT NULL,
  daten MEDIUMTEXT NOT NULL,
  gesperrt ENUM('frei','angebot','leihe','turnier') NOT NULL DEFAULT 'frei',
  verkaufbar_ab INT UNSIGNED NOT NULL DEFAULT 0, -- Jahreszeit des Besitzers
  KEY (besitzer_id), KEY (vater_id), KEY (mutter_id),
  FOREIGN KEY (besitzer_id) REFERENCES hof(id) ON DELETE SET NULL,
  FOREIGN KEY (zuechter_id) REFERENCES hof(id) ON DELETE SET NULL,
  FOREIGN KEY (steht_bei) REFERENCES hof(id) ON DELETE SET NULL,
  FOREIGN KEY (vater_id) REFERENCES pferd(id) ON DELETE SET NULL,
  FOREIGN KEY (mutter_id) REFERENCES pferd(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Wird nur ergänzt, nie geändert. Die Summe je Hof muss zum Kontostand passen.
CREATE TABLE buchung (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vorgang CHAR(26) NOT NULL,                   -- vom Gerät vergeben, macht doppeltes Senden harmlos
  hof_id INT UNSIGNED NOT NULL,
  betrag INT NOT NULL,
  grund VARCHAR(30) NOT NULL,
  pferd_id BIGINT UNSIGNED NULL,
  zeit DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY (vorgang, hof_id, grund),
  KEY (hof_id, zeit),
  FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Stufe 3: Handel
CREATE TABLE angebot (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  art ENUM('verkauf','auktion','decken','leihe','beritt') NOT NULL,
  pferd_id BIGINT UNSIGNED NOT NULL,
  hof_id INT UNSIGNED NOT NULL,
  nur_gemeinschaft INT UNSIGNED NULL,
  preis INT UNSIGNED NOT NULL,                 -- Festpreis, Startpreis, Decktaxe oder Leihgebühr
  hoechstgebot INT UNSIGNED NULL,              -- sichtbarer Stand
  fuehrend_id INT UNSIGNED NULL,
  endet DATETIME NOT NULL,
  zustand ENUM('offen','fertig','zurueck') NOT NULL DEFAULT 'offen',
  KEY (zustand, art, endet), KEY (pferd_id),
  FOREIGN KEY (pferd_id) REFERENCES pferd(id),
  FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE,
  FOREIGN KEY (fuehrend_id) REFERENCES hof(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE gebot (
  angebot_id BIGINT UNSIGNED NOT NULL,
  hof_id INT UNSIGNED NOT NULL,
  hoechstens INT UNSIGNED NOT NULL,            -- geheim, das Geld ist so lange zurückgelegt
  zeit DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (angebot_id, hof_id),
  FOREIGN KEY (angebot_id) REFERENCES angebot(id) ON DELETE CASCADE,
  FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE leihe (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pferd_id BIGINT UNSIGNED NOT NULL,
  von_id INT UNSIGNED NOT NULL,
  an_id INT UNSIGNED NOT NULL,
  start_von INT UNSIGNED NOT NULL,             -- Jahreszeit beider Höfe zu Beginn: Das Pferd altert nach dem schnelleren
  start_an INT UNSIGNED NOT NULL,
  bis DATETIME NOT NULL,
  zurueck DATETIME NULL,
  KEY (zurueck, bis),
  FOREIGN KEY (pferd_id) REFERENCES pferd(id),
  FOREIGN KEY (von_id) REFERENCES hof(id) ON DELETE CASCADE,
  FOREIGN KEY (an_id) REFERENCES hof(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Stufe 4: Zuchtgemeinschaften
CREATE TABLE gemeinschaft (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE,
  einladung CHAR(8) NOT NULL UNIQUE,
  kasse INT UNSIGNED NOT NULL DEFAULT 0,
  daten TEXT NOT NULL,                         -- Station, Schild, Ehrentafel
  gegruendet DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE mitglied (
  hof_id INT UNSIGNED PRIMARY KEY,             -- dadurch höchstens eine Gemeinschaft je Hof
  gemeinschaft_id INT UNSIGNED NOT NULL,
  platz TINYINT UNSIGNED NOT NULL,             -- 1 bis 5, der Schlüssel darunter verhindert ein sechstes Mitglied
  rolle ENUM('hengste','aufzucht','ausbildung','turnier') NULL,
  seit DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY (gemeinschaft_id, platz),
  CHECK (platz BETWEEN 1 AND 5),
  FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE,
  FOREIGN KEY (gemeinschaft_id) REFERENCES gemeinschaft(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE zuchtziel (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  gemeinschaft_id INT UNSIGNED NOT NULL,
  ziel VARCHAR(30) NOT NULL,
  stand SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  soll SMALLINT UNSIGNED NOT NULL,
  endet DATETIME NOT NULL,
  FOREIGN KEY (gemeinschaft_id) REFERENCES gemeinschaft(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Turniere zwischen Spielern (ab Stufe 2)
CREATE TABLE turnier (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  disziplin VARCHAR(12) NOT NULL,
  beginnt DATETIME NOT NULL,
  endet DATETIME NOT NULL,
  gewertet DATETIME NULL,
  UNIQUE KEY (disziplin, beginnt)
) ENGINE=InnoDB;

CREATE TABLE start_ (
  turnier_id INT UNSIGNED NOT NULL,
  hof_id INT UNSIGNED NOT NULL,                -- je Hof ein Start je Turnier
  pferd_id BIGINT UNSIGNED NULL,
  staerke DECIMAL(5,1) NOT NULL,               -- vom Server berechnet
  ritt DECIMAL(4,3) NULL,                      -- Anteil durch das Tippen, auf ±0,05 begrenzt
  ergebnis DECIMAL(6,2) NULL,
  gruppe SMALLINT UNSIGNED NULL,
  rang TINYINT UNSIGNED NULL,
  aufzeichnung TINYINT(1) NOT NULL DEFAULT 0,  -- Ritt von neulich, zum Auffüllen
  PRIMARY KEY (turnier_id, hof_id),
  KEY (hof_id),
  FOREIGN KEY (turnier_id) REFERENCES turnier(id) ON DELETE CASCADE,
  FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE,
  FOREIGN KEY (pferd_id) REFERENCES pferd(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE saisonstand (
  saison SMALLINT UNSIGNED NOT NULL,
  hof_id INT UNSIGNED NOT NULL,
  liga TINYINT UNSIGNED NOT NULL DEFAULT 1,
  punkte INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (saison, hof_id),
  KEY (saison, liga, punkte),
  FOREIGN KEY (hof_id) REFERENCES hof(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Stellschrauben, änderbar ohne neue Spielversion
CREATE TABLE regel (
  name VARCHAR(40) PRIMARY KEY,
  wert DECIMAL(10,3) NOT NULL,
  notiz VARCHAR(120) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO regel (name, wert, notiz) VALUES
  ('jahreszeiten_am_tag', 4, ''), ('jahreszeiten_vorrat', 20, ''), ('gebuehr_verkauf', .05, 'Anteil am Preis'),
  ('preis_min', .6, 'Anteil am Schätzwert'), ('preis_max', 1.5, 'Anteil am Schätzwert'), ('turnier_stunden', 8, ''),
  ('gruppe', 8, 'Starter je Gruppe'), ('vorgabe_unter', 32, 'Vorgabe, wenn weniger starten'), ('preisgeld_figuren', .8, 'ab Stufe 3');

CREATE TABLE meldung (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  von_id INT UNSIGNED NULL,
  art ENUM('hofname','pferdename','gemeinschaft') NOT NULL,
  ziel BIGINT UNSIGNED NOT NULL,
  zeit DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  erledigt DATETIME NULL,
  FOREIGN KEY (von_id) REFERENCES hof(id) ON DELETE SET NULL
) ENGINE=InnoDB;
