# 20 – npm et l'écosystème Node.js

Jusqu'ici, tout était natif. Les frameworks (Express, Fastify, NestJS…) sont des
**paquets** publiés sur le registre **npm** (plus de 3 millions de paquets). Ce module
explique comment les installer, les gérer et en publier.

## `package.json` : la carte d'identité du projet

```json
{
  "name": "mon-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "start": "node src/server.js", "dev": "node --watch src/server.js", "test": "node --test" },
  "dependencies": { "express": "^5.3.0" },
  "devDependencies": { "typescript": "^7.0.0" },
  "engines": { "node": ">=24" }
}
```

| Champ | Rôle |
|-------|------|
| `dependencies` | Nécessaires pour **exécuter** l'application |
| `devDependencies` | Seulement pour **développer** (tests, TypeScript, linter) |
| `scripts` | Commandes : `npm run dev`, `npm test`, `npm start` (ou `node --run dev`) |
| `type` | `"module"` = fichiers `.js` en ESM |
| `bin` | Commandes en ligne de commande fournies par le paquet |
| `exports` | Ce que les autres peuvent importer depuis ton paquet |
| `engines` | Versions de Node supportées |

## Les commandes essentielles

| Commande | Effet |
|----------|-------|
| `npm init -y` | Crée un `package.json` |
| `npm install express` (ou `npm i`) | Ajoute une dépendance |
| `npm i -D typescript` | Ajoute une dépendance de développement |
| `npm install` | Installe tout ce qui est listé (après un `git clone`) |
| `npm ci` | Installation **exacte** depuis le lockfile (CI, production) |
| `npm uninstall express` | Retire une dépendance |
| `npm outdated` / `npm update` | Voir / appliquer les mises à jour compatibles |
| `npm ls` | Arbre des dépendances |
| `npm audit` / `npm audit fix` | Failles de sécurité connues |
| `npx <outil>` | Exécuter un binaire sans l'installer globalement |
| `npm run <script>` | Lancer un script de `package.json` |

## Versions sémantiques (SemVer) : `MAJEUR.MINEUR.CORRECTIF`

| Exemple | Signification |
|---------|---------------|
| `5.3.0` → `6.0.0` | **Majeur** : changements incompatibles |
| `5.3.0` → `5.4.0` | **Mineur** : nouvelles fonctionnalités compatibles |
| `5.3.0` → `5.3.1` | **Correctif** : corrections de bugs |
| `^5.3.0` | Accepte `5.x.x` (≥ 5.3.0, < 6.0.0) — par défaut |
| `~5.3.0` | Accepte `5.3.x` seulement |
| `5.3.0` | Version exacte |

## `package-lock.json` et `node_modules/`

- `node_modules/` contient le code des paquets : **jamais dans git** (`.gitignore`).
- `package-lock.json` fige les versions exactes de **tout** l'arbre : **toujours dans git**,
  pour que tout le monde installe exactement la même chose.

## Sécurité : bonnes pratiques

- Moins de dépendances = moins de risques. Vérifie d'abord si Node le fait nativement
  (ce que tu as appris dans les modules 01 à 19).
- Regarde un paquet avant de l'installer : téléchargements, date de mise à jour, mainteneurs.
- `npm audit` régulièrement, `npm ci` en production.
- Attention aux fautes de frappe (`expres` au lieu de `express`) : paquets malveillants.

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-semver.js](01-semver.js) | Comprendre les plages de versions en code |
| [02-lire-package-json.js](02-lire-package-json.js) | Lire et analyser un `package.json` |
| [projet/](projet/) | **Projet** : créer son propre paquet npm avec une commande CLI (`bin`) et des `exports` |

## Exercices

1. Dans `21-express/`, lance `npm install`, puis `npm ls` et `npm outdated`.
2. Dans le projet, ajoute une commande `--version` qui lit la version dans `package.json`.
3. Installe ton paquet globalement avec `npm link` et lance `bonjour-cli` depuis n'importe où.
