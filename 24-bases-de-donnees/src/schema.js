// Le SCHÉMA de la base, décrit en JavaScript.
// Drizzle s'en sert pour : générer les migrations SQL (drizzle-kit), écrire les requêtes,
// et (en TypeScript) typer automatiquement les résultats.

import { relations, sql } from 'drizzle-orm';
import { sqliteTable, integer, text, primaryKey, index } from 'drizzle-orm/sqlite-core';

// Colonnes réutilisables
const horodatage = {
  creeLe: text('cree_le').notNull().default(sql`(datetime('now'))`),
};

export const utilisateurs = sqliteTable('utilisateurs', {
  id: integer().primaryKey({ autoIncrement: true }),
  nom: text().notNull(),
  email: text().notNull().unique(),
  role: text({ enum: ['admin', 'auteur', 'lecteur'] }).notNull().default('lecteur'),
  ...horodatage,
});

export const articles = sqliteTable(
  'articles',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    titre: text().notNull(),
    contenu: text().notNull(),
    publie: integer({ mode: 'boolean' }).notNull().default(false), // stocké en 0/1, lu en true/false
    vues: integer().notNull().default(0),
    auteurId: integer('auteur_id')
      .notNull()
      .references(() => utilisateurs.id, { onDelete: 'cascade' }), // clé étrangère
    ...horodatage,
  },
  (t) => [index('articles_auteur_idx').on(t.auteurId)],
);

export const commentaires = sqliteTable('commentaires', {
  id: integer().primaryKey({ autoIncrement: true }),
  texte: text().notNull(),
  articleId: integer('article_id').notNull().references(() => articles.id, { onDelete: 'cascade' }),
  auteurId: integer('auteur_id').notNull().references(() => utilisateurs.id, { onDelete: 'cascade' }),
  ...horodatage,
});

export const tags = sqliteTable('tags', {
  id: integer().primaryKey({ autoIncrement: true }),
  nom: text().notNull().unique(),
});

// Table de liaison many-to-many : un article a plusieurs tags, un tag plusieurs articles
export const articlesTags = sqliteTable(
  'articles_tags',
  {
    articleId: integer('article_id').notNull().references(() => articles.id, { onDelete: 'cascade' }),
    tagId: integer('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.articleId, t.tagId] })],
);

// ============ RELATIONS : pour les requêtes imbriquées db.query.xxx.findMany({ with }) ============
// (elles ne changent pas la base : elles décrivent comment naviguer entre les tables)

export const utilisateursRelations = relations(utilisateurs, ({ many }) => ({
  articles: many(articles),
  commentaires: many(commentaires),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  auteur: one(utilisateurs, { fields: [articles.auteurId], references: [utilisateurs.id] }),
  commentaires: many(commentaires),
  articlesTags: many(articlesTags),
}));

export const commentairesRelations = relations(commentaires, ({ one }) => ({
  article: one(articles, { fields: [commentaires.articleId], references: [articles.id] }),
  auteur: one(utilisateurs, { fields: [commentaires.auteurId], references: [utilisateurs.id] }),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  articlesTags: many(articlesTags),
}));

export const articlesTagsRelations = relations(articlesTags, ({ one }) => ({
  article: one(articles, { fields: [articlesTags.articleId], references: [articles.id] }),
  tag: one(tags, { fields: [articlesTags.tagId], references: [tags.id] }),
}));
