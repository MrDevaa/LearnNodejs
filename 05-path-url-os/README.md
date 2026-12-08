# 05 – `path`, `URL` et `os`

## `node:path` – manipuler les chemins

Ne construis **jamais** un chemin avec `+ '/' +` : Windows utilise `\`, Linux/macOS `/`.
`path` gère ça pour toi.

| Fonction | Exemple | Résultat |
|----------|---------|----------|
| `join` | `join('a', 'b', '../c.txt')` | `a/c.txt` |
| `resolve` | `resolve('src')` | chemin **absolu** depuis le dossier courant |
| `basename` | `basename('/x/photo.jpg')` | `photo.jpg` |
| `dirname` | `dirname('/x/photo.jpg')` | `/x` |
| `extname` | `extname('photo.jpg')` | `.jpg` |
| `parse` | `parse('/x/photo.jpg')` | `{ root, dir, base, name, ext }` |
| `relative` | `relative('/a/b', '/a/c')` | `../c` |
| `sep` | | `\` sur Windows, `/` ailleurs |

## `URL` et `URLSearchParams` – manipuler les adresses web

Classes **globales** (même API que dans le navigateur).

```js
const url = new URL('https://api.exemple.com:8080/users?page=2#top');
url.hostname; // 'api.exemple.com'
url.searchParams.get('page'); // '2'
```

`URLPattern` (global depuis Node 24) permet de faire correspondre des routes :
`new URLPattern({ pathname: '/users/:id' })`.

## `node:os` – informations sur la machine

`os.cpus()`, `os.totalmem()`, `os.freemem()`, `os.hostname()`, `os.homedir()`,
`os.tmpdir()`, `os.EOL` (fin de ligne `\r\n` sur Windows, `\n` ailleurs)…


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-path.js](01-path.js) | Toutes les fonctions de `path` |
| [02-url.js](02-url.js) | `URL`, `URLSearchParams`, `URLPattern`, fichiers ↔ URL |
| [03-os.js](03-os.js) | Infos système |
| [projet/rapport-systeme.js](projet/rapport-systeme.js) | **Projet** : génère un rapport système en Markdown |

## Exercices

1. Écris une fonction `changerExtension('docs/a.md', '.html')` → `docs/a.html`.
2. Ajoute au rapport l'espace disque libre avec `fs.statfs()`.
