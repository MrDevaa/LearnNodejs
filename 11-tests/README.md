# 11 – Les tests avec `node:test`

Node possède son **propre framework de test**, stable depuis Node 20. Plus besoin de
Jest ou Mocha pour la majorité des projets.

```js
import { test, describe, it, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';

describe('additionner', () => {
  it('additionne deux nombres', () => {
    assert.equal(additionner(2, 3), 5);
  });
});
```

## Lancer les tests

| Commande | Effet |
|----------|-------|
| `node --test` | Trouve et lance tous les `*.test.js`, `*.spec.js`, `test/**/*.js`… |
| `node --test 11-tests/` | Seulement un dossier |
| `node --test --watch` | Relance à chaque modification |
| `node --test --test-name-pattern="panier"` | Filtrer par nom |
| `node --test --experimental-test-coverage` | Rapport de **couverture de code** |
| `node --test --test-reporter=spec` | Choisir le format (`spec`, `tap`, `dot`, `junit`) |

## Les assertions (`node:assert/strict`)

| Assertion | Vérifie |
|-----------|---------|
| `assert.equal(a, b)` | `a === b` |
| `assert.deepEqual(obj1, obj2)` | Égalité profonde (objets, tableaux) |
| `assert.ok(valeur)` | Valeur « vraie » |
| `assert.throws(() => fn(), /message/)` | La fonction lève une erreur |
| `await assert.rejects(promise, TypeError)` | La Promise est rejetée |
| `assert.match(texte, /regex/)` | Le texte correspond |
| `assert.partialDeepStrictEqual(obj, sousObj)` | `obj` contient au moins `sousObj` (Node 24+) |

## Mocks (doublures)

`mock.fn()` crée une fausse fonction qui enregistre ses appels, `mock.method(obj, 'nom')`
espionne une méthode, `mock.timers` contrôle `setTimeout`/`Date` sans attendre.


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-bases/calculatrice.js](01-bases/calculatrice.js) + [.test.js](01-bases/calculatrice.test.js) | Premiers tests, `describe`/`it`, assertions |
| [02-mocks.test.js](02-mocks.test.js) | `mock.fn`, `mock.method`, faux timers |
| [03-async-http.test.js](03-async-http.test.js) | Tester du code async et un serveur HTTP |
| [projet/](projet/) | **Projet** : panier d'achat développé en TDD |

## Exercices

1. Lance `node --test --experimental-test-coverage 11-tests/` et atteins 100 % sur `panier.js`.
2. Ajoute au panier un code promo `NOEL10` (-10 %) en écrivant **d'abord** le test (TDD).
