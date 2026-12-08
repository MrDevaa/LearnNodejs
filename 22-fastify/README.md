# 22 – Fastify

**Fastify** est un framework web moderne, pensé pour la **performance** et la **rigueur** :
validation par **JSON Schema** intégrée, sérialisation rapide des réponses, système de
**plugins** encapsulés, logs structurés (pino) et tests sans serveur réel (`inject`).

```bash
cd 22-fastify
npm install
node 01-hello.js
```

## Express ou Fastify ?

| | Express 5 | Fastify 5 |
|---|-----------|-----------|
| Philosophie | Minimaliste, très libre | Structuré, plus d'outils intégrés |
| Validation | Externe (Zod, Joi…) | **Intégrée** (JSON Schema) |
| Réponses | `res.json(obj)` | `return obj` (sérialisé selon le schéma) |
| Logs | À ajouter | **Intégrés** (pino, JSON) |
| Organisation | Middlewares + `Router` | **Plugins** + **hooks** + `decorate` |
| Tests | Lancer un serveur | `app.inject()` sans réseau |
| Documentation API | À ajouter | Générée depuis les schémas (Swagger) |
| Performance | Bonne | Parmi les plus rapides |

## Les notions clés

| Notion | Code |
|--------|------|
| Créer l'app | `const app = Fastify({ logger: true })` |
| Route | `app.get('/chemin', async (request, reply) => { return {...} })` |
| Paramètres | `request.params`, `request.query`, `request.body`, `request.headers` |
| Code de statut | `reply.code(201)`, puis `return objet` |
| Schéma | `app.post('/x', { schema: { body, querystring, params, response } }, handler)` |
| Plugin | `app.register(monPlugin, { prefix: '/api' })` |
| Hook | `app.addHook('onRequest', async (request, reply) => …)` |
| Décorer | `app.decorate('db', db)` → `app.db` partout dans le plugin |
| Erreurs | `app.setErrorHandler(…)`, `app.setNotFoundHandler(…)` |
| Tester | `await app.inject({ method: 'GET', url: '/x' })` |

### Le cycle de vie d'une requête (hooks)

```
onRequest → preParsing → preValidation → (validation du schéma) → preHandler → handler
         → preSerialization → onSend → onResponse        (onError si erreur)
```

### Encapsulation des plugins

Chaque `register` crée un **contexte isolé** : ce qu'un plugin décore ou les hooks qu'il
ajoute ne s'appliquent qu'à lui et à ses enfants. Pour partager avec toute l'application,
on enveloppe le plugin avec **`fastify-plugin`** (`fp(monPlugin)`).

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-hello.js](01-hello.js) | Premier serveur, logger intégré |
| [02-schemas.js](02-schemas.js) | Validation JSON Schema et sérialisation des réponses |
| [03-plugins-hooks.js](03-plugins-hooks.js) | Plugins, encapsulation, `decorate`, hooks, authentification |
| [04-erreurs-inject.js](04-erreurs-inject.js) | Gestion d'erreurs et tests avec `inject()` |
| [projet/](projet/) | **Projet** : API d'événements et d'inscriptions + Swagger + tests |

## Exercices

1. Ajoute à `02-schemas.js` une route `PUT /utilisateurs/:id` avec un schéma complet.
2. Dans le projet, ajoute un hook qui compte les requêtes par route (`GET /api/metriques`).
3. Compare avec le projet Express : combien de lignes de validation as-tu économisées ?
