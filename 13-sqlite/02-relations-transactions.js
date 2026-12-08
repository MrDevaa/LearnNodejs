// Lancer : node 13-sqlite/02-relations-transactions.js

import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec('PRAGMA foreign_keys = ON'); // active la vérification des clés étrangères

db.exec(`
  CREATE TABLE clients (
    id   INTEGER PRIMARY KEY,
    nom  TEXT NOT NULL
  );
  CREATE TABLE comptes (
    id         INTEGER PRIMARY KEY,
    client_id  INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    solde      REAL NOT NULL CHECK (solde >= 0)
  );
`);

db.exec(`
  INSERT INTO clients (id, nom) VALUES (1, 'Ana'), (2, 'Bob');
  INSERT INTO comptes (id, client_id, solde) VALUES (10, 1, 500), (11, 1, 50), (20, 2, 100);
`);

// --- JOIN + agrégats ---
const resume = db.prepare(`
  SELECT c.nom, COUNT(co.id) AS nb_comptes, SUM(co.solde) AS total
  FROM clients c
  LEFT JOIN comptes co ON co.client_id = c.id
  GROUP BY c.id
  ORDER BY total DESC
`).all();
console.table(resume);

// --- Clé étrangère : impossible de créer un compte pour un client inexistant ---
try {
  db.prepare('INSERT INTO comptes (client_id, solde) VALUES (?, ?)').run(999, 10);
} catch (err) {
  console.log('Clé étrangère :', err.message);
}

// --- Transaction : un virement doit être "tout ou rien" ---
const debiter = db.prepare('UPDATE comptes SET solde = solde - ? WHERE id = ?');
const crediter = db.prepare('UPDATE comptes SET solde = solde + ? WHERE id = ?');

function virement(de, vers, montant) {
  db.exec('BEGIN');
  try {
    debiter.run(montant, de); // lève une erreur si le solde devient négatif (CHECK)
    const { changes } = crediter.run(montant, vers);
    if (changes === 0) throw new Error(`Compte ${vers} introuvable`);
    db.exec('COMMIT');
    console.log(`✅ Virement de ${montant} € : ${de} -> ${vers}`);
  } catch (err) {
    db.exec('ROLLBACK'); // annule TOUT ce qui a été fait depuis BEGIN
    console.log(`❌ Virement annulé (${err.message})`);
  }
}

// Une fonction utilitaire générique : exécute n'importe quelle fonction dans une transaction
function transaction(fn) {
  return (...args) => {
    db.exec('BEGIN');
    try {
      const resultat = fn(...args);
      db.exec('COMMIT');
      return resultat;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  };
}

virement(10, 20, 200); // OK
virement(11, 20, 999); // solde insuffisant -> rollback
virement(10, 99, 10); // compte destination inexistant -> rollback (le débit est annulé !)

const soldes = () => db.prepare('SELECT id, solde FROM comptes ORDER BY id').all();
console.table(soldes());

// Insertion massive : beaucoup plus rapide dans une transaction
const insererMasse = transaction((n) => {
  const stmt = db.prepare('INSERT INTO comptes (client_id, solde) VALUES (2, ?)');
  for (let i = 0; i < n; i++) stmt.run(i);
  return n;
});
console.time('10 000 insertions en transaction');
insererMasse(10_000);
console.timeEnd('10 000 insertions en transaction');

// --- ON DELETE CASCADE : supprimer un client supprime ses comptes ---
db.prepare('DELETE FROM clients WHERE id = ?').run(2);
console.log('Comptes restants :', db.prepare('SELECT COUNT(*) AS n FROM comptes').get().n);

db.close();
