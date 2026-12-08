# 15 – Worker threads, processus enfants et cluster

Node exécute ton JavaScript sur **un seul thread**. Parfait pour les entrées/sorties,
mais un **calcul lourd** (traitement d'image, chiffrement massif, gros calcul) **bloque**
tout le programme. Trois solutions :

| Outil | Principe | Quand l'utiliser |
|-------|----------|------------------|
| **`worker_threads`** | Des threads JS dans le même processus, mémoire séparée, communication par messages | Calculs CPU lourds |
| **`child_process`** | Lancer un autre programme (`git`, `python`, `ffmpeg`, un autre script node) | Utiliser des outils externes |
| **`cluster`** | Plusieurs copies de ton serveur, une par cœur, qui partagent le même port | Exploiter tous les cœurs pour un serveur HTTP |

## worker_threads

```js
// principal
const worker = new Worker('./calcul.js', { workerData: { n: 40 } });
worker.on('message', (resultat) => console.log(resultat));

// calcul.js
import { parentPort, workerData } from 'node:worker_threads';
parentPort.postMessage(fib(workerData.n));
```

Les données sont **copiées** entre threads (sauf `SharedArrayBuffer` qui est partagé).

## child_process

| Fonction | Usage |
|----------|-------|
| `exec(cmd)` | Commande shell, résultat bufferisé (petites sorties) |
| `execFile(fichier, args)` | Comme exec mais sans shell (**plus sûr**) |
| `spawn(cmd, args)` | Sortie en **stream** (longues commandes, grosses sorties) |
| `fork(script.js)` | Lancer un autre script Node avec canal de messages |

⚠ Ne jamais passer une saisie utilisateur dans `exec` (injection de commande) : utilise
`execFile`/`spawn` avec un tableau d'arguments.


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-bloquer-event-loop.js](01-bloquer-event-loop.js) | Démonstration du problème |
| [02-worker-threads.js](02-worker-threads.js) + [fibonacci-worker.js](fibonacci-worker.js) | Déporter un calcul dans un worker |
| [03-child-process.js](03-child-process.js) | `exec`, `execFile`, `spawn`, `fork` |
| [04-cluster.js](04-cluster.js) | Serveur HTTP sur tous les cœurs |
| [projet/](projet/) | **Projet** : comptage parallèle de nombres premiers avec un pool de workers |

## Exercices

1. Dans le projet, compare les temps avec 1, 2, 4 et 8 workers.
2. Utilise `spawn` pour lancer `git log --oneline` et compter les commits.
