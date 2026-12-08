// Lancer : node 13-sqlite/01-crud.js

import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:'); // base en mémoire (disparaît à la fin)

// --- CREATE TABLE ---
db.exec(`
  CREATE TABLE produits (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nom       TEXT    NOT NULL UNIQUE,
    prix      REAL    NOT NULL CHECK (prix >= 0),
    stock     INTEGER NOT NULL DEFAULT 0,
    cree_le   TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

// --- INSERT (Create) avec requête préparée ---
const inserer = db.prepare('INSERT INTO produits (nom, prix, stock) VALUES (?, ?, ?)');
const r = inserer.run('Clavier', 49.9, 10);
console.log('Inséré, id =', r.lastInsertRowid, '| lignes modifiées :', r.changes);

inserer.run('Souris', 19.9, 25);
inserer.run('Écran', 199, 3);

// Paramètres nommés
db.prepare('INSERT INTO produits (nom, prix, stock) VALUES (:nom, :prix, :stock)')
  .run({ nom: 'Casque', prix: 79, stock: 0 });

// --- SELECT (Read) ---
console.log('\nTous les produits :');
console.table(db.prepare('SELECT id, nom, prix, stock FROM produits').all());

const unProduit = db.prepare('SELECT * FROM produits WHERE id = ?').get(2);
console.log('Produit #2 :', unProduit);

const absent = db.prepare('SELECT * FROM produits WHERE id = ?').get(999);
console.log('Produit #999 :', absent); // undefined

const pasChers = db.prepare('SELECT nom, prix FROM produits WHERE prix < ? ORDER BY prix').all(100);
console.log('Moins de 100 € :', pasChers);

// --- UPDATE ---
const maj = db.prepare('UPDATE produits SET stock = stock + ? WHERE nom = ?').run(5, 'Casque');
console.log('\nUPDATE : lignes modifiées =', maj.changes);

// --- DELETE ---
const suppr = db.prepare('DELETE FROM produits WHERE stock < ?').run(5);
console.log('DELETE : lignes supprimées =', suppr.changes);

// --- Contraintes : erreur si violée ---
try {
  inserer.run('Clavier', 10, 1); // nom UNIQUE
} catch (err) {
  console.log('\nErreur attendue :', err.message);
}

// --- Démonstration : pourquoi les paramètres protègent des injections SQL ---
const saisieMalveillante = "' OR 1=1 --";
const securise = db.prepare('SELECT * FROM produits WHERE nom = ?').all(saisieMalveillante);
console.log('Injection tentée, résultats :', securise.length, '(aucun, c\'est sécurisé ✅)');

// --- Itérer sur un grand résultat ---
for (const ligne of db.prepare('SELECT nom FROM produits').iterate()) {
  console.log(' -', ligne.nom);
}

db.close();
