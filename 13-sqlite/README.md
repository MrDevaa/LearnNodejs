# 13 – Base de données SQLite native (`node:sqlite`)

Depuis Node 22.5, une base **SQLite** est intégrée à Node : une vraie base SQL, stockée
dans un simple fichier, **sans rien installer**.

```js
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('ma-base.db');   // ou ':memory:' pour une base en RAM
db.exec('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, nom TEXT)');

const inserer = db.prepare('INSERT INTO users (nom) VALUES (?)');
inserer.run('Ana');

const users = db.prepare('SELECT * FROM users').all();
```

## L'API essentielle

| Méthode | Rôle |
|---------|------|
| `db.exec(sql)` | Exécuter du SQL sans résultat (CREATE, plusieurs requêtes…) |
| `db.prepare(sql)` | Préparer une requête → `StatementSync` |
| `stmt.run(...params)` | INSERT/UPDATE/DELETE → `{ changes, lastInsertRowid }` |
| `stmt.get(...params)` | Première ligne (ou `undefined`) |
| `stmt.all(...params)` | Toutes les lignes (tableau d'objets) |
| `stmt.iterate(...params)` | Itérer ligne par ligne (gros résultats) |
| `db.close()` | Fermer |

Paramètres : positionnels `?` ou nommés `:nom` / `$nom` / `@nom`.

## ⚠ Sécurité : les injections SQL

```js
// ❌ JAMAIS : un utilisateur peut taper  ' OR 1=1 --
db.prepare(`SELECT * FROM users WHERE nom = '${saisie}'`).all();

// ✅ TOUJOURS des paramètres
db.prepare('SELECT * FROM users WHERE nom = ?').all(saisie);
```

## Transactions

Plusieurs requêtes qui doivent réussir **toutes ensemble ou pas du tout** (ex : virement
bancaire) : `BEGIN` … `COMMIT`, ou `ROLLBACK` en cas d'erreur.


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-crud.js](01-crud.js) | Créer une table, INSERT, SELECT, UPDATE, DELETE |
| [02-relations-transactions.js](02-relations-transactions.js) | Clés étrangères, JOIN, agrégats, transactions |
| [projet/bibliotheque.js](projet/bibliotheque.js) | **Projet** : gestion de bibliothèque (livres, membres, emprunts) en CLI |

## Exercices

1. Ajoute une colonne `annee` aux livres et une commande « livres publiés après X ».
2. Empêche un membre d'emprunter plus de 3 livres à la fois.
