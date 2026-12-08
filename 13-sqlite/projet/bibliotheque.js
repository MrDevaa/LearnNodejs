// PROJET 13 : Gestion d'une bibliothèque avec SQLite natif
//
// Usage :
//   node 13-sqlite/projet/bibliotheque.js init                 (crée la base + données de démo)
//   node 13-sqlite/projet/bibliotheque.js livres [recherche]
//   node 13-sqlite/projet/bibliotheque.js membres
//   node 13-sqlite/projet/bibliotheque.js emprunter <livreId> <membreId>
//   node 13-sqlite/projet/bibliotheque.js rendre <livreId>
//   node 13-sqlite/projet/bibliotheque.js emprunts
//   node 13-sqlite/projet/bibliotheque.js stats
//
// Notions : schéma relationnel, requêtes préparées, JOIN, transactions, contraintes

import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { styleText } from 'node:util';

const db = new DatabaseSync(join(import.meta.dirname, 'bibliotheque.db'));
db.exec('PRAGMA foreign_keys = ON');

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS livres (
    id      INTEGER PRIMARY KEY,
    titre   TEXT NOT NULL,
    auteur  TEXT NOT NULL,
    isbn    TEXT UNIQUE
  );
  CREATE TABLE IF NOT EXISTS membres (
    id     INTEGER PRIMARY KEY,
    nom    TEXT NOT NULL,
    email  TEXT NOT NULL UNIQUE
  );
  CREATE TABLE IF NOT EXISTS emprunts (
    id          INTEGER PRIMARY KEY,
    livre_id    INTEGER NOT NULL REFERENCES livres(id),
    membre_id   INTEGER NOT NULL REFERENCES membres(id),
    emprunte_le TEXT NOT NULL DEFAULT (date('now')),
    rendu_le    TEXT
  );
  -- Un livre ne peut avoir qu'un seul emprunt en cours
  CREATE UNIQUE INDEX IF NOT EXISTS un_emprunt_actif ON emprunts(livre_id) WHERE rendu_le IS NULL;
`;

const commandes = {
  init() {
    db.exec('DROP TABLE IF EXISTS emprunts; DROP TABLE IF EXISTS livres; DROP TABLE IF EXISTS membres;');
    db.exec(SCHEMA);
    const livre = db.prepare('INSERT INTO livres (titre, auteur, isbn) VALUES (?, ?, ?)');
    [
      ['Clean Code', 'Robert C. Martin', '9780132350884'],
      ['Eloquent JavaScript', 'Marijn Haverbeke', '9781593279509'],
      ['Node.js Design Patterns', 'Mario Casciaro', '9781839214110'],
      ['Le Petit Prince', 'Antoine de Saint-Exupéry', '9782070612758'],
      ['Design Patterns', 'Gang of Four', '9780201633610'],
    ].forEach((l) => livre.run(...l));
    const membre = db.prepare('INSERT INTO membres (nom, email) VALUES (?, ?)');
    membre.run('Ana', 'ana@ex.com');
    membre.run('Bob', 'bob@ex.com');
    console.log(styleText('green', '✔ Base initialisée avec des données de démo'));
  },

  livres(recherche = '') {
    const lignes = db.prepare(`
      SELECT l.id, l.titre, l.auteur,
             CASE WHEN e.id IS NULL THEN 'disponible' ELSE 'emprunté par ' || m.nom END AS statut
      FROM livres l
      LEFT JOIN emprunts e ON e.livre_id = l.id AND e.rendu_le IS NULL
      LEFT JOIN membres m ON m.id = e.membre_id
      WHERE l.titre LIKE :q OR l.auteur LIKE :q
      ORDER BY l.titre
    `).all({ q: `%${recherche}%` });
    console.table(lignes);
  },

  membres() {
    console.table(db.prepare('SELECT * FROM membres').all());
  },

  emprunter(livreId, membreId) {
    try {
      db.prepare('INSERT INTO emprunts (livre_id, membre_id) VALUES (?, ?)').run(Number(livreId), Number(membreId));
      console.log(styleText('green', `✔ Livre #${livreId} emprunté par le membre #${membreId}`));
    } catch (err) {
      if (err.message.includes('UNIQUE')) throw new Error('Ce livre est déjà emprunté');
      if (err.message.includes('FOREIGN KEY')) throw new Error('Livre ou membre inexistant');
      throw err;
    }
  },

  rendre(livreId) {
    const { changes } = db.prepare(
      "UPDATE emprunts SET rendu_le = date('now') WHERE livre_id = ? AND rendu_le IS NULL",
    ).run(Number(livreId));
    if (changes === 0) throw new Error(`Le livre #${livreId} n'est pas emprunté`);
    console.log(styleText('green', `✔ Livre #${livreId} rendu`));
  },

  emprunts() {
    console.table(db.prepare(`
      SELECT l.titre, m.nom AS membre, e.emprunte_le, COALESCE(e.rendu_le, '—') AS rendu_le
      FROM emprunts e
      JOIN livres l ON l.id = e.livre_id
      JOIN membres m ON m.id = e.membre_id
      ORDER BY e.emprunte_le DESC
    `).all());
  },

  stats() {
    const s = db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM livres) AS livres,
        (SELECT COUNT(*) FROM membres) AS membres,
        (SELECT COUNT(*) FROM emprunts WHERE rendu_le IS NULL) AS en_cours,
        (SELECT COUNT(*) FROM emprunts) AS total_emprunts
    `).get();
    console.table(s);
  },
};

const [nom = 'livres', ...args] = process.argv.slice(2);
try {
  if (nom !== 'init') db.exec(SCHEMA);
  if (!commandes[nom]) throw new Error(`Commande inconnue. Disponibles : ${Object.keys(commandes).join(', ')}`);
  commandes[nom](...args);
} catch (err) {
  console.error(styleText('red', `❌ ${err.message}`));
  process.exitCode = 1;
} finally {
  db.close();
}
