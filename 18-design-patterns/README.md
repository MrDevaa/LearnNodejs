# 18 – Design patterns (patrons de conception)

Les design patterns sont des **solutions éprouvées à des problèmes récurrents** de
conception objet. Node.js lui-même en utilise partout.

| Pattern | Famille | Problème résolu | Exemple dans Node.js |
|---------|---------|-----------------|----------------------|
| **Singleton** | Création | Une seule instance partagée | Config, connexion à la base. En Node : **un module est déjà un singleton** |
| **Factory** | Création | Créer le bon objet sans exposer `new` partout | `http.createServer()`, `fs.createReadStream()` |
| **Builder** | Création | Construire un objet complexe étape par étape | `new URL()` + `searchParams`, requêtes SQL |
| **Adapter** | Structure | Rendre compatible une interface existante | `util.promisify` (callback → Promise) |
| **Decorator** | Structure | Ajouter un comportement sans modifier la classe | middlewares, cache, retry |
| **Strategy** | Comportement | Choisir un algorithme à l'exécution | `array.sort(comparateur)` |
| **Observer** | Comportement | Notifier des abonnés d'un changement | `EventEmitter` |
| **Injection de dépendances** | Architecture | Découpler les classes de leurs dépendances | NestJS, tests avec des faux objets |

> ⚠ Ne pas en abuser : un pattern doit résoudre un **vrai** problème. En JavaScript,
> une simple fonction remplace souvent une classe Strategy ou Factory.

## Les fichiers de ce module

| Fichier | Pattern |
|---------|---------|
| [01-singleton.js](01-singleton.js) | Singleton (classe + version module) |
| [02-factory.js](02-factory.js) | Factory et Factory registry |
| [03-builder.js](03-builder.js) | Builder (requête SQL, email) |
| [04-adapter.js](04-adapter.js) | Adapter (unifier deux API de paiement) |
| [05-decorator.js](05-decorator.js) | Decorator (cache, log, retry) |
| [06-strategy.js](06-strategy.js) | Strategy (calcul de livraison) |
| [07-observer.js](07-observer.js) | Observer (implémenté à la main, puis avec EventEmitter) |
| [08-injection-dependances.js](08-injection-dependances.js) | Conteneur d'injection de dépendances |
| [projet/](projet/) | **Projet** : système de paiement combinant tous ces patterns |

## Exercices

1. Ajoute une stratégie de livraison « point relais » (3,50 €, gratuite dès 30 €).
2. Ajoute au projet un moyen de paiement « crypto » via un nouvel Adapter.
