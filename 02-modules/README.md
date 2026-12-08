# 02 – Les modules

Un **module** est un fichier qui exporte du code (fonctions, classes, constantes) pour
qu'un autre fichier puisse l'importer. Cela permet de découper un programme.


## Deux systèmes de modules

| | **ES Modules (ESM)** – moderne ✅ | **CommonJS (CJS)** – historique |
|-|-----------------------------------|----------------------------------|
| Syntaxe | `import x from './x.js'` / `export` | `const x = require('./x')` / `module.exports` |
| Activation | `"type": "module"` dans package.json, ou extension `.mjs` | par défaut, ou extension `.cjs` |
| Chargement | asynchrone, `await` au niveau racine possible | synchrone |
| Extension dans l'import | **obligatoire** (`./math.js`) | facultative |
| `__dirname` | `import.meta.dirname` | `__dirname` |

👉 **Utilise ESM** pour tout nouveau projet. Ce dépôt a `"type": "module"` dans
`package.json`, donc les `.js` sont en ESM. Les fichiers `.cjs` restent en CommonJS.

Depuis Node 22.12, `require()` peut même charger un module ESM (`require(esm)`).

## Les exports

```js
// Export nommé (plusieurs par fichier)
export const PI = 3.14;
export function additionner(a, b) { return a + b; }

// Export par défaut (un seul par fichier)
export default class Calculatrice {}
```

```js
import Calculatrice, { PI, additionner } from './math.js';
import * as math from './math.js';           // tout dans un objet
import { additionner as add } from './math.js'; // renommer
```

## Modules intégrés : le préfixe `node:`

```js
import fs from 'node:fs/promises';
import { join } from 'node:path';
```

Le préfixe `node:` indique clairement qu'il s'agit d'un module **intégré** (et pas d'un
paquet npm). C'est la bonne pratique actuelle, et obligatoire pour certains modules
récents comme `node:test` et `node:sqlite`.

## Les paquets npm (pour info)

```bash
npm init -y              # crée package.json
npm install express      # ajoute une dépendance (dans node_modules/)
npm install -D eslint    # dépendance de développement
npx eslint .             # exécuter un binaire d'un paquet
```

Ce cours n'utilise **aucun** paquet : tout est natif.

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-esm/math.js](01-esm/math.js) + [01-esm/main.js](01-esm/main.js) | Exports nommés et par défaut |
| [02-commonjs/math.cjs](02-commonjs/math.cjs) + [02-commonjs/main.cjs](02-commonjs/main.cjs) | L'ancien système `require` |
| [03-import-dynamique.js](03-import-dynamique.js) | `await import()` et top-level await |
| [04-import-meta.js](04-import-meta.js) | `import.meta.dirname`, `filename`, lire un JSON |
| [projet/](projet/) | **Projet** : mini-bibliothèque de maths découpée en modules |

## Exercices

1. Ajoute une fonction `puissance` dans `01-esm/math.js` et utilise-la dans `main.js`.
2. Dans le projet, ajoute un module `conversion.js` (°C ↔ °F) et exporte-le depuis `index.js`.
