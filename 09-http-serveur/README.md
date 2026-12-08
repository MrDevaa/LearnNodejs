# 09 – Créer un serveur HTTP (sans framework)

Le module `node:http` permet de créer un serveur web **sans Express**. Comprendre ce
module, c'est comprendre ce que font tous les frameworks (Express, Fastify, NestJS…).

```js
import http from 'node:http';

const serveur = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Bonjour !');
});

serveur.listen(3000, () => console.log('http://localhost:3000'));
```

## La requête (`req`, un stream Readable)

| Propriété | Exemple |
|-----------|---------|
| `req.method` | `'GET'`, `'POST'`, `'PUT'`, `'DELETE'` |
| `req.url` | `'/users/42?tri=nom'` (chemin + query) |
| `req.headers` | `{ 'content-type': 'application/json', … }` (en minuscules) |
| corps | à lire comme un stream : `for await (const chunk of req)` |

## La réponse (`res`, un stream Writable)

| Méthode | Rôle |
|---------|------|
| `res.statusCode = 404` | Code HTTP |
| `res.setHeader('Content-Type', 'application/json')` | En-tête |
| `res.writeHead(201, { … })` | Code + en-têtes d'un coup |
| `res.write(données)` | Envoyer un morceau |
| `res.end(données?)` | Terminer la réponse (**obligatoire**) |

## Codes HTTP à connaître

`200` OK · `201` Created · `204` No Content · `400` Bad Request · `401` Unauthorized ·
`403` Forbidden · `404` Not Found · `405` Method Not Allowed · `409` Conflict ·
`500` Internal Server Error

## Démarrer / arrêter / choisir le port

- Port : `serveur.listen(process.env.PORT ?? 3000)`
- Arrêt propre : `serveur.close()` (attend la fin des requêtes en cours) sur `SIGINT`/`SIGTERM`
- Port déjà utilisé → erreur `EADDRINUSE`


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-serveur-minimal.js](01-serveur-minimal.js) | Premier serveur, démarrer, arrêter |
| [02-routage.js](02-routage.js) | Routes selon méthode + URL, paramètres, query |
| [03-api-json.js](03-api-json.js) | Lire un corps JSON, renvoyer du JSON, erreurs |
| [04-fichiers-statiques.js](04-fichiers-statiques.js) + [public/](public/) | Servir HTML/CSS/JS en stream, sécurité |
| [projet/](projet/) | **Projet** : API REST de notes (CRUD complet) + mini front |

Tester une API : navigateur, `curl`, l'extension VS Code *REST Client*, ou le fichier
[projet/requetes.http](projet/requetes.http).

## Exercices

1. Ajoute une route `GET /heure` qui renvoie l'heure en JSON.
2. Dans le projet, ajoute la recherche `GET /api/notes?q=mot`.
3. Ajoute un middleware de log qui affiche la durée de chaque requête.
