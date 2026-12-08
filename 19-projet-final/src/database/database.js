// Connexion SQLite + migrations versionnées.

import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

// Chaque migration est appliquée UNE fois, dans l'ordre. Ne jamais modifier une migration
// déjà appliquée : en ajouter une nouvelle.
const MIGRATIONS = [
  `CREATE TABLE utilisateurs (
     id            INTEGER PRIMARY KEY AUTOINCREMENT,
     email         TEXT NOT NULL UNIQUE,
     nom           TEXT NOT NULL,
     mot_de_passe  TEXT NOT NULL,
     cree_le       TEXT NOT NULL
   )`,
  `CREATE TABLE taches (
     id              INTEGER PRIMARY KEY AUTOINCREMENT,
     utilisateur_id  INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
     titre           TEXT NOT NULL,
     description     TEXT NOT NULL DEFAULT '',
     statut          TEXT NOT NULL DEFAULT 'A_FAIRE' CHECK (statut IN ('A_FAIRE', 'EN_COURS', 'TERMINEE')),
     priorite        TEXT NOT NULL DEFAULT 'MOYENNE' CHECK (priorite IN ('BASSE', 'MOYENNE', 'HAUTE')),
     echeance        TEXT,
     cree_le         TEXT NOT NULL,
     modifie_le      TEXT NOT NULL
   );
   CREATE INDEX idx_taches_utilisateur ON taches(utilisateur_id, statut)`,
];

export function ouvrirBase(fichier) {
  if (fichier !== ':memory:') mkdirSync(dirname(fichier), { recursive: true });
  const db = new DatabaseSync(fichier);
  db.exec('PRAGMA foreign_keys = ON');
  db.exec('PRAGMA journal_mode = WAL');
  migrer(db);
  return db;
}

function migrer(db) {
  db.exec('CREATE TABLE IF NOT EXISTS migrations (version INTEGER PRIMARY KEY, appliquee_le TEXT NOT NULL)');
  const actuelle = db.prepare('SELECT MAX(version) AS v FROM migrations').get().v ?? 0;

  for (let version = actuelle + 1; version <= MIGRATIONS.length; version++) {
    db.exec('BEGIN');
    try {
      db.exec(MIGRATIONS[version - 1]);
      db.prepare('INSERT INTO migrations (version, appliquee_le) VALUES (?, ?)').run(version, new Date().toISOString());
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw new Error(`Échec de la migration ${version}`, { cause: err });
    }
  }
}
