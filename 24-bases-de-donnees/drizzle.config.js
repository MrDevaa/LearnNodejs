// Configuration de drizzle-kit (l'outil de migrations)
//   npx drizzle-kit generate   -> compare le schéma au dernier état et écrit un fichier SQL dans drizzle/
//   npx drizzle-kit migrate    -> applique les migrations sur la base indiquée ci-dessous
//   npx drizzle-kit studio     -> interface web pour explorer la base
//
// Pour PostgreSQL : dialect: 'postgresql' et dbCredentials: { url: process.env.DATABASE_URL }

import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  schema: './src/schema.js',
  out: './drizzle',
  dbCredentials: { url: 'file:data/blog.db' },
});
