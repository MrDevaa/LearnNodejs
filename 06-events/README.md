# 06 – Les événements (`EventEmitter`)

Node est construit autour des **événements** : un serveur émet `request`, un stream
émet `data` et `end`, un process émet `exit`… Tout cela repose sur la classe
**`EventEmitter`** du module `node:events`.

Principe (pattern **Observateur**) :

```js
import { EventEmitter } from 'node:events';
const emetteur = new EventEmitter();

emetteur.on('commande', (produit) => console.log('Reçu :', produit)); // s'abonner
emetteur.emit('commande', 'Livre');                                    // émettre
```

| Méthode | Rôle |
|---------|------|
| `on(evt, fn)` / `addListener` | S'abonner (à chaque émission) |
| `once(evt, fn)` | S'abonner pour **une seule** émission |
| `off(evt, fn)` / `removeListener` | Se désabonner |
| `emit(evt, ...args)` | Émettre (appelle les écouteurs **de façon synchrone**, dans l'ordre) |
| `prependListener` | Ajouter un écouteur en premier |
| `listenerCount(evt)` | Nombre d'écouteurs |
| `events.once(emetteur, evt)` | Attendre un événement avec `await` |
| `events.on(emetteur, evt)` | Itérer sur les événements avec `for await` |

### L'événement spécial `error`

Si on émet `'error'` sans écouteur, **le programme plante**. Abonne-toi toujours à
`error` sur tes émetteurs.


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-event-emitter.js](01-event-emitter.js) | `on`, `once`, `off`, `emit`, erreurs |
| [02-classe-emitter.js](02-classe-emitter.js) | Créer sa propre classe qui hérite d'`EventEmitter` |
| [03-events-async.js](03-events-async.js) | `await once()`, `for await … on()`, `EventTarget` |
| [projet/boutique.js](projet/boutique.js) | **Projet** : boutique où chaque service réagit aux événements |

## Exercices

1. Ajoute un service « fidélité » au projet qui donne des points à chaque commande.
2. Émets un événement `stock-bas` quand un produit passe sous 2 unités.
