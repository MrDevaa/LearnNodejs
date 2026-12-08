# 25 – Projet final v2 : la même API avec des frameworks

On reprend **exactement** l'API de tâches du [module 19](../19-projet-final/), écrite en
Node.js natif, et on la refait avec les outils professionnels vus dans les modules 20 à 24 :

| Besoin | Module 19 (natif) | Module 25 (frameworks) |
|--------|-------------------|------------------------|
| Serveur et routage | `core/routeur.js` (fait main) | **Fastify** |
| Validation | `core/validation.js` (fait main) | **JSON Schema** intégré à Fastify |
| Base de données | `node:sqlite` + SQL écrit à la main | **Drizzle ORM** + `@libsql/client` |
| Migrations | Tableau de requêtes SQL | **drizzle-kit generate** |
| JWT | Codé avec `node:crypto` | **@fastify/jwt** |
| Mots de passe | `scrypt` (node:crypto) | `scrypt` (node:crypto) : inchangé |
| Logs | `core/logger.js` | **pino**, intégré à Fastify |
| Sécurité HTTP | — | **@fastify/helmet**, **@fastify/cors**, **@fastify/rate-limit** |
| Documentation | Tableau dans le README | **Swagger**, générée sur `/docs` |
| Tests | `node:test` + vrai serveur | `node:test` + `app.inject()` |

**Ce qui ne change pas :** l'architecture en couches (routes → service → base), les règles
métier, l'isolation des données par utilisateur et les codes HTTP. Les frameworks
remplacent la **plomberie**, pas la **conception**.

## Lancer

```bash
cd 25-projet-final-v2
npm install
cp .env.example .env      # facultatif
npm run dev               # http://localhost:3000/docs
npm test                  # 14 tests
```

## Les routes (identiques au module 19)

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/sante` | | État du serveur |
| POST | `/api/auth/inscription` | | Créer un compte `{ email, nom, motDePasse }` |
| POST | `/api/auth/connexion` | | Obtenir un jeton `{ email, motDePasse }` |
| GET | `/api/auth/moi` | ✅ | Mon profil |
| GET | `/api/taches` | ✅ | `?statut=&priorite=&q=&tri=creeLe\|echeance\|titre\|priorite&ordre=&page=&taille=` |
| POST | `/api/taches` | ✅ | Créer `{ titre, description?, priorite?, echeance? }` |
| GET | `/api/taches/statistiques` | ✅ | Compteurs, retards, taux de complétion |
| GET | `/api/taches/:id` | ✅ | Une tâche |
| PATCH | `/api/taches/:id` | ✅ | Modifier partiellement |
| POST | `/api/taches/:id/demarrer` · `/terminer` · `/rouvrir` | ✅ | Changer de statut |
| DELETE | `/api/taches/:id` | ✅ | Supprimer |

Codes : `200` · `201` · `204` · `400` (avec `details`) · `401` · `404` · `409` · `413` · `422` · `429` (trop de requêtes) · `500`

## Structure

```
25-projet-final-v2/
├── drizzle/                         migrations SQL générées (commitées)
├── drizzle.config.js
├── src/
│   ├── server.js                    démarrage + arrêt propre
│   ├── app.js                       assemblage : plugins, erreurs, modules
│   ├── config.js                    variables d'environnement
│   ├── erreurs.js                   erreurs métier avec statusCode
│   ├── db/schema.js                 tables Drizzle
│   ├── plugins/
│   │   ├── db.js                    fastify.db (connexion + migrations)
│   │   └── auth.js                  JWT + fastify.authentifier + scrypt
│   └── modules/
│       ├── auth/                    auth.routes.js, auth.service.js
│       └── taches/
│           ├── taches.routes.js     routes (hook d'authentification)
│           ├── taches.schemas.js    JSON Schemas (validation + doc)
│           ├── taches.service.js    logique + requêtes Drizzle
│           └── taches.regles.js     règles métier pures (transitions, retards)
└── test/
    ├── regles.test.js               tests unitaires des règles
    └── api.test.js                  tests d'intégration (base en mémoire)
```

## Ce qu'on a gagné… et ce qu'on doit maîtriser

- ✅ Environ 40 % de code en moins, et ce qui reste est surtout du code métier.
- ✅ Une validation et une documentation qui ne peuvent pas diverger : elles viennent du même schéma.
- ✅ Des briques éprouvées, maintenues et auditées par des milliers de projets.
- ⚠ Des **dépendances** à surveiller : `npm audit`, montées de version (module 20).
- ⚠ Des comportements par défaut à connaître : par exemple `removeAdditional`, ou l'ordre
  d'enregistrement de `setErrorHandler` (module 22).

## Exercices

1. Ajoute des **étiquettes** aux tâches (table de liaison, comme les tags du module 24).
2. Ajoute un jeton de rafraîchissement (*refresh token*) à la connexion.
3. Passe la base sur PostgreSQL (voir le README du module 24).
4. Réécris le module `taches` en NestJS (module 23) et compare les trois versions.
