# 19 – Projet final : API REST de gestion de tâches

Une vraie API comme en entreprise, **100 % Node.js natif** (aucune dépendance), construite
avec une **architecture en couches** (contrôleur → service → repository), comme les
applications Node.js professionnelles.

Tout ce que tu as appris s'y retrouve : modules ESM, `node:http`, routage avec
`URLPattern`, streams (lecture du corps), `node:sqlite`, `node:crypto` (scrypt, JWT),
classes, `#privé`, héritage, classe abstraite, exceptions métier, injection de
dépendances, `node:test`.

## Lancer

```bash
npm run projet                       # démarre l'API sur http://localhost:3000
node --watch 19-projet-final/src/server.js   # mode développement
npm run projet:test                  # lance les 26 tests
```

Puis utilise [requetes.http](requetes.http) (extension VS Code *REST Client*) ou `curl`.
Configuration : copie [.env.example](.env.example) en `.env`.

## Architecture

```
            Requête HTTP
                 │
┌────────────────▼─────────────────┐
│  core/routeur.js                 │
│  (routage, JSON, erreurs → HTTP) │
└────────────────┬─────────────────┘
                 │  middleware exigerAuthentification
┌────────────────▼─────────────────┐
│  *-controller.js                 │
│  HTTP ⇄ appels de service        │
└────────────────┬─────────────────┘
┌────────────────▼─────────────────┐
│  *-service.js                    │
│  logique métier, validation,     │
│  sécurité (propriétaire)         │
└───────┬──────────────────┬───────┘
        │                  │
┌───────▼───────┐  ┌───────▼─────────────┐
│ tache.js      │  │ *-repository.js     │
│ (entité +     │  │ extends             │
│ règles métier)│  │ BaseRepository      │
└───────────────┘  └───────┬─────────────┘
                   ┌───────▼─────────────┐
                   │ database.js (SQLite │
                   │ + migrations)       │
                   └─────────────────────┘
```

**Règle d'or** : chaque couche ne connaît que la couche du dessous. Le service ne sait pas
ce qu'est une requête HTTP, le contrôleur ne sait pas ce qu'est du SQL.

## Le rôle de chaque partie

| Fichier | Rôle |
|---------|------|
| `src/server.js` | Point d'entrée : démarre le serveur HTTP, arrêt propre |
| `src/app.js` | Assemble toutes les couches (injection de dépendances manuelle) |
| `src/config.js` + `.env` | Configuration par variables d'environnement |
| `core/routeur.js` | Routage, lecture du JSON, envoi des réponses, gestion globale des erreurs |
| `ok()`, `cree()`, `sansContenu()` | Réponses 200, 201, 204 renvoyées par les contrôleurs |
| `core/erreurs.js` | Exceptions métier, traduites en codes HTTP par le routeur |
| `core/validation.js` | Validation déclarative des données reçues |
| `core/securite.js` | Hachage des mots de passe (scrypt) et jetons JWT |
| `exigerAuthentification` | Middleware qui vérifie le jeton |
| `*-controller.js` | HTTP ⇄ appels de service, aucune logique métier |
| `*-service.js` | Logique métier et sécurité (chacun ne voit que ses données) |
| `database/base-repository.js` | Repository générique abstrait (CRUD commun) |
| `*-repository.js` | Requêtes SQL d'une table |
| `tache.js`, `utilisateur.js` | Entités : données + règles métier |
| `toJSON()` | Ce qui est envoyé au client (jamais le mot de passe) |
| `database.js` (MIGRATIONS) | Création et évolution du schéma de la base |
| `test/api.test.js` | Tests d'intégration via de vraies requêtes HTTP |
| `test/tache-service.test.js` | Tests unitaires avec un faux repository |

## Les routes

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/sante` | | État du serveur |
| POST | `/api/auth/inscription` | | Créer un compte `{ email, nom, motDePasse }` |
| POST | `/api/auth/connexion` | | Obtenir un jeton `{ email, motDePasse }` |
| GET | `/api/auth/moi` | ✅ | Profil de l'utilisateur connecté |
| GET | `/api/taches` | ✅ | Liste : `?statut=&priorite=&q=&tri=creeLe\|echeance\|titre\|priorite&ordre=asc\|desc&page=&taille=` |
| POST | `/api/taches` | ✅ | Créer `{ titre, description?, priorite?, echeance? }` |
| GET | `/api/taches/statistiques` | ✅ | Compteurs par statut, retards, taux de complétion |
| GET | `/api/taches/:id` | ✅ | Une tâche |
| PATCH | `/api/taches/:id` | ✅ | Modifier partiellement |
| POST | `/api/taches/:id/demarrer` · `/terminer` · `/rouvrir` | ✅ | Changer de statut |
| DELETE | `/api/taches/:id` | ✅ | Supprimer |

### Codes de réponse

`200` OK · `201` créé · `204` supprimé · `400` données invalides (avec `details` par champ) ·
`401` non authentifié · `404` introuvable · `405` méthode non autorisée ·
`409` email déjà utilisé · `413` corps trop gros · `422` règle métier violée · `500` erreur interne

## Structure des fichiers

```
19-projet-final/
├── src/
│   ├── server.js                  démarrage + arrêt propre
│   ├── app.js                     assemblage des couches (injection de dépendances)
│   ├── config.js                  configuration
│   ├── core/
│   │   ├── routeur.js             routeur + gestion globale des erreurs
│   │   ├── erreurs.js             exceptions métier
│   │   ├── validation.js          validation déclarative
│   │   ├── securite.js            scrypt + jetons JWT
│   │   └── logger.js              logs + middleware de journalisation
│   ├── database/
│   │   ├── database.js            connexion + migrations
│   │   └── base-repository.js     repository générique abstrait
│   └── modules/
│       ├── utilisateurs/          entité, repository, service, contrôleur
│       └── taches/                entité, repository, service, contrôleur
├── test/
│   ├── tache.test.js              tests unitaires de l'entité
│   ├── tache-service.test.js      tests du service (faux repository)
│   └── api.test.js                tests d'intégration HTTP
└── requetes.http
```

## Pour aller plus loin (exercices)

1. Ajoute des **étiquettes** (tags) aux tâches : nouvelle table, migration n°3, relation N-N.
2. Ajoute un **rôle admin** qui peut voir toutes les tâches (`GET /api/admin/taches`).
3. Ajoute une limite de requêtes (**rate limiting**) par IP dans un middleware.
4. Sers une interface web dans `public/` (réutilise le code du module 09).
5. Réécris le projet en **TypeScript** (module 12) : `interface TacheRepository`, types des DTO.
6. Refais la même API avec **Express** ou **Fastify** : tu verras que tu sais déjà tout ce qu'ils font.
