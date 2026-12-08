# 12 – TypeScript natif dans Node

Depuis **Node 23.6** (et donc 24, 26…), Node exécute directement les fichiers `.ts` :

```bash
node app.ts      # aucune compilation, aucun paquet à installer
```

Node fait du **« type stripping »** : il **efface** les annotations de type et exécute le
JavaScript restant. ⚠ Il **ne vérifie pas** les types ! Pour la vérification, on utilise
l'éditeur (VS Code) ou `npx tsc --noEmit` (avec le paquet `typescript`).

## Pourquoi TypeScript ?

TypeScript ajoute des **types statiques** à JavaScript : l'éditeur
détecte les erreurs avant l'exécution et l'autocomplétion devient bien meilleure.

```ts
function saluer(nom: string, age?: number): string {
  return `Bonjour ${nom}`;
}
saluer(42); // ❌ erreur détectée par l'éditeur
```

## Ce qui est supporté (syntaxe « effaçable »)

| ✅ Supporté | ❌ Non supporté sans option |
|------------|---------------------------|
| annotations `: string`, `: number[]`… | `enum` (utilise un objet `as const`) |
| `interface`, `type` | `namespace` |
| génériques `<T>` | propriétés de paramètres `constructor(private x: number)` |
| `public` / `private` / `protected` / `readonly` | |
| `abstract class`, `implements` | |
| `import type { X }` | |

Règles d'import : extension **`.ts` obligatoire** (`import { x } from './x.ts'`) et
`import type` pour les imports qui ne sont que des types.

Un `tsconfig.json` adapté est fourni ([tsconfig.json](tsconfig.json)) avec
`erasableSyntaxOnly: true` : l'éditeur te prévient si tu utilises une syntaxe non supportée.


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-types-base.ts](01-types-base.ts) | Types primitifs, tableaux, unions, fonctions, `as const` |
| [02-interfaces-generiques.ts](02-interfaces-generiques.ts) | Interfaces, types, génériques, type guards |
| [03-classes.ts](03-classes.ts) | Classes typées, modificateurs, `abstract`, `implements` |
| [projet/](projet/) | **Projet** : catalogue de produits typé, découpé en modules `.ts` |

## Exercices

1. Ajoute un type `Commande` au projet et une fonction `totalCommande(commande)`.
2. Installe TypeScript (`npm i -D typescript`) et lance `npx tsc --noEmit -p 12-typescript-natif`.
