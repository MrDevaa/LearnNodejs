# 04 – Le système de fichiers (`node:fs`)

Le module `fs` permet de lire, écrire, créer, supprimer des fichiers et dossiers.
Il existe en **trois styles** :

| Style | Import | Quand l'utiliser |
|-------|--------|------------------|
| **Promises** ✅ | `import fs from 'node:fs/promises'` | Par défaut, avec `async/await` |
| Synchrone | `import fs from 'node:fs'` → `fs.readFileSync` | Scripts, démarrage d'une app (bloque l'event loop !) |
| Callbacks | `fs.readFile(chemin, (err, data) => …)` | Ancien code |

> ⚠ Dans un serveur, n'utilise **jamais** les méthodes `…Sync` pendant le traitement
> d'une requête : elles bloquent tout le serveur.


## Les opérations essentielles

| Opération | Méthode |
|-----------|---------|
| Lire un fichier texte | `await fs.readFile(chemin, 'utf8')` |
| Écrire (écrase) | `await fs.writeFile(chemin, contenu)` |
| Ajouter à la fin | `await fs.appendFile(chemin, contenu)` |
| Copier / renommer / supprimer | `fs.copyFile`, `fs.rename`, `fs.rm` |
| Infos (taille, date…) | `await fs.stat(chemin)` |
| Existe ? | `await fs.access(chemin)` (lève une erreur sinon) |
| Créer un dossier | `await fs.mkdir(chemin, { recursive: true })` |
| Lister un dossier | `await fs.readdir(chemin, { withFileTypes: true })` |
| Lister récursivement | `await fs.readdir(chemin, { recursive: true })` |
| Chercher par motif | `fs.glob('**/*.js')` (Node 22+) |
| Surveiller | `fs.watch(chemin)` |

## Gestion des erreurs

Les erreurs ont un `code` : `ENOENT` (n'existe pas), `EEXIST` (existe déjà),
`EACCES` (permission refusée), `EISDIR` (c'est un dossier)…

```js
try {
  await fs.readFile('absent.txt', 'utf8');
} catch (err) {
  if (err.code === 'ENOENT') console.log('Fichier introuvable');
  else throw err;
}
```

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-lire-ecrire.js](01-lire-ecrire.js) | Lire, écrire, ajouter, JSON, erreurs |
| [02-dossiers.js](02-dossiers.js) | Créer, lister, parcourir, supprimer des dossiers |
| [03-glob-stat.js](03-glob-stat.js) | Rechercher des fichiers par motif, infos fichier |
| [04-watch.js](04-watch.js) | Surveiller les modifications |
| [projet/rangeur.js](projet/rangeur.js) | **Projet** : range automatiquement un dossier par type de fichier |

Les exemples écrivent dans `04-fs/tmp/` (ignoré par git).

## Exercices

1. Écris un script qui compte le nombre de lignes de tous les `.js` de ce dépôt.
2. Ajoute au rangeur une option `--simulation` qui affiche les déplacements sans les faire.
