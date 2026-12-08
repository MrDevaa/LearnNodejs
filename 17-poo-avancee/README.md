# 17 – POO avancée en JavaScript

Ce module va plus loin que les bases : comment écrire en JavaScript un code objet propre et
solide, avec abstraction, contrats (interfaces), polymorphisme, exceptions métier et les
principes SOLID.

## Les techniques JavaScript pour chaque concept

| Concept | Technique en JavaScript |
|---------|-------------------------|
| Classe abstraite | `if (new.target === Classe) throw …` + méthodes qui lèvent une erreur si non redéfinies |
| Interface (contrat) | *duck typing*, vérification à l'exécution, `Symbol.hasInstance`, ou **TypeScript** (`interface`, `implements`) |
| Combiner plusieurs comportements | *mixins* : `class Canard extends Nageant(Volant(Animal))` |
| Enum | objet gelé (`Object.freeze`) ou classe avec instances statiques |
| Exceptions métier | `class MonErreur extends Error`, `cause`, `AggregateError` |
| Libérer une ressource | `using` + `[Symbol.dispose]()` (Node 24+) |
| Égalité d'objets | méthode `equals()` maison (`===` compare les références) |
| Trier des objets | fonction de comparaison `(a, b) => …` pour `toSorted` |
| Objet itérable | `*[Symbol.iterator]()` |
| Classe « finale » | `if (new.target !== Classe) throw …` |
| Objet immuable | champs `#privés` + getters + `Object.freeze(this)` |
| Visibilité « protégée » | convention `_nom`, ou `protected` en TypeScript |

## Les 4 piliers, en pratique

- **Abstraction** : `Forme` définit `aire()` sans l'implémenter → [01-abstraction.js](01-abstraction.js)
- **Interfaces** : un contrat que plusieurs classes respectent → [02-interfaces.js](02-interfaces.js)
- **Polymorphisme** : `forme.aire()` fait la bonne chose selon l'objet → [03-polymorphisme.js](03-polymorphisme.js)
- **Encapsulation** : vu au module 16

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-abstraction.js](01-abstraction.js) | Classes abstraites, méthodes abstraites, *template method*, classe finale |
| [02-interfaces.js](02-interfaces.js) | Duck typing, vérification de contrat, mixins |
| [03-polymorphisme.js](03-polymorphisme.js) | Polymorphisme par héritage et avec des fonctions |
| [04-composition.js](04-composition.js) | Composition vs héritage (« préférer la composition ») |
| [05-exceptions.js](05-exceptions.js) | Hiérarchie d'exceptions métier, `finally`, `cause`, `using` |
| [06-enum-equals-collections.js](06-enum-equals-collections.js) | Enums, `equals`, tri, itérables, collections, Iterator helpers |
| [07-solid.js](07-solid.js) | Les 5 principes SOLID avec exemples |
| [08-version-typescript.ts](08-version-typescript.ts) | Les mêmes concepts en TypeScript : `interface`, `abstract`, `implements` |
| [projet/](projet/) | **Projet** : système bancaire complet (+ tests) |

## Exercices

1. Ajoute un `CompteJoint` (deux titulaires) au projet banque.
2. Ajoute un contrat `Exportable` (méthode `versCsv()`) implémenté par les comptes.
3. Écris les tests du `CompteEpargne` (intérêts, plafond de retraits).
