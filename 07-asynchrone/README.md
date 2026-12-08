# 07 – La programmation asynchrone

C'est **LE** concept central de Node. Comme ton code tourne sur un seul thread, toute
opération lente (disque, réseau, timer) est **asynchrone** : on lance l'opération et on
fournit le code à exécuter **quand elle sera terminée**.

## L'event loop (boucle d'événements)

```
   ┌──────────────────────────┐
┌─►│ timers                   │ setTimeout, setInterval
│  ├──────────────────────────┤
│  │ pending callbacks        │
│  ├──────────────────────────┤
│  │ poll                     │ I/O : fichiers, réseau  (attend ici si rien à faire)
│  ├──────────────────────────┤
│  │ check                    │ setImmediate
│  ├──────────────────────────┤
└──┤ close callbacks          │ socket.on('close')
   └──────────────────────────┘
Entre CHAQUE étape : process.nextTick() puis les microtâches (Promises) sont vidées.
```

Ordre de priorité : **code synchrone → `process.nextTick` → Promises (microtâches) →
timers / I/O / `setImmediate` (macrotâches)**.

## Trois générations de code asynchrone

```js
// 1. Callbacks (années 2010) -> "callback hell" si imbriqués
fs.readFile('a.txt', 'utf8', (err, data) => { if (err) … });

// 2. Promises (ES2015)
fs.promises.readFile('a.txt', 'utf8').then(data => …).catch(err => …);

// 3. async / await (ES2017) ✅ à utiliser
try { const data = await fs.promises.readFile('a.txt', 'utf8'); } catch (err) { … }
```

## Combiner des Promises

| Méthode | Résultat |
|---------|----------|
| `Promise.all([p1, p2])` | Attend **toutes** ; échoue dès qu'une échoue |
| `Promise.allSettled([…])` | Attend toutes, renvoie `{status, value/reason}` pour chacune |
| `Promise.race([…])` | La **première** terminée (succès ou échec) |
| `Promise.any([…])` | La première **réussie** |
| `Promise.withResolvers()` | Crée une Promise + ses fonctions `resolve`/`reject` |

## Annuler : `AbortController`

Le standard pour annuler une opération (fetch, timer, lecture de fichier…) ou fixer un
timeout : `AbortSignal.timeout(5000)`.


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-event-loop.js](01-event-loop.js) | Deviner l'ordre d'exécution |
| [02-callbacks.js](02-callbacks.js) | Callbacks, callback hell, `promisify` |
| [03-promises.js](03-promises.js) | Créer et combiner des Promises |
| [04-async-await.js](04-async-await.js) | `async/await`, séquentiel vs parallèle, erreurs |
| [05-timers-abort.js](05-timers-abort.js) | `timers/promises`, `AbortController`, timeout |
| [projet/file-de-taches.js](projet/file-de-taches.js) | **Projet** : file de tâches avec limite de concurrence et retry |

## Exercices

1. Avant de lancer `01-event-loop.js`, écris sur papier l'ordre attendu.
2. Ajoute au projet un timeout par tâche avec `AbortSignal.timeout()`.
