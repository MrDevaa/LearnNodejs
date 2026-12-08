# 16 – Programmation orientée objet : les bases

La POO organise le code autour d'**objets** qui regroupent des **données** (propriétés)
et des **comportements** (méthodes). JavaScript moderne propose la syntaxe `class`.

## La syntaxe d'une classe

| Concept | Syntaxe JavaScript |
|---------|--------------------|
| Déclarer une classe | `class Personne {}` |
| Champ public | `nom;` ou `nom = 'valeur par défaut';` |
| Champ privé | `#solde = 0;` (inaccessible hors de la classe) |
| Constructeur | `constructor(nom) { this.nom = nom; }` (un seul par classe) |
| Instancier | `new Personne('Ana')` |
| Méthode | `saluer() { … }` |
| Méthode privée | `#calculer() { … }` |
| Getter / Setter | `get nom() {}` / `set nom(v) {}` (utilisés comme des propriétés) |
| Membre statique | `static compteur = 0;`, `static creer() {}` |
| Héritage | `class Chien extends Animal {}` |
| Appel du parent | `super(...)`, `super.methode()` |
| Vérifier le type | `obj instanceof Personne` |
| Représentation texte | `toString() {}` |

### Points importants

1. **Typage dynamique** : pas de types déclarés (sauf avec TypeScript, module 12).
2. **Un seul constructeur** : on utilise des valeurs par défaut, un objet d'options ou
   des méthodes statiques « fabriques » (`Personne.depuisJson(...)`).
3. **Sous le capot, ce sont des prototypes** : `class` est une syntaxe plus lisible du
   système de prototypes (voir `01-objets-prototypes.js`).
4. **`this` peut se perdre** quand on passe une méthode en callback : utiliser une
   fonction fléchée ou `.bind(this)`.

## Les 4 piliers de la POO

| Pilier | Idée | Où |
|--------|------|-----|
| **Encapsulation** | Cacher l'état interne, exposer des méthodes contrôlées | [03-encapsulation.js](03-encapsulation.js) |
| **Héritage** | Une classe réutilise et spécialise une autre | [05-heritage.js](05-heritage.js) |
| **Polymorphisme** | Même appel, comportement différent selon l'objet | module 17 |
| **Abstraction** | Exposer le « quoi » et cacher le « comment » | module 17 |

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-objets-prototypes.js](01-objets-prototypes.js) | Objets littéraux, `this`, prototypes (ce que `class` cache) |
| [02-classes.js](02-classes.js) | Déclarer une classe, constructeur, méthodes, instances |
| [03-encapsulation.js](03-encapsulation.js) | Champs `#privés`, getters/setters, validation, immutabilité |
| [04-static.js](04-static.js) | Membres statiques, fabriques, blocs statiques |
| [05-heritage.js](05-heritage.js) | `extends`, `super`, redéfinition, `instanceof` |
| [projet/](projet/) | **Projet** : gestion des employés d'une entreprise |

## Exercices

1. Crée une classe `Rectangle` avec `largeur`, `hauteur` (privés, > 0), un getter `aire`
   et une méthode statique `carre(cote)`.
2. Dans le projet, ajoute une classe `Stagiaire` (salaire fixe, pas de prime).
