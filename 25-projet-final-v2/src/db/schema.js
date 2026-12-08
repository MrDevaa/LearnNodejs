// Schéma Drizzle : remplace les migrations SQL écrites à la main du module 19.
// Après modification : npm run db:generate

import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const STATUTS = ['A_FAIRE', 'EN_COURS', 'TERMINEE'];
export const PRIORITES = ['BASSE', 'MOYENNE', 'HAUTE'];

const maintenant = sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`;

export const utilisateurs = sqliteTable('utilisateurs', {
  id: integer().primaryKey({ autoIncrement: true }),
  email: text().notNull().unique(),
  nom: text().notNull(),
  motDePasseHash: text('mot_de_passe_hash').notNull(),
  creeLe: text('cree_le').notNull().default(maintenant),
});

export const taches = sqliteTable(
  'taches',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    utilisateurId: integer('utilisateur_id')
      .notNull()
      .references(() => utilisateurs.id, { onDelete: 'cascade' }),
    titre: text().notNull(),
    description: text().notNull().default(''),
    statut: text({ enum: STATUTS }).notNull().default('A_FAIRE'),
    priorite: text({ enum: PRIORITES }).notNull().default('MOYENNE'),
    echeance: text(), // date ISO ou null
    creeLe: text('cree_le').notNull().default(maintenant),
    modifieLe: text('modifie_le').notNull().default(maintenant),
  },
  (t) => [index('taches_utilisateur_idx').on(t.utilisateurId, t.statut)],
);
