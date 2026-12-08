# Apprendre Node.js de A à Z

Cours complet en français, en deux parties :

1. **Node.js natif** (modules 01 à 19) : sans framework ni dépendance, jusqu'à la
   programmation orientée objet, les design patterns et une API en architecture en couches.
2. **L'écosystème et les frameworks** (modules 20 à 25) : npm, Express, Fastify, NestJS,
   l'ORM Drizzle, puis la même API refaite avec ces outils.

> Version visée : **Node.js 24+** (testé avec Node **v26**).
> Partie 1 : aucun `npm install`, tout utilise les modules intégrés de Node.
> Partie 2 : chaque dossier a son propre `package.json` ; lance `npm install` dans le dossier.

## Comment utiliser ce cours

1. Lis le `README.md` de chaque dossier, dans l'ordre.
2. Lance chaque exemple : `node 01-introduction/01-hello.js`
3. Fais le **projet** du dossier (`projet/`) avant de passer au suivant.
4. Modifie le code, casse-le, répare-le : c'est comme ça qu'on apprend.

## Sommaire

| #  | Module | Ce que tu apprends | Projet |
|----|--------|--------------------|--------|
| 01 | [Introduction](01-introduction/) | Node, V8, event loop, `--watch`, `--env-file` | Carte de visite en console |
| 02 | [Modules](02-modules/) | ESM `import/export`, CommonJS, `node:` | Mini-bibliothèque de maths |
| 03 | [Process & CLI](03-process-cli/) | `process`, arguments, `parseArgs`, `readline` | Todo-list en ligne de commande |
| 04 | [Système de fichiers](04-fs/) | `fs/promises`, dossiers, `glob`, `watch` | Rangeur de fichiers automatique |
| 05 | [path, URL, os](05-path-url-os/) | chemins, `URL`, `URLPattern`, infos système | Rapport système |
| 06 | [Événements](06-events/) | `EventEmitter`, `once`, `on` | Boutique pilotée par événements |
| 07 | [Asynchrone](07-asynchrone/) | event loop, callbacks, Promises, async/await, `AbortController` | File de tâches avec limite de concurrence |
| 08 | [Buffer & Streams](08-buffer-streams/) | `Buffer`, streams, `pipeline`, gzip | Copieur de gros fichiers avec progression |
| 09 | [Serveur HTTP](09-http-serveur/) | `node:http`, routage, JSON, fichiers statiques | API REST de notes (CRUD) |
| 10 | [fetch & temps réel](10-fetch-temps-reel/) | `fetch`, timeout, Server-Sent Events | Météo en ligne de commande |
| 11 | [Tests](11-tests/) | `node:test`, `assert`, mocks, couverture | Tests d'un panier d'achat |
| 12 | [TypeScript natif](12-typescript-natif/) | exécuter du `.ts` sans compilation | Typage d'un catalogue |
| 13 | [SQLite natif](13-sqlite/) | `node:sqlite`, requêtes préparées, transactions | Gestion de bibliothèque |
| 14 | [Crypto & sécurité](14-crypto/) | hash, mots de passe, chiffrement AES, permissions | Coffre-fort chiffré |
| 15 | [Workers & processus](15-workers-process/) | `worker_threads`, `child_process`, `cluster` | Calcul parallèle de nombres premiers |
| 16 | [POO – les bases](16-poo-bases/) | classes, `#privé`, getters/setters, `static`, héritage | Gestion d'employés |
| 17 | [POO avancée](17-poo-avancee/) | abstraction, interfaces, polymorphisme, exceptions | Système bancaire |
| 18 | [Design patterns](18-design-patterns/) | Singleton, Factory, Builder, Strategy, Observer, DI | Système de paiement |
| 19 | [Projet final](19-projet-final/) | Architecture en couches, SQLite, authentification, tests | API de gestion de tâches |

### Partie 2 – L'écosystème et les frameworks

| #  | Module | Ce que tu apprends | Projet |
|----|--------|--------------------|--------|
| 20 | [npm et l'écosystème](20-npm-ecosysteme/) | `package.json`, dépendances, SemVer, lockfile, `npx`, sécurité | Publier son propre paquet CLI |
| 21 | [Express](21-express/) | routes, middlewares, erreurs async (Express 5), validation Zod, helmet, cors | API REST de produits |
| 22 | [Fastify](22-fastify/) | JSON Schema, plugins, hooks, `inject`, Swagger | API d'événements et d'inscriptions |
| 23 | [NestJS](23-nestjs/) | modules, contrôleurs, injection de dépendances, DTO, guards, intercepteurs | API de bibliothèque avec rôles |
| 24 | [Bases de données (ORM)](24-bases-de-donnees/) | Drizzle ORM, migrations, relations, transactions | Blog en ligne de commande |
| 25 | [Projet final v2](25-projet-final-v2/) | Fastify + Drizzle + JWT, comparaison avec la version native | L'API de tâches du module 19, refaite |

## Commandes utiles

```bash
node fichier.js                 # exécuter un fichier
node --watch fichier.js         # relancer à chaque modification
node --env-file=.env app.js     # charger des variables d'environnement
node --test                     # lancer tous les tests (*.test.js)
node fichier.ts                 # exécuter du TypeScript directement (Node 23.6+)
npm test                        # tests des modules 01 à 20 (sans dépendance)
npm run projet                  # lancer le projet final natif (module 19)

# Partie 2 (dans le dossier du module)
cd 21-express && npm install    # installer les dépendances du module
npm test                        # tests du module
```

## Historique

L'ancienne version de ce dépôt (serveurs simples, copie de vidéos, EventEmitter…) est
toujours disponible dans l'historique git : `git log`.
