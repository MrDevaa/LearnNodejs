# 01 – Introduction à Node.js

## C'est quoi Node.js ?

Node.js est un **environnement d'exécution JavaScript hors du navigateur**.
Il est composé de :

- **V8** : le moteur JavaScript de Google Chrome, qui compile le JS en code machine.
- **libuv** : une bibliothèque en C qui gère les entrées/sorties (fichiers, réseau,
  timers) de façon **asynchrone** grâce à l'**event loop** (boucle d'événements).
- **La bibliothèque standard** : des modules intégrés (`node:fs`, `node:http`,
  `node:crypto`, `node:test`, `node:sqlite`…) utilisables sans rien installer.

### Le modèle mono-thread non bloquant

Ton code JavaScript tourne sur **un seul thread**. Quand tu lis un fichier ou fais une
requête réseau, Node **ne bloque pas** : il délègue l'opération à libuv, continue
d'exécuter le reste du code, et rappelle ta fonction quand le résultat est prêt.

```
Ton code JS ──► "lis ce fichier" ──► libuv (thread pool / OS)
     │                                     │
     ▼ continue à travailler               ▼ fichier lu
  ...autres tâches...           ◄── callback / Promise résolue
```

C'est pour ça que Node est excellent pour les **serveurs** et les **API** qui gèrent
des milliers de connexions en même temps.


## Installer Node.js

- Site officiel : https://nodejs.org → prends la version **LTS** (support long terme).
- Recommandé : un gestionnaire de versions pour changer facilement de version :
  - Windows : [`fnm`](https://github.com/Schniz/fnm) ou `nvm-windows`
  - macOS/Linux : `fnm` ou `nvm`

```bash
fnm install --lts
fnm use --lts
node --version    # ex : v26.x.x
npm --version
```

**LTS vs Current** : les versions **paires** (22, 24, 26…) deviennent LTS et sont
maintenues ~3 ans. Utilise toujours une LTS en production.

## Exécuter du code

| Commande | Rôle |
|----------|------|
| `node` | Ouvre le **REPL** (console interactive). `.exit` ou Ctrl+C ×2 pour quitter |
| `node fichier.js` | Exécute un fichier |
| `node --watch fichier.js` | Relance automatiquement à chaque sauvegarde (remplace `nodemon`) |
| `node --env-file=.env fichier.js` | Charge les variables d'un fichier `.env` (remplace `dotenv`) |
| `node -e "console.log(1+1)"` | Exécute du code en une ligne |
| `node --run test` | Lance un script de `package.json` (plus rapide que `npm run`) |

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-hello.js](01-hello.js) | Premier programme, `console` sous toutes ses formes |
| [02-watch-mode.js](02-watch-mode.js) | Tester `node --watch` |
| [03-env-file.js](03-env-file.js) + [.env.example](.env.example) | Variables d'environnement |
| [04-globals.js](04-globals.js) | Les objets globaux de Node (`globalThis`, `structuredClone`…) |
| [projet/carte-visite.js](projet/carte-visite.js) | **Projet** : carte de visite colorée dans le terminal |

## Exercices

1. Lance le REPL avec `node`, tape `1 + 1`, `Math.random()`, puis `.help`.
2. Lance `node --watch 01-introduction/02-watch-mode.js` et modifie le message.
3. Copie `.env.example` en `.env`, change les valeurs et lance `03-env-file.js`.
4. Personnalise la carte de visite du projet avec tes infos.
