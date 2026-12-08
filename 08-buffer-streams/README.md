# 08 – Buffer et Streams

## Buffer : des données binaires

Un `Buffer` est un tableau d'**octets** (valeurs 0–255) de taille fixe. Node l'utilise
pour tout ce qui est binaire : fichiers, images, réseau, crypto.

```js
const buf = Buffer.from('Salut', 'utf8'); // <Buffer 53 61 6c 75 74>
buf.toString('base64');                   // 'U2FsdXQ='
```

`Buffer` est une sous-classe de `Uint8Array` (standard JavaScript).

## Streams : traiter les données morceau par morceau

Lire un fichier de 4 Go avec `readFile` charge **4 Go en mémoire**. Avec un stream, on
lit par **morceaux (chunks)** de 64 Ko : la mémoire reste faible, quelle que soit la
taille du fichier.

| Type | Rôle | Exemples |
|------|------|----------|
| **Readable** | Source de données | `fs.createReadStream`, `req` HTTP, `process.stdin` |
| **Writable** | Destination | `fs.createWriteStream`, `res` HTTP, `process.stdout` |
| **Duplex** | Les deux | socket TCP |
| **Transform** | Duplex qui modifie les données | `zlib.createGzip()`, chiffrement |

### `pipeline` : la bonne façon de connecter des streams ✅

```js
import { pipeline } from 'node:stream/promises';
await pipeline(
  fs.createReadStream('video.mp4'),
  zlib.createGzip(),
  fs.createWriteStream('video.mp4.gz'),
);
```

`pipeline` gère la **backpressure** (si l'écriture est plus lente que la lecture, la
lecture se met en pause) et **ferme tous les streams en cas d'erreur**.
Préfère-le à `.pipe()`.


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-buffer.js](01-buffer.js) | Créer, lire, convertir des Buffers (hex, base64) |
| [02-readable-writable.js](02-readable-writable.js) | Lire un fichier ligne à ligne, écrire en stream |
| [03-transform.js](03-transform.js) | Créer ses propres streams de transformation |
| [04-pipeline-gzip.js](04-pipeline-gzip.js) | Compresser/décompresser avec `pipeline` |
| [projet/copieur.js](projet/copieur.js) | **Projet** : copier un gros fichier avec barre de progression |

## Exercices

1. Écris un Transform qui numérote chaque ligne d'un fichier texte.
2. Ajoute au copieur une option `--gzip` qui compresse pendant la copie.
