# 03 – Process et ligne de commande (CLI)

L'objet global **`process`** représente le programme Node en cours d'exécution.

| Propriété / méthode | Rôle |
|---------------------|------|
| `process.argv` | Arguments de la ligne de commande (tableau) |
| `process.env` | Variables d'environnement |
| `process.cwd()` | Dossier courant (d'où la commande a été lancée) |
| `process.exit(code)` | Quitter (0 = succès, autre = erreur) |
| `process.exitCode = 1` | Définir le code de sortie sans quitter brutalement ✅ |
| `process.stdin / stdout / stderr` | Entrée et sorties standard (ce sont des streams) |
| `process.on('SIGINT', …)` | Réagir à Ctrl+C |
| `process.memoryUsage()` | Mémoire utilisée |
| `process.hrtime.bigint()` | Horloge haute précision (nanosecondes) |


## Lire les arguments : `util.parseArgs`

`process.argv` contient `[cheminNode, cheminScript, ...arguments]`. Plutôt que de le
parser à la main, utilise **`parseArgs`** (natif depuis Node 18.3, stable) :

```js
import { parseArgs } from 'node:util';
const { values, positionals } = parseArgs({
  options: { nom: { type: 'string', short: 'n' }, verbose: { type: 'boolean' } },
  allowPositionals: true,
});
```

Plus besoin de `yargs` ou `commander` pour les cas simples.

## Interaction avec l'utilisateur : `readline/promises`

```js
import * as readline from 'node:readline/promises';
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const reponse = await rl.question('Ton nom ? ');
rl.close();
```

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-process.js](01-process.js) | Tour d'horizon de `process` |
| [02-arguments.js](02-arguments.js) | `process.argv` brut puis `parseArgs` |
| [03-readline.js](03-readline.js) | Poser des questions à l'utilisateur |
| [04-signaux-sortie.js](04-signaux-sortie.js) | Codes de sortie, Ctrl+C, arrêt propre |
| [projet/todo.js](projet/todo.js) | **Projet** : todo-list en ligne de commande, sauvegardée en JSON |

## Exercices

1. `node 03-process-cli/02-arguments.js --nom Ana -v fichier1 fichier2`
2. Ajoute une commande `clear` au projet todo qui supprime les tâches terminées.
3. Ajoute une option `--priorite haute|basse` à la commande `add`.
