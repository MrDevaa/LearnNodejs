# 10 – `fetch` et le temps réel

## `fetch` : appeler une API (client HTTP)

Depuis Node 18, `fetch` est **global** et stable (même API que le navigateur).
Plus besoin d'`axios` ni de `node-fetch`.

```js
const reponse = await fetch('https://api.exemple.com/users');
if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
const users = await reponse.json();
```

| Élément | Rôle |
|---------|------|
| `reponse.ok` | `true` si le statut est 200–299. ⚠ `fetch` **ne rejette pas** sur un 404/500 ! |
| `reponse.status` | Code HTTP |
| `reponse.headers.get('content-type')` | Lire un en-tête |
| `.json()`, `.text()`, `.arrayBuffer()`, `.blob()` | Lire le corps (une seule fois) |
| `reponse.body` | Le corps en **stream** (gros téléchargements) |
| `signal: AbortSignal.timeout(5000)` | Timeout |

## Le temps réel

| Technique | Sens | Natif dans Node ? |
|-----------|------|-------------------|
| **Polling** | client → serveur, à intervalles | ✅ (`setInterval` + `fetch`) |
| **Server-Sent Events (SSE)** | serveur → client, en continu | ✅ côté serveur avec `node:http` |
| **WebSocket** | bidirectionnel | ✅ **client** global (`new WebSocket(url)`, Node 22+). Serveur : paquet `ws` |

Les SSE sont parfaits pour : notifications, cours de bourse, progression, flux d'un LLM.


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-fetch-get.js](01-fetch-get.js) | GET, en-têtes, erreurs HTTP, requêtes parallèles |
| [02-fetch-post-timeout.js](02-fetch-post-timeout.js) | POST JSON, timeout, retry, client API réutilisable |
| [03-sse-serveur.js](03-sse-serveur.js) | Serveur qui pousse des événements en temps réel au navigateur |
| [04-websocket-client.js](04-websocket-client.js) | Client WebSocket natif |
| [projet/meteo.js](projet/meteo.js) | **Projet** : météo en ligne de commande (API Open-Meteo, gratuite) |

⚠ Les exemples 01, 02, 04 et le projet nécessitent une connexion Internet.

## Exercices

1. Ajoute une option `--jours 7` au projet météo pour afficher les prévisions.
2. Dans le serveur SSE, envoie aussi l'utilisation mémoire du serveur toutes les secondes.
