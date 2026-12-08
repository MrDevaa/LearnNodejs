# 21 – Express

**Express** est le framework web Node.js le plus utilisé. Il simplifie tout ce que tu as
codé à la main au module 09 : routage, lecture du JSON, middlewares, gestion d'erreurs.

```bash
cd 21-express
npm install          # installe express, zod, helmet, cors
node 01-hello.js
```

## Avant / après

```js
// node:http (module 09)
http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/api/sante') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
  }
});

// Express
app.get('/api/sante', (req, res) => res.json({ ok: true }));
```

## Les notions clés

| Notion | Code |
|--------|------|
| Créer l'app | `const app = express()` |
| Route | `app.get('/chemin', (req, res) => …)`, aussi `post`, `put`, `patch`, `delete` |
| Paramètre d'URL | `/users/:id` → `req.params.id` |
| Query string | `/users?page=2` → `req.query.page` |
| Corps JSON | `app.use(express.json())` → `req.body` |
| Réponse | `res.json(obj)`, `res.status(201).json(obj)`, `res.sendStatus(204)`, `res.send(texte)` |
| Middleware | `app.use((req, res, next) => { …; next(); })` |
| Routeur modulaire | `const router = express.Router()` puis `app.use('/api/users', router)` |
| Gestion d'erreurs | middleware à **4 paramètres** : `(err, req, res, next) => …` |
| Fichiers statiques | `app.use(express.static('public'))` |

### Le modèle des middlewares

Une requête traverse une **chaîne de fonctions** dans l'ordre où elles sont déclarées.
Chacune peut répondre, modifier `req`/`res`, ou passer la main avec `next()`.

```
requête → helmet → cors → express.json → logger → route → (erreur ?) → gestionnaire d'erreurs → réponse
```

### Nouveautés d'Express 5

- Une erreur dans une fonction **async** (ou une Promise rejetée) est **automatiquement**
  transmise au gestionnaire d'erreurs : plus besoin de `try/catch` + `next(err)` partout.
- Syntaxe des chemins plus stricte : joker nommé `/*chemin`, partie optionnelle `/fichier{.:ext}`.
- `req.query` est en lecture seule.

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-hello.js](01-hello.js) | Premier serveur Express |
| [02-routes.js](02-routes.js) | Méthodes HTTP, paramètres, query, `Router` |
| [03-middlewares.js](03-middlewares.js) | Écrire et ordonner des middlewares |
| [04-erreurs.js](04-erreurs.js) | Erreurs async (Express 5), 404, gestionnaire global |
| [05-validation-zod.js](05-validation-zod.js) | Valider les données reçues avec **Zod** |
| [06-statique-securite.js](06-statique-securite.js) | `express.static`, `helmet`, `cors` |
| [projet/](projet/) | **Projet** : API REST de produits en couches + tests |

## Exercices

1. Ajoute un middleware qui refuse les requêtes sans en-tête `X-Api-Key`.
2. Dans le projet, ajoute une route `GET /api/produits/categories` (liste des catégories).
3. Compare le projet avec le module 09 : quelles parties Express a-t-il remplacées ?
