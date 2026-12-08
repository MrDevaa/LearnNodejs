# 24 – Bases de données avec un ORM (Drizzle)

Au module 13, on écrivait le SQL à la main avec `node:sqlite`. Un **ORM** (ou *query
builder*) permet de décrire les tables en JavaScript et d'écrire les requêtes avec des
fonctions. On y gagne :

- **Migrations** : l'historique des changements du schéma, versionné dans git.
- **Requêtes composables** : on construit les filtres dynamiquement, sans concaténer de SQL.
- **Sécurité** : les valeurs sont toujours envoyées en paramètres, donc pas d'injection SQL.
- **Typage** (en TypeScript) : les résultats sont typés automatiquement d'après le schéma.
- **Portabilité** : passer de SQLite à PostgreSQL change surtout la configuration.

On utilise **Drizzle ORM**, léger et très proche du SQL, avec le pilote SQLite `@libsql/client`.

```bash
cd 24-bases-de-donnees
npm install
node 01-crud.js
```

## Les ORM de l'écosystème

| Outil | Style | Points forts |
|-------|-------|--------------|
| **Drizzle** | Requêtes proches du SQL, schéma en JS/TS | Léger, rapide, pas de génération de code |
| **Prisma** | Schéma dans un fichier `.prisma`, client généré | Très populaire, excellent outillage |
| **Kysely** | *Query builder* typé | Pur SQL typé, sans ORM |
| **TypeORM / Sequelize** | Classes « entités » avec décorateurs | Anciens, très répandus dans les projets existants |

## Les notions clés de Drizzle

| Notion | Code |
|--------|------|
| Table | `sqliteTable('articles', { id: integer().primaryKey(), titre: text().notNull() })` |
| Clé étrangère | `integer().references(() => utilisateurs.id, { onDelete: 'cascade' })` |
| Connexion | `drizzle(createClient({ url: 'file:data/blog.db' }), { schema })` |
| Insérer | `db.insert(table).values({...}).returning()` |
| Lire | `db.select().from(table).where(eq(table.id, 1))` |
| Modifier | `db.update(table).set({...}).where(...)` |
| Supprimer | `db.delete(table).where(...)` |
| Opérateurs | `eq`, `ne`, `gt`, `lt`, `like`, `inArray`, `and`, `or`, `isNull` |
| Jointure | `.innerJoin(autre, eq(a.x, b.y))`, `.leftJoin(...)` |
| Agrégats | `count()`, `sum()`, `avg()` + `.groupBy()` |
| Objets imbriqués | `db.query.articles.findMany({ with: { auteur: true, commentaires: true } })` |
| Transaction | `db.transaction(async (tx) => { … })` |
| SQL brut | `` sql`... ${valeur} ...` `` (valeurs échappées) |

## Les migrations

```bash
# 1. Modifier src/schema.js (ajouter une colonne, une table...)
# 2. Générer le fichier SQL de migration :
npx drizzle-kit generate --name ajout_colonne
# 3. L'application l'applique au démarrage : migrate(db, { migrationsFolder: 'drizzle' })
```

Le dossier [drizzle/](drizzle/) contient les migrations générées. On les **commite** et on ne
les modifie jamais après coup.

### Passer à PostgreSQL

1. `npm install pg`, puis importer `pgTable`, `serial`, `varchar`… depuis `drizzle-orm/pg-core`.
2. Créer la connexion avec `drizzle(process.env.DATABASE_URL)` depuis `drizzle-orm/node-postgres`.
3. Dans `drizzle.config.js`, mettre `dialect: 'postgresql'`.

Les requêtes (`select`, `where`, `transaction`…) restent **identiques**.

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [src/schema.js](src/schema.js) | Les tables, clés étrangères, index, relations (blog : utilisateurs, articles, commentaires, tags) |
| [src/db.js](src/db.js) | Connexion, migrations, données de démonstration |
| [drizzle.config.js](drizzle.config.js) | Configuration de `drizzle-kit` |
| [01-crud.js](01-crud.js) | Créer, lire, modifier, supprimer (avec affichage du SQL généré) |
| [02-requetes.js](02-requetes.js) | Filtres, tri, pagination, agrégats, jointures, requêtes dynamiques, SQL brut |
| [03-relations.js](03-relations.js) | Objets imbriqués avec `db.query` et `with`, suppression en cascade |
| [04-transactions.js](04-transactions.js) | Transactions, rollback, `batch` |
| [projet/](projet/) | **Projet** : blog en ligne de commande + repository + tests |

## Exercices

1. Ajoute une colonne `resume` (texte facultatif) aux articles et génère la migration.
2. Ajoute au projet une commande `supprimer <id>` réservée à l'auteur de l'article.
3. Ajoute une table `likes` (utilisateur + article, unique) et une commande `aimer`.
